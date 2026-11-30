'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {runReadiness}=require('./preopen-readiness.cjs');
const env={VIXALE_V2_SHADOW_MODE:'READ_ONLY',VIXALE_V2_STAGING_PRICE_POLICY:'GOOGLE_LATEST_1000_MODEL_V1',VIXALE_V2_RESEARCH_UNIVERSE:'AAPL'};
const clock=()=>new Date('2026-11-30T22:30:00Z');
const provider={getDailyMany:async({tickers,onBatch})=>onBatch(tickers.map(ticker=>({ticker,chart:{timestamp:Array(200).fill(1)}})))};
test('next-session read-only preflight verifies full requested source coverage and database without financial work',async()=>{
 let reads=0;const r=await runReadiness({date:'2026-12-01',env,clock,source:provider,readPrior:async()=>{reads++;return {date:'2026-11-27',active:[]}}});
 assert.equal(r.status,'PREOPEN_SOURCE_READY');assert.equal(r.certifiedSymbols,r.requiredSymbols);assert.equal(r.carriedHistory,'PASS');assert.equal(reads,1);
 assert.equal(r.writesPerformed,false);assert.equal(r.emailSent,false);
});
test('source-only diagnostic cannot claim database or carried-lot readiness',async()=>{
 const r=await runReadiness({date:'2026-12-01',env,clock,sourceOnly:true,source:provider,readPrior:()=>assert.fail('no database access')});
 assert.equal(r.status,'HISTORY_SOURCE_READY');assert.equal(r.database,'NOT_CHECKED');assert.equal(r.carriedHistory,'NOT_CHECKED');
});
test('source gap and opaque database failures stay blocked and redacted',async()=>{
 const r=await runReadiness({date:'2026-12-01',env,clock,sourceOnly:true,source:{getDailyMany:async()=>{throw Object.assign(Error('GOOGLE_CHART_DAILY_SESSION_MISSING'),{expectedSession:'2026-11-30',observedSession:'2026-11-25'})}}});
 assert.equal(r.reason,'STAGING_GOOGLE_DAILY_SESSION_MISSING');assert.equal(r.expectedSession,'2026-11-30');assert.equal(r.exitCode,1);
 const db=await runReadiness({date:'2026-12-01',env,clock,source:provider,readPrior:async()=>{throw Error('private credential details')}});
 assert.equal(db.reason,'STAGING_PREOPEN_LEDGER_UNAVAILABLE');assert.ok(!JSON.stringify(db).includes('credential'));
});
test('preflight rejects a future incomplete source session and all backdated requests before source or database reads',async()=>{
 for(const [date,at] of [['2026-12-01','2026-11-30T18:30:00Z'],['2026-11-27','2026-11-30T22:30:00Z'],['2026-12-02','2026-11-30T22:30:00Z']]){
  const r=await runReadiness({date,env,clock:()=>new Date(at),source:{getDailyMany:()=>assert.fail('no request')},readPrior:()=>assert.fail('no read')});assert.equal(r.status,'BLOCKED');assert.match(r.reason,/READINESS_(SESSION_NOT_COMPLETED|DATE_NOT_ALLOWED)/);
 }
});

test('cron readiness CLI rejects invalid diagnostic date with structured output and never falls through',()=>{
 const {spawnSync}=require('node:child_process');
 const r=spawnSync(process.execPath,[require.resolve('./staging-cron.cjs')],{encoding:'utf8',env:{...process.env,...env,VIXALE_V2_PREOPEN_READINESS_DATE:'2000-01-01',VIXALE_V2_SHADOW_DATABASE_URL:'invalid-private-value'}});
 assert.equal(r.status,1);const report=JSON.parse(r.stdout.trim());assert.equal(report.reason,'READINESS_DATE_NOT_ALLOWED');assert.equal(report.writesPerformed,false);assert.ok(!r.stdout.includes('invalid-private-value'));
});
