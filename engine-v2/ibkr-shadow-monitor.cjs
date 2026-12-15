'use strict';
// Local observer only. No broker credentials, cookies, POSTs or trigger endpoint.
const {setTimeout:sleep}=require('node:timers/promises');
const {plan}=require('./ibkr-shadow-schedule.cjs');
const url='https://vixale-ibkr-auth-probe.onrender.com/health';
const observer='https://vixale-engine-v2-shadow-observer.onrender.com/health';
const minute=60000;
const windows={
 history:[plan[0].start-10*minute,plan[8].start-10*minute],
 market:[plan[8].start-10*minute,plan.at(-1).end+minute]
};
async function verify(revision,fetchFn=fetch){
 const res=await fetchFn(url,{redirect:'error',signal:AbortSignal.timeout(90000),cache:'no-store'});
 if(!res.ok){await res.body?.cancel();throw Error('HTTP_UNAVAILABLE');}
 const h=await res.json();
 return h.commit===revision&&h.ok===true&&h.mode==='read-only-market-data-staging'&&
  h.ownerConfigured===true&&h.persistentTokens===true&&h.orders===false&&
  h.financialWriter===false&&h.productionProvider===false;
}
async function observerReady(fetchFn){
 const r=await fetchFn(observer,{redirect:'error',signal:AbortSignal.timeout(90000),cache:'no-store'});
 if(!r.ok){await r.body?.cancel();return false;}
 const h=await r.json();
 return h.mode==='READ_ONLY'&&h.databaseConnected===true&&h.stagingPipeline?.enabled===false&&
  h.stagingPipeline?.pricePolicy==='GOOGLE_LATEST_1000_MODEL_V1';
}
async function monitor(window,revision,{now=Date.now,wait=sleep,fetchFn=fetch,emit=console.log}={}){
 if(!Object.hasOwn(windows,window)||!/^[0-9a-f]{40}$/.test(revision))throw Error('INVALID_MONITOR_ARGUMENTS');
 const [start,end]=windows[window];
 if(now()<start||now()>=end)throw Error('OUTSIDE_MONITOR_WINDOW');
 let failed=0;
 while(now()<end){
  let status='UNAVAILABLE';
  for(let i=0;i<3&&now()<end;i++){
   if(i)await wait(Math.min(15000,end-now()));
   if(now()>=end)break;
   try{status=await verify(revision,fetchFn)?'HEALTHY':'UNEXPECTED_CONFIGURATION';break;}
   catch{/* Only retry the public read, never send an action request. */}
  }
  emit(new Date(now()).toISOString(),status);
  if(status==='UNEXPECTED_CONFIGURATION')throw Error(status);
  if(status!=='HEALTHY')failed++;
  if(window==='market'&&now()<end){
   const ready=await observerReady(fetchFn).catch(()=>false);
   emit(new Date(now()).toISOString(),ready?'OBSERVER_READY':'OBSERVER_UNAVAILABLE');
   if(!ready)failed++;
  }
  await wait(Math.max(0,Math.min(6*minute,end-now())));
 }
 return {window,failed};
}
if(require.main===module)monitor(process.argv[2],process.argv[3]).then(r=>{
 console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
}).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={monitor,verify,windows};
