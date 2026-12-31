'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const {createVault,configuredVault}=require('./ibkr-refresh-vault.cjs');
const {privateStore}=require('./ibkr-private-store.cjs');
const {createTokenManager}=require('./ibkr-token-manager.cjs');
const {collectionReceipt}=require('./ibkr-market-data.cjs');
const grant={client:'test-client',access:'test-access',refresh:'test-refresh',expiresIn:600};
function fixture(){
 let record=null;
 const key=randomBytes(32),audit=[];
 const store={
  read:async()=>record,
  swap:async(expected,next)=>{if(record!==expected)return false;record=next;return true;},
  erase:async()=>{record=null;}
 };
 const make=(renew,k=key)=>createTokenManager({vault:createVault({store,key:k,audit:event=>audit.push(event),wait:async()=>{}}),renew});
 return {store,make,audit};
}
test('recovery rotates once after restart, preserves omitted refresh, and excludes secrets from evidence',async()=>{
 const {store,make,audit}=fixture(),first=make();
 await first.accept(grant);first.clear();
 const encrypted=await store.read();assert.match(encrypted,/^v1\./);
 const seen=[];
 const next=make(async g=>{seen.push(g);return {access:'test-later',expiresIn:600,refresh:seen.length===1?'test-rotated':null};});
 await Promise.all([next.recover(),next.recover()]);
 assert.equal(seen.length,1);assert.equal(await next.getToken(),'test-later');
 assert.notEqual(await store.read(),encrypted);
 await next.refresh();await next.refresh();
 assert.deepEqual(seen.map(x=>x.refresh),[grant.refresh,'test-rotated','test-rotated']);
 const receipt=collectionReceipt({},next.status());assert.equal(receipt.persistentTokens,true);
 assert.doesNotMatch(JSON.stringify([next.status(),receipt,audit,encrypted,await store.read()]),/test-/);
 await next.disconnect();assert.equal(await store.read(),null);
});
test('two recovering processes cannot send the same refresh; retiring process cannot overwrite the winner',async()=>{
 const {make}=fixture();let calls=0;
 const renew=async()=>{calls++;return {...grant,refresh:'next'};};
 const first=make(renew),a=make(renew),b=make(renew);await first.accept(grant);
 const results=await Promise.allSettled([a.recover(),b.recover()]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
 await assert.rejects(first.refresh(),{code:'IBKR_VAULT_CHANGED'});
 assert.equal(calls,1);
 a.clear();b.clear();
});
test('an ambiguous response leaves no reusable grant after restart',async()=>{
 const {make,store}=fixture();let calls=0;
 const first=make(async()=>{calls++;throw Error('test-private');});
 await first.accept(grant);
 await assert.rejects(first.refresh(),{code:'IBKR_REAUTHORIZATION_REQUIRED'});
 assert.match(await store.read(),/^claimed\./);
 const restart=make(async()=>{calls++;return grant;});await restart.recover();
 assert.equal(calls,1);await assert.rejects(restart.getToken());
 await restart.accept(grant);await restart.disconnect();
});
test('wrong key, corrupted envelope and invalid configuration block recovery before any exchange',async()=>{
 const {make,store}=fixture(),first=make();await first.accept(grant);first.clear();
 let calls=0;const renew=async()=>{calls++;return grant;};
 await assert.rejects(make(renew,randomBytes(32)).recover(),{code:'IBKR_VAULT_INVALID'});
 const original=await store.read();
 await store.swap(original,original.slice(0,18)+(original[18]==='A'?'B':'A')+original.slice(19));
 await assert.rejects(make(renew).recover(),{code:'IBKR_VAULT_INVALID'});
 assert.equal(calls,0);
 assert.equal(configuredVault({}),null);
 assert.throws(()=>configuredVault({IBKR_RECOVERY_URL:'private'}),{code:'IBKR_VAULT_CONFIG'});
 const settings={RENDER_SERVICE_ID:'srv-dc2fh66k1f9s73fr7n4g',IBKR_RECOVERY_URL:'redis://default:'+randomBytes(24).toString('hex')+'@red-000000000000:6379',IBKR_RECOVERY_KEY:randomBytes(32).toString('hex')};
 assert.ok(configuredVault(settings));
 assert.throws(()=>configuredVault({...settings,IBKR_PROBE_OWNER_SECRET:settings.IBKR_RECOVERY_KEY}),{code:'IBKR_VAULT_CONFIG'});
 assert.throws(()=>configuredVault({...settings,RENDER_SERVICE_ID:'unrelated'}),{code:'IBKR_VAULT_CONFIG'});
 for(const host of ['localhost','outside.invalid','red-123456789012.invalid','red-123456789012:6379/extra']){
  assert.throws(()=>privateStore('redis://default:'+randomBytes(24).toString('hex')+'@'+host+':6379'),{code:'IBKR_VAULT_CONFIG'});
 }
});
test('private cache usernames must be default or exactly the issued internal hostname',()=>{
 const host='red-123456789012',secret=randomBytes(32).toString('hex');
 const connectAs=user=>privateStore('redis://'+user+':'+secret+'@'+host+':6379');
 for(const user of [host,'default'])assert.ok(connectAs(user));
 for(const user of ['red-123456789013','admin','',host+'.example'])assert.throws(()=>connectAs(user),{code:'IBKR_VAULT_CONFIG'});
});
test('disconnect wins over an in-flight refresh and reports an unconfirmed erase',async()=>{
 const {make,store}=fixture();let done,started;
 const barrier=new Promise(r=>{started=r;});
 const manager=make(()=>new Promise(r=>{done=r;started();}));
 await manager.accept(grant);
 const pending=manager.refresh();await barrier;await manager.disconnect();done(grant);
 await assert.rejects(pending);assert.equal(await store.read(),null);
 await manager.accept(grant);store.erase=async()=>{throw Error('outage');};
 await assert.rejects(manager.disconnect());await assert.rejects(manager.getToken());
});
test('rejected broker access removes the recovery record and a cache loss never triggers replay',async()=>{
 const {make,store}=fixture();let calls=0;
 const m=make(async()=>{calls++;return grant;});
 await m.accept(grant);await m.reject();assert.equal(await store.read(),null);
 await m.accept(grant);await store.erase();
 await assert.rejects(m.refresh(),{code:'IBKR_VAULT_CHANGED'});assert.equal(calls,0);
});
