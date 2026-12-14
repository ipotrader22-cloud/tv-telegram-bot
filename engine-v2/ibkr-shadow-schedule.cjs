'use strict';
const {DATE,measurePortfolio}=require('./ibkr-shadow-session.cjs');
const {collectionReceipt}=require('./ibkr-market-data.cjs');
const {localET}=require('./market-data-adapter.cjs');
const {session}=require('../scripts/swing-market-calendar');
const {fail,safeCode}=require('./ibkr-mcp-client.cjs');

// One Monday in December (EST). Times are also checked against the NYSE calendar.
const plan=[
 ...Array.from({length:8},(_,i)=>['history',480+i*10,600]),
 ['bell',570,65],['opening',571,225,10],['freshness',575,480],
 ['sources',590,520],['capture',600,225],['decision',604,480],['assessment',615,360]
].map(([phase,minute,duration,offset=0],slot)=>{
 const start=Date.parse(DATE+'T05:00:00Z')+(minute*60+offset)*1000;
 return {phase,slot,start,end:start+duration*1000,minute};
});
function due(at){
 if(at<plan[0].start||at>=plan.at(-1).end)return;
 const et=localET(new Date(at).toISOString());
 if(et.date!==DATE||!session(et.date).open)return;
 return plan.find(p=>at>=p.start&&at<p.end&&et.minute>=p.minute);
}
function sampleSummary(r){
 const options=r.es?.options??[],contracts=options.flatMap(o=>o.quoted);
 const daily=source=>{
  const d=r.aaplComparisons?.[source];
  return {matched:d?.matched??0,maxCloseBps:d?.maxCloseBps??null,maxVolumeRelative:d?.maxVolumeRelative??null};
 };
 return {daily:r.aaplDaily?.completedBars??0,minutes:r.aaplIntraday?.completedBars??0,
  opening:r.aaplIntraday?.openingPresent===true,aapl:r.aaplQuote?.classification??'UNKNOWN',
  fresh:r.aaplQuote?.fresh===true,es:r.es?.quote?.classification??'UNKNOWN',esComplete:r.es?.quote?.complete===true,
  esFresh:r.es?.quote?.fresh===true,chains:options.length,options:contracts.length,
  spreads:contracts.filter(q=>q.spreadValid).length,greeks:contracts.filter(q=>q.greeks).length,
  iv:contracts.filter(q=>q.impliedVolatility).length,realTime:contracts.filter(q=>q.classification==='REALTIME').length,
  google:daily('google'),yahoo:daily('yahoo')};
}
function createSchedule({store,collector,tokens,client,revision,now=Date.now,emit,portfolio=measurePortfolio}){
 const seen=new Set(),captured=new Map();
 let running=false,cancelled=false;
 async function tick(){
  const job=due(now());
  if(!job||running||cancelled||seen.has(job.slot)||collector.running())return;
  const {slot,phase,end}=job;
  running=true;
  const started=now(),initial=client.metrics();
  const receipt={slot,phase,revision,startedAt:new Date(started).toISOString(),status:'BLOCKED',orders:false,financialWriter:false,productionProvider:false};
  let report=true;
  function guard(){
   if(cancelled||now()>=end)fail('IBKR_SHADOW_WINDOW_CLOSED');
  }
  try{
   if(!tokens.status().expiresAt){
    report=false;
    if(!seen.has('auth'+slot)){emit('AUTH_REQUIRED',{phase,slot});seen.add('auth'+slot);}
    return;
   }
   seen.add(slot);
   if(!await store.claimTest(slot)){report=false;return;}
   guard();
   if(collector.running())fail('IBKR_COLLECTION_BUSY');
   emit('START',{phase,slot,revision});
   await tokens.getToken();
   guard();
   if(phase!=='history'){
    try{receipt.portfolio=await portfolio({phase,collector,guard,now,captured});}
    catch(e){
     receipt.portfolio={status:'BLOCKED',reason:safeCode(e)};
     if(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED','IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED'].includes(safeCode(e)))throw e;
    }
   }
   if(['history','freshness','sources','assessment'].includes(phase)){
    guard();
    if(phase==='history')await collector.start('batch',{batchIndex:slot+1,deadline:end});
    else await collector.start('smoke');
    const r=collector.status();
    emit('COLLECTION',collectionReceipt(r,tokens.status()));
    receipt.sample=sampleSummary(r);
    if(r.status!=='MEASURED')fail('IBKR_SHADOW_SAMPLE_BLOCKED');
   }
   guard();
   receipt.status=receipt.portfolio?.status??'MEASURED';
  }catch(e){receipt.reason=safeCode(e);}
  finally{
   running=false;
   if(phase==='assessment'||cancelled)captured.clear();
   if(report){
    receipt.durationMs=now()-started;
    const final=client.metrics();
    for(const key of ['requests','rateLimited','retries','sessionResets'])receipt[key]=final[key]-initial[key];
    receipt.renewals=tokens.status().renewals;
    emit('RESULT',receipt);
   }
  }
 }
 return {tick,running:()=>running,cancel:()=>{cancelled=true;captured.clear();}};
}
function startShadowSchedule({env,collector,tokens,client,store}){
 if(env.RENDER_SERVICE_ID!=='srv-dc2fh66k1f9s73fr7n4g'||!store||!/^[a-f0-9]{40}$/.test(env.RENDER_GIT_COMMIT??'')||Date.now()>=plan.at(-1).end)return;
 const emit=(kind,payload)=>console.info(kind==='COLLECTION'?'IBKR_MARKET_DATA_RECEIPT':'IBKR_SHADOW_'+kind,JSON.stringify(payload));
 const runner=createSchedule({store,collector,tokens,client,revision:env.RENDER_GIT_COMMIT,emit});
 const run=()=>{
  if(Date.now()>=plan.at(-1).end){clearInterval(timer);return;}
  runner.tick().catch(()=>console.warn('IBKR_SHADOW_TICK_BLOCKED'));
 };
 const timer=setInterval(run,3000);timer.unref();
 console.info('IBKR_SHADOW_ARMED',DATE,plan.length);
 run();
 return runner;
}
module.exports={plan,due,createSchedule,startShadowSchedule};
