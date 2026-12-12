'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {coverageBatch,aggregateBatchReceipts}=require('./ibkr-coverage-batches.cjs');
const {indexUniverse}=require('./index-universe.cjs');
const {createCollector,collectionReceipt}=require('./ibkr-market-data.cjs');
const {DataError}=require('./ibkr-mcp-client.cjs');
const revision='a'.repeat(40);
function receipts(){return Array.from({length:8},(_,i)=>{
 const batch=coverageBatch(i+1).metadata,n=batch.size;
 return {mode:'batch',status:'MEASURED',batch,commit:revision,membershipHash:indexUniverse().membership.hash,through:'2026-12-10',startedAt:'2026-12-11T06:00:00.000Z',finishedAt:'2026-12-11T06:00:01.000Z',durationMs:1000,orders:false,financialWriter:false,persistentTokens:false,universe:{requested:n,attempted:n,identityVerified:n,historicalPass:n-1,intradayPass:n,quoteComplete:n,freshQuotes:1,unattempted:0,missingHistorical:1,missingIntraday:0},transport:{requests:4*n,retries:0,rateLimited:0,sessionResets:0,totalMs:100}};
});}
test('eight deterministic nonoverlapping batches preserve all 518 pinned members',()=>{
 const plans=Array.from({length:8},(_,i)=>coverageBatch(i+1));
 assert.deepEqual(plans.flatMap(p=>p.candidates),indexUniverse().candidates);
 assert.deepEqual(plans.map(p=>p.metadata.size),[65,65,65,65,65,65,65,63]);
 assert.equal(new Set(plans.flatMap(p=>p.candidates)).size,518);
 for(const value of [0,9,1.5,'1',undefined])assert.throws(()=>coverageBatch(value),{code:'IBKR_BATCH_INVALID'});
});
test('offline aggregation sums complete matching batches without treating data failures as passes',()=>{
 const r=aggregateBatchReceipts(receipts());assert.equal(r.universe.requested,518);assert.equal(r.universe.historicalPass,510);assert.equal(r.universe.missingHistorical,8);assert.equal(r.durationMs,8000);assert.equal(r.transport.requests,2072);assert.equal(r.acceptance,'REQUIRES_REVIEW_OF_EACH_GATE');
});
test('encrypted recovery batches must not be mixed with memory-only receipts',()=>{
 const r=receipts();r[0].persistentTokens=true;
 assert.throws(()=>aggregateBatchReceipts(r),{code:'IBKR_BATCH_CONTEXT_INVALID'});
 for(const entry of r)entry.persistentTokens=true;
 assert.equal(aggregateBatchReceipts(r).universe.attempted,518);
});
test('aggregation rejects missing, duplicate, interrupted and mixed-context receipts',()=>{
 assert.throws(()=>aggregateBatchReceipts(receipts().slice(1)),{code:'IBKR_BATCH_SET_INCOMPLETE'});
 for(const edit of [rs=>rs[7]=rs[0],rs=>rs[0].status='RUNNING',rs=>rs[0].status='BLOCKED',rs=>rs[0].mode='universe',rs=>rs[0].commit='b'.repeat(40),rs=>rs[0].through='2026-12-09',rs=>rs[0].membershipHash='b'.repeat(64),rs=>rs[0].batch.membersHash='b'.repeat(64),rs=>rs[0].batch.offset=10,rs=>rs[0].orders=true,rs=>rs[0].universe.attempted--,rs=>rs[0].universe.missingHistorical=0,rs=>rs[0].transport.requests=null,rs=>rs[0].finishedAt=null,rs=>rs[0].durationMs=999]){const rs=receipts();edit(rs);assert.throws(()=>aggregateBatchReceipts(rs));}
});
function clientFixture({onCall=()=>{}}={}){
 let count=0;const u=indexUniverse(),queries=[];
 return {queries,discover:async()=>[],metrics:()=>({requests:count,retries:0,rateLimited:0,sessionResets:0,totalMs:count}),call:async(method,a)=>{
  count++;onCall(method,a,count);
  if(method==='search_contracts'){queries.push(a.query);const ticker=({'BRK B':'BRK.B','BF B':'BF.B'})[a.query]||a.query;return {results:[{symbol:a.query,country_code:'US',exchange:u.exchanges[ticker],underlying_contract_id:ticker==='AAPL'?265598:123,sections:[{security_type:'STK'}]}]};}
  throw new DataError('IBKR_TOOL_ERROR');
 }};
}
test('collector batch visits only its exact subset and finalizes subset-relative missing counts',async()=>{
 const client=clientFixture(),c=createCollector({client,revision});await c.start('batch',{batchIndex:8});const r=c.status();
 assert.equal(r.status,'MEASURED');assert.equal(r.universe.requested,63);assert.equal(r.universe.attempted,63);assert.equal(r.universe.unattempted,0);assert.equal(r.universe.missingHistorical,63);assert.equal(r.universe.missingIntraday,63);
 assert.deepEqual(r.universe.rows.map(row=>row.ticker),coverageBatch(8).candidates);
 const receipt=collectionReceipt(r,{state:'AUTHORIZED',renewals:0});assert.deepEqual(receipt.batch,coverageBatch(8).metadata);assert.equal(receipt.commit,revision);assert.equal(receipt.membershipHash,indexUniverse().membership.hash);
 assert.throws(()=>c.start('batch',{batchIndex:0}));assert.throws(()=>c.start('universe',{batchIndex:1}));
});
test('partial batch remains blocked and progress retains current transport metrics',async()=>{
 let release,entered;const gate=new Promise(r=>{entered=r;});const client=clientFixture();client.discover=()=>{entered();return new Promise(r=>{release=r;});};
 const c=createCollector({client,revision});const pending=c.start('batch',{batchIndex:2});await gate;
 const during=collectionReceipt(c.status(),{state:'AUTHORIZED',renewals:0});assert.equal(during.status,'RUNNING');assert.equal(during.transport.requests,0);assert.ok(during.durationMs>=0);assert.equal(during.finishedAt,null);
 c.clear();release([]);await pending;const r=c.status();assert.equal(r.status,'BLOCKED');assert.equal(r.universe.unattempted,65);assert.equal(r.universe.missingHistorical,65);
});
test('crossing a completed-session boundary cannot certify one batch',async()=>{
 let now=new Date().toISOString();const client=clientFixture({onCall:(method,a)=>{if(method==='search_contracts'&&a.query===coverageBatch(8).candidates[0])now=new Date(Date.parse(now)+7*86400000).toISOString();}});
 const c=createCollector({client,revision,now:()=>now});await c.start('batch',{batchIndex:8});const r=c.status();assert.equal(r.status,'BLOCKED');assert.equal(r.reason,'IBKR_COLLECTION_SESSION_CHANGED');assert.ok(r.universe.attempted<63);
});
