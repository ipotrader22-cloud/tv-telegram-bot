'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createEquityQuotes,market,googleReference,members}=require('./ibkr-equity-quotes.cjs');
const {DataError}=require('./ibkr-mcp-client.cjs');
const {quote}=require('./ibkr-market-data.cjs');
const date='2026-12-14',time=Date.parse(date+'T15:00:00Z');
const stamp=t=>new Date(t).toISOString();
function feed(){
 return {epoch:'2026-10-19',price_policy:'GOOGLE_LATEST_1000_MODEL_V1',snapshot_date:date,
  active_count:1,active_portfolio:[{ticker:'AAPL'}],candidates:[{ticker:'DIS'}]};
}
function primary(at=time,age=15000){
 return quote({'top-status':{status:'REALTIME'},'bid-ask':{bid:99,ask:101},last:{price:100,ts:(at-age)/1000}},{at:stamp(at)});
}
function series(ticker,end=time){
 const start=stamp(end-60000);
 return {ticker,bars:[{ticker,provider:'GOOGLE_FINANCE_CHART',session:'REGULAR',date,start,end:stamp(end),
  sourceId:'GOOGLE_CHART_1M:'+ticker+':'+start+':synthetic',open:101,low:99,high:104,close:102,volume:5}]};
}
function fixture({now=()=>time,get=async()=>primary(),google=async({ticker})=>series(ticker),authorized=true,read=async()=>feed()}={}){
 const calls=[],fallbacks=[];
 const collector={equityId:async t=>{calls.push(t);return t==='AAPL'?265598:2;},equityQuote:get};
 const tokens={status:()=>({expiresAt:authorized?stamp(time+600000):null})};
 const chart={getMinuteHistory:async args=>{fallbacks.push(args.ticker);return google(args);}};
 return {reader:createEquityQuotes({collector,tokens,read,now,chart}),calls,fallbacks};
}
test('mixed coverage preserves order, age at completion, no Google bid/ask or manufactured realtime',async()=>{
 const {reader,fallbacks}=fixture({get:async id=>id===265598?primary(time,60000):primary(time,61000)});
 const result=await reader.run();
 assert.deepEqual(fallbacks,['DIS']);assert.equal(result.ibkr,1);assert.equal(result.google,1);
 assert.equal(result.status,'INDICATIVE');assert.equal(result.rows[0].price,100);
 assert.equal(result.rows[1].price,102);assert.equal(result.rows[1].realTime,false);
 assert.equal(result.rows[1].kind,'COMPLETED_MINUTE_BAR_CLOSE');
 assert.equal(result.rows[1].bid,undefined);assert.equal(result.rows[1].reason,'STALE_OR_INVALID');
 assert.equal(result.productionProvider,false);assert.equal(result.orders,false);assert.equal(result.financialWriter,false);
});
test('primary-only basket needs no fallback and expires on later reads',async()=>{
 let current=time;
 const {reader,fallbacks}=fixture({now:()=>current});
 const r=await reader.run();assert.equal(r.status,'REALTIME');
 current+=46000;assert.equal(reader.status().missing,2);assert.equal(fallbacks.length,0);
 current=Date.parse(date+'T21:00:00Z');assert.equal(reader.status().status,'EXPIRED');
});
test('reject stale, future, frozen, delayed, unsubscribed, incomplete or crossed primary evidence',async()=>{
 for(const change of [{classification:'FROZEN'},{classification:'DELAYED'},{classification:'NOT_SUBSCRIBED'},
  {sourceTime:stamp(time+1)},{sourceTime:stamp(time-60001)},{last:0},{bid:102},{ask:null},{complete:false}]){
  const {reader}=fixture({get:async()=>({...primary(),...change})});
  const r=await reader.run();assert.equal(r.ibkr,0);assert.equal(r.google,2);
 }
 const {reader}=fixture({get:async()=>primary(time,15000),now:()=>Date.parse(date+'T14:30:01Z')});
 assert.equal((await reader.run()).ibkr,0);
});
test('a known halt never becomes a Google reference',async()=>{
 const {reader,fallbacks}=fixture({get:async()=>({...primary(),halted:true})});
 const r=await reader.run();assert.equal(r.missing,2);assert.equal(fallbacks.length,0);assert.equal(r.rows[0].reason,'HALTED');
});
test('automatic fallback survives loss of the IBKR grant or a throttled upstream',async()=>{
 const off=fixture({authorized:false});assert.equal((await off.reader.run()).google,2);assert.deepEqual(off.calls,[]);
 for(const code of ['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED','IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED','IBKR_TRANSPORT_FAILED']){
  const {reader,calls}=fixture({get:async()=>{throw new DataError(code);}});
  assert.equal((await reader.run()).google,2);assert.equal(calls.length,1);
 }
});
test('fallback validates session, freshness, exact identity, OHLCV and timestamps',()=>{
 const ctx=market(time),get=s=>googleReference(s,'AAPL',ctx,time);
 assert.equal(get(series('AAPL',time-300000)).ageMs,300000);
 assert.equal(get(series('AAPL',time-360000)),null);
 assert.equal(get(series('AAPL',time+60000)),null);
 for(const patch of [{session:'EXTENDED'},{provider:'OTHER'},{ticker:'DIS'},{date:'2026-12-11'},
  {volume:0},{open:0},{close:NaN},{low:105},{high:98},{end:stamp(time+1)},{sourceId:'wrong'}]){
  const s=series('AAPL');Object.assign(s.bars[0],patch);assert.equal(get(s),null);
 }
 const s=series('AAPL');s.bars.push(s.bars[0]);assert.equal(get(s),null);
 assert.equal(get(series('DIS')),null);
});
test('slow later requests trigger a second evaluation and missing fallback fails closed',async()=>{
 let current=time;
 const {reader}=fixture({now:()=>current,get:async id=>id===2?null:primary(),google:async({ticker})=>{
  if(ticker==='DIS'){current+=60000;throw Error('private provider data');}
  return series(ticker);
 }});
 const r=await reader.run();assert.equal(r.status,'PARTIAL');assert.equal(r.rows[0].source,'GOOGLE_FINANCE_CHART_1M');
 assert.equal(r.rows[1].price,null);assert.doesNotMatch(JSON.stringify(r),/private provider data/);
 current+=250000;assert.equal(reader.status().status,'UNAVAILABLE');
});
test('closed sessions use only the final completed bar and never contact IBKR',async()=>{
 const close=Date.parse(date+'T21:00:00Z');
 const {reader,calls}=fixture({now:()=>close+60000,google:async({ticker})=>series(ticker,close)});
 const r=await reader.run();assert.equal(r.status,'LAST_SESSION');assert.equal(r.google,2);
 assert.equal(r.rows[0].realTime,false);assert.equal(calls.length,0);
 assert.equal(googleReference(series('AAPL',close-60000),'AAPL',market(close),close),null);
 assert.equal(market(Date.parse('2026-11-27T18:00:00Z')).close,780);
 assert.equal(market(Date.parse('2026-12-14T14:29:59Z')).day,'2026-12-11');
});
test('a cached prior-session basket expires at the end of the morning handover',async()=>{
 let current=time+300000;
 const {reader}=fixture({now:()=>current,get:async()=>primary(current),read:async()=>({...feed(),snapshot_date:'2026-12-11'})});
 assert.equal((await reader.run()).ibkr,2);
 current+=60000;
 assert.equal(reader.status().status,'EXPIRED');
});
test('snapshot must match the policy, membership, date and pinned universe',()=>{
 const prior={...feed(),snapshot_date:'2026-12-11'};
 assert.equal(members(prior,time).length,2);
 for(const patch of [{price_policy:'other'},{active_count:2},{snapshot_date:'2026-12-10'},
  {candidates:[{ticker:'AAPL'}]},{candidates:[{ticker:'INJECT'}]},{epoch:'bad'}]){
  assert.throws(()=>members({...feed(),...patch},time));
 }
 assert.throws(()=>members(prior,time+360000));
});
test('single flight and disconnect discard late quote responses',async()=>{
 let resolve;const {reader}=fixture({read:()=>new Promise(r=>{resolve=r;})});
 const first=reader.run();await assert.rejects(reader.run(),{code:'IBKR_COLLECTION_BUSY'});
 reader.clear();resolve(feed());await assert.rejects(first,{code:'IBKR_AUTH_CHANGED'});
 assert.equal(reader.status().status,'NOT_RUN');
});

test('a third expiring LAST still gets one fallback, never a retry or a stale projection',async()=>{
 let current=time;
 const fallbacks=[];
 // PG is stale initially. Reading PG ages DIS, then DIS ages AAPL.
 let i=0;
 const ages=[45000,55000,65000];
 const reader=createEquityQuotes({collector:{equityId:async()=>1,equityQuote:async()=>primary(time,ages[i++])},
  tokens:{status:()=>({expiresAt:stamp(time+600000)})},now:()=>current,
  read:async()=>({...feed(),candidates:[{ticker:'DIS'},{ticker:'PG'}]}),
  chart:{getMinuteHistory:async({ticker})=>{fallbacks.push(ticker);current+=10000;return series(ticker);}}});
 const r=await reader.run();
 assert.deepEqual(fallbacks,['PG','DIS','AAPL']);
 assert.equal(r.google,3);assert.equal(r.missing,0);assert.equal(r.ibkr,0);
});
