'use strict';
// Read-only source/held-history preflight. Never calls a writer, prepares a
// financial artifact, publishes a Sheet, or constructs a Resend client.
const {localET}=require('./market-data-adapter.cjs');
const {sessionEvidence}=require('./nyse-session-adapter.cjs');
const {previousSession}=require('../scripts/swing-market-calendar');
const {etTime}=require('./delayed-model-policy.cjs');
const {parseV2Universe}=require('./research-universe.cjs');
const {createGoogleChartSource}=require('./google-finance-chart-source.cjs');
const {safePreopenFailure}=require('./staging-cron.cjs');
function allowedDate(date,now){
 const today=localET(now).date;
 if(date===today)return sessionEvidence(date).isTradingDay;
 let d=new Date(today+'T12:00:00Z');
 for(let i=0;i<7;i++){d.setUTCDate(d.getUTCDate()+1);const next=d.toISOString().slice(0,10);
  if(sessionEvidence(next).isTradingDay)return date===next;}
 return false;
}
async function carriedCoverage({held,daily,source,sourceSession,historicalArchive}){
 const hm=sessionEvidence(sourceSession).closeEt.split(':').map(Number);
 const through=etTime(sourceSession,hm[0]*60+hm[1]);
 for(const position of held){
  const item=daily.get(position.ticker);
  if(!item)throw Error('GOOGLE_HISTORICAL_OPEN_MISSING');
  const evidence={source:item.source,rawHash:item.rawHash,
   ...require('../scripts/swing-daily-research-inputs').analyze(item.chart,
    // analyze() needs the research date, not a falsified clock.
    item.researchDate,{completedSessionOnly:true})};
  const request={position,through,dailyBars:evidence.bars,dailyEvidence:evidence,...(historicalArchive?{historicalArchive}:{})};
  try{require('./google-target-window.cjs').googleHistoricalExit({...request,bars:[]});}
  catch(error){
   if(error.message!=='GOOGLE_MINUTE_COVERAGE_GAP')throw error;
   const from=position.lastTargetCheckedAt||position.entryTime;
   if(!Number.isFinite(Date.parse(from)))throw Error('HOLDING_SCAN_START_MISSING');
   const minutes=await source.getMinuteHistory({ticker:position.ticker,
    fromDate:localET(from).date,throughDate:sourceSession});
   require('./google-target-window.cjs').googleHistoricalExit({...request,bars:minutes.bars});
  }
 }
 return held.length;
}
async function runReadiness({date,env=process.env,clock=()=>new Date(),sourceOnly=false,
 source,readPrior=require('./clean-ledger.cjs').readLastCleanState}={}){
 const result={status:'BLOCKED',date,checkedAt:clock().toISOString(),readOnly:true,
  writesPerformed:false,emailSent:false,productionCutover:false,exitCode:1};
 let stage='CONFIGURATION';
 try{
  if(env.VIXALE_V2_SHADOW_MODE!=='READ_ONLY'||
     env.VIXALE_V2_STAGING_PRICE_POLICY!=='GOOGLE_LATEST_1000_MODEL_V1')throw Error('READINESS_CONFIGURATION_INVALID');
  if(!/^20\d\d-\d\d-\d\d$/.test(date||'')||!allowedDate(date,result.checkedAt))throw Error('READINESS_DATE_NOT_ALLOWED');
  const sourceSession=previousSession(date),hm=sessionEvidence(sourceSession).closeEt.split(':').map(Number);
  if(Date.parse(etTime(sourceSession,hm[0]*60+hm[1]))>Date.parse(result.checkedAt))throw Error('READINESS_SESSION_NOT_COMPLETED');
  result.sourceSession=sourceSession;
  const universe=parseV2Universe(env.VIXALE_V2_RESEARCH_UNIVERSE,{date});
  const symbols=[...new Set(universe.symbols||[...universe.candidates,...universe.benchmarks])];
  result.requiredSymbols=symbols.length;result.certifiedSymbols=0;result.unscoredExclusions=0;
  let prior=null;
  if(!sourceOnly){stage='DATABASE';prior=await readPrior({url:env.VIXALE_V2_SHADOW_DATABASE_URL});
   result.database='READ_VERIFIED';result.priorDate=prior?.date||null;result.heldCount=prior?.active?.length||0;}
  else result.database='NOT_CHECKED';
  const held=prior?.active||[],daily=new Map();
  const provider=source||createGoogleChartSource({concurrency:4,
   allowShortHistory:!!universe.membership,allowUnavailable:!!universe.membership});
  stage='DAILY';
  await provider.getDailyMany({tickers:symbols,date,onBatch:items=>{
   for(const item of items){
    if(item.unavailable||item.chart.timestamp.length<200){
     if(!universe.membership||universe.benchmarks.includes(item.ticker))throw Error('READINESS_BENCHMARK_INCOMPLETE');
     result.unscoredExclusions++;continue;
    }
    result.certifiedSymbols++;
    if(held.some(x=>x.ticker===item.ticker))daily.set(item.ticker,{...item,researchDate:date});
   }
  }});
  if(result.certifiedSymbols+result.unscoredExclusions!==symbols.length)throw Error('READINESS_COVERAGE_INCOMPLETE');
  result.daily='PASS';stage='CARRIED_HISTORY';
  if(!sourceOnly){const historicalArchive=await require('./ibkr-historical-proof.cjs').readArchive({url:env.VIXALE_V2_SHADOW_DATABASE_URL,date,previous:prior});
   result.historicalSupplementBars=historicalArchive?5:0;
   result.carriedHistoryCount=await carriedCoverage({held,daily,source:provider,sourceSession,historicalArchive});result.carriedHistory='PASS';}
  else result.carriedHistory='NOT_CHECKED';
  result.status=sourceOnly?'HISTORY_SOURCE_READY':'PREOPEN_SOURCE_READY';result.exitCode=0;
 }catch(error){
  const fixed=new Set(['READINESS_CONFIGURATION_INVALID','READINESS_DATE_NOT_ALLOWED',
   'READINESS_SESSION_NOT_COMPLETED','READINESS_BENCHMARK_INCOMPLETE','READINESS_COVERAGE_INCOMPLETE']);
  result.stage=stage;result.reason=fixed.has(error?.message)?error.message:
   stage==='DATABASE'?'STAGING_PREOPEN_LEDGER_UNAVAILABLE':safePreopenFailure(error);
  if(result.reason==='STAGING_GOOGLE_DAILY_SESSION_MISSING'&&
     typeof error.ticker==='string'&&Object.hasOwn(require('./google-finance-chart-source.cjs').SYMBOLS,error.ticker))result.ticker=error.ticker;
  for(const key of ['expectedSession','observedSession'])
   if(typeof error?.[key]==='string'&&/^20\d\d-\d\d-\d\d$/.test(error[key]))result[key]=error[key];
 }
 return result;
}
if(require.main===module)runReadiness({date:process.env.VIXALE_V2_PREOPEN_READINESS_DATE,
 sourceOnly:process.env.VIXALE_V2_READINESS_SOURCE_ONLY==='YES'}).then(r=>{console.log(JSON.stringify(r));process.exitCode=r.exitCode});
module.exports={runReadiness,allowedDate,carriedCoverage};
