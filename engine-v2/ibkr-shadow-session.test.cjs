'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {history,quote,collectionReceipt}=require('./ibkr-market-data.cjs');
const {plan,due,createSchedule,startShadowSchedule}=require('./ibkr-shadow-schedule.cjs');
const {measurePortfolio,targets,DATE,differences}=require('./ibkr-shadow-session.cjs');
const {privateStore}=require('./ibkr-private-store.cjs');
const {aggregateBatchReceipts}=require('./ibkr-coverage-batches.cjs');
function minutes(day,count,open='14:30'){
 return Array.from({length:count},(_,i)=>new Date(Date.parse(day+'T'+open+':00Z')+i*60000).toISOString());
}
const priorDay=minutes('2026-12-31',390),tradingDay=minutes(DATE,31);
function bars(time,at=DATE+'T15:00:00Z'){
 const raw={time,source:'Last',chart_step:60};
 for(const k of ['open','close','high','low','volume'])raw[k]=time.map(()=>100);
 return history(raw,{step:'ONE_MIN',ticker:'AAPL',contractId:265598,at});
}
test('Monday 10:00 selects exactly the 30 completed same-day minutes, keeping daily history separate',()=>{
 const h=bars([...priorDay,...tradingDay]);
 assert.equal(h.through,DATE);assert.equal(h.completedBars,30);assert.equal(h.openingPresent,true);
 assert.equal(h.incompleteExcluded,1);assert.equal(h.status,'PASS');assert.equal(h.engineReady,false);
 assert.deepEqual(h.rows.map(b=>b.start),tradingDay.slice(0,30));
 const r=collectionReceipt({startedAt:DATE+'T15:00:00Z',through:'2026-12-31',aaplIntraday:h},{});
 assert.equal(r.minuteThrough,DATE);assert.equal(r.through,'2026-12-31');
 const old=bars(priorDay);assert.equal(old.status,'INCOMPLETE');assert.equal(old.missingCount,30);assert.equal(old.completedBars,0);
});
test('first minute pending, missing opening and gaps cannot pass as live continuity',()=>{
 const raw=[...priorDay,...tradingDay];
 const pending=bars(raw,DATE+'T14:30:59.999Z');
 assert.equal(pending.status,'PENDING');assert.equal(pending.openingPresent,false);assert.equal(pending.completedBars,0);
 assert.equal(bars(raw,DATE+'T14:31:00Z').completedBars,1);
 assert.deepEqual(bars(tradingDay.slice(1)).missing,[570]);
 assert.deepEqual(bars(tradingDay.filter((_,i)=>i!==14)).missing,[584]);
 assert.equal(bars(raw,DATE+'T14:29:59Z').through,'2026-12-31');
 assert.equal(bars(priorDay,'2026-12-31T22:15:00Z').through,'2026-12-31');
});
test('DST and early close use actual exchange boundaries',()=>{
 const july=bars(minutes('2026-07-06',30,'13:30'),'2026-07-06T14:00:00Z');
 assert.equal(july.status,'PASS');assert.equal(july.completedBars,30);
 const half=minutes('2026-11-27',210);
 assert.equal(bars(half,'2026-11-27T17:59:58Z').completedBars,209);
 assert.equal(bars(half,'2026-11-27T18:00:00Z').completedBars,210);
});
test('cannot pool premarket and regular session receipts',()=>{
 const receipts=structuredClone(require('../docs/releases/ibkr-batches-2026-12-11.json'));
 assert.equal(aggregateBatchReceipts(receipts).universe.attempted,518);
 receipts[2].minuteThrough=DATE;assert.throws(()=>aggregateBatchReceipts(receipts));
});
const held=['AAPL','MSFT','NVDA','GOOG','AMZN','TSLA'];
function snapshot(review=false){
 return {epoch:'2026-10-19',price_policy:'GOOGLE_LATEST_1000_MODEL_V1',snapshot_date:review?DATE:'2026-12-31',
  active_count:held.length,active_portfolio:held.map(ticker=>({ticker})),candidates:['DIS','META','PG','LYV','AMT'].map(ticker=>({ticker})),
  research_session_date:'2026-12-31',decision_at:DATE+'T15:01:00Z',
  quote_times:[...held,'META','PG','LYV','AMT'].map(ticker=>({ticker,provider:'GOOGLEFINANCE',price:100,timestamp:DATE+'T14:58:12Z'}))};
}
const collector={
 equityId:async()=>265598,
 equityQuote:async()=>quote({'top-status':{status:'REALTIME'},'bid-ask':{bid:99,ask:101},
  last:{price:100,ts:Date.parse(DATE+'T14:59:55Z')/1000}},{at:DATE+'T15:00:00Z'}),
 minute:async()=>bars(tradingDay)
};
test('holdings and candidates come from the validated observer, no stale or foreign substitution',()=>{
 assert.equal(targets(snapshot(),false).tickers.length,11);
 const changed=snapshot();
 changed.active_portfolio.pop();changed.active_count--;
 assert.throws(()=>targets(changed,false));
 changed.candidates.pop();
 assert.throws(()=>targets(changed,false));
 const fewer=snapshot();fewer.candidates.pop();
 assert.throws(()=>targets(fewer,false));
 // Post-review positions can differ from the Dec 31 basket.
 const current=snapshot(true);current.active_portfolio.pop();current.active_count--;
 assert.equal(targets(current,true).held.length,5);
 for(const change of [s=>s.snapshot_date='2026-12-10',s=>s.active_portfolio[1].ticker='AAPL',s=>s.price_policy='other',s=>s.active_portfolio[1].ticker='FAKE']){
  const s=snapshot();change(s);assert.throws(()=>targets(s,false));
 }
 for(const change of [s=>s.research_session_date=DATE,s=>s.quote_times[0].price=0,s=>s.quote_times[0].timestamp=DATE+'T13:59:00Z',s=>s.decision_at=DATE+'T15:05:01Z']){
  const s=snapshot(true);change(s);assert.throws(()=>targets(s,true));
 }
});
test('fresh quotes require current regular-session LAST, real-time status, valid spread and no halt',async()=>{
 for(const patch of [{},{classification:'FROZEN'},{halted:true},{complete:false},{fresh:false},{sourceTime:priorDay[0]}]){
  const r=await measurePortfolio({phase:'freshness',collector:{...collector,equityQuote:async()=>({...await collector.equityQuote(),...patch})},fetchFn:async()=>Response.json(snapshot())});
  assert.equal(r.held.requested,6);assert.equal(r.held.freshRealTime,Object.keys(patch).length?0:6);
  assert.equal(r.exactOpen,6);assert.equal(r.continuous,6);assert.equal(r.positiveVolume,6);
 }
});
test('review matches original reference timestamps and reports pending before publication',async()=>{
 const captured=new Map();
 await measurePortfolio({phase:'capture',collector,captured,fetchFn:async()=>Response.json(snapshot())});
 const get=review=>measurePortfolio({phase:'assessment',collector,captured,fetchFn:async()=>Response.json(snapshot(review)),now:()=>Date.parse(DATE+'T15:15:00Z')});
 assert.equal((await get(false)).status,'REVIEW_PENDING');
 const r=await get(true);assert.equal(r.decisionMinuteMatches,10);assert.equal(r.insideMinuteRange,10);assert.equal(r.maxDecisionCloseBps,0);
 assert.equal(r.captureMatches,10);assert.equal(r.maxCaptureBps,0);assert.equal(r.maxTimeDifferenceMs,103000);
 assert.doesNotMatch(JSON.stringify(r),/AAPL|GOOG|timestamp|price_policy/);
});
test('minute comparisons use matching timestamps and keep provider failures distinct',async()=>{
 const b=bars(tradingDay).rows;
 const d=differences(new Map(b.map(r=>[Date.parse(r.start),r])),[...b,{...b[0],start:priorDay[0]}]);
 assert.equal(d.matched,30);assert.equal(d.openBps,0);assert.throws(()=>differences(new Map(),[b[0],b[0]]));
 const fetchFn=async url=>{
  if(url.includes('onrender.com'))return Response.json(snapshot());
  if(url.includes('yahoo.com')){
   const symbol=new URL(url).pathname.split('/').pop();
   return Response.json({chart:{result:[{meta:{symbol,dataGranularity:'1m'},timestamp:[Date.parse(tradingDay[0])/1000],indicators:{quote:[{open:[100],close:[101]}]}}]}});
  }
  throw Error('unavailable');
 };
 const r=await measurePortfolio({phase:'sources',collector,fetchFn});
 assert.equal(r.google.symbols,0);assert.equal(r.yahoo.symbols,6);assert.equal(r.yahoo.minutes,6);assert.equal(r.yahoo.openings,6);
});
test('schedule is bounded to Monday, no make-up outside windows or user-specified slots',()=>{
 assert.equal(plan.length,54);
 for(const [i,p] of plan.entries()){
  assert.equal(due(p.start).slot,i);assert.equal(due(p.end-1).slot,i);
  assert.equal(due(p.start+86400000),undefined);
 }
 assert.equal(due(plan[0].start-1),undefined);
 assert.equal(plan.filter(p=>p.phase==='quotes').length,38);
 assert.equal(plan.at(-1).phase,'close');
 assert.ok(plan.every((p,i)=>!i||p.start>=plan[i-1].end));assert.equal(due(plan.at(-1).end),undefined);
 assert.equal(due(Date.parse(DATE+'T14:29:59Z')),undefined);
 assert.equal(startShadowSchedule({env:{RENDER_SERVICE_ID:'other'},store:{}}),undefined);
 const store=privateStore('redis://default:'+'x'.repeat(32)+'@red-123456789012:6379');
 assert.throws(()=>store.claimTest(-1));assert.throws(()=>store.claimTest('0'));assert.throws(()=>store.claimTest(55));
});
function fixture(){
 const got=[],markers=new Set(),calls=[],metrics=()=>({requests:0,retries:0,sessionResets:0,rateLimited:0});
 let time=plan[0].start,auth=true;
 const deps={now:()=>time,revision:'a'.repeat(40),emit:(kind,x)=>got.push([kind,x]),
  collector:{running:()=>false,start:async(mode,opts)=>calls.push([mode,opts?.batchIndex]),status:()=>({status:'MEASURED'})},
  client:{metrics},tokens:{getToken:async()=>{},status:()=>({expiresAt:auth?'set':null,renewals:2})},
  equityQuotes:{running:()=>false,run:async()=>({status:'REALTIME',ibkr:1,google:0,missing:0,rows:[{source:'IBKR_MCP',realTime:true,ageMs:0}]})},
  portfolio:async({phase})=>({status:'MEASURED',phase}),
  store:{claimTest:async i=>{if(markers.has(i))return false;markers.add(i);return true;}}};
 return {deps,got,markers,calls,setTime:t=>time=t,setAuth:a=>auth=a};
}
test('full rehearsal visits eight distinct batches and all market stages once across restarts',async()=>{
 const f=fixture(),runner=createSchedule(f.deps);
 for(const job of plan){
  f.setTime(job.start);await Promise.all([runner.tick(),runner.tick()]);await createSchedule(f.deps).tick();
 }
 assert.deepEqual(f.calls.slice(0,8).map(c=>c[1]),[1,2,3,4,5,6,7,8]);
 assert.deepEqual(f.got.filter(([k])=>k==='RESULT').map(([,v])=>v.phase),plan.map(p=>p.phase));
 assert.equal(f.calls.filter(c=>c[0]==='smoke').length,3);
 assert.equal(f.got.filter(([k,r])=>k==='RESULT'&&r.quotes&&r.phase!=='close').length,40);
 assert.ok(f.got.filter(([k])=>k==='RESULT').every(([,x])=>x.status==='MEASURED'&&!x.orders&&!x.financialWriter&&!x.productionProvider));
});
test('missing grant, unavailable cache, disconnect and expired slot never launch a collection',async()=>{
 const f=fixture(),s=createSchedule(f.deps);f.setAuth(false);await s.tick();await s.tick();
 assert.equal(f.got.length,1);assert.equal(f.markers.size,0);
 f.setAuth(true);s.cancel();await s.tick();assert.equal(f.calls.length,0);
 f.deps.store.claimTest=async()=>{throw Error('private-sentinel');};
 await createSchedule(f.deps).tick();assert.equal(f.calls.length,0);
 assert.doesNotMatch(JSON.stringify(f.got),/private-sentinel/);
 f.deps.store.claimTest=async()=>{f.setTime(plan[0].end);return true;};
 await createSchedule(f.deps).tick();assert.equal(f.calls.length,0);
});
test('local observer sends bounded public health reads only, checks revision and stops on drift',async()=>{
 const {monitor,windows}=require('./ibkr-shadow-monitor.cjs');
 const revision='b'.repeat(40);
 let time=windows.history[0],calls=0,observerChecks=0;
 const deps={now:()=>time,wait:async ms=>{time+=ms;},emit:()=>{},fetchFn:async(url,opts)=>{
  assert.equal(opts.method,undefined);assert.equal(opts.headers,undefined);assert.equal(opts.redirect,'error');
  if(url==='https://vixale-engine-v2-shadow-observer.onrender.com/health'){
   observerChecks++;
   return Response.json({mode:'READ_ONLY',databaseConnected:true,stagingPipeline:{enabled:false,pricePolicy:'GOOGLE_LATEST_1000_MODEL_V1'}});
  }
  assert.equal(url,'https://vixale-ibkr-auth-probe.onrender.com/health');
  if(++calls===1)throw Error('cold start');
  return Response.json({ok:true,commit:revision,mode:'read-only-market-data-staging',persistentTokens:true,
   ownerConfigured:true,orders:false,financialWriter:false,productionProvider:false});
 }};
 assert.equal((await monitor('history',revision,deps)).failed,0);
 assert.equal(time,windows.history[1]);assert.ok(calls>10&&calls<20);
 assert.equal(observerChecks,0);
 await assert.rejects(monitor('history',revision,deps),/OUTSIDE_MONITOR_WINDOW/);
 time=windows.market[0];
 await assert.rejects(monitor('market','c'.repeat(40),deps),/UNEXPECTED_CONFIGURATION/);
 assert.equal((await monitor('market',revision,deps)).failed,0);
 assert.equal(time,windows.market[1]);
 assert.ok(observerChecks>60);
});
