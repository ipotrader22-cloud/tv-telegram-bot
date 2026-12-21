'use strict';
const {audit,plan}=require('./ibkr-shadow-plan.cjs');
const observer='https://vixale-engine-v2-shadow-observer.onrender.com/health';
// Reconcile expired windows even after a restart. Never claim or replay work.
function createWatchdog({store,emit,now=Date.now,fetchFn=fetch}){
 const jobs=[audit,...plan];
 const last=plan.at(-1).end;
 let cursor=0,busy=false,nextRead=0,storeDown=false,nextObserver=plan[8].start-5*60000,observerDown=false;
 async function check(){
  const at=now();
  if(busy||at>last+86400000)return;
  busy=true;
  try{
   if(at>=nextObserver&&at<last){
    nextObserver=at+10*60000;
    let ok=false;
    try{
     const res=await fetchFn(observer,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(75000)});
     if(res.ok){
      const h=await res.json();
      ok=h.mode==='READ_ONLY'&&h.databaseConnected===true&&h.stagingPipeline?.enabled===false&&
       h.stagingPipeline.pricePolicy==='GOOGLE_LATEST_1000_MODEL_V1';
     }else await res.body?.cancel();
    }catch{}
    if(ok===observerDown)emit('ALERT',{gate:'OBSERVER',state:ok?'OK':'UNAVAILABLE'});
    observerDown=!ok;
   }
   if(at<nextRead)return;
   while(cursor<jobs.length&&at>=jobs[cursor].end+30000){
    const {slot,phase}=jobs[cursor];
    let value;
    try{value=await store.testState(slot);}
    catch{
     if(!storeDown)emit('ALERT',{gate:'MARKER',state:'UNAVAILABLE'});
     storeDown=true;nextRead=at+60000;return;
    }
    if(storeDown)emit('ALERT',{gate:'MARKER',state:'OK'});
    storeDown=false;
    if(value!=='2')emit('ALERT',{gate:'SLOT',phase,slot,
     state:value==='3'?'EXCEPTION':value==='1'?'UNFINISHED':'MISSING'});
    cursor++;
   }
  }finally{busy=false;}
 }
 return {check};
}
module.exports={createWatchdog};
