'use strict';
// Owner-approved, one-time historical proof. Never a research/quote provider.
const {hash,priorIdentity,etTime}=require('./delayed-model-policy.cjs');
const {localET}=require('./market-data-adapter.cjs');
const POLICY='IBKR_NOV27_2026_HISTORICAL_PROOF_V1',DATE='2026-12-01',SESSION='2026-11-27';
const CONTRACTS=Object.freeze({CAH:5407,BDX:4886,CHD:5651,AZO:4750,MRSH:9705});
// Pins the actual connector responses approved by the owner; not merely a
// caller-supplied checksum. Raw market data remains in private source storage.
const APPROVED_PACKET_HASH='e91769807387e5ae98fb5429de14c6f1714e91e5393b850038920b2a47579d1d';
const CACHE_KEY=hash({namespace:POLICY,date:DATE,session:SESSION});
const fail=()=>{throw Error('IBKR_HISTORICAL_PROOF_INVALID')};
const lotHash=p=>hash({ticker:p.ticker,entryDate:p.entryDate,entryTime:p.entryTime,
 entryPrice:p.entryPrice,lastTargetCheckedAt:p.lastTargetCheckedAt});
// Dependency injection is for synthetic tests. All runtime entry points below
// use the compiled approval pin; no environment/request can replace that pin.
function createArchiveTools(trustedHash){
 function validatePacket(p){
  if(!p||hash(p)!==trustedHash||p.schemaVersion!==1||p.policy!==POLICY||p.provider!=='IBKR_CONNECTOR'||
   p.session!==SESSION||p.decisionDate!==DATE||!Number.isFinite(Date.parse(p.capturedAt))||
   Date.parse(p.capturedAt)<Date.parse(etTime(SESSION,780))||Date.parse(p.capturedAt)>=Date.parse(etTime(DATE,568))||
   !Array.isArray(p.requests)||p.requests.length!==5)fail();
  const result=new Map();
  for(const r of p.requests){
   if(!Object.hasOwn(CONTRACTS,r.ticker)||r.contractId!==CONTRACTS[r.ticker]||result.has(r.ticker)||
    r.exchange!=='SMART'||r.securityType!=='STK'||r.outsideRth!==false||r.period!=='ONE_WEEK'||
    r.step!=='ONE_DAY'||r.includeCorporateActions!==true)fail();
   const d=r.response,fields=['open','high','low','close','volume'];
   if(d?.source!=='Last'||d.chart_step!==86400||!Array.isArray(d.time)||d.time.length!==3||
    fields.some(k=>!Array.isArray(d[k])||d[k].length!==d.time.length))fail();
   const rows=new Map();
   for(let i=0;i<d.time.length;i++){
    const t=d.time[i],date=Number.isFinite(Date.parse(t))?localET(t).date:null;
    if(!['2026-11-25',SESSION,'2026-11-30'].includes(date)||rows.has(date)||
     Date.parse(t)!==Date.parse(etTime(date,570)))fail();
    const b={date,...Object.fromEntries(fields.map(k=>[k,d[k][i]]))};
    if(fields.some(k=>!Number.isFinite(b[k]))||Math.min(b.open,b.high,b.low,b.close)<=0||b.volume<0||
     b.high<Math.max(b.open,b.close,b.low)||b.low>Math.min(b.open,b.close,b.high))fail();
    rows.set(date,b);
   }
   // Unknown adjustments are not normalized. Reject a reported action in the
   // proof interval and verify opening/closing price basis against Google below.
   if(d.corp_actions!==undefined&&!Array.isArray(d.corp_actions))fail();
   for(const action of d.corp_actions||[]){
    if(!/^\d{8}$/.test(action.date||''))fail();
    if(action.date>='20261125'&&action.date<='20261201')throw Error('IBKR_HISTORICAL_CORPORATE_ACTION');
   }
   result.set(r.ticker,{rows,contractId:r.contractId,responseHash:hash(d)});
  }
  return result;
 }
 function bindArchive(packet,previous){
  validatePacket(packet);
  if(previous?.epoch!=='2026-10-19'||previous.date!=='2026-11-27'||!Array.isArray(previous.active))fail();
  const lotHashes={};
  for(const ticker of Object.keys(CONTRACTS)){
   const lots=previous.active.filter(x=>x.ticker===ticker);if(lots.length!==1)fail();
   lotHashes[ticker]=lotHash(lots[0]);
  }
  const a={policy:POLICY,date:DATE,priorHash:hash(priorIdentity(previous)),lotHashes,packet};
  return {...a,fingerprint:hash(a)};
 }
 function validateArchive(a,{date=DATE,previous}={}){
  if(!a||date!==DATE||a.policy!==POLICY||a.date!==date||!a.lotHashes||
   Object.keys(a.lotHashes).sort().join(',')!==Object.keys(CONTRACTS).sort().join(','))fail();
  const {fingerprint,...payload}=a;if(fingerprint!==hash(payload))fail();
  validatePacket(a.packet);
  if(previous&&bindArchive(a.packet,previous).fingerprint!==fingerprint)fail();
  return a;
 }
 function supplement({archive,position,through,dailyBars,dailyEvidence}){
  if(!archive)return null;
  validateArchive(archive);
  if(!Object.hasOwn(CONTRACTS,position.ticker))return null;
  if(archive.lotHashes[position.ticker]!==lotHash(position)||localET(through).date!=='2026-11-30'||
   dailyEvidence?.source!=='GOOGLE_FINANCE_CHART_1DAY'||dailyEvidence.metrics?.symbol!==position.ticker||
   dailyEvidence.metrics?.lastCompleteDate!=='2026-11-30'||!/^[a-f0-9]{64}$/.test(dailyEvidence.rawHash||'')||
   hash(dailyEvidence.bars)!==hash(dailyBars))fail();
  const item=validatePacket(archive.packet).get(position.ticker);
  for(const date of ['2026-11-25','2026-11-30']){
   const google=dailyBars.find(x=>x.date===date),ibkr=item.rows.get(date);
   // Neighboring sessions must establish the same price basis. Different
   // consolidated highs are retained by provider, never used to overwrite Google.
   if(!google||['open','close'].some(k=>!Number.isFinite(google[k])||Math.abs(google[k]-ibkr[k])>0.01000001)||
    (google.high+1e-9<position.entryPrice*1.1)!==(ibkr.high+1e-9<position.entryPrice*1.1))
    throw Error('IBKR_HISTORICAL_PRICE_CONFLICT');
  }
  const bar=item.rows.get(SESSION),existing=dailyBars.find(x=>x.date===SESSION);
  if(existing){
   if(['open','high','low','close'].some(k=>Math.abs(existing[k]-bar[k])>0.01000001))
    throw Error('IBKR_HISTORICAL_PRICE_CONFLICT');
   return null;
  }
  return {bar,sourceId:'IBKR_HISTORICAL_DAILY:'+position.ticker+':'+SESSION+':'+item.responseHash};
 }
 return {validatePacket,bindArchive,validateArchive,supplement};
}
const strict=createArchiveTools(APPROVED_PACKET_HASH);
async function readArchive({url,date,previous,sourceCache,clientFactory}={}){
 if(date!==DATE||!previous?.active?.length)return null;
 let a;
 if(sourceCache)a=await sourceCache.get(DATE,CACHE_KEY);
 else{
  const name=require('./clean-ledger.cjs').dbName(url),{Client}=require('pg');
  const db=(clientFactory||((opts)=>new Client(opts)))({connectionString:url,connectionTimeoutMillis:5000,statement_timeout:5000});
  await db.connect();
  try{await db.query('BEGIN READ ONLY');
   if((await db.query('SELECT current_database() AS db')).rows[0].db!==name)fail();
   const exists=await db.query("SELECT to_regclass('vixale_v2.preopen_source_cache') AS name");
   if(exists.rows[0].name){const q=await db.query('SELECT artifact FROM vixale_v2.preopen_source_cache WHERE session_date=$1 AND cache_key=$2',[DATE,CACHE_KEY]);a=require('./evidence-storage.cjs').decodeEvidence(q.rows[0]?.artifact);}
   await db.query('COMMIT');
  }catch(e){try{await db.query('ROLLBACK')}catch{}throw e}finally{await db.end()}
 }
 return a?strict.validateArchive(a,{date,previous}):null;
}
function createImporter(archiveTools=strict){return async function importPacket({packet,url,clock=()=>new Date(),store,readPrior=require('./clean-ledger.cjs').readLastCleanState}={}){
 archiveTools.validatePacket(packet);
 const et=localET(clock().toISOString());if(et.date!==DATE||et.minute>=568)throw Error('IBKR_HISTORICAL_IMPORT_WINDOW');
 const repo=store||require('./staging-pipeline-store.cjs').createPipelineStore({url});
 return repo.withLock(async journal=>{
  const previous=await readPrior({url}),archive=archiveTools.bindArchive(packet,previous);
  const old=await journal.sourceCache.get(DATE,CACHE_KEY);
  if(old){archiveTools.validateArchive(old,{date:DATE,previous});if(old.fingerprint!==archive.fingerprint)fail();
   return {status:'ALREADY_IMPORTED',bars:5,fingerprint:old.fingerprint,sourceEvidenceWritten:false,financialWrites:false,emailSent:false};}
  if(await journal.getPrepared(DATE))throw Error('IBKR_HISTORICAL_PREPARATION_ALREADY_FROZEN');
  const completed=localET(clock().toISOString());if(completed.date!==DATE||completed.minute>=568)throw Error('IBKR_HISTORICAL_IMPORT_WINDOW');
  await journal.sourceCache.put(DATE,CACHE_KEY,archive);
  const saved=await journal.sourceCache.get(DATE,CACHE_KEY);archiveTools.validateArchive(saved,{date:DATE,previous});
  if(saved.fingerprint!==archive.fingerprint)fail();
  return {status:'IMPORTED',bars:5,fingerprint:saved.fingerprint,sourceEvidenceWritten:true,financialWrites:false,emailSent:false};
 });
};}
const importPacket=createImporter();
module.exports={POLICY,DATE,SESSION,CONTRACTS,APPROVED_PACKET_HASH,CACHE_KEY,lotHash,
 createArchiveTools,createImporter,...strict,readArchive,importPacket};
