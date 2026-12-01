'use strict';
// Retry only explicit transient transport/HTTP failures. Evidence, identity and
// access rejections are terminal. A fresh clock check precedes every attempt.
const TRANSIENT=new Set(['GOOGLE_CHART_TRANSPORT_FAILED','GOOGLE_CHART_UPSTREAM_UNAVAILABLE',
 'NEWS_TRANSPORT_FAILED','NEWS_UPSTREAM_UNAVAILABLE']);
async function sourceRetry(work,{clock=()=>new Date(),deadline,sleep=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 for(let attempt=0;;attempt++){
  if(deadline&&clock().getTime()>=Date.parse(deadline))throw Error('OUTSIDE_PREOPEN_WINDOW');
  try{return await work()}
  catch(error){
   if(!TRANSIENT.has(error?.message)||attempt>=3)throw error;
   const delay=1000*2**attempt;
   if(deadline&&clock().getTime()+delay>=Date.parse(deadline))throw Error('OUTSIDE_PREOPEN_WINDOW');
   await sleep(delay);
  }
 }
}
module.exports={sourceRetry};
