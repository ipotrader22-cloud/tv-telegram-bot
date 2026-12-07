'use strict';
const {DataError,fail,safeCode}=require('./ibkr-mcp-client.cjs');
// Memory only. A refresh response can rotate credentials; an ambiguous response
// must never be retried with the possibly consumed refresh token.
function createTokenManager({renew,now=Date.now,onChange=()=>{}}={}){
 let state=null,pending=null,timer=null,generation=0,last='AUTHORIZATION_REQUIRED',renewals=0;
 function clear(){generation++;state=null;clearTimeout(timer);timer=null;last='AUTHORIZATION_REQUIRED';onChange();}
 function schedule(){clearTimeout(timer);if(!state?.refresh)return;
  timer=setTimeout(()=>refresh().catch(()=>{}),Math.max(1000,state.expiresAt-now()-60000));timer.unref?.();}
 function install({access,refresh,expiresIn,client}){
  if(typeof access!=='string'||!access||!Number.isFinite(expiresIn)||expiresIn<=60||expiresIn>86400||typeof client!=='string'||!client)fail('IBKR_TOKEN_INVALID');
  generation++;state={access,refresh:refresh||null,client,expiresAt:now()+expiresIn*1000};last='AUTHORIZED';schedule();onChange();
 }
 async function refresh(){
  if(pending)return pending;
  if(!state?.refresh)fail('IBKR_REAUTHORIZATION_REQUIRED',401);
  const old=state,epoch=generation;
  pending=(async()=>{try{
   const next=await renew({client:old.client,refresh:old.refresh});
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   install({...next,refresh:next.refresh||old.refresh,client:old.client});renewals++;last='REFRESH_SUCCEEDED';
  }catch(e){if(epoch===generation){clear();last='REFRESH_FAILED_REAUTHORIZE';}throw new DataError('IBKR_REAUTHORIZATION_REQUIRED',401);}
  finally{pending=null;}})();return pending;
 }
 async function getToken(){if(!state)fail('IBKR_AUTH_REQUIRED',401);if(state.expiresAt-now()<=60000)await refresh();if(!state||state.expiresAt<=now())fail('IBKR_AUTH_REQUIRED',401);return state.access;}
 return {install,refresh,getToken,clear,reject:()=>{clear();last='SERVER_REJECTED_REAUTHORIZE';},status:()=>({state:last,refreshTokenReceived:!!state?.refresh,expiresAt:state?new Date(state.expiresAt).toISOString():null,renewals,persistentTokens:false,restartRecovery:'INTERACTIVE_REAUTHORIZATION_REQUIRED'})};
}
module.exports={createTokenManager};
