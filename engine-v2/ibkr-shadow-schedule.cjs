'use strict';
const {DATE,measurePortfolio}=require('./ibkr-shadow-session.cjs');
const {collectionReceipt}=require('./ibkr-market-data.cjs');
const {fail,safeCode}=require('./ibkr-mcp-client.cjs');
const {recoverHistory}=require('./ibkr-history-recovery.cjs');
const {createWatchdog}=require('./ibkr-shadow-watchdog.cjs');
const {plan,due,PRIOR}=require('./ibkr-shadow-plan.cjs');
const {aggregateBatchReceipts}=require('./ibkr-coverage-batches.cjs');
const {runAudit,reasons,coverageSummary}=require('./ibkr-history-audit.cjs');
const {createProviderHealth}=require('./ibkr-provider-health.cjs');

// Check LAST across both chains at the final snapshot, before any long
// universe collection. No bid/ask or Greeks timestamp is inferred.
function optionEvidence(contracts){
 const cutoff=Math.max(...contracts.map(q=>Date.parse(q.observedAt)));
 const counts={};
 for(const q of contracts){
  const time=Date.parse(q.sourceTime);
  const reason=q.halted?'HALTED':q.classification!=='REALTIME'?'NOT_REALTIME':
   !q.complete?'INCOMPLETE':!Number.isFinite(time)||!Number.isFinite(cutoff)||time>Date.parse(q.observedAt)?'INVALID_TIME':
   !q.fresh?'STALE_AT_READ':cutoff-time>60000?'AGED_DURING_SAMPLE':'FRESH';
  counts[reason]=(counts[reason]??0)+1;
 }
 return counts;
}
function sampleSummary(r){
 const options=r.es?.options??[],contracts=options.flatMap(o=>o.quoted);
 const optionLast=optionEvidence(contracts);
 const daily=source=>{
  const d=r.aaplComparisons?.[source];
  return {matched:d?.matched??0,maxCloseBps:d?.maxCloseBps??null,maxVolumeRelative:d?.maxVolumeRelative??null};
 };
 return {daily:r.aaplDaily?.completedBars??0,minutes:r.aaplIntraday?.completedBars??0,
  opening:r.aaplIntraday?.openingPresent===true,aapl:r.aaplQuote?.classification??'UNKNOWN',
  fresh:r.aaplQuote?.fresh===true,es:r.es?.quote?.classification??'UNKNOWN',esComplete:r.es?.quote?.complete===true,
  esFresh:r.es?.quote?.fresh===true,chains:options.length,options:contracts.length,
  spreads:contracts.filter(q=>q.spreadValid).length,greeks:contracts.filter(q=>q.greeks).length,
  optionFresh:optionLast.FRESH??0,optionLast,
  iv:contracts.filter(q=>q.impliedVolatility).length,realTime:contracts.filter(q=>q.classification==='REALTIME').length,
  google:daily('google'),yahoo:daily('yahoo')};
}
function quoteSummary(q){
 const buckets={},missingReasons={};
 for(const r of q.rows){
  const key=['AUTH_REQUIRED','IBKR_UNAVAILABLE','HALTED','NOT_REALTIME','INCOMPLETE','STALE_OR_INVALID',
   'WRONG_SESSION','MARKET_CLOSED'].includes(r.reason)?r.reason:r.realTime?'FRESH':'OTHER';
  buckets[key]=(buckets[key]??0)+1;
  if(r.source==='UNAVAILABLE'){
   const cause=['HALTED','BAR_REJECTED','BAR_EXPIRED','CHART_FAILED','NOT_CHECKED'].includes(r.missingReason)?r.missingReason:'OTHER';
   missingReasons[cause]=(missingReasons[cause]??0)+1;
  }
 }
 const age=src=>Math.max(-1,...q.rows.filter(r=>r.source===src).map(r=>r.ageMs));
 return {status:q.status,requested:q.rows.length,ibkr:q.ibkr,google:q.google,missing:q.missing,
  maxLastAgeMs:age('IBKR_MCP'),maxBarAgeMs:age('GOOGLE_FINANCE_CHART_1M'),buckets,missingReasons};
}
function createSchedule({store,collector,tokens,client,equityQuotes,busy=()=>false,revision,now=Date.now,emit,portfolio=measurePortfolio}){
 const seen=new Set(),captured=new Map();
 let running=false,cancelled=false;
 async function tick(){
  const job=due(now());
  if(!job||running||cancelled||seen.has(job.slot)||collector.running()||equityQuotes?.running()||busy())return;
  const {slot,phase,end}=job,quotes=phase==='quotes'||phase==='close';
  running=true;
  const started=now(),initial=client.metrics();
  const receipt={slot,phase,revision,startedAt:new Date(started).toISOString(),status:'BLOCKED',orders:false,financialWriter:false,productionProvider:false};
  let report=true,claimed=false;
  function guard(){
   if(cancelled||now()>=end)fail('IBKR_SHADOW_WINDOW_CLOSED');
  }
  try{
   if(!tokens.status().expiresAt){
    if(!seen.has('auth'+slot)){emit('AUTH_REQUIRED',{phase,slot});seen.add('auth'+slot);}
    if(!quotes){report=false;return;}
   }
   seen.add(slot);
   if(!await store.claimTest(slot)){report=false;return;}
   claimed=true;
   guard();
   if(collector.running()||equityQuotes?.running()||busy())fail('IBKR_COLLECTION_BUSY');
   emit('START',{phase,slot,revision});
   if(quotes){
    const q=await equityQuotes.run({guard});
    guard();
    receipt.quotes=quoteSummary(q);
    receipt.status=q.missing?'DEGRADED':'MEASURED';
    return;
   }
   await tokens.getToken();
   if(phase==='audit'){
    receipt.audit=await runAudit({collector,client,guard,now,emit,revision});
    receipt.status='MEASURED';
    return;
   }
   guard();
   if(phase!=='history'){
    try{receipt.portfolio=await portfolio({phase,collector,guard,now,captured});}
    catch(e){
     receipt.portfolio={status:'BLOCKED',reason:safeCode(e)};
     if(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED','IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED'].includes(safeCode(e)))throw e;
    }
   }
   // Keep raw broker measurements independent. Then exercise the actual
   // fallback selector around the morning decision with a new basket read.
   if(phase==='capture'||phase==='decision'){
    guard();
    receipt.quotes=quoteSummary(await equityQuotes.run({guard}));
   }
   if(['history','freshness','sources','assessment'].includes(phase)){
    guard();
    if(phase==='history')await collector.start('batch',{batchIndex:slot+1,deadline:end});
    else await collector.start('smoke');
    const r=collector.status();
    emit('COLLECTION',collectionReceipt(r,tokens.status()));
    receipt.sample=sampleSummary(r);
    if(r.universe?.rows)receipt.dailyReasons=reasons(r.universe.rows);
    if(r.status!=='MEASURED')fail('IBKR_SHADOW_SAMPLE_BLOCKED');
    if(phase==='history'&&r.universe?.rows){
     receipt.recovery=await recoverHistory({rows:r.universe.rows,collector,client,now,guard,end});
     receipt.dailyCoverage=coverageSummary(r.universe,receipt.dailyReasons,receipt.recovery);
    }
   }
   guard();
   receipt.status=receipt.portfolio?.status??'MEASURED';
   if(receipt.status==='MEASURED'&&receipt.quotes?.missing)receipt.status='DEGRADED';
  }catch(e){receipt.reason=safeCode(e);}
  finally{
   // Keep access serialized until the completion marker has settled.
   if(phase==='assessment'||cancelled)captured.clear();
   if(report){
    receipt.durationMs=now()-started;
    const final=client.metrics();
    for(const key of ['requests','rateLimited','retries','sessionResets'])receipt[key]=final[key]-initial[key];
    receipt.renewals=tokens.status().renewals;
    emit('RESULT',receipt);
    if(claimed&&store.finishTest){
     try{if(!await store.finishTest(slot,receipt.status==='MEASURED'))throw Error();}
     catch{emit('ALERT',{gate:'MARKER',state:'UNCONFIRMED',slot});}
    }
   }
   running=false;
  }
 }
 return {tick,running:()=>running,cancel:()=>{cancelled=true;captured.clear();}};
}
function startShadowSchedule({env,collector,tokens,client,store,equityQuotes,busy}){
 if(env.RENDER_SERVICE_ID!=='srv-dc2fh66k1f9s73fr7n4g'||!store||!/^[a-f0-9]{40}$/.test(env.RENDER_GIT_COMMIT??''))return;
 const emit=(kind,payload)=>console.info(kind==='COLLECTION'?'IBKR_MARKET_DATA_RECEIPT':'IBKR_SHADOW_'+kind,JSON.stringify(payload));
 const health=createProviderHealth({tokens,emit});
 const batches=[];
 const runner=createSchedule({store,collector,tokens,client,equityQuotes,busy,revision:env.RENDER_GIT_COMMIT,
  emit:(kind,value)=>{
   emit(kind,value);
   if(kind==='RESULT')health.observe(value);
   if(kind==='COLLECTION'&&value.mode==='batch'){
    batches.push(value);
    if(batches.length===8){
     try{
      const totals=aggregateBatchReceipts(batches);
      if(totals.commit!==env.RENDER_GIT_COMMIT||totals.through!==PRIOR||totals.minuteThrough!==PRIOR)throw Error();
      emit('UNIVERSE',totals);
     }catch{emit('ALERT',{gate:'BATCH',state:'INVALID_SET'});}
    }
   }
  }});
 const watchdog=createWatchdog({store,emit});
 const run=()=>{
  health.check();
  watchdog.check().catch(()=>console.warn('IBKR_SHADOW_WATCHDOG_BLOCKED'));
  if(Date.now()>=plan.at(-1).end)return;
  runner.tick().catch(()=>console.warn('IBKR_SHADOW_TICK_BLOCKED'));
 };
 const timer=setInterval(run,3000);timer.unref();
 console.info('IBKR_SHADOW_MONITOR_STARTED');
 if(Date.now()<plan.at(-1).end)console.info('IBKR_SHADOW_ARMED',DATE,plan.length);
 run();
 return runner;
}
module.exports={plan,due,createSchedule,startShadowSchedule,sampleSummary,quoteSummary};
