'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {audit,plan,due}=require('./ibkr-shadow-plan.cjs');
const {createSchedule}=require('./ibkr-shadow-schedule.cjs');
const {createProviderHealth}=require('./ibkr-provider-health.cjs');
const {diagnose,runAudit,reasons}=require('./ibkr-history-audit.cjs');
const {DataError}=require('./ibkr-mcp-client.cjs');
const observed=Date.parse('2026-12-15T10:30:00Z');
const raw={time:['2026-12-14T14:30:00Z'],open:[2],high:[3],low:[1],close:[2],volume:[1],source:'Last',chart_step:86400};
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
  [{time:['2026-12-14T00:00:00Z']},'IBKR_HISTORY_SESSION'],[{volume:[]},'IBKR_HISTORY_VECTORS']]){
  assert.equal(diagnose({...raw,...patch},opts),expected);
 }
 assert.deepEqual(reasons([{daily:{status:'BLOCKED',reason:'secret'}},{daily:{status:'PASS'}},{},
  {daily:{status:'INCOMPLETE',completedBars:201}},{daily:{status:'INCOMPLETE',completedBars:210}}]),
  {OTHER_ERROR:1,PASS:1,IDENTITY_BLOCKED:1,SHORT_200_TO_209:1,MISSING_SESSION:1});
});
test('premarket audit is separate from the batches and stops on lost authorization or a deadline',async()=>{
 assert.equal(due(Date.parse('2026-12-15T00:30:00Z')),undefined);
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
 assert.equal(result.replay.SHORT_UNDER_200,513);assert.equal(result.replayThrough,'2026-12-11');
 assert.equal(result.current.CLOSE_OUTSIDE_RANGE,1);
 assert.deepEqual(result.rangeExceptions,{UP_TO_CENT:1});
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
