'use strict';
const {DataError,fail,safeCode}=require('./ibkr-mcp-client.cjs');
// Access tokens stay in memory. A refresh response can rotate credentials; an ambiguous response
// must never be retried with the possibly consumed refresh token.
const renewalFailures=new Set(['IBKR_VAULT_CHANGED','IBKR_VAULT_INVALID','IBKR_VAULT_UNAVAILABLE',
 'UNEXPECTED_TOKEN_SCOPE','INVALID_TOKEN_RESPONSE','INVALID_TOKEN_EXPIRY','IBKR_TOKEN_INVALID',
 'IBKR_HTTP_400','IBKR_HTTP_401','IBKR_HTTP_403','IBKR_HTTP_429','IBKR_OAUTH_INVALID_GRANT',
 'IBKR_OAUTH_INVALID_CLIENT','IBKR_OAUTH_INVALID_SCOPE','IBKR_JSON_INVALID','IBKR_RESPONSE_TOO_LARGE']);
function failureReason(error){
 const code=safeCode(error);
 if(renewalFailures.has(code))return code;
 if(/^IBKR_HTTP_5\d\d$/.test(code))return 'SERVER_ERROR';
 if(error?.name==='TimeoutError')return 'TIMEOUT';
 if(error instanceof TypeError&&['EAI_AGAIN','ENOTFOUND','ECONNREFUSED','UND_ERR_CONNECT_TIMEOUT'].includes(error.cause?.code))return 'CONNECT_FAILED';
 return 'UNKNOWN_OUTCOME';
}
function createTokenManager({renew,now=Date.now,onChange=()=>{},vault=null,audit=()=>{},wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 let state=null,pending=null,timer=null,generation=0,last='AUTHORIZATION_REQUIRED',renewals=0,diagnostic=null;
 function clear(){generation++;state=null;clearTimeout(timer);timer=null;last='AUTHORIZATION_REQUIRED';onChange();}
 function schedule(){clearTimeout(timer);if(!state?.refresh)return;
  timer=setTimeout(()=>refresh().catch(()=>{}),Math.max(1000,state.expiresAt-now()-state.lead));timer.unref?.();}
 function install({access,refresh,expiresIn,client}){
  if(typeof access!=='string'||!access||!Number.isFinite(expiresIn)||expiresIn<=60||expiresIn>86400||typeof client!=='string'||!client)fail('IBKR_TOKEN_INVALID');
  generation++;state={access,refresh:refresh||null,client,expiresAt:now()+expiresIn*1000,lead:expiresIn>=300?90000:60000};
  diagnostic=null;last='AUTHORIZED';schedule();onChange();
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
  let phase='CLAIM',attempts=0;
  pending=(async()=>{try{
   const claim=vault?await vault.claim(startup):null;
   if(startup&&!claim)return;
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   const {client,refresh}=claim?claim.grant:old;
   phase='EXCHANGE';
   let next;
   for(;;){
    if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
    attempts++;
    try{next=await renew({client,refresh});break;}
    catch(e){
     // Only connection establishment failures prove the POST never reached
     // the server. A timeout, reset, 429, 5xx or invalid reply may have rotated it.
     if(failureReason(e)!=='CONNECT_FAILED'||attempts>=3)throw e;
     audit({phase,reason:'CONNECT_FAILED',attempts,startup,action:'RETRY'});
     await wait(1000*2**(attempts-1));
    }
   }
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   const rotated={...next,refresh:next.refresh||refresh,client};
   phase='COMMIT';
   if(vault)await vault.commit(claim.ticket,rotated);
   if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
   install(rotated);renewals++;last='REFRESH_SUCCEEDED';
  }catch(e){
   if(epoch===generation){
    clear();last='REFRESH_FAILED_REAUTHORIZE';
    diagnostic={phase,reason:failureReason(e),attempts,startup,action:'REAUTHORIZE'};
    audit(diagnostic);
   }
   if(e instanceof DataError&&safeCode(e).startsWith('IBKR_VAULT_'))throw e;
   throw new DataError('IBKR_REAUTHORIZATION_REQUIRED',401);
  }
  })();
  try{return await pending;}finally{pending=null;}
 }
 function refresh(){return exchange(false);}
 async function recover(){if(vault&&!state)await exchange(true);}
 async function disconnect(){clear();diagnostic=null;if(vault)await vault.disconnect();}
 async function reject(presented){
  if(presented&&pending)await pending.catch(()=>{});
  if(presented&&presented!==state?.access)return;
  clear();last='SERVER_REJECTED_REAUTHORIZE';await vault?.reject();
 }
 async function getToken(){
  if(pending)await pending;
  if(!state)fail('IBKR_AUTH_REQUIRED',401);
  if(state.expiresAt-now()<=state.lead)await refresh();
  if(!state||state.expiresAt<=now())fail('IBKR_AUTH_REQUIRED',401);return state.access;
 }
 return {install,accept,recover,disconnect,refresh,getToken,clear,reject,status:()=>({
  state:last,refreshTokenReceived:!!state?.refresh,expiresAt:state?new Date(state.expiresAt).toISOString():null,renewals,
  persistentTokens:!!vault,restartRecovery:vault?'ENCRYPTED_PRIVATE_CACHE':'INTERACTIVE_REAUTHORIZATION_REQUIRED',
  renewalFailure:diagnostic?{...diagnostic}:null
 })};
}
module.exports={createTokenManager};
