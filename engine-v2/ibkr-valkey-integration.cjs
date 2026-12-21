'use strict';
// CI only: disposable loopback container, synthetic non-broker grant.
// No hosted URL, credentials, or arbitrary command-line inputs are accepted.
const {execFileSync}=require('node:child_process');
const net=require('node:net');
const {randomBytes}=require('node:crypto');
const assert=require('node:assert/strict');
const {privateStore}=require('./ibkr-private-store.cjs');
const {createVault}=require('./ibkr-refresh-vault.cjs');
const {createTokenManager}=require('./ibkr-token-manager.cjs');
async function run(){
 assert.equal(process.env.GITHUB_ACTIONS,'true');
 const docker=(...args)=>execFileSync('docker',args,{encoding:'utf8',timeout:120000,stdio:['ignore','pipe','pipe']}).trim();
 const name='ibkr-fixture-'+randomBytes(8).toString('hex');
 docker('run','-d','--rm','--name',name,'-p','127.0.0.1::6379','valkey/valkey:8');
 try{
  const address=docker('port',name,'6379/tcp');
  assert.match(address,/^127\.0\.0\.1:\d+$/);
  const port=Number(address.split(':')[1]),connect=()=>net.createConnection({host:'127.0.0.1',port});
  const cli=(...args)=>docker('exec',name,'valkey-cli',...args);
  for(let i=0;i<25;i++){
   try{if(cli('PING')==='PONG')break;}catch{}
   await new Promise(resolve=>setTimeout(resolve,200));
  }
  assert.equal(cli('PING'),'PONG');
  const password=randomBytes(32).toString('hex'),key=randomBytes(32);
  const host='red-000000000000',namedPassword=randomBytes(32).toString('hex');
  const store=privateStore('redis://'+host+':'+namedPassword+'@'+host+':6379',{connect});
  await assert.rejects(store.read(),{code:'IBKR_VAULT_UNAVAILABLE'});
  assert.equal(cli('ACL','SETUSER',host,'on','>'+namedPassword,'~vixale:probe:*','+get','+set','+del','+eval'),'OK');
  assert.equal(cli('CONFIG','SET','requirepass',password),'OK');
  assert.equal(await privateStore('redis://default:'+password+'@'+host+':6379',{connect}).read(),null);
  const grant={access:'mock-access',refresh:'mock-refresh',client:'mock-client',expiresIn:600};
  let calls=0;
  const make=()=>createTokenManager({vault:createVault({store,key}),renew:async credential=>{
   assert.equal(credential.refresh,grant.refresh);calls++;return {...grant,refresh:'mock-rotated'};
  }});
  const initial=make();await initial.recover();await initial.accept(grant);
  const before=await store.read();assert.doesNotMatch(before,/mock-/);
  assert.equal(await store.claimTest(0),true);
  assert.equal(await store.claimTest(0),false);
  assert.equal(await store.testState(0),'1');
  assert.equal(await store.finishTest(0,true),true);
  assert.equal(await store.finishTest(0,false),false);
  assert.equal(await store.testState(0),'2');
  assert.equal(await store.claimTest(0),false);
  assert.equal(await store.read(),before);
  initial.clear();
  const restarted=make();await restarted.recover();assert.equal(calls,1);
  assert.equal(await restarted.getToken(),grant.access);
  assert.notEqual(await store.read(),before);
  assert.equal(await store.swap(before,null),false);
  await restarted.disconnect();assert.equal(await store.read(),null);
  console.log('Disposable Valkey: auth enforcement, encrypted recovery, rotation, stale write rejection and disconnect PASS');
 }finally{docker('stop','-t','2',name);}
}
run().catch(()=>{console.error('Disposable Valkey recovery verification failed');process.exitCode=1;});
