'use strict';
// Internal portfolio quotes only. No order, account, writer or workbook dependency.
const {session,previousSession}=require('../scripts/swing-market-calendar');
const {localET}=require('./market-data-adapter.cjs');
const {indexUniverse}=require('./index-universe.cjs');
const {createGoogleChartSource}=require('./google-finance-chart-source.cjs');
const {fail,safeCode}=require('./ibkr-mcp-client.cjs');
const OBSERVER='https://vixale-engine-v2-shadow-observer.onrender.com/v2/model/snapshot';
const pinned=new Set(indexUniverse().candidates);
const positive=n=>Number.isFinite(n)&&n>0;
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const stamp=ms=>new Date(ms).toISOString();
function market(at){
 const et=localET(stamp(at)),today=session(et.date);
 const live=today.open&&et.minute>=570&&et.minute<minutes(today.closeEt);
 const day=today.open&&et.minute>=570?et.date:previousSession(et.date);
 return {day,live,close:minutes(session(day).closeEt)};
}
function members(feed,at){
 const et=localET(stamp(at)),ctx=market(at);
 const allowed=[ctx.day];
 if(ctx.live&&et.minute<=605)allowed.push(previousSession(ctx.day));
 if(feed?.epoch!=='2026-10-19'||feed.price_policy!=='GOOGLE_LATEST_1000_MODEL_V1'||
  !allowed.includes(feed.snapshot_date)||!Array.isArray(feed.active_portfolio)||
  feed.active_portfolio.length!==feed.active_count||feed.active_count>10||
  !Array.isArray(feed.candidates)||feed.candidates.length>10)fail('IBKR_SHADOW_SNAPSHOT_INVALID');
 const tickers=[...feed.active_portfolio,...feed.candidates].map(p=>p?.ticker);
 if(!tickers.length||new Set(tickers).size!==tickers.length||tickers.some(t=>!pinned.has(t)))fail('IBKR_SHADOW_SNAPSHOT_INVALID');
 return tickers;
}
async function snapshot(fetchFn){
 const r=await fetchFn(OBSERVER,{redirect:'error',signal:AbortSignal.timeout(75000)});
 if(!r.ok){await r.body?.cancel();fail('IBKR_SNAPSHOT_UNAVAILABLE');}
 const text=await r.text();
 if(text.length>2000000)fail('IBKR_SHADOW_SNAPSHOT_INVALID');
 return JSON.parse(text);
}
function primaryReason(q,ctx,at){
 if(!ctx.live)return 'MARKET_CLOSED';
 if(q?.halted)return 'HALTED';
 if(!q)return 'IBKR_UNAVAILABLE';
 if(q.classification!=='REALTIME')return 'NOT_REALTIME';
 if(!q.complete||!positive(q.last)||!positive(q.bid)||!positive(q.ask)||q.ask<q.bid)return 'INCOMPLETE';
 const time=Date.parse(q.sourceTime);
 if(!Number.isFinite(time)||!Number.isFinite(Date.parse(q.observedAt))||time>at||
  time>Date.parse(q.observedAt)||Date.parse(q.observedAt)>at||!q.fresh||at-time>60000)return 'STALE_OR_INVALID';
 const et=localET(q.sourceTime);
 return et.date===ctx.day&&et.minute>=570&&et.minute<ctx.close?null:'WRONG_SESSION';
}
function googleReference(series,ticker,ctx,at){
 if(series?.ticker!==ticker||!Array.isArray(series.bars))return null;
 const seen=new Set();
 let latest=null;
 for(const b of series.bars){
  const start=Date.parse(b.start),end=Date.parse(b.end);
  if(b.ticker!==ticker||b.date!==ctx.day||b.provider!=='GOOGLE_FINANCE_CHART'||
   b.session!=='REGULAR'||!b.sourceId?.startsWith('GOOGLE_CHART_1M:'+ticker+':')||
   !Number.isFinite(start)||start%60000||end!==start+60000||seen.has(start))return null;
  const et=localET(b.start);
  if(et.date!==ctx.day||et.minute<570||et.minute>=ctx.close)return null;
  seen.add(start);
  if(end<=at&&(!latest||end>latest.end))latest={bar:b,end,minute:et.minute};
 }
 if(!latest)return null;
 const {bar,end,minute}=latest;
 if(![bar.open,bar.high,bar.low,bar.close,bar.volume].every(positive)||
  bar.low>Math.min(bar.open,bar.close)||bar.high<Math.max(bar.open,bar.close)||
  (ctx.live?at-end>300000:minute!==ctx.close-1))return null;
 return {source:'GOOGLE_FINANCE_CHART_1M',kind:ctx.live?'COMPLETED_MINUTE_BAR_CLOSE':'LAST_SESSION_MINUTE_CLOSE',
  price:bar.close,timestamp:stamp(end),ageMs:at-end,realTime:false,indicative:true};
}
// Recheck every symbol together when returning a basket. A slow later read
// must not make a previously fresh LAST look current indefinitely.
function project(batch,at){
 const ctx=market(at);
 if(batch.day!==ctx.day||batch.live!==ctx.live||at<batch.started)fail('IBKR_COLLECTION_SESSION_CHANGED');
 if(batch.portfolioDate!==ctx.day&&localET(stamp(at)).minute>605)fail('IBKR_COLLECTION_SESSION_CHANGED');
 const rows=batch.items.map(({ticker,quote,reason,google,fallbackFailure})=>{
  const why=reason||primaryReason(quote,ctx,at);
  if(!why)return {ticker,source:'IBKR_MCP',kind:'LAST',price:quote.last,timestamp:quote.sourceTime,
   ageMs:at-Date.parse(quote.sourceTime),realTime:true,indicative:false,bid:quote.bid,ask:quote.ask,
   bidAskTimestampVerified:false};
  if(why!=='HALTED'&&google){
   const ageMs=at-Date.parse(google.timestamp);
   if(ageMs>=0&&(!ctx.live||ageMs<=300000))return {ticker,...google,ageMs,reason:why};
  }
  const missingReason=why==='HALTED'?'HALTED':google?'BAR_EXPIRED':fallbackFailure||'NOT_CHECKED';
  return {ticker,source:'UNAVAILABLE',reason:why,missingReason,realTime:false,price:null};
 });
 const ibkr=rows.filter(x=>x.realTime).length,google=rows.filter(x=>x.source==='GOOGLE_FINANCE_CHART_1M').length;
 const missing=rows.length-ibkr-google;
 return {mode:'SHADOW_ONLY',session:ctx.day,marketOpen:ctx.live,portfolioDate:batch.portfolioDate,
  startedAt:stamp(batch.started),asOf:stamp(at),ibkr,google,missing,rows,
  status:missing===rows.length?'UNAVAILABLE':missing?'PARTIAL':!ctx.live?'LAST_SESSION':google?'INDICATIVE':'REALTIME',
  financialWriter:false,orders:false,productionProvider:false};
}
function createEquityQuotes({collector,tokens,fetchFn=fetch,now=()=>Date.now(),read=()=>snapshot(fetchFn),
 chart=createGoogleChartSource({fetchFn:(url,options)=>fetchFn(url,{...options,redirect:'error'})})}){
 let running=false,epoch=0,batch=null,failure=null;
 async function run({guard=()=>{}}={}){
  if(running)fail('IBKR_COLLECTION_BUSY',409);
  running=true;const generation=epoch;batch=null;failure=null;
  try{
   guard();
   const feed=await read(),started=now(),ctx=market(started),tickers=members(feed,started);
   const check=()=>{
    guard();
    if(epoch!==generation)fail('IBKR_AUTH_CHANGED',409);
    if(now()-started>=120000)fail('IBKR_COLLECTION_DEADLINE');
   };
   let skip=tokens.status().expiresAt?null:'AUTH_REQUIRED';
   const items=[];
   for(const ticker of tickers){
    check();
    const row={ticker};items.push(row);
    if(!ctx.live){row.reason='MARKET_CLOSED';continue;}
    if(skip){row.reason=skip;continue;}
    try{
     const id=await collector.equityId(ticker);
     check();
     row.quote=await collector.equityQuote(id);
    }catch(e){
     const code=safeCode(e);
     if(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED'].includes(code))skip='AUTH_REQUIRED';
     if(['IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED','IBKR_UPSTREAM_UNAVAILABLE','IBKR_TRANSPORT_FAILED'].includes(code))skip='IBKR_UNAVAILABLE';
     row.reason=skip||'IBKR_UNAVAILABLE';
    }
   }
   // Never borrow Google as a trade, a bid/ask or a replacement for a halt.
   // Re-evaluate at one common cutoff after each slow read. Each symbol
   // can consume at most one chart request, including failures.
   let cutoff;
   for(;;){
    check();
    cutoff=now();
    const row=items.find(item=>{
     if(item.checked)return false;
     const why=item.reason||primaryReason(item.quote,ctx,cutoff);
     return why&&why!=='HALTED';
    });
    if(!row)break;
    row.checked=true;
    try{
     const series=await chart.getMinuteHistory({ticker:row.ticker,fromDate:ctx.day,throughDate:ctx.day});
     row.google=googleReference(series,row.ticker,ctx,cutoff);
     if(!row.google)row.fallbackFailure='BAR_REJECTED';
    }catch{row.fallbackFailure='CHART_FAILED';}
   }
   const next={...ctx,portfolioDate:feed.snapshot_date,items,started};
   const result=project(next,cutoff);
   batch=next;
   return result;
  }catch(e){
   if(generation===epoch)failure=['IBKR_SHADOW_SNAPSHOT_INVALID','IBKR_COLLECTION_DEADLINE','IBKR_COLLECTION_SESSION_CHANGED'].includes(safeCode(e))?safeCode(e):'IBKR_QUOTE_CHECK_FAILED';
   throw e;
  }finally{running=false;}
 }
 function status(){
  if(!batch)return {status:running?'RUNNING':failure?'BLOCKED':'NOT_RUN',reason:failure};
  try{return project(batch,now());}catch{return {status:'EXPIRED'};}
 }
 return {run,status,running:()=>running,clear:()=>{epoch++;batch=null;failure=null;}};
}
module.exports={market,members,primaryReason,googleReference,createEquityQuotes};
