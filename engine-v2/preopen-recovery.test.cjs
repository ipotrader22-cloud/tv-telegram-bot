'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {sourceRetry}=require('./source-retry.cjs');
const {createGoogleChartSource}=require('./google-finance-chart-source.cjs');
const {runScheduled}=require('./staging-cron.cjs');
const {preparePreopen}=require('./preopen-preparation.cjs');
const {previousSession}=require('../scripts/swing-market-calendar');
const env={VIXALE_V2_SHADOW_MODE:'READ_ONLY',VIXALE_V2_SHADOW_DATABASE_URL:'postgres://localhost/vixale_engine_v2_shadow_20990101',VIXALE_V2_STAGING_PRICE_POLICY:'GOOGLE_LATEST_1000_MODEL_V1'};
function daily(date){
 const dates=[];let d=previousSession(date);
 for(let i=0;i<200;i++){dates.unshift(d+'T16:00:00-05:00');d=previousSession(d)}
 return dates.map(t=>[100,101,102,99,t,1000]);
}
// Provider envelope matches the real batchexecute response shape.
function chartResponse(rows){return {ok:true,status:200,text:async()=>")]}'\n"+JSON.stringify([['wrb.fr','c2u4wc',JSON.stringify([[[['AAPL','NASDAQ'],null,null,[[null,null,rows]],null,null,null,'Apple Inc.',86400]]])]])};}
test('same Google request recovers from 503 and transport failure without discarding validated history',async()=>{
 let calls=0;const delays=[];
 const source=createGoogleChartSource({retryOptions:{sleep:async ms=>delays.push(ms)},fetchFn:async()=>{
  calls++;if(calls===1)return {ok:false,status:503};if(calls===2)throw Error('private transport details');
  return chartResponse(daily('2026-11-30'));
 }});
 const result=await source.getDailyMany({tickers:['AAPL'],date:'2026-11-30'});
 assert.equal(result[0].chart.timestamp.length,200);assert.equal(calls,3);assert.deepEqual(delays,[1000,2000]);
});
test('missing Nov 27 daily session stays blocked with expected/observed dates, no stale fallback or retry',async()=>{
 let calls=0;
 const source=createGoogleChartSource({fetchFn:async()=>{calls++;return chartResponse(daily('2026-11-27'));}});
 await assert.rejects(source.getDailyMany({tickers:['AAPL'],date:'2026-11-30'}),e=>{
  assert.equal(e.message,'GOOGLE_CHART_DAILY_SESSION_MISSING');assert.equal(e.ticker,'AAPL');assert.equal(e.expectedSession,'2026-11-27');assert.equal(e.observedSession,'2026-11-25');return true;
 });assert.equal(calls,1);
 const error=Object.assign(Error('GOOGLE_CHART_DAILY_SESSION_MISSING'),{ticker:'AAPL',expectedSession:'2026-11-27',observedSession:'2026-11-25'});
 const result=await runScheduled({env,clock:()=>new Date('2026-11-30T14:27:00Z'),createWorker:()=>({status:()=>({enabled:true,missing:[]}),prepare:async()=>{throw error},tick:()=>assert.fail('no decision without preparation')})});
 assert.equal(result.reason,'STAGING_GOOGLE_DAILY_SESSION_MISSING');assert.equal(result.ticker,'AAPL');assert.equal(result.expectedSession,'2026-11-27');assert.equal(result.observedSession,'2026-11-25');
});
test('retry cap, access/semantic rejection and actual clock deadline are enforced',async()=>{
 let calls=0;
 await assert.rejects(sourceRetry(async()=>{calls++;throw Error('GOOGLE_CHART_TRANSPORT_FAILED')},{sleep:async()=>{}}),/TRANSPORT_FAILED/);assert.equal(calls,4);
 for(const message of ['GOOGLE_CHART_ACCESS_RESTRICTED','GOOGLE_CHART_DAILY_SESSION_MISSING','GOOGLE_CHART_CANDLE_INVALID']){
  calls=0;await assert.rejects(sourceRetry(async()=>{calls++;throw Error(message)},{sleep:()=>assert.fail('must not retry')}));assert.equal(calls,1);
 }
 let now=Date.parse('2026-11-30T14:27:59.500Z');calls=0;
 await assert.rejects(sourceRetry(async()=>{calls++;throw Error('GOOGLE_CHART_TRANSPORT_FAILED')},{clock:()=>new Date(now),deadline:'2026-11-30T14:28:00Z',sleep:()=>assert.fail('deadline wait')}),/OUTSIDE_PREOPEN_WINDOW/);assert.equal(calls,1);
});
test('certified group checkpoint survives restart, stays date-bound and rejects corrupted content',async()=>{
 const cache=new Map();let calls=0;
 const sourceCache={get:async(d,k)=>cache.get(d+'|'+k),put:async(d,k,v)=>cache.set(d+'|'+k,structuredClone(v))};
 const opts={sourceCache,fetchFn:async()=>{calls++;return chartResponse(daily('2026-11-30'));}};
 const first=await createGoogleChartSource(opts).getDailyMany({tickers:['AAPL'],date:'2026-11-30'});
 const resumed=await createGoogleChartSource({...opts,fetchFn:()=>assert.fail('must reuse certified source')}).getDailyMany({tickers:['AAPL'],date:'2026-11-30'});
 assert.deepEqual(resumed,first);assert.equal(calls,1);
 await assert.rejects(createGoogleChartSource({...opts,fetchFn:async()=>({ok:false,status:403})}).getDailyMany({tickers:['AAPL'],date:'2026-12-01'}),/ACCESS_RESTRICTED/);
 const entry=[...cache.values()][0];entry.mapped[0].chart.timestamp.pop();
 await assert.rejects(createGoogleChartSource(opts).getDailyMany({tickers:['AAPL'],date:'2026-11-30'}),/CHECKPOINT_INVALID/);
});
test('Dec 1 readiness uses Nov 30 completed session and continuous final preopen minutes; no late synthesis',async()=>{
 const {sessionEvidence}=require('./nyse-session-adapter.cjs');assert.equal(sessionEvidence('2026-12-01').isTradingDay,true);assert.equal(previousSession('2026-12-01'),'2026-11-30');
 for(const at of ['2026-11-30T14:21:00Z','2026-12-01T14:27:00Z','2026-07-01T13:27:00Z']){
  const result=await runScheduled({env,clock:()=>new Date(at),createWorker:()=>({status:()=>({enabled:true,missing:[]}),prepare:async()=>({status:'PREOPEN_PREPARED'}),tick:()=>assert.fail('no morning tick')})});assert.equal(result.status,'PREOPEN_PREPARED');
 }
 for(const at of ['2026-12-01T11:59:00Z','2026-12-01T14:28:00Z','2026-12-01T14:29:00Z','2026-12-01T14:30:00Z']){
  const result=await runScheduled({env,clock:()=>new Date(at),createWorker:()=>assert.fail('outside start window')});assert.equal(result.status,'SKIPPED');
 }
 await assert.rejects(preparePreopen({date:'2026-12-01',env,clock:()=>new Date('2026-12-01T14:28:00Z'),getPrior:()=>assert.fail('no late DB research'),fetchFn:()=>assert.fail('no late collection')}),/OUTSIDE_PREOPEN_WINDOW/);
});
test('real preopen collector cannot start the next provider batch after clock crosses 09:28',async()=>{
 let now=new Date('2026-12-01T14:27:59Z'),requests=0;
 await assert.rejects(preparePreopen({date:'2026-12-01',env:{...env,VIXALE_V2_RESEARCH_UNIVERSE:'AAPL',VIXALE_V2_RESEARCH_SECTORS_JSON:'{"AAPL":"SMH"}'},clock:()=>now,getPrior:async()=>null,
  fetchFn:async(url,options)=>{
   requests++;assert.equal(requests,1,'no subsequent network request after cutoff');
   const entities=JSON.parse(JSON.parse(options.body.get('f.req'))[0][0][1])[0];
   const series=entities.map(e=>[e[1],null,null,[[null,null,daily('2026-12-01')]],null,null,null,e[1][0]+' Corporation',86400]);
   now=new Date('2026-12-01T14:28:00Z');
   return {ok:true,status:200,text:async()=>")]}'\n"+JSON.stringify([['wrb.fr','c2u4wc',JSON.stringify([series])]])};
  }}),/OUTSIDE_PREOPEN_WINDOW/);
 assert.equal(requests,1);
});

test('preopen news retries the exact failed request on 503 and body transport failure without losing coverage',async()=>{
 const {collectNewsCoverage}=require('./news-evidence-collector.cjs');let calls=0;const delays=[],urls=[];
 const r=await collectNewsCoverage({companies:[{ticker:'NWS',name:'News Corp'}],date:'2026-12-01',runAt:'2026-12-01T12:00:00Z',at:'2026-12-01T12:00:00Z',
  retryOptions:{sleep:async ms=>delays.push(ms)},fetchFn:async url=>{calls++;urls.push(url);
   if(calls===1)return {ok:false,status:503};if(calls===2)throw Error('private request transport failure');
   if(calls===3)return {ok:true,status:200,text:async()=>{throw Error('private body transport failure')}};
   return {ok:true,status:200,text:async()=>'<rss><channel></channel></rss>'};}});
 assert.equal(r.complete,true);assert.equal(calls,4);assert.deepEqual(delays,[1000,2000,4000]);assert.equal(new Set(urls).size,1);
 assert.equal(r.catalystScoresAssigned,false);assert.equal(r.evidence.length,1);
});
test('news retry preserves denial, malformed-RSS and actual-clock deadline guards',async()=>{
 const {collectNewsCoverage}=require('./news-evidence-collector.cjs');
 const base={companies:[{ticker:'NWS',name:'News Corp'}],date:'2026-12-01',runAt:'2026-12-01T12:00:00Z',at:'2026-12-01T12:00:00Z'};
 for(const response of [{ok:false,status:403},{ok:false,status:429},{ok:true,status:200,text:async()=>'<html>Not RSS</html>'}]){
  let calls=0;const r=await collectNewsCoverage({...base,retryOptions:{sleep:()=>assert.fail('no semantic/access retry')},fetchFn:async()=>{calls++;return response}});
  assert.equal(r.complete,false);assert.equal(calls,1);
 }
 for(const cause of [Error('unexpected redirect'),Object.assign(Error('certificate failure'),{code:'CERT_HAS_EXPIRED'})]){
  let calls=0;const r=await collectNewsCoverage({...base,retryOptions:{sleep:()=>assert.fail('no policy/certificate retry')},fetchFn:async()=>{calls++;throw Object.assign(TypeError('private fetch failure'),{cause})}});
  assert.equal(r.complete,false);assert.equal(calls,1);assert.ok(!JSON.stringify(r).includes('private'));
 }
 let capped=0;const exhausted=await collectNewsCoverage({...base,retryOptions:{sleep:async()=>{}},fetchFn:async()=>{capped++;return {ok:false,status:503}}});
 assert.equal(exhausted.complete,false);assert.equal(capped,4);
 let calls=0;const r=await collectNewsCoverage({...base,retryOptions:{clock:()=>new Date('2026-12-01T14:27:59.500Z'),deadline:'2026-12-01T14:28:00Z',sleep:()=>assert.fail('no deadline wait')},fetchFn:async()=>{calls++;return {ok:false,status:503}}});
 assert.equal(r.complete,false);assert.equal(calls,1);
});
