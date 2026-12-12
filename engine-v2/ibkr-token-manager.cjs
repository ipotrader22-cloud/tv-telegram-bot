'use strict';
const {DataError,fail,safeCode}=require('./ibkr-mcp-client.cjs');
// Access tokens stay in memory. A refresh response can rotate credentials; an ambiguous response
// must never be retried with the possibly consumed refresh token.
function createTokenManager({renew,now=Date.now,onChange=()=>{},vault=null}={}){
 let state=null,pending=null,timer=null,generation=0,last='AUTHORIZATION_REQUIRED',renewals=0;
 function clear(){generation++;state=null;clearTimeout(timer);timer=null;last='AUTHORIZATION_REQUIRED';onChange();}
 function schedule(){clearTimeout(timer);if(!state?.refresh)return;
  timer=setTimeout(()=>refresh().catch(()=>{}),Math.max(1000,state.expiresAt-now()-60000));timer.unref?.();}
 function install({access,refresh,expiresIn,client}){
  if(typeof access!=='string'||!access||!Number.isFinite(expiresIn)||expiresIn<=60||expiresIn>86400||typeof client!=='string'||!client)fail('IBKR_TOKEN_INVALID');
  generation++;state={access,refresh:refresh||null,client,expiresAt:now()+expiresIn*1000};last='AUTHORIZED';schedule();onChange();
 }
 async function accept(grant){
  const epoch=generation;
  if(vault){
   if(!grant.refresh)fail('IBKR_REAUTHORIZATION_REQUIRED',401);
   await vault.save(grant);
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
  }
  install(grant);
 }
 async function exchange(startup){
  if(pending)return pending;
  if(!startup&&!state?.refresh)fail('IBKR_REAUTHORIZATION_REQUIRED',401);
  const old=state,epoch=generation;
  pending=(async()=>{try{
   const claim=vault?await vault.claim(startup):null;
   if(startup&&!claim)return;
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   const {client,refresh}=claim?claim.grant:old;
   const next=await renew({client,refresh});
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   const rotated={...next,refresh:next.refresh||refresh,client};
   if(vault)await vault.commit(claim.ticket,rotated);
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   install(rotated);renewals++;last='REFRESH_SUCCEEDED';
  }catch(e){
   if(epoch===generation){clear();last='REFRESH_FAILED_REAUTHORIZE';}
   if(e instanceof DataError&&safeCode(e).startsWith('IBKR_VAULT_'))throw e;
   throw new DataError('IBKR_REAUTHORIZATION_REQUIRED',401);
  }
  finally{pending=null;}})();return pending;
 }
 function refresh(){return exchange(false);}
 async function recover(){if(vault&&!state)await exchange(true);}
 async function disconnect(){clear();if(vault)await vault.disconnect();}
 function reject(){clear();last='SERVER_REJECTED_REAUTHORIZE';return vault?.reject();}
 async function getToken(){if(!state)fail('IBKR_AUTH_REQUIRED',401);if(state.expiresAt-now()<=60000)await refresh();if(!state||state.expiresAt<=now())fail('IBKR_AUTH_REQUIRED',401);return state.access;}
 return {install,accept,recover,disconnect,refresh,getToken,clear,reject,status:()=>({
  state:last,refreshTokenReceived:!!state?.refresh,expiresAt:state?new Date(state.expiresAt).toISOString():null,renewals,
  persistentTokens:!!vault,restartRecovery:vault?'ENCRYPTED_PRIVATE_CACHE':'INTERACTIVE_REAUTHORIZATION_REQUIRED'
 })};
}
module.exports={createTokenManager};
