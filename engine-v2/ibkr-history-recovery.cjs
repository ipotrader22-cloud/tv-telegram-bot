'use strict';
// Separate whole-series shadow measurements. Never patch a rejected daily candle.
const {session,previousSession}=require('../scripts/swing-market-calendar');
const {localET}=require('./market-data-adapter.cjs');
const {createGoogleChartSource}=require('./google-finance-chart-source.cjs');
const {indexUniverse}=require('./index-universe.cjs');
const {safeCode,fail}=require('./ibkr-mcp-client.cjs');
const {DATE,PRIOR}=require('./ibkr-shadow-plan.cjs');
const {history}=require('./ibkr-market-data.cjs');
const fields=['open','high','low','close','volume'];
const universe=indexUniverse();
const dates=[PRIOR];
while(dates.length<210)dates.unshift(previousSession(dates[0]));
function valid(o,h,l,c,v){
 return [o,h,l,c].every(n=>Number.isFinite(n)&&n>0)&&h>=Math.max(o,c)&&l<=Math.min(o,c)&&Number.isFinite(v)&&v>0;
}
function hourlySeries(raw,opts,record=()=>{}){
 function reject(reason){record(reason);return undefined;}
 if(raw?.error||raw?.source!=='Last'||raw.chart_step!==3600||
    !Array.isArray(raw.time)||raw.time.length>1500||raw.time.length<210||
    fields.some(k=>!Array.isArray(raw[k])||raw[k].length!==raw.time.length))return reject('SHAPE');
 const days=new Map();
 let previous=0;
 for(let i=0;i<raw.time.length;i++){
  const ts=raw.time[i],time=Date.parse(ts);
  if(typeof ts!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:00(?:\.0+)?Z$/.test(ts)||
     !Number.isFinite(time)||time<=previous||time>Date.parse(opts.at))return reject('TIMESTAMP');
  previous=time;
  const {date,minute}=localET(ts);
  if(date<dates[0])continue;
  if(date>PRIOR)return reject('AFTER_CUTOFF');
  if(!valid(...fields.map(k=>raw[k][i])))return reject(raw.volume[i]===0?'ZERO_VOLUME':'OHLCV');
  if(!days.has(date))days.set(date,[]);
  days.get(date).push({minute,i});
 }
 if(days.size!==210)return reject('SESSION_COUNT');
 const d={source:'Last',chart_step:86400,delayed:raw.delayed,time:[],open:[],high:[],low:[],close:[],volume:[]};
 let alignment;
 for(const date of dates){
  const bars=days.get(date);
  if(!bars||bars[0].minute!==570)return reject('OPENING');
  // Some charts have a short opening bucket, others a short closing bucket.
  alignment??=bars[1]?.minute;
  if(![600,630].includes(alignment))return reject('ALIGNMENT');
  const [h,m]=session(date).closeEt.split(':').map(Number);
  const expected=[570];
  for(let t=alignment;t<h*60+m;t+=60)expected.push(t);
  if(bars.length!==expected.length||bars.some((b,j)=>b.minute!==expected[j]))return reject('GRID');
  d.time.push(raw.time[bars[0].i]);
  d.open.push(raw.open[bars[0].i]);
  d.high.push(Math.max(...bars.map(b=>raw.high[b.i])));
  d.low.push(Math.min(...bars.map(b=>raw.low[b.i])));
  d.close.push(raw.close[bars.at(-1).i]);
  d.volume.push(bars.reduce((n,b)=>n+raw.volume[b.i],0));
 }
 const result=history(d,opts);
 if(result.status!=='PASS'||result.through!==PRIOR)return reject('DAILY_VALIDATION');
 return {...result,provider:'IBKR_MCP_HOURLY_AGGREGATE',
  rows:result.rows.map(r=>({...r,provider:'IBKR_MCP_HOURLY_AGGREGATE',sourceId:r.sourceId.replace(':ONE_DAY:',':RTH_HOURLY:')}))};
}
function googleComplete(series,ticker){
 const c=series?.chart,q=c?.indicators?.quote?.[0],t=c?.timestamp;
 if(series?.ticker!==ticker||series.source!=='GOOGLE_FINANCE_CHART_1DAY'||
    series.exchange!==universe.exchanges[ticker]||c?.meta?.symbol!==ticker||
    !/^[a-f0-9]{64}$/.test(series.rawHash??'')||!Array.isArray(t)||t.length<210||
    fields.some(k=>!Array.isArray(q?.[k])||q[k].length!==t.length))return false;
 return dates.every((date,j)=>{
  const i=t.length-210+j;
  return Number.isSafeInteger(t[i])&&localET(new Date(t[i]*1000).toISOString()).date===date&&valid(...fields.map(k=>q[k][i]));
 });
}
async function recoverHistory({rows,collector,client,now,guard,end,
 google=createGoogleChartSource({fetchFn:(url,opts)=>fetch(url,{...opts,redirect:'error'}),allowShortHistory:true,allowUnavailable:true})}){
 const eligible=rows.filter(r=>r.daily?.reason==='IBKR_HISTORY_OHLCV'&&universe.candidates.includes(r.ticker));
 const counts={eligible:eligible.length,hourly:0,google:0,unresolved:eligible.length,hourlyRequests:0,googleGroups:0,budgetLimited:false};
 const pending=[];
 const hourlyOutcomes={},googleOutcomes={};
 const note=(totals,key,n=1)=>{totals[key]=(totals[key]??0)+n;};
 const hourlyReason=key=>note(hourlyOutcomes,key);
 let rejects=0;
 for(const {ticker} of eligible){
  guard();
  if(end-now()<70000){
   counts.budgetLimited=true;hourlyReason('BUDGET');pending.push(ticker);continue;
  }
  if(rejects>=2){hourlyReason('CIRCUIT_OPEN');pending.push(ticker);continue;}
  try{
   const contractId=await collector.equityId(ticker);
   guard();
   counts.hourlyRequests++;
   const raw=await client.call('get_price_history',{contract_id:contractId,security_type:'STK',exchange:'SMART',
    outside_rth:false,step:'ONE_HOUR',step_count:1500});
   guard();
   rejects=0;
   if(hourlySeries(raw,{ticker,contractId,at:new Date(now()).toISOString()},hourlyReason)){
    hourlyReason('PASS');
    counts.hourly++;counts.unresolved--;continue;
   }
  }catch(e){
   rejects++;
   if(!['IBKR_TOOL_ERROR','IBKR_SCHEMA_INVALID','IBKR_RESPONSE_TOO_LARGE','IBKR_HISTORY_OHLCV','IBKR_HISTORY_DELAY'].includes(safeCode(e)))throw e;
   hourlyReason(safeCode(e));
  }
  pending.push(ticker);
 }
 for(let i=0;i<pending.length;i+=4){
  guard();
  if(end-now()<40000){counts.budgetLimited=true;note(googleOutcomes,'BUDGET',pending.length-i);break;}
  const tickers=pending.slice(i,i+4);
  counts.googleGroups++;
  try{
   const results=await google.getDailyMany({tickers,date:DATE});
   const accepted=tickers.map(ticker=>{
    const found=results.filter(s=>s.ticker===ticker);
    return found.length===1&&googleComplete(found[0],ticker);
   });
   for(const ok of accepted){
    if(ok){note(googleOutcomes,'PASS');counts.google++;counts.unresolved--;}
    else note(googleOutcomes,'INVALID_SERIES');
   }
  }catch(e){
   note(googleOutcomes,'GROUP_FAILED',tickers.length);
   if(e.message==='GOOGLE_CHART_ACCESS_RESTRICTED'||e.message==='GOOGLE_CHART_TRANSPORT_FAILED'){
    const left=pending.length-i-tickers.length;
    if(left)note(googleOutcomes,'UPSTREAM_STOP',left);
    break;
   }
  }
 }
 guard();
 const sum=obj=>Object.values(obj).reduce((total,n)=>total+n,0);
 if(sum(hourlyOutcomes)!==counts.eligible||sum(googleOutcomes)!==pending.length||
    counts.hourly+counts.google+counts.unresolved!==counts.eligible)fail('IBKR_AUDIT_COUNTS');
 return {...counts,hourlyOutcomes,googleOutcomes};
}
module.exports={hourlySeries,googleComplete,recoverHistory};
