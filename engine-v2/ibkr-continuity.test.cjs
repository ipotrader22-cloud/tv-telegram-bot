'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const {createTokenManager}=require('./ibkr-token-manager.cjs');
const {createVault}=require('./ibkr-refresh-vault.cjs');
const {DataError}=require('./ibkr-mcp-client.cjs');
const grant={access:'private-access',refresh:'private-refresh',client:'private-client',expiresIn:600};
const next={...grant,access:'private-next',refresh:'private-new'};
const outage=()=>new DataError('IBKR_VAULT_UNAVAILABLE');
const dns=()=>new TypeError('private-details',{cause:{code:'EAI_AGAIN'}});
function fixture(){
 let value=null;
 const events=[],audit=e=>events.push(e),key=randomBytes(32),wait=async()=>{};
 const store={read:async()=>value,swap:async(a,b)=>{if(value!==a)return false;value=b;return true;},erase:async()=>{value=null;}};
 const vault=createVault({store,key,audit,wait});
 const manager=renew=>createTokenManager({renew,vault,wait,audit});
 return {manager,vault,store,key,events};
}
test('preconnect failures retry within a single claim and share the result with readers',async()=>{
 const {manager,events}=fixture();let n=0;
 const m=manager(async()=>{if(++n<3)throw dns();return next;});
 await m.accept(grant);
 const [,access]=await Promise.all([m.refresh(),m.getToken()]);
 assert.equal(access,next.access);assert.equal(n,3);assert.equal(m.status().renewals,1);
 assert.equal(events.filter(e=>e==='CLAIMED').length,1);
 assert.equal(events.filter(e=>e.action==='RETRY').length,2);
 assert.doesNotMatch(JSON.stringify([events,m.status()]),/private-/);await m.disconnect();
});
test('preconnect retry is bounded and cancelled by disconnect',async()=>{
 let n=0;
 const {manager}=fixture(),m=manager(async()=>{n++;throw dns();});
 await m.accept(grant);await assert.rejects(m.refresh());assert.equal(n,3);
 assert.equal(m.status().renewalFailure.reason,'CONNECT_FAILED');await m.disconnect();
 let sends=0;
 const other=createTokenManager({renew:async()=>{sends++;throw dns();},wait:async()=>other.disconnect()});
 other.install(grant);await assert.rejects(other.refresh());assert.equal(sends,1);
 assert.equal(other.status().expiresAt,null);
});
test('invalid grants, HTTP errors, timeouts and ambiguous transport failures are never replayed',async()=>{
 for(const [err,reason] of [
  [new DataError('IBKR_OAUTH_INVALID_GRANT'),'IBKR_OAUTH_INVALID_GRANT'],
  [new DataError('IBKR_HTTP_403'),'IBKR_HTTP_403'],
  [new DataError('IBKR_HTTP_429'),'IBKR_HTTP_429'],[new DataError('IBKR_HTTP_503'),'SERVER_ERROR'],
  [new DataError('UNEXPECTED_TOKEN_SCOPE'),'UNEXPECTED_TOKEN_SCOPE'],
  [Object.assign(Error('private-timeout'),{name:'TimeoutError'}),'TIMEOUT'],
  [new TypeError('private-reset',{cause:{code:'ECONNRESET'}}),'UNKNOWN_OUTCOME'],
  [new DataError('private-error'),'UNKNOWN_OUTCOME']]){
  let count=0;const {manager,store,events}=fixture();
  const m=manager(async()=>{count++;throw err;});await m.accept(grant);
  await assert.rejects(m.refresh(),{code:'IBKR_REAUTHORIZATION_REQUIRED'});
  assert.equal(m.status().renewalFailure.reason,reason);
  assert.equal(m.status().renewalFailure.phase,'EXCHANGE');
  assert.match(await store.read(),/^claimed\./);
  await manager(async()=>{count++;return grant;}).recover();
  assert.equal(count,1);assert.ok(events.includes('UNFINISHED_CLAIM'));
  assert.doesNotMatch(JSON.stringify([m.status(),events]),/private-/);
 }
});
test('lost claim and commit acknowledgements reconcile exact ciphertext without duplicate exchange',async()=>{
 for(const phase of ['claim','commit'])for(const afterWrite of [true,false]){
  const {manager,store,events}=fixture();let calls=0,broken=false;
  const m=manager(async()=>{calls++;return next;});await m.accept(grant);
  const swap=store.swap;
  store.swap=async (from,to)=>{
   if(!broken&&to.startsWith(phase==='claim'?'claimed.':'v1.')){
    broken=true;
    if(afterWrite)await swap(from,to);
    throw outage();
   }
   return swap(from,to);
  };
  await m.refresh();assert.equal(calls,1);assert.equal(await m.getToken(),next.access);
  assert.ok(events.includes(afterWrite?'WRITE_CONFIRMED':'WRITE_RETRY'));
  assert.match(await store.read(),/^v1\./);m.clear();
  const restart=manager(async input=>{assert.equal(input.refresh,next.refresh);return grant;});
  await restart.recover();await restart.disconnect();
 }
});
test('ambiguous cache write cannot replace a different claimant or resurrect a cleared grant',async()=>{
 const {manager,store}=fixture();let count=0;
 const m=manager(async()=>{count++;return next;});await m.accept(grant);
 const swap=store.swap;
 store.swap=async(from,to)=>{
  if(to.startsWith('v1.')){await store.erase();throw outage();}
  return swap(from,to);
 };
 await assert.rejects(m.refresh(),{code:'IBKR_VAULT_CHANGED'});
 assert.equal(count,1);assert.equal(await store.read(),null);assert.equal(m.status().renewalFailure.phase,'COMMIT');
});
test('rolling restart waits for a newly committed envelope and recovers despite one failed read',async()=>{
 const {vault,manager,store,key}=fixture();await manager().accept(grant);
 const claim=await vault.claim(false);let waited=0;
 const read=store.read;let attempts=0;
 store.read=async()=>{if(!attempts++)throw outage();return read();};
 const replacement=createVault({store,key,wait:async delay=>{
  if(delay===500){waited++;await vault.commit(claim.ticket,next);}
 }});
 const m=createTokenManager({vault:replacement,renew:async input=>{assert.equal(input.refresh,next.refresh);return grant;}});
 await m.recover();assert.equal(waited,1);assert.equal(m.status().renewals,1);await m.disconnect();
});
test('late 401 for retired access cannot erase newly rotated credentials',async()=>{
 const {manager,store}=fixture();let release;
 const m=manager(()=>new Promise(r=>{release=r;}));await m.accept(grant);
 const rotating=m.refresh();await new Promise(setImmediate);
 const rejection=m.reject(grant.access);release(next);await Promise.all([rotating,rejection]);
 assert.equal(await m.getToken(),next.access);assert.match(await store.read(),/^v1\./);
 await m.reject(next.access);assert.equal(await store.read(),null);await assert.rejects(m.getToken());
});
test('automatic timer renews ahead of expiry without any incoming market requests',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 let time=0,calls=0;
 const m=createTokenManager({now:()=>time,renew:async()=>{calls++;return next;}});
 m.install(grant);time=509999;t.mock.timers.tick(time);assert.equal(calls,0);
 time++;t.mock.timers.tick(1);await new Promise(setImmediate);
 assert.equal(m.status().renewals,1);assert.equal(await m.getToken(),next.access);m.clear();
});

test('slow healthy rotation during restart is distinct from an abandoned claim',async()=>{
 const {manager,vault,store,key}=fixture();
 await manager().accept(grant);
 const claim=await vault.claim(false);
 let elapsed=0,calls=0;
 const replacement=createVault({store,key,wait:async delay=>{
  elapsed+=delay;
  if(elapsed>=18000)await vault.commit(claim.ticket,next);
 }});
 const restarted=createTokenManager({vault:replacement,renew:async current=>{
  assert.equal(current.refresh,next.refresh);calls++;return grant;
 }});
 await restarted.recover();
 assert.equal(calls,1);assert.ok(elapsed<=25000);
 await restarted.disconnect();
});
