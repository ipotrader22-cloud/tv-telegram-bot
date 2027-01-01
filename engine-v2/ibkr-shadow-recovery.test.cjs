'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {hourlySeries,googleComplete,recoverHistory}=require('./ibkr-history-recovery.cjs');
const {createWatchdog}=require('./ibkr-shadow-watchdog.cjs');
const {validateCall,DataError}=require('./ibkr-mcp-client.cjs');
const {session,previousSession}=require('../scripts/swing-market-calendar');
const {localET}=require('./market-data-adapter.cjs');
const {DATE,PRIOR,plan,audit,due}=require('./ibkr-shadow-plan.cjs');
const opts={ticker:'AAPL',contractId:265598,at:DATE+'T13:15:00Z'};
const dates=[PRIOR];
while(dates.length<210)dates.unshift(previousSession(dates[0]));
function opening(date){
 const t=date+'T13:30:00Z';
 return Date.parse(localET(t).minute===570?t:date+'T14:30:00Z');
}
function sample(offset=30){
 const time=dates.flatMap(d=>{
  const t=opening(d);
  return Array.from({length:session(d).closeEt==='13:00'?4:7},(_,i)=>new Date(t+(i?offset+(i-1)*60:0)*60000).toISOString());
 });
 return {source:'Last',chart_step:3600,time,open:time.map(()=>4),high:time.map(()=>7),
  low:time.map(()=>1),volume:time.map(()=>20),close:time.map(()=>5)};
}
function google(){
 return {ticker:'AAPL',exchange:'NASDAQ',source:'GOOGLE_FINANCE_CHART_1DAY',rawHash:'a'.repeat(64),
  chart:{meta:{symbol:'AAPL'},timestamp:dates.map(d=>opening(d)/1000),indicators:{quote:[{
   open:dates.map(()=>4),high:dates.map(()=>7),low:dates.map(()=>1),volume:dates.map(()=>10),close:dates.map(()=>4)}]}}};
}
test('Jan 4 only, correct prior close, no replay of old slots or trading next day',()=>{
 assert.equal(DATE,'2027-01-04');assert.equal(PRIOR,'2026-12-31');
 assert.equal(new Date(plan.at(-1).end).toISOString(),'2027-01-04T21:10:00.000Z');
 for(const offset of [-13,-4,-3,-2,-1,1])for(const job of [audit,...plan])assert.equal(due(job.start+offset*86400000),undefined);
});
test('strict whole-session reconstruction includes early closes and DST, never labels native daily',()=>{
 for(const offset of [30,60]){
  const s=hourlySeries(sample(offset),opts);
  assert.equal(s.completedBars,210);assert.equal(s.through,PRIOR);assert.equal(s.engineReady,false);
  assert.equal(s.rows.at(-1).volume,140);assert.equal(s.rows.find(r=>r.date==='2026-11-27').volume,80);
  assert.ok(s.rows.every(r=>r.provider==='IBKR_MCP_HOURLY_AGGREGATE'&&r.sourceId.includes('RTH_HOURLY')));
 }
});
test('bad timestamp, gap, invalid price or volume, duplicate and short vectors fail closed',()=>{
 for(const change of [r=>r.time[0]='bad',r=>r.close[10]=8,r=>r.volume[3]=0,r=>r.time[9]=r.time[8],
  r=>r.open.pop(),r=>r.source='Ask',r=>r.time[1]=new Date(opening(dates[0])+60000).toISOString(),
  r=>{for(const k of ['time','open','high','low','close','volume'])r[k].splice(10,1);}]){
  const r=sample();change(r);assert.equal(hourlySeries(r,opts),undefined);
 }
 assert.ok(googleComplete(google(),'AAPL'));
 for(const change of [s=>s.exchange='NYSE',s=>s.chart.timestamp.shift(),s=>s.chart.indicators.quote[0].low[1]=8,
  s=>s.chart.timestamp[209]=s.chart.timestamp[208],s=>s.rawHash='secret']){
  const s=google();change(s);assert.equal(googleComplete(s,'AAPL'),false);
 }
});
test('hourly request is fixed and read-only',()=>{
 const args={contract_id:265598,security_type:'STK',exchange:'SMART',outside_rth:false,step:'ONE_HOUR',step_count:1500};
 validateCall('get_price_history',args);
 for(const patch of [{step_count:500},{security_type:'OPT'},{exchange:'LSE'},{outside_rth:true},{contract_id:undefined}]){
  assert.throws(()=>validateCall('get_price_history',{...args,...patch}));
 }
});
test('native failures remain visible, only range errors eligible, independent fallback and bounded budgets',async()=>{
 const rows=[{ticker:'AAPL',daily:{status:'BLOCKED',reason:'IBKR_HISTORY_OHLCV'}},{ticker:'MSFT',daily:{status:'PASS'}},{ticker:'PG'}];
 const original=structuredClone(rows);
 const deps={rows,now:()=>Date.parse(opts.at),guard:()=>{},end:Date.parse(opts.at)+120000,
  client:{call:async(name,args)=>{validateCall(name,args);return sample();}},collector:{equityId:async()=>265598},
  google:{getDailyMany:async()=>[google()]}};
 const a=await recoverHistory(deps);
 assert.deepEqual([a.eligible,a.hourly,a.google,a.unresolved],[1,1,0,0]);
 deps.client.call=async()=>({});
 const b=await recoverHistory(deps);assert.deepEqual([b.hourly,b.google,b.unresolved],[0,1,0]);
 deps.client.call=async()=>{throw new DataError('IBKR_AUTH_REQUIRED');};
 await assert.rejects(recoverHistory(deps),{code:'IBKR_AUTH_REQUIRED'});
 const c=await recoverHistory({...deps,end:deps.now()+5000});
 assert.equal(c.budgetLimited,true);assert.equal(c.unresolved,1);assert.equal(c.hourlyRequests,0);
 assert.deepEqual(rows,original);assert.doesNotMatch(JSON.stringify([a,b,c]),/AAPL|265598|secret/);
});
test('watchdog reads markers after restart, reports gaps and recovers without broker access',async()=>{
 let t=plan.at(-1).end+31000,down=true;
 const events=[],store={testState:async slot=>{
  if(down)throw Error('private');
  return slot===1?null:slot===2?'1':slot===3?'3':'2';
 }};
 const w=createWatchdog({store,now:()=>t,emit:(k,p)=>events.push(p),fetchFn:assert.fail});
 await w.check();await w.check();down=false;t+=61000;await w.check();await w.check();
 assert.deepEqual(events.map(x=>x.state),['UNAVAILABLE','OK','MISSING','UNFINISHED','EXCEPTION']);
 assert.doesNotMatch(JSON.stringify(events),/private/);
});
test('observer readiness checks are passive, date bounded and alert only on changes',async()=>{
 let t=plan[8].start-300000,calls=0;
 const events=[];
 const w=createWatchdog({store:{testState:async()=>'2'},now:()=>t,emit:(k,p)=>events.push(p.state),
  fetchFn:async(url,init)=>{
   assert.equal(url,'https://vixale-engine-v2-shadow-observer.onrender.com/health');
   assert.equal(init.redirect,'error');assert.equal(init.method,undefined);
   return Response.json({mode:'READ_ONLY',databaseConnected:++calls>=3,stagingPipeline:{enabled:false,pricePolicy:'GOOGLE_LATEST_1000_MODEL_V1'}});
  }});
 for(let i=0;i<3;i++){await w.check();await w.check();t+=600000;}
 t=plan.at(-1).end;await w.check();
 assert.equal(calls,3);assert.deepEqual(events,['UNAVAILABLE','OK']);
});

test('hourly and Google outcomes partition eligibility even on request rejection or a short budget',async()=>{
 const rows=['AAPL','PG','NVDA','AMZN','DIS'].map(ticker=>({ticker,daily:{reason:'IBKR_HISTORY_OHLCV'}}));
 const deps={rows,guard:()=>{},now:()=>0,end:100000,collector:{equityId:async()=>265598},
  client:{call:async()=>{throw new DataError('IBKR_TOOL_ERROR');}},
  google:{getDailyMany:async()=>{throw Error('GOOGLE_CHART_ACCESS_RESTRICTED');}}};
 const a=await recoverHistory(deps);
 assert.equal(a.hourlyRequests,2);assert.equal(a.unresolved,5);
 assert.deepEqual(a.hourlyOutcomes,{IBKR_TOOL_ERROR:2,CIRCUIT_OPEN:3});
 assert.deepEqual(a.googleOutcomes,{GROUP_FAILED:4,UPSTREAM_STOP:1});
 const b=await recoverHistory({...deps,end:50000,google:{getDailyMany:async()=>[google()]}});
 assert.equal(b.hourlyRequests,0);assert.equal(b.budgetLimited,true);
 assert.deepEqual(b.hourlyOutcomes,{BUDGET:5});assert.deepEqual(b.googleOutcomes,{PASS:1,INVALID_SERIES:4});
 const c=await recoverHistory({...deps,end:5000});
 assert.equal(c.googleGroups,0);assert.deepEqual(c.googleOutcomes,{BUDGET:5});
 assert.doesNotMatch(JSON.stringify([a,b,c]),/AAPL|NVDA|265598|GOOGLE_CHART_ACCESS/);
});
test('rejected hourly response shapes, truncated sets and bad bars have distinct reasons',()=>{
 for(const [change,reason] of [[r=>r.source='invalid','SHAPE'],[r=>r.volume[0]=0,'ZERO_VOLUME'],
  [r=>r.close[0]=100,'OHLCV'],[r=>r.time[0]='bad','TIMESTAMP'],
  [r=>{for(const key of ['time','open','high','low','close','volume'])r[key].splice(0,7);},'SESSION_COUNT']]){
  const r=sample(),reasons=[];change(r);
  assert.equal(hourlySeries(r,opts,key=>reasons.push(key)),undefined);
  assert.deepEqual(reasons,[reason]);
 }
});
