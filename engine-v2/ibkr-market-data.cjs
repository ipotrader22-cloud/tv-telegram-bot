'use strict';
const {fail,safeCode,digest}=require('./ibkr-mcp-client.cjs');
const {session,previousSession}=require('../scripts/swing-market-calendar');
const {localET}=require('./market-data-adapter.cjs');
const {indexUniverse}=require('./index-universe.cjs');
const {coverageBatch}=require('./ibkr-coverage-batches.cjs');
// Provider-specific spellings only; retain the pinned canonical universe keys.
const equitySymbols=new Map([['BRK.B','BRK B'],['BF.B','BF B']]);
const equitySymbol=ticker=>equitySymbols.get(ticker)||ticker;
const positive=x=>typeof x==='number'&&Number.isFinite(x)&&x>0;
const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(x)&&Number.isFinite(Date.parse(x));
const dateAfter=date=>new Date(Date.parse(date+'T12:00:00Z')+86400000).toISOString().slice(0,10);
function collectionReceipt(report,authentication){
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:null;
 const state=(value,allowed)=>allowed.includes(value)?value:'UNKNOWN';
 const receipt={mode:state(report?.mode,['smoke','universe','batch']),status:state(report?.status,['RUNNING','MEASURED','BLOCKED']),
  commit:/^[a-f0-9]{40}$/.test(report?.commit||'')?report.commit:null,membershipHash:/^[a-f0-9]{64}$/.test(report?.membership?.hash||'')?report.membership.hash:null,
  through:/^\d{4}-\d{2}-\d{2}$/.test(report?.through||'')?report.through:null,
  startedAt:iso(report?.startedAt)?report.startedAt:null,finishedAt:iso(report?.finishedAt)?report.finishedAt:null,durationMs:count(report?.durationMs),
  renewalCount:count(authentication?.renewals),authenticationState:state(authentication?.state,['AUTHORIZED','REFRESH_SUCCEEDED','SERVER_REJECTED_REAUTHORIZE','REFRESH_FAILED_REAUTHORIZE','AUTHORIZATION_REQUIRED']),
  persistentTokens:authentication?.persistentTokens===true,financialWriter:false,orders:false};
 if(report?.batch)receipt.batch={...Object.fromEntries(['index','total','offset','size'].map(k=>[k,count(report.batch[k])])),membersHash:/^[a-f0-9]{64}$/.test(report.batch.membersHash||'')?report.batch.membersHash:null};
 if(report?.universe)receipt.universe=Object.fromEntries(['requested','attempted','identityVerified','historicalPass','intradayPass','quoteComplete','freshQuotes','unattempted','missingHistorical','missingIntraday'].map(k=>[k,count(report.universe[k])]));
 receipt.transport=Object.fromEntries(['requests','retries','rateLimited','sessionResets','totalMs'].map(k=>[k,count(report?.runTransport?.[k])]));
 receipt.minuteThrough=iso(report?.startedAt)?minuteWindow(report.startedAt).date:null;
 receipt.gates=Object.fromEntries(['aaplIdentity','aaplDaily','aaplIntraday','aaplQuote','aaplComparisons','es'].map(k=>[k,state(report?.[k]?.status,['OBSERVED','PASS','PENDING','INCOMPLETE','BLOCKED'])]));
 return receipt;
}
function completedSession(at){const et=localET(at),s=session(et.date);return s.open&&et.minute>=minutes(s.closeEt)?et.date:previousSession(et.date);}
const minutes=s=>s.split(':').reduce((a,v,i)=>a+Number(v)*(i?1:60),0);
// During regular hours only closed minutes of today's session count. Prior
// sessions retain the historical continuity contract (opening reported apart).
function minuteWindow(at){
 const et=localET(at),s=session(et.date);
 if(s.open&&et.minute>=570&&et.minute<minutes(s.closeEt))
  return {date:et.date,live:true,until:et.minute};
 const date=completedSession(at);
 return {date,live:false,until:minutes(session(date).closeEt)};
}
function history(raw,{ticker,contractId,step='ONE_DAY',at=new Date().toISOString(),count=210}={}){
 if(!['ONE_DAY','ONE_MIN'].includes(step))fail('IBKR_HISTORY_SHAPE');
 if(!/^[A-Z][A-Z0-9. -]{0,14}$/.test(ticker||'')||!Number.isSafeInteger(contractId)||contractId<=0||!iso(at))fail('IBKR_HISTORY_IDENTITY');
 if(raw?.error||raw?.chart_step!==(step==='ONE_DAY'?86400:60)||raw.source!=='Last'||!Array.isArray(raw.time)||!raw.time.length||raw.time.length>2000)fail('IBKR_HISTORY_SHAPE');
 for(const k of ['open','high','low','close','volume'])if(!Array.isArray(raw[k])||raw[k].length!==raw.time.length)fail('IBKR_HISTORY_VECTORS');
 const window=step==='ONE_MIN'?minuteWindow(at):null;
 const through=window?.date??completedSession(at),rows=[],seen=new Set();let previous=-Infinity,incompleteExcluded=0;
 for(let i=0;i<raw.time.length;i++){
  const timestamp=raw.time[i];if(!iso(timestamp))fail('IBKR_HISTORY_TIME');
  const time=Date.parse(timestamp),et=localET(timestamp),s=session(et.date);
  if(time<=previous||seen.has(step==='ONE_DAY'?et.date:timestamp))fail('IBKR_HISTORY_DUPLICATE_OR_ORDER');previous=time;seen.add(step==='ONE_DAY'?et.date:timestamp);
  if(!s.open||et.minute<570||et.minute>=minutes(s.closeEt)||time%60000)fail('IBKR_HISTORY_SESSION');
  if(step==='ONE_DAY'&&et.minute!==570)fail('IBKR_HISTORY_SESSION');
  if((step==='ONE_DAY'&&et.date>through)||(step==='ONE_MIN'&&time+60000>Date.parse(at))){incompleteExcluded++;continue;}
  const row={ticker,date:et.date,start:timestamp,end:step==='ONE_MIN'?new Date(time+60000).toISOString():null};
  for(const k of ['open','high','low','close','volume'])row[k]=raw[k][i];
  if(['open','high','low','close'].some(k=>!positive(row[k]))||typeof row.volume!=='number'||!Number.isFinite(row.volume)||row.volume<0||row.high<Math.max(row.open,row.close,row.low)||row.low>Math.min(row.open,row.close,row.high))fail('IBKR_HISTORY_OHLCV');
  rows.push({...row,provider:'IBKR_MCP',session:'REGULAR',sourceId:'IBKR_MCP:'+contractId+':'+step+':'+timestamp});
 }
 if(raw.delayed!==undefined&&(!Number.isFinite(raw.delayed)||raw.delayed<0))fail('IBKR_HISTORY_DELAY');
 let missing=[];
 if(step==='ONE_DAY'){
  const dates=new Set(rows.map(r=>r.date));let d=through;
  for(let i=0;i<count;i++){if(!dates.has(d))missing.push(d);if(i<count-1)d=previousSession(d);}
 }else{
  const dates=new Set(rows.filter(r=>r.date===through).map(r=>localET(r.start).minute));
  for(let m=window.live?570:571;m<window.until;m++)if(!dates.has(m))missing.push(m);
 }
 const selected=step==='ONE_DAY'?rows.slice(-count):rows.filter(r=>r.date===through);
 const status=window?.live&&window.until===570?'PENDING':missing.length?'INCOMPLETE':'PASS';
 return {ticker,contractId,provider:'IBKR_MCP',step,observedAt:at,through,rows:selected,rawHash:digest(raw),incompleteExcluded,missingCount:missing.length,missing:missing.slice(0,20),status,completedBars:selected.length,openingPresent:step==='ONE_MIN'?selected.some(r=>localET(r.start).minute===570):null,delay:raw.delayed??null,volumeUnits:'PROVIDER_REPORTED_UNVERIFIED',engineReady:false};
}
function quote(raw,{at=new Date().toISOString()}={}){
 const status=raw?.['top-status']?.status;
 const classification=['REALTIME','DELAYED','FROZEN','DELAYED_FROZEN','NOT_SUBSCRIBED'].includes(status)?status:'UNKNOWN';
 const last=positive(raw?.last?.price)?raw.last.price:null;
 const ts=raw?.last?.ts,sourceTime=typeof ts==='number'&&Number.isFinite(ts)&&ts>0&&ts<8640000000000?new Date(ts*1000).toISOString():null;
 const ageMs=sourceTime?Date.parse(at)-Date.parse(sourceTime):null;
 const ba=raw?.['bid-ask'];
 const bid=positive(ba?.bid)?ba.bid:null,ask=positive(ba?.ask)?ba.ask:null;
 const spreadValid=bid!==null&&ask!==null&&bid<=ask;
 // Entitlement is independent of a timestamp. REALTIME + stale LAST is stale.
 const fresh=ageMs!==null&&ageMs>=0&&ageMs<=60000;
 const g=raw?.['option-greeks'];
 const greeks=g&&['delta','gamma','theta','vega'].every(k=>typeof g[k]==='number'&&Number.isFinite(g[k]))&&Math.abs(g.delta)<=1&&g.gamma>=0&&g.vega>=0?Object.fromEntries(['delta','gamma','theta','vega'].map(k=>[k,g[k]])):null;
 const iv=raw?.['option-midpoint-iv'];
 const impliedVolatility=iv?.isValid===true&&positive(iv.dailyIv)&&positive(iv.annualIv)?{daily:iv.dailyIv,annual:iv.annualIv,units:'PROVIDER_REPORTED'}:null;
 return {classification,last,bid,ask,sourceTime,ageMs,fresh,spreadValid,bidAskTimestampVerified:false,greeksTimestampVerified:false,halted:raw?.last?.halted===true,observedAt:at,greeks,impliedVolatility,complete:last!==null&&spreadValid&&classification!=='UNKNOWN',rawHash:digest(raw),fieldShapes:Object.fromEntries(['last','bid-ask','top-status','option-greeks','option-midpoint-iv'].map(k=>[k,raw?.[k]===null?'null':typeof raw?.[k]]))};
}
function stockIdentity(result,ticker,exchange){
 const matches=result?.results?.filter(r=>[ticker,equitySymbol(ticker)].includes(r.symbol)&&r.country_code==='US'&&r.exchange===exchange&&r.sections?.some(s=>s.security_type==='STK'))||[];
 if(matches.length!==1||!Number.isSafeInteger(matches[0].underlying_contract_id))fail('IBKR_CONTRACT_UNVERIFIED');
 return matches[0].underlying_contract_id;
}
function comparison(left,right){
 const map=new Map(right.map(r=>[r.date,r]));let matched=0,maxCloseBps=0,maxVolumeRelative=0;
 for(const a of left){const b=map.get(a.date);if(!b)continue;
  if(!positive(b.close)||typeof b.volume!=='number'||!Number.isFinite(b.volume)||b.volume<0)fail('IBKR_COMPARISON_INVALID');
  matched++;maxCloseBps=Math.max(maxCloseBps,Math.abs(a.close/b.close-1)*10000);
  if(b.volume>0)maxVolumeRelative=Math.max(maxVolumeRelative,Math.abs(a.volume/b.volume-1));
 }
 return {matched,missing:left.length-matched,maxCloseBps,maxVolumeRelative,status:matched===left.length?'COMPARED':'INCOMPLETE',interpretation:'DIFFERENCES_ONLY_NOT_PROVIDER_APPROVAL'};
}
function createCollector({client,now=()=>new Date().toISOString(),compareSources,revision=process.env.RENDER_GIT_COMMIT}={}){
 const universe=indexUniverse();if(universe.candidates.length!==518)fail('IBKR_UNIVERSE_MISMATCH');
 const cache=new Map(),inflight=new Map();let cacheHits=0,report=null,running=false,cancelled=false,cacheEpoch=0,initialMetrics={};
 async function cached(key,ttl,fn){
  const hit=cache.get(key);if(hit&&hit.expires>Date.now()){cacheHits++;return structuredClone(hit.value);}
  if(inflight.has(key)){cacheHits++;return structuredClone(await inflight.get(key));}
  const epoch=cacheEpoch;
  const p=fn().then(value=>{if(epoch!==cacheEpoch)fail('IBKR_AUTH_CHANGED',409);if(cache.size>=600)cache.delete(cache.keys().next().value);cache.set(key,{value,expires:Date.now()+ttl});return value;}).finally(()=>{if(inflight.get(key)===p)inflight.delete(key);});inflight.set(key,p);return structuredClone(await p);
 }
 async function daily(ticker,conid){const date=completedSession(now());return cached('D:'+ticker+':'+conid+':'+date,15*60000,async()=>history(await client.call('get_price_history',{contract_id:conid,security_type:'STK',exchange:'SMART',outside_rth:false,step:'ONE_DAY',step_count:211}),{ticker,contractId:conid,at:now()}));}
 async function minute(ticker,conid){
  const at=now();
  const raw=await client.call('get_price_history',{contract_id:conid,security_type:'STK',exchange:'SMART',outside_rth:false,step:'ONE_MIN',period:'TWO_DAYS'});
  if(minuteWindow(at).date!==minuteWindow(now()).date)fail('IBKR_COLLECTION_SESSION_CHANGED');
  return history(raw,{ticker,contractId:conid,step:'ONE_MIN',at});
 }
 async function equityId(ticker){
  if(!universe.candidates.includes(ticker))fail('IBKR_CONTRACT_UNVERIFIED');
  return stockIdentity(await cached('I:'+ticker,3600000,()=>client.call('search_contracts',{query:equitySymbol(ticker)})),ticker,universe.exchanges[ticker]);
 }
 async function equityQuote(id){
  return quote(await client.call('get_price_snapshot',{contract_id:id,exchange:'SMART',market_data_names:['bid_ask','last','top_status']}),{at:now()});
 }
 function summarize(h){const {rows,missing,...rest}=h;return rest;}
 async function stage(name,fn){try{const value=await fn();report[name]={status:'OBSERVED',...value};}catch(e){report[name]={status:'BLOCKED',reason:safeCode(e)};if(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED'].includes(safeCode(e)))throw e;}}
 async function smoke(){
  report.tools=await client.discover();
  // The owner explicitly pinned AAPL 265598. Search failure must not hide the
  // independent history/snapshot gates. A contradictory identity still blocks.
  let identityConflict=false;
  await stage('aaplIdentity',async()=>{
   const id=stockIdentity(await client.call('search_contracts',{query:'AAPL'}),'AAPL','NASDAQ');
   if(id!==265598){identityConflict=true;fail('IBKR_CONTRACT_UNVERIFIED');}return {contractId:id};
  });
  if(!identityConflict){
   await stage('aaplDaily',async()=>{const d=await daily('AAPL',265598);return {identitySource:'OWNER_PINNED_265598',...summarize(d)};});
   await stage('aaplIntraday',async()=>({identitySource:'OWNER_PINNED_265598',...summarize(await minute('AAPL',265598))}));
   await stage('aaplQuote',async()=>({identitySource:'OWNER_PINNED_265598',...quote(await client.call('get_price_snapshot',{contract_id:265598,exchange:'SMART',market_data_names:['bid_ask','last','top_status','volume']}),{at:now()})}));
   if(report.aaplDaily.status==='PASS'&&compareSources)await stage('aaplComparisons',async()=>{const d=await daily('AAPL',265598);return compareSources({ticker:'AAPL',rows:d.rows,through:d.through});});
  }
  await stage('es',async()=>{
   const found=await client.call('search_contracts',{query:'ES'});
   const roots=found.results?.filter(r=>r.symbol==='ES'&&r.exchange==='CME'&&r.sections?.some(s=>s.security_type==='FUT')&&r.sections?.some(s=>s.security_type==='FOP'))||[];
   if(roots.length!==1)fail('IBKR_FUTURES_IDENTITY');
   const root=roots[0].underlying_contract_id,date=localET(now()).date.replaceAll('-','');
   const ladder=await client.call('search_futures',{underlying_contract_id:root,include_expired:false,representative_only:true});
   const contracts=ladder.contracts?.filter(c=>c.exchange==='CME'&&/^\d{8}$/.test(c.last_trading_date)&&c.last_trading_date>=date&&/^\d{6}$/.test(c.contract_month)&&Number.isSafeInteger(c.contract_id)&&c.contract_id_ex===c.contract_id+'@CME').sort((a,b)=>a.contract_month.localeCompare(b.contract_month));
   if(!contracts?.length)fail('IBKR_FUTURES_IDENTITY');
   const front=contracts[0];const snapshot=quote(await client.call('get_price_snapshot',{contract_id:front.contract_id,exchange:'CME',market_data_names:['bid_ask','last','top_status']}),{at:now()});
   const parameters=await client.call('get_option_parameters',{underlying_contract_id:root,option_sec_type:'FOP',option_exchange:'CME'});
   if(parameters.current_exchange!=='CME'||!Array.isArray(parameters.expirations))fail('IBKR_OPTIONS_IDENTITY');
   const expirations=parameters.expirations.filter(e=>e.regular===false&&/^\d{8}$/.test(e.date)&&e.date>=date&&typeof e.id==='string'&&/^[A-Z0-9]{1,12}$/.test(e.trading_class||'')).sort((a,b)=>a.date.localeCompare(b.date));
   const selected=[];
   for(const e of expirations){if(selected.some(x=>x.date===e.date))continue;
    // Never silently choose between different trading classes on the same date.
    if(expirations.filter(x=>x.date===e.date).length!==1)fail('IBKR_OPTIONS_AMBIGUOUS');selected.push(e);if(selected.length===2)break;}
   if(!selected.length||!positive(snapshot.last))fail('IBKR_OPTIONS_REFERENCE_MISSING');
   const options=[];
   for(const expiry of selected){
    const chain=await client.call('get_option_data',{expiration_id:expiry.id,min_strike:Math.floor(snapshot.last/5)*5-10,max_strike:Math.ceil(snapshot.last/5)*5+10});
    if(chain.exchange!=='CME'||chain.currency!=='USD'||!Array.isArray(chain.contracts)||!chain.contracts.length||chain.contracts.length>50)fail('IBKR_OPTIONS_CHAIN');
    const strikes=chain.contracts.slice().sort((a,b)=>Math.abs(Number(a.strike)-snapshot.last)-Math.abs(Number(b.strike)-snapshot.last)).slice(0,2);
    const ids=strikes.flatMap(r=>[r.call_contract_id_ex,r.put_contract_id_ex]);if(ids.some(x=>!/^\d+@CME$/.test(x))||new Set(ids).size!==ids.length)fail('IBKR_OPTIONS_CHAIN');
    const data=await client.call('get_price_snapshot',{contract_id_exs:ids,market_data_names:['bid_ask','last','top_status','option_greeks','option_midpoint_iv']});
    options.push({expiry:expiry.date,tradingClass:expiry.trading_class,chainRows:chain.contracts.length,quoted:ids.map(id=>quote(data[id],{at:now()})),chainHash:digest(chain)});
   }
   return {expiry:front.last_trading_date,contractId:front.contract_id,exchange:'CME',ladderHash:digest(ladder),quote:snapshot,options};
  });
 }
 async function coverage(candidates,deadline){
  const result={status:'RUNNING',requested:candidates.length,attempted:0,identityVerified:0,historicalPass:0,intradayPass:0,quoteComplete:0,freshQuotes:0,rows:[]};report.universe=result;
  for(const ticker of candidates){
   if(Date.parse(now())>=deadline)fail('IBKR_COLLECTION_DEADLINE');
   if(cancelled)fail('IBKR_COLLECTION_CANCELLED');if(Date.now()-Date.parse(report.startedAt)>(report.mode==='batch'?10:90)*60000)fail('IBKR_COLLECTION_DEADLINE');
   if(sessionChanged())fail('IBKR_COLLECTION_SESSION_CHANGED');
   const started=Date.now(),row={ticker};result.attempted++;
   try{
    const conid=await equityId(ticker);result.identityVerified++;
    try{const h=await daily(ticker,conid);row.daily=summarize(h);if(h.status==='PASS')result.historicalPass++;}catch(e){row.daily={status:'BLOCKED',reason:safeCode(e)};}
    try{const m=await minute(ticker,conid);row.intraday=summarize(m);if(m.status==='PASS')result.intradayPass++;}catch(e){row.intraday={status:'BLOCKED',reason:safeCode(e)};}
    try{const q=await equityQuote(conid);row.quote={classification:q.classification,complete:q.complete,fresh:q.fresh,ageMs:q.ageMs,observedAt:q.observedAt};if(q.complete)result.quoteComplete++;if(q.fresh)result.freshQuotes++;}catch(e){row.quote={status:'BLOCKED',reason:safeCode(e)};}
   }catch(e){row.status='BLOCKED';row.reason=safeCode(e);if(['IBKR_AUTH_REQUIRED','IBKR_REAUTHORIZATION_REQUIRED','IBKR_RATE_LIMIT','IBKR_RETRY_DEFERRED'].includes(row.reason)){result.rows.push(row);throw e;}}
   row.durationMs=Date.now()-started;result.rows.push(row);
  }
  result.status='MEASURED';result.missingHistorical=result.requested-result.historicalPass;result.missingIntraday=result.requested-result.intradayPass;
 }
 function sessionChanged(){
  const at=now();
  return completedSession(at)!==report.through||minuteWindow(at).date!==report.minuteThrough;
 }
 function start(mode,{batchIndex,deadline=Infinity}={}){
  if(!['smoke','universe','batch'].includes(mode))fail('IBKR_COLLECTION_MODE',400);if(running)fail('IBKR_COLLECTION_BUSY',409);
  if(mode!=='batch'&&batchIndex!==undefined)fail('IBKR_BATCH_INVALID',400);
  const batch=mode==='batch'?coverageBatch(batchIndex):null,startedAt=now(),through=completedSession(startedAt);
  initialMetrics=client.metrics();
  running=true;cancelled=false;report={mode,status:'RUNNING',startedAt,through,commit:/^[a-f0-9]{40}$/.test(revision||'')?revision:null,membership:universe.membership,...(batch?{batch:batch.metadata}:{}),productionProviderChanged:false,financialWriter:false,orders:false};
  report.minuteThrough=minuteWindow(startedAt).date;
  const task=(async()=>{try{
   await smoke();
   if(mode!=='smoke')await coverage(batch?.candidates||universe.candidates,deadline);
   if(sessionChanged())fail('IBKR_COLLECTION_SESSION_CHANGED');
   if(Date.parse(now())>=deadline||(mode==='batch'&&Date.now()-Date.parse(startedAt)>10*60000))fail('IBKR_COLLECTION_DEADLINE');
   report.status='MEASURED';
  }catch(e){report.status='BLOCKED';report.reason=safeCode(e);if(report.universe)report.universe.status='BLOCKED';}finally{
   running=false;report.finishedAt=now();report.durationMs=Date.parse(report.finishedAt)-Date.parse(report.startedAt);report.transport=client.metrics();
   report.runTransport=Object.fromEntries(['requests','retries','rateLimited','sessionResets','totalMs'].map(k=>[k,(report.transport[k]||0)-(initialMetrics[k]||0)]));
   if(report.universe){report.universe.unattempted=report.universe.requested-report.universe.attempted;report.universe.missingHistorical=report.universe.requested-report.universe.historicalPass;report.universe.missingIntraday=report.universe.requested-report.universe.intradayPass;}
   report.cacheHits=cacheHits;report.acceptance='REQUIRES_REVIEW_OF_EACH_GATE';
  }})();
  return task;
 }
 function status(){
  if(!report)return {status:'NOT_RUN'};const snapshot=structuredClone(report);
  if(running){const metrics=client.metrics();snapshot.durationMs=Date.parse(now())-Date.parse(report.startedAt);snapshot.runTransport=Object.fromEntries(['requests','retries','rateLimited','sessionResets','totalMs'].map(k=>[k,(metrics[k]||0)-(initialMetrics[k]||0)]));}
  return snapshot;
 }
 return {start,status,running:()=>running,clear:()=>{cancelled=true;cacheEpoch++;cache.clear();inflight.clear();},daily,minute,equityId,equityQuote};
}
module.exports={history,quote,stockIdentity,comparison,completedSession,createCollector,collectionReceipt};
