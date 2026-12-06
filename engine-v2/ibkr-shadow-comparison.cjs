'use strict';
const {createGoogleChartSource}=require('./google-finance-chart-source.cjs');
const {comparison}=require('./ibkr-market-data.cjs');
const {localET}=require('./market-data-adapter.cjs');
const {digest}=require('./ibkr-mcp-client.cjs');
function createShadowComparison({fetchFn=fetch}={}){
 const google=createGoogleChartSource({fetchFn,allowShortHistory:true,allowUnavailable:true});
 return async({ticker,rows,through})=>{
  // Fixed small acceptance sample. This module never imports a writer or Sheets.
  if(ticker!=='AAPL')throw Error('COMPARISON_SAMPLE_ONLY');
  const report={mode:'SHADOW_ONLY',ticker};
  try{
   const next=new Date(Date.parse(through+'T12:00:00Z')+86400000).toISOString().slice(0,10);
   const [g]=await google.getDailyMany({tickers:[ticker],date:next});
   const q=g.chart.indicators.quote[0];
   const other=g.chart.timestamp.map((t,i)=>({date:localET(new Date(t*1000).toISOString()).date,close:q.close[i],volume:q.volume[i]}));
   report.google={...comparison(rows,other),sourceHash:g.rawHash};
  }catch{report.google={status:'UNAVAILABLE'};}
  try{
   const r=await fetchFn('https://query1.finance.yahoo.com/v8/finance/chart/AAPL?range=2y&interval=1d',{redirect:'error',signal:AbortSignal.timeout(20000)});
   if(!r.ok){await r.body?.cancel();throw Error('UPSTREAM');}
   const text=await r.text();if(text.length>2000000)throw Error('SIZE');
   const raw=JSON.parse(text),c=raw.chart?.result?.[0];if(raw.chart?.error||c?.meta?.symbol!=='AAPL')throw Error('IDENTITY');
   const q=c.indicators.quote[0],other=c.timestamp.map((t,i)=>({date:localET(new Date(t*1000).toISOString()).date,close:q.close[i],volume:q.volume[i]}));
   report.yahoo={...comparison(rows,other),sourceHash:digest(raw)};
  }catch{report.yahoo={status:'UNAVAILABLE'};}
  return report;
 };
}
module.exports={createShadowComparison};
