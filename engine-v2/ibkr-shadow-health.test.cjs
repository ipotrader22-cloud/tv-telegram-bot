'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {audit,plan,due}=require('./ibkr-shadow-plan.cjs');
const {createSchedule,quoteSummary,sampleSummary}=require('./ibkr-shadow-schedule.cjs');
const {createProviderHealth}=require('./ibkr-provider-health.cjs');
const {diagnose,runAudit,reasons,coverageSummary,closeProfile}=require('./ibkr-history-audit.cjs');
const {DataError}=require('./ibkr-mcp-client.cjs');
const observed=Date.parse('2027-01-04T10:30:00Z');
const raw={time:['2026-12-31T14:30:00Z'],open:[2],high:[3],low:[1],close:[2],volume:[1],source:'Last',chart_step:86400};
test('alerts deduplicate across polls, detect loss and recovery, and never log state contents',()=>{
 let t=0,ok=true;
 const logs=[],tokens={status:()=>({expiresAt:ok?new Date(600000).toISOString():null,refreshTokenReceived:ok,renewals:1,secret:'never-print'})};
 const h=createProviderHealth({tokens,now:()=>t,emit:(kind,p)=>logs.push({kind,...p})});
 h.check();h.check();ok=false;h.check();h.check();t=300000;h.check();ok=true;h.check();
 const result={phase:'quotes',status:'MEASURED',quotes:{ibkr:0,missing:0,rows:['never-print']}};
 h.observe(result);h.observe(result);result.quotes.missing=1;h.observe(result);
 result.quotes={ibkr:10,missing:0};h.observe(result);
 h.observe({phase:'close',status:'MEASURED',quotes:{ibkr:0,missing:0}});
 assert.deepEqual(logs.filter(v=>v.kind==='ALERT').map(v=>v.state),['AUTH_REQUIRED','OK','ALL_FALLBACK','MISSING','OK']);
 assert.equal(logs.filter(v=>v.kind==='HEALTH').length,2);
 assert.doesNotMatch(JSON.stringify(logs),/never-print/);
});
test('daily audit separates malformed prices, volume, time and range without relaxing validation',()=>{
 const opts={ticker:'AAPL',contractId:265598,at:new Date(observed).toISOString()};
 for(const [patch,expected] of [[{},'SHORT_UNDER_200'],[{volume:[-1]},'INVALID_VOLUME'],[{open:[0]},'INVALID_PRICE'],
  [{close:[4]},'CLOSE_OUTSIDE_RANGE'],[{low:[4]},'INVERTED_RANGE'],[{open:[4]},'OPEN_OUTSIDE_RANGE'],
  [{time:['2026-12-21T00:00:00Z']},'IBKR_HISTORY_SESSION'],[{volume:[]},'IBKR_HISTORY_VECTORS']]){
  assert.equal(diagnose({...raw,...patch},opts),expected);
 }
 assert.deepEqual(reasons([{daily:{status:'BLOCKED',reason:'secret'}},{daily:{status:'PASS'}},{},
  {daily:{status:'INCOMPLETE',completedBars:201}},{daily:{status:'INCOMPLETE',completedBars:210}}]),
  {OTHER_ERROR:1,PASS:1,IDENTITY_BLOCKED:1,SHORT_200_TO_209:1,MISSING_SESSION:1});
});
test('premarket audit is separate from the batches and stops on lost authorization or a deadline',async()=>{
 assert.equal(due(Date.parse('2027-01-04T00:30:00Z')),undefined);
 assert.ok(audit.end<plan[0].start);
 assert.equal(due(audit.end),undefined);assert.equal(due(audit.start-1),undefined);
 assert.equal(due(observed),audit);assert.equal(audit.slot,plan.length);
 let calls=0;
 const deps={now:()=>observed,guard:()=>{},emit:()=>{},collector:{equityId:async()=>1},
  client:{call:async()=>{calls++;throw new DataError('IBKR_AUTH_REQUIRED');}}};
 await assert.rejects(runAudit(deps),{code:'IBKR_AUTH_REQUIRED'});assert.equal(calls,1);
 await assert.rejects(runAudit({...deps,guard:()=>{throw Error('STOP');}}),/STOP/);assert.equal(calls,1);
});
test('518 members in a single daily audit, one payload for both dates and seven progress counts',async()=>{
 const seen=new Set(),progress=[];let n=0;
 const result=await runAudit({now:()=>observed,guard:()=>{},emit:(kind,p)=>progress.push(p.attempted),
  collector:{equityId:async ticker=>{seen.add(ticker);if(seen.size<=5)throw new DataError('IBKR_CONTRACT_UNVERIFIED');return seen.size;}},
  client:{call:async (method,args)=>{assert.equal(method,'get_price_history');assert.equal(args.step_count,211);
   assert.equal(args.outside_rth,false);n++;return n===1?{...raw,close:[3.01]}:raw;}}});
 assert.equal(seen.size,518);assert.equal(n,513);assert.equal(result.current.IBKR_CONTRACT_UNVERIFIED,5);
 assert.equal(result.replay.SHORT_UNDER_200,513);assert.equal(result.replayThrough,'2026-12-30');
 assert.equal(result.current.CLOSE_OUTSIDE_RANGE,1);
 assert.deepEqual(result.rangeExceptions,{UP_TO_CENT:1});
 assert.deepEqual(result.closeFailures,{SINGLE_HIGH_BREACH:1});
 assert.deepEqual(progress,[65,130,195,260,325,390,455]);assert.doesNotMatch(JSON.stringify(result),/AAPL|price|volume/);
});
test('auth outage still measures fallback exactly once and omits symbols and prices from receipts',async()=>{
 const log=[];let calls=0;
 const runner=createSchedule({now:()=>plan.find(s=>s.phase==='quotes').start,store:{claimTest:async()=>true},
  client:{metrics:()=>({requests:0,retries:0,rateLimited:0,sessionResets:0})},tokens:{status:()=>({expiresAt:null,renewals:0})},
  collector:{running:()=>false},emit:(kind,r)=>log.push({kind,...r}),equityQuotes:{running:()=>false,run:async()=>{
   calls++;return {status:'INDICATIVE',ibkr:0,google:1,missing:0,rows:[{ticker:'AAPL',price:123.45,
    source:'GOOGLE_FINANCE_CHART_1M',ageMs:15000,reason:'AUTH_REQUIRED'}]};
  }}});
 await runner.tick();await runner.tick();
 assert.equal(calls,1);assert.equal(log.at(-1).quotes.google,1);assert.equal(log.at(-1).quotes.buckets.AUTH_REQUIRED,1);
 assert.equal(log[0].kind,'AUTH_REQUIRED');assert.doesNotMatch(JSON.stringify(log),/AAPL|123.45/);
});

test('Dec 22 retained totals distinguish OHLCV failures, missing native and combined shortfalls',()=>{
 const counts={PASS:325,IBKR_HISTORY_OHLCV:185,IDENTITY_BLOCKED:5,MISSING_SESSION:1,SHORT_UNDER_200:1,OTHER_ERROR:1};
 const u={attempted:518,historicalPass:325,missingHistorical:193};
 const r={eligible:185,hourly:0,google:175,unresolved:10};
 assert.deepEqual(coverageSummary(u,counts,r),{attempted:518,native:325,nativeMissing:193,
  ineligible:8,hourly:0,google:175,unresolved:10,combined:500,missing:18});
 for(const bad of [{google:176},{eligible:193},{hourly:-1,google:176},{unresolved:NaN}])
  assert.throws(()=>coverageSummary(u,counts,{...r,...bad}),{code:'IBKR_AUDIT_COUNTS'});
 assert.throws(()=>coverageSummary(u,{...counts,OTHER_ERROR:0},r),{code:'IBKR_AUDIT_COUNTS'});
 assert.throws(()=>coverageSummary({...u,missingHistorical:185},counts,r),{code:'IBKR_AUDIT_COUNTS'});
});
test('range evidence distinguishes surplus, repeated and mixed closes without repairing bars',()=>{
 const data={time:['2026-01-05','2026-12-18','2026-12-21'].map(x=>x+'T14:30:00Z'),
  high:[3,3,3],low:[1,1,1],close:[4,2,2]};
 assert.equal(closeProfile(data),'SURPLUS_ONLY');
 data.close=[2,4,5];assert.equal(closeProfile(data),'REPEATED_HIGH_BREACH');
 data.close=[2,0.5,4];assert.equal(closeProfile(data),'BOTH_SIDES');
 const bad={...raw,close:[4]};
 assert.equal(diagnose(bad,{ticker:'AAPL',contractId:265598,at:new Date(observed).toISOString()}),'CLOSE_OUTSIDE_RANGE');
});
test('two chains use a common snapshot cutoff and differentiate delayed, stale and missing LAST',()=>{
 const at='2026-12-22T15:00:00Z',q={classification:'REALTIME',fresh:true,complete:true,observedAt:at,sourceTime:at};
 const result=sampleSummary({es:{options:[
  {quoted:[q,{...q,fresh:false,sourceTime:'2026-12-22T14:58:00Z'},{...q,halted:true},{...q,sourceTime:null}]},
  {quoted:[{...q,observedAt:'2026-12-22T15:01:01Z',sourceTime:'2026-12-22T15:00:01Z'},
   {...q,classification:'DELAYED'},{...q,complete:false},{...q,sourceTime:'2026-12-22T15:00:05Z'}]}
 ]}});
 assert.equal(result.options,8);assert.equal(result.optionFresh,1);
 assert.deepEqual(result.optionLast,{AGED_DURING_SAMPLE:1,STALE_AT_READ:1,HALTED:1,INVALID_TIME:2,
  FRESH:1,NOT_REALTIME:1,INCOMPLETE:1});
 assert.doesNotMatch(JSON.stringify(result),/2026-|sourceTime/);
});
test('missing reasons exclude successful fallback and arbitrary provider text',()=>{
 const q=quoteSummary({missing:2,google:1,ibkr:0,rows:[
  {source:'UNAVAILABLE',reason:'HALTED',missingReason:'HALTED'},
  {source:'UNAVAILABLE',reason:'IBKR_UNAVAILABLE',missingReason:'private-provider-body'},
  {source:'GOOGLE_FINANCE_CHART_1M',ageMs:1500,reason:'STALE_OR_INVALID'}]});
 assert.deepEqual(q.missingReasons,{HALTED:1,OTHER:1});
 assert.doesNotMatch(JSON.stringify(q),/private/);
});

test('history receipt verifies the native count and blocks drift without network calls',async()=>{
 const rows=[{ticker:'AAPL',daily:{status:'PASS'}},{ticker:'PG',reason:'IBKR_CONTRACT_UNVERIFIED'}];
 const universe={rows,attempted:2,historicalPass:1,missingHistorical:1};
 const log=[],metrics=()=>({requests:0,retries:0,sessionResets:0,rateLimited:0});
 const deps={now:()=>plan[0].start,store:{claimTest:async()=>true},client:{metrics,call:assert.fail},
  tokens:{status:()=>({expiresAt:'set',renewals:0}),getToken:async()=>{}},
  collector:{running:()=>false,start:async()=>{},status:()=>({status:'MEASURED',universe})},
  emit:(k,v)=>{if(k==='RESULT')log.push(v);}};
 await createSchedule(deps).tick();
 assert.equal(log[0].status,'MEASURED');assert.equal(log[0].dailyCoverage.missing,1);
 universe.historicalPass=2;
 await createSchedule(deps).tick();
 assert.equal(log[1].status,'BLOCKED');assert.equal(log[1].reason,'IBKR_AUDIT_COUNTS');
 assert.doesNotMatch(JSON.stringify(log),/AAPL|PG|private/);
});
