'use strict';
// Fixed read-only inputs. No workbook, account, trade, or writer client.
const {indexUniverse}=require('./index-universe.cjs');
const {localET}=require('./market-data-adapter.cjs');
const {createGoogleChartSource}=require('./google-finance-chart-source.cjs');
const {fail,safeCode}=require('./ibkr-mcp-client.cjs');
const {DATE,PRIOR}=require('./ibkr-shadow-plan.cjs');
const OBSERVER='https://vixale-engine-v2-shadow-observer.onrender.com/v2/model/snapshot';
const pinned=new Set(indexUniverse().candidates);
const validPrice=v=>Number.isFinite(v)&&v>0;
const inSession=stamp=>{
 if(typeof stamp!=='string'||!Number.isFinite(Date.parse(stamp))||!stamp.endsWith('Z'))return false;
 const et=localET(stamp);
 return et.date===DATE&&et.minute>=570&&et.minute<960;
};
function targets(feed,review){
 const check=ok=>{if(!ok)fail('IBKR_SHADOW_SNAPSHOT_INVALID');};
 check(feed?.epoch==='2026-10-19'&&feed.price_policy==='GOOGLE_LATEST_1000_MODEL_V1');
 check(feed.snapshot_date===(review?DATE:PRIOR));
 const positions=feed.active_portfolio;
 check(Array.isArray(positions)&&positions.length===feed.active_count&&positions.length<=10);
 const held=positions.map(p=>p.ticker);
 check(held.every(t=>pinned.has(t))&&new Set(held).size===held.length);
 if(!review){
  // The verified Dec 31 observer basket applies only before the Jan 4 review.
  check(held.length===6&&Array.isArray(feed.candidates)&&feed.candidates.length===5);
  const candidates=feed.candidates.map(c=>c.ticker);
  check(candidates.every(t=>pinned.has(t))&&new Set([...held,...candidates]).size===held.length+candidates.length);
  return {held,tickers:[...new Set([...held,...candidates])],references:new Map()};
 }
 check(feed.research_session_date===PRIOR&&inSession(feed.decision_at)&&
  Date.parse(feed.decision_at)>=Date.parse(DATE+'T15:00:00Z')&&Date.parse(feed.decision_at)<=Date.parse(DATE+'T15:05:00Z'));
 check(Array.isArray(feed.quote_times)&&feed.quote_times.length>0&&feed.quote_times.length<=40);
 const references=new Map();
 for(const q of feed.quote_times){
  check(pinned.has(q.ticker)&&!references.has(q.ticker)&&q.provider==='GOOGLEFINANCE'&&
   validPrice(q.price)&&inSession(q.timestamp)&&Date.parse(q.timestamp)<=Date.parse(feed.decision_at));
  references.set(q.ticker,q);
 }
 return {held,tickers:[...new Set([...held,...references.keys()])],references};
}
async function json(url,fetchFn){
 const r=await fetchFn(url,{redirect:'error',signal:AbortSignal.timeout(url===OBSERVER?75000:12000)});
 if(!r.ok){await r.body?.cancel();throw Error('UPSTREAM');}
 const text=await r.text();
 if(text.length>2000000)throw Error('SIZE');
 return JSON.parse(text);
}
async function yahooMinutes(ticker,fetchFn){
 const symbol=ticker.replace('.','-');
 const payload=await json('https://query1.finance.yahoo.com/v8/finance/chart/'+symbol+'?interval=1m&range=1d',fetchFn);
 const c=payload.chart?.result?.[0];
 if(payload.chart?.error||c?.meta?.symbol!==symbol||c.meta.dataGranularity!=='1m'||!Array.isArray(c.timestamp))throw Error('IDENTITY');
 const data=c.indicators.quote[0];
 return c.timestamp.map((ts,i)=>({start:new Date(ts*1000).toISOString(),close:data.close[i],open:data.open[i]}));
}
const bps=(a,b)=>Math.round(Math.abs(a/b-1)*1e6)/100;
function differences(bars,other){
 const seen=new Set(),matches=[];
 for(const b of other){
  if(!inSession(b.start)||!validPrice(b.close))continue;
  const t=Date.parse(b.start);
  if(seen.has(t))throw Error('DUPLICATE');
  seen.add(t);
  const bar=bars.get(t);
  if(bar)matches.push([bar,b]);
 }
 const opening=matches.find(([a,b])=>localET(a.start).minute===570&&validPrice(b.open));
 return {matched:matches.length,maxCloseBps:matches.length?Math.max(...matches.map(([a,b])=>bps(a.close,b.close))):null,
  openBps:opening?bps(opening[0].open,opening[1].open):null};
}
function addComparison(state,delta){
 if(!delta.matched)return;
 state.symbols++;state.minutes+=delta.matched;
 state.maxCloseBps=Math.max(state.maxCloseBps??0,delta.maxCloseBps);
 if(delta.openBps!==null){state.openings++;state.maxOpenBps=Math.max(state.maxOpenBps??0,delta.openBps);}
}
const counts=()=>({symbols:0,minutes:0,openings:0,maxCloseBps:null,maxOpenBps:null});
const quoteCounts=()=>({requested:0,complete:0,realTime:0,freshRealTime:0,delayed:0,frozen:0,unsubscribed:0,maxAgeMs:null});
function observeQuote(state,q){
 if(q.complete)state.complete++;
 if(q.classification==='REALTIME')state.realTime++;
 if(q.classification==='DELAYED')state.delayed++;
 if(['FROZEN','DELAYED_FROZEN'].includes(q.classification))state.frozen++;
 if(q.classification==='NOT_SUBSCRIBED')state.unsubscribed++;
 if(q.ageMs>=0&&Number.isFinite(q.ageMs))state.maxAgeMs=Math.max(state.maxAgeMs??0,q.ageMs);
 const usable=q.classification==='REALTIME'&&q.complete&&q.fresh&&!q.halted&&inSession(q.sourceTime);
 if(usable)state.freshRealTime++;
 return usable;
}
async function measurePortfolio({phase,collector,fetchFn=fetch,guard=()=>{},now=Date.now,captured=new Map()}){
 const review=['decision','assessment'].includes(phase);
 const feed=await json(OBSERVER,fetchFn);
 if(review&&feed.snapshot_date===PRIOR)return {status:'REVIEW_PENDING'};
 const {held,tickers,references}=targets(feed,review);
 if(review&&Date.parse(feed.decision_at)>now())fail('IBKR_SHADOW_SNAPSHOT_INVALID');
 const sample=phase==='capture'||review?tickers:held;
 const result={status:'MEASURED',held:quoteCounts(),other:quoteCounts(),identities:0,minuteChecks:0,
  exactOpen:0,continuous:0,positiveVolume:0,google:counts(),yahoo:counts(),decisionReferences:references.size,
  decisionMinuteMatches:0,insideMinuteRange:0,maxDecisionCloseBps:null,
  captureMatches:0,maxCaptureBps:null,maxTimeDifferenceMs:null};
 const ids=new Map();
 function blocked(e){
  if(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED','IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED'].includes(safeCode(e)))throw e;
 }
 // Sample the entire basket before doing the slower bar and external comparisons.
 for(const ticker of sample){
  guard();
  const group=held.includes(ticker)?result.held:result.other;
  group.requested++;
  try{
   const id=await collector.equityId(ticker);ids.set(ticker,id);result.identities++;
   guard();
   const q=await collector.equityQuote(id);
   if(observeQuote(group,q)&&phase==='capture')captured.set(ticker,{last:q.last,time:Date.parse(q.sourceTime)});
  }catch(e){blocked(e);}
 }
 if(phase==='bell')return result;
 for(const [ticker,ref] of references){
  const prior=captured.get(ticker);
  if(!prior)continue;
  result.captureMatches++;
  result.maxCaptureBps=Math.max(result.maxCaptureBps??0,bps(prior.last,ref.price));
  result.maxTimeDifferenceMs=Math.max(result.maxTimeDifferenceMs??0,Math.abs(prior.time-Date.parse(ref.timestamp)));
 }
 const google=createGoogleChartSource({fetchFn:(url,init)=>fetchFn(url,{...init,redirect:'error'})});
 for(const [ticker,id] of ids){
  guard();
  let h;
  try{h=await collector.minute(ticker,id);}catch(e){blocked(e);continue;}
  if(h.through!==DATE)continue;
  result.minuteChecks++;
  const bars=new Map(h.rows.map(b=>[Date.parse(b.start),b]));
  if(h.openingPresent&&h.rows[0]?.volume>0)result.exactOpen++;
  if(h.status==='PASS'&&h.openingPresent){
   result.continuous++;
   if(h.rows.every(b=>b.volume>0))result.positiveVolume++;
  }
  // Compare a verified Google reference to the matching IBKR trade minute.
  // This is a range/close diagnostic, never a substitute fill or a reprice.
  const ref=references.get(ticker);
  if(ref){
   const bar=bars.get(Math.floor(Date.parse(ref.timestamp)/60000)*60000);
   if(bar&&bar.volume>0){
    result.decisionMinuteMatches++;
    if(ref.price>=bar.low&&ref.price<=bar.high)result.insideMinuteRange++;
    result.maxDecisionCloseBps=Math.max(result.maxDecisionCloseBps??0,bps(bar.close,ref.price));
   }
  }
  if(phase==='sources'){
   const [g,y]=await Promise.allSettled([
    google.getMinuteHistory({ticker,fromDate:DATE,throughDate:DATE}).then(x=>differences(bars,x.bars)),
    yahooMinutes(ticker,fetchFn).then(x=>differences(bars,x))
   ]);
   if(g.status==='fulfilled')addComparison(result.google,g.value);
   if(y.status==='fulfilled')addComparison(result.yahoo,y.value);
  }
 }
 return result;
}
module.exports={DATE,targets,measurePortfolio,differences};
