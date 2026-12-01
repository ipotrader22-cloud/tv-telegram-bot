'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {validateQuote,fetchVerifiedQuote}=require('./market-data-adapter.cjs');
const at='2026-10-19T10:00:00-04:00';
const quote={ticker:'NVDA',price:200,timestamp:'2026-10-19T09:59:20-04:00',sourceId:'trade-203',provider:'exchange-vendor',verified:true,session:'REGULAR',exchangeVolume:100};
test('validated contemporaneous trade carries timestamp and source id',()=>assert.equal(validateQuote({ticker:'NVDA',quote,at,date:'2026-10-19'}).status,'PASS'));
test('stale quote is blocked',()=>assert.equal(validateQuote({ticker:'NVDA',quote:{...quote,timestamp:'2026-10-19T09:52:00-04:00'},at,date:'2026-10-19'}).status,'BLOCKED'));
test('premarket quote is blocked',()=>assert.equal(validateQuote({ticker:'NVDA',quote:{...quote,timestamp:'2026-10-19T09:29:59-04:00'},at,date:'2026-10-19',maxAgeMs:3600000}).reason,'NOT_REGULAR_SESSION_ET'));
test('zero trading volume rejected',()=>assert.equal(validateQuote({ticker:'NVDA',quote:{...quote,exchangeVolume:0},at,date:'2026-10-19'}).status,'BLOCKED'));
test('provider adapter never invents data',async()=>assert.rejects(()=>fetchVerifiedQuote({ticker:'NVDA',at,date:'2026-10-19'})));

test('owner-authorized indicative Yahoo minute close validates only when explicitly enabled',()=>{
 const {validateModelReference}=require('./market-data-adapter.cjs');
 const a={ticker:'NVDA',price:200,sourceId:'YAHOO_1M:NVDA:timestamp',provider:'YAHOO_CHART',
 timestamp:'2026-10-19T09:59:00-04:00',session:'REGULAR',verified:true,exchangeVolume:200,
 priceKind:'MINUTE_BAR_CLOSE',indicative:true,delayed:true,modelFill:false};
 const denied=validateModelReference({ticker:'NVDA',quote:a,at:'2026-10-19T10:00:00-04:00',date:'2026-10-19'});
 assert.equal(denied.status,'BLOCKED');
 const accepted=validateModelReference({ticker:'NVDA',quote:a,at:'2026-10-19T10:00:00-04:00',date:'2026-10-19',allowIndicativeFallback:true});
 assert.equal(accepted.status,'INDICATIVE_REFERENCE_VALIDATED');assert.equal(accepted.indicative,true);assert.equal(accepted.modelFill,false);
});
test('fallback may never masquerade as real-time LAST',()=>{
 const {validateModelReference}=require('./market-data-adapter.cjs');
 const a={ticker:'NVDA',price:200,sourceId:'YAHOO_1M:x',provider:'YAHOO_CHART',
 timestamp:'2026-10-19T09:59:00-04:00',session:'REGULAR',verified:true,exchangeVolume:200,
 priceKind:'LAST_TRADE',indicative:true,delayed:true,modelFill:false};
 assert.equal(validateModelReference({ticker:'NVDA',quote:a,at:'2026-10-19T10:00:00-04:00',date:'2026-10-19',allowIndicativeFallback:true}).status,'BLOCKED');
});

test('shared ET formatter preserves midnight, DST transitions and early-close timestamps',()=>{
 const {localET}=require('./market-data-adapter.cjs');
 for(const [time,date,minute] of [
  ['2026-03-08T06:59:00Z','2026-03-08',119],['2026-03-08T07:00:00Z','2026-03-08',180],
  ['2026-11-01T05:59:00Z','2026-11-01',119],['2026-11-01T06:00:00Z','2026-11-01',60],
  ['2026-11-27T18:00:00Z','2026-11-27',780],['2026-12-01T05:00:00Z','2026-12-01',0]])
  assert.deepEqual(localET(time),{date,minute});
});

test('whole-index timestamp volume stays within the small-service native-memory budget',()=>{
 const {spawnSync}=require('node:child_process');
 const script='const {localET}=require('+JSON.stringify(require.resolve('./market-data-adapter.cjs'))+');for(let i=0;i<100000;i++)localET("2026-11-30T21:00:00Z");console.log(JSON.stringify({rss:process.resourceUsage().maxRSS,result:localET("2026-11-27T18:00:00Z")}));';
 const r=spawnSync(process.execPath,['-e',script],{encoding:'utf8',timeout:15000});
 assert.equal(r.status,0,r.stderr);const result=JSON.parse(r.stdout);
 assert.deepEqual(result.result,{date:'2026-11-27',minute:780});
 if(process.platform==='linux')assert.ok(result.rss<160*1024,'timestamp conversion must not retain hundreds of MiB of native ICU allocations: '+result.rss);
});
