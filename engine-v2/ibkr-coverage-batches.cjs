'use strict';
const {indexUniverse}=require('./index-universe.cjs');
const {digest,fail}=require('./ibkr-mcp-client.cjs');
const BATCH_SIZE=65,BATCH_COUNT=8;
function coverageBatch(index){
 if(!Number.isInteger(index)||index<1||index>BATCH_COUNT)fail('IBKR_BATCH_INVALID',400);
 const u=indexUniverse();
 if(u.candidates.length!==518||new Set(u.candidates).size!==518)fail('IBKR_UNIVERSE_MISMATCH');
 const offset=(index-1)*BATCH_SIZE,candidates=u.candidates.slice(offset,offset+BATCH_SIZE);
 return {candidates,metadata:{index,total:BATCH_COUNT,offset,size:candidates.length,membersHash:digest(candidates)}};
}
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const validTime=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(s)&&Number.isFinite(Date.parse(s));
// Offline receipt verification only: never retrieves credentials or invokes a broker.
function aggregateBatchReceipts(receipts){
 if(!Array.isArray(receipts)||receipts.length!==BATCH_COUNT)fail('IBKR_BATCH_SET_INCOMPLETE');
 const seen=new Set(),membershipHash=indexUniverse().membership.hash,persistentTokens=receipts[0]?.persistentTokens;
 if(typeof persistentTokens!=='boolean'||receipts.some(r=>r?.persistentTokens!==persistentTokens))fail('IBKR_BATCH_CONTEXT_INVALID');
 const counts=['requested','attempted','identityVerified','historicalPass','intradayPass','quoteComplete','freshQuotes','unattempted','missingHistorical','missingIntraday'];
 const transportKeys=['requests','retries','rateLimited','sessionResets','totalMs'];
 const summary={status:'MEASURED',acceptance:'REQUIRES_REVIEW_OF_EACH_GATE',membershipHash,commit:receipts[0]?.commit,through:receipts[0]?.through,durationMs:0,universe:Object.fromEntries(counts.map(k=>[k,0])),transport:Object.fromEntries(transportKeys.map(k=>[k,0]))};
 if(!/^[a-f0-9]{40}$/.test(summary.commit||'')||!validDate(summary.through))fail('IBKR_BATCH_CONTEXT_INVALID');
 summary.minuteThrough=receipts[0]?.minuteThrough??summary.through;
 if(!validDate(summary.minuteThrough)||receipts.some(r=>(r?.minuteThrough??r?.through)!==summary.minuteThrough))fail('IBKR_BATCH_CONTEXT_INVALID');
 for(const r of receipts){
  const batch=coverageBatch(r?.batch?.index).metadata;
  if(seen.has(batch.index))fail('IBKR_BATCH_DUPLICATE');seen.add(batch.index);
  if(r.mode!=='batch'||r.status!=='MEASURED'||r.commit!==summary.commit||r.through!==summary.through||r.membershipHash!==membershipHash||r.orders!==false||r.financialWriter!==false||Object.keys(batch).some(k=>r.batch[k]!==batch[k]))fail('IBKR_BATCH_CONTEXT_INVALID');
  const u=r.universe,t=r.transport;
  if(!u||!t||counts.some(k=>!integer(u[k]))||transportKeys.some(k=>!integer(t[k]))||!integer(r.durationMs)||!validTime(r.startedAt)||!validTime(r.finishedAt)||Date.parse(r.finishedAt)-Date.parse(r.startedAt)!==r.durationMs)fail('IBKR_BATCH_RECEIPT_INVALID');
  if(u.requested!==batch.size||u.attempted!==batch.size||u.unattempted!==0||u.identityVerified>batch.size||['historicalPass','intradayPass','quoteComplete','freshQuotes'].some(k=>u[k]>u.identityVerified)||u.missingHistorical!==batch.size-u.historicalPass||u.missingIntraday!==batch.size-u.intradayPass)fail('IBKR_BATCH_RECEIPT_INVALID');
  for(const k of counts)summary.universe[k]+=u[k];for(const k of transportKeys)summary.transport[k]+=t[k];summary.durationMs+=r.durationMs;
 }
 if(!integer(summary.durationMs)||Object.values(summary.transport).some(n=>!integer(n)))fail('IBKR_BATCH_RECEIPT_INVALID');
 summary.startedAt=new Date(Math.min(...receipts.map(r=>Date.parse(r.startedAt)))).toISOString();summary.finishedAt=new Date(Math.max(...receipts.map(r=>Date.parse(r.finishedAt)))).toISOString();
 summary.wallWindowMs=Date.parse(summary.finishedAt)-Date.parse(summary.startedAt);
 summary.persistentTokens=persistentTokens;
 return summary;
}
module.exports={BATCH_COUNT,BATCH_SIZE,coverageBatch,aggregateBatchReceipts};
