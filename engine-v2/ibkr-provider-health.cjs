'use strict';
// Internal log channel only. Never publish broker or portfolio state on /health.
function createProviderHealth({tokens,emit,now=Date.now}){
 const states=new Map();
 let lastPulse=-Infinity;
 function transition(gate,state){
  const previous=states.get(gate);
  if(previous===state)return;
  states.set(gate,state);
  if(state!=='OK'||previous)emit('ALERT',{gate,state});
 }
 function check(){
  const a=tokens.status(),time=now();
  const state=!a.expiresAt?'AUTH_REQUIRED':Date.parse(a.expiresAt)>time&&a.refreshTokenReceived?'OK':'RENEWAL_UNAVAILABLE';
  transition('AUTH',state);
  if(time-lastPulse>=300000){
   emit('HEALTH',{auth:state,renewals:a.renewals});
   lastPulse=time;
  }
 }
 function observe(result){
  check();
  const q=result.quotes;
  const gate=result.phase==='history'?'BATCH':result.phase==='audit'?'AUDIT':q||result.phase==='quotes'||result.phase==='close'?'QUOTES':'SAMPLE';
  if(result.status==='BLOCKED'||result.status==='REVIEW_PENDING'){
   transition(gate,result.status);
   return;
  }
  transition(gate,q?.missing?'MISSING':q&&result.phase!=='close'&&q.ibkr===0?'ALL_FALLBACK':'OK');
  if(result.sample){
   const s=result.sample;
   transition('HISTORY',s.daily<210||!s.minutes?'INCOMPLETE':'OK');
   if(result.phase!=='history')transition('DERIVATIVES',s.es!=='REALTIME'||!s.esComplete||!s.esFresh||!s.options||
    s.spreads<s.options||s.greeks<s.options||s.iv<s.options||s.optionFresh<s.options?'INCOMPLETE':'OK');
  }
 }
 return {check,observe};
}
module.exports={createProviderHealth};
