'use strict';
const {indexUniverse}=require('./index-universe.cjs');
const {previousSession}=require('../scripts/swing-market-calendar');
const {history,completedSession}=require('./ibkr-market-data.cjs');
const {fail,safeCode}=require('./ibkr-mcp-client.cjs');
const {PRIOR}=require('./ibkr-shadow-plan.cjs');
const {localET}=require('./market-data-adapter.cjs');
let firstRequired=PRIOR;
for(let i=1;i<210;i++)firstRequired=previousSession(firstRequired);
const blocked=new Set(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED','IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED','IBKR_UPSTREAM_UNAVAILABLE','IBKR_TRANSPORT_FAILED','IBKR_AUTH_CHANGED']);
const known=new Set(['IBKR_HISTORY_SHAPE','IBKR_HISTORY_VECTORS','IBKR_HISTORY_TIME','IBKR_HISTORY_SESSION',
 'IBKR_HISTORY_DUPLICATE_OR_ORDER','IBKR_HISTORY_DELAY','IBKR_HISTORY_OHLCV','IBKR_TOOL_ERROR',
 'IBKR_SCHEMA_INVALID','IBKR_TOOL_UNAVAILABLE','IBKR_CONTRACT_UNVERIFIED','IBKR_RESPONSE_TOO_LARGE']);
function category(e){
 const code=safeCode(e);
 if(blocked.has(code))throw e;
 return known.has(code)?code:'OTHER_ERROR';
}
function increment(counts,reason){counts[reason]=(counts[reason]??0)+1;}
// Magnitudes alone cannot establish whether an adjustment is legitimate.
function rangeSummary(raw,counts){
 if(!Array.isArray(raw?.time)||raw.time.length>2000)return;
 let max=0;
 for(let i=0;i<raw.time.length;i++){
  const [o,h,l,c]=['open','high','low','close'].map(k=>raw[k]?.[i]);
  if(![o,h,l,c].every(p=>Number.isFinite(p)&&p>0)||h<l)continue;
  max=Math.max(max,o-h,c-h,l-o,l-c);
 }
 if(max>0)increment(counts,max<=1e-8?'TRACE':max<=0.01000001?'UP_TO_CENT':'OVER_CENT');
}
// The legacy magnitude histogram covers the whole response, including a
// surplus bar or a forming day. Attribute only the primary close failures
// below. Never turn an extra-bar anomaly into a native pass.
function closeProfile(raw){
 let above=0,below=0,extra=0;
 for(let i=0;i<raw.time.length;i++){
  const ts=raw.time[i];
  if(typeof ts!=='string'||!Number.isFinite(Date.parse(ts)))return 'UNCLASSIFIED';
  const {date}=localET(ts);
  if(date>PRIOR)continue;
  const h=raw.high[i],l=raw.low[i],c=raw.close[i];
  if(![h,l,c].every(v=>Number.isFinite(v)&&v>0)||h<l)return 'UNCLASSIFIED';
  if(c>=l&&c<=h)continue;
  if(date<firstRequired)extra++;
  else if(c>h)above++;
  else below++;
 }
 if(!above&&!below)return extra?'SURPLUS_ONLY':'UNCLASSIFIED';
 if(above&&below)return 'BOTH_SIDES';
 if(above)return above===1?'SINGLE_HIGH_BREACH':'REPEATED_HIGH_BREACH';
 return below===1?'SINGLE_LOW_BREACH':'REPEATED_LOW_BREACH';
}
function outcome(h){
 if(h.status==='PASS')return 'PASS';
 if(h.completedBars<200)return 'SHORT_UNDER_200';
 if(h.completedBars<210)return 'SHORT_200_TO_209';
 return 'MISSING_SESSION';
}
// Only count fixed categories. Do not pass through provider messages or values.
function reasons(rows){
 const totals={};
 for(const r of rows){
  const code=r.daily?.reason??r.reason;
  const reason=!r.daily?'IDENTITY_BLOCKED':r.daily.status==='BLOCKED'?
   (known.has(code)?code:'OTHER_ERROR'):outcome(r.daily);
  increment(totals,reason);
 }
 return totals;
}
// Reconcile the disjoint cohort counts before publishing any combined total.
function coverageSummary(universe,counts,recovery){
 const {attempted,historicalPass,missingHistorical}=universe;
 const {eligible,hourly,google,unresolved}=recovery;
 if(![attempted,historicalPass,missingHistorical,eligible,hourly,google,unresolved,...Object.values(counts)]
     .every(n=>Number.isSafeInteger(n)&&n>=0)||
    historicalPass+missingHistorical!==attempted||historicalPass!==(counts.PASS??0)||
    Object.values(counts).reduce((n,v)=>n+v,0)!==attempted||
    eligible!==(counts.IBKR_HISTORY_OHLCV??0)||hourly+google+unresolved!==eligible)
  fail('IBKR_AUDIT_COUNTS');
 return {attempted,native:historicalPass,nativeMissing:missingHistorical,
  ineligible:missingHistorical-eligible,hourly,google,unresolved,
  combined:historicalPass+hourly+google,missing:missingHistorical-hourly-google};
}
function diagnose(raw,opts){
 try{
  const h=history(raw,opts);
  return outcome(h);
 }catch(e){
  const reason=category(e);
  if(reason!=='IBKR_HISTORY_OHLCV')return reason;
  for(let i=0;i<raw.time.length;i++){
   if(Date.parse(raw.time[i])>Date.parse(opts.at))continue;
   const [o,h,l,c]=['open','high','low','close'].map(k=>raw[k][i]);
   if(![o,h,l,c].every(p=>Number.isFinite(p)&&p>0))return 'INVALID_PRICE';
   if(!Number.isFinite(raw.volume[i])||raw.volume[i]<0)return 'INVALID_VOLUME';
   if(h<l)return 'INVERTED_RANGE';
   if(o>h||o<l)return 'OPEN_OUTSIDE_RANGE';
   if(c>h||c<l)return 'CLOSE_OUTSIDE_RANGE';
  }
  return reason;
 }
}
async function runAudit({collector,client,guard,now,emit,revision}){
 const u=indexUniverse(),prior=previousSession(PRIOR);
 const totals={revision,membershipHash:u.membership.hash,through:PRIOR,replayThrough:prior,
  attempted:0,identified:0,received:0,current:{},replay:{},rangeExceptions:{},closeFailures:{}};
 const started=now();
 if(u.candidates.length!==518||completedSession(new Date(started).toISOString())!==PRIOR)fail('IBKR_COLLECTION_SESSION_CHANGED');
 const check=()=>{guard();if(now()-started>=35*60000)fail('IBKR_COLLECTION_DEADLINE');};
 for(const ticker of u.candidates){
  check();
  let id;
  try{
   id=await collector.equityId(ticker);
   if(!Number.isSafeInteger(id)||id<=0){id=null;fail('IBKR_CONTRACT_UNVERIFIED');}
  }
  catch(e){increment(totals.current,category(e));}
  if(id){
   totals.identified++;
   check();
   let raw,failed=false;
   try{raw=await client.call('get_price_history',{contract_id:id,security_type:'STK',exchange:'SMART',outside_rth:false,step:'ONE_DAY',step_count:211});}
   catch(e){failed=true;increment(totals.current,category(e));}
   if(!failed){
    totals.received++;
    rangeSummary(raw,totals.rangeExceptions);
    const opts={ticker,contractId:id,at:new Date(now()).toISOString()};
    const current=diagnose(raw,opts);
    increment(totals.current,current);
    if(current==='CLOSE_OUTSIDE_RANGE')increment(totals.closeFailures,closeProfile(raw));
    // The same payload can include the preceding session window.
    // This is a retrospective comparison only, never an original receipt.
    increment(totals.replay,diagnose(raw,{...opts,at:prior+'T22:00:00Z'}));
   }
  }
  totals.attempted++;
  if(totals.attempted%65===0)emit('AUDIT_PROGRESS',structuredClone(totals));
 }
 check();
 if(Object.values(totals.closeFailures).reduce((n,x)=>n+x,0)!==(totals.current.CLOSE_OUTSIDE_RANGE??0)||
  Object.values(totals.current).reduce((n,x)=>n+x,0)!==totals.attempted||
  Object.values(totals.replay).reduce((n,x)=>n+x,0)!==totals.received)fail('IBKR_AUDIT_COUNTS');
 return totals;
}
module.exports={diagnose,runAudit,reasons,coverageSummary,closeProfile};
