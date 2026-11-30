'use strict';
const {createPipelineStore}=require('./staging-pipeline-store.cjs');
const {runStagingPipeline}=require('./staging-pipeline.cjs');
const {createSheetsClient,readMeta}=require('./staging-sheets-publisher.cjs');
const {createResearchRuntime}=require('./staging-research-runtime.cjs');
function assertCachedPreopen(prepared,{date,prior,now}={}){
 return require('./delayed-model-policy.cjs').validatePrepared(prepared,{date,previous:prior,now});
}
const {safeStagingReason}=require('./staging-safe-reasons.cjs');
function createStagingWorker({env=process.env,url,clock=()=>new Date(),fetcher=fetch}={}){
 const store=createPipelineStore({url});
 const google=env.VIXALE_V2_STAGING_PRICE_POLICY===require('./google-quote-provider.cjs').GOOGLE_POLICY;
 const delayed=google||env.VIXALE_V2_STAGING_PRICE_POLICY==='DELAYED_0940_MODEL_V1';
 const enabled=env.VIXALE_V2_STAGING_PIPELINE_ENABLED==='YES';
 const emailEnabled=env.VIXALE_V2_STAGING_EMAIL_ENABLED==='YES';
 let flight=null,last={status:enabled?'PENDING':'DISABLED'},api,prepareProviders;
 const missing=[];
 if(!env.VIXALE_V2_STAGING_SERVICE_ACCOUNT_JSON)missing.push('STAGING_SERVICE_ACCOUNT');
 if(!env.VIXALE_V2_RESEARCH_UNIVERSE)missing.push('INDEPENDENT_RESEARCH_UNIVERSE');
 if(!env.VIXALE_V2_RESEARCH_SECTORS_JSON)missing.push('RESEARCH_SECTOR_MAP');
 if(emailEnabled&&(!env.VIXALE_V2_STAGING_EMAIL_TO||env.VIXALE_V2_STAGING_EMAIL_TO!==env.VIXALE_V2_STAGING_EMAIL_ALLOWLIST))missing.push('STAGING_EMAIL_RECIPIENT');
 if(emailEnabled&&!env.VIXALE_V2_STAGING_RESEND_API_KEY)missing.push('STAGING_RESEND_CREDENTIAL');
 if(enabled&&!missing.length)try{
  api=createSheetsClient(env.VIXALE_V2_STAGING_SERVICE_ACCOUNT_JSON);
  prepareProviders=createResearchRuntime({universeCsv:env.VIXALE_V2_RESEARCH_UNIVERSE,sectorByTicker:JSON.parse(env.VIXALE_V2_RESEARCH_SECTORS_JSON),clock,fetchFn:fetcher});
 }catch{missing.push('INVALID_STAGING_CONFIGURATION')}
 return {
  store,
  async prepare(){
   if(!enabled||missing.length)return {status:'BLOCKED',reason:'STAGING_CONFIGURATION_INCOMPLETE'};
   const date=require('./market-data-adapter.cjs').localET(clock().toISOString()).date;
   return store.withLock(async journal=>{
    const cached=await journal.getPrepared(date);
    if(cached){
     // A persisted pre-open row is not proof by itself. Recheck its hash,
     // completed session and the immutable clean-epoch predecessor before
     // reporting success or allowing the 10:00 model cycle to reuse it.
     const prior=await require('./clean-ledger.cjs').readLastCleanState({url});
     assertCachedPreopen(cached,{date,prior,now:clock().toISOString()});
     assertUniverseConfiguration(cached,env);
     return {status:'PREOPEN_PREPARED'};
    }
    const p=await require('./preopen-preparation.cjs').preparePreopen({date,url,env,clock,fetchFn:fetcher,sourceCache:journal.sourceCache});
    // Recheck completion time before the durable write; never save a late
    // collection as if it were frozen before the regular-session opening.
    require('./delayed-model-policy.cjs').validatePrepared(p,{date,
     previous:await require('./clean-ledger.cjs').readLastCleanState({url}),now:clock().toISOString()});
    if(require('./market-data-adapter.cjs').localET(clock().toISOString()).minute>=570)throw Error('OUTSIDE_PREOPEN_WINDOW');
    await journal.savePrepared(p);return {status:'PREOPEN_PREPARED'};
   });
  },
  status:()=>({enabled,emailEnabled,pricePolicy:env.VIXALE_V2_STAGING_PRICE_POLICY||null,missing:[...missing],status:last.status,reason:last.reason||null,lastCheckedAt:last.checkedAt||null,readyForProduction:false}),
  tick(){
   if(!enabled)return Promise.resolve(last);
   if(flight)return flight;
   if(missing.length){last={status:'BLOCKED',reason:'STAGING_CONFIGURATION_INCOMPLETE'};return Promise.resolve(last)}
   flight=(async()=>{
    // Verify workbook identity/access before collecting or committing decisions.
    const metadata=await readMeta(api);
    if(metadata.status!=='PASS')return {status:'BLOCKED',reason:'STAGING_WORKBOOK_METADATA_UNVERIFIED'};
    return runStagingPipeline({store,url,api,clock,prepareProviders:delayed?async({date,journal})=>{
      const prepared=await journal.getPrepared(date);if(!prepared)throw Error('PREOPEN_PREPARATION_MISSING');
      assertUniverseConfiguration(prepared,env);
      return {prepared,quoteProvider:google?require('./google-quote-provider.cjs').createGoogleQuoteProvider({api,clock}):require('./preopen-preparation.cjs').createFixedQuoteProvider({fetchFn:fetcher,clock}),openingProvider:google?require('./google-quote-provider.cjs').createGoogleOpeningProvider({api,clock}):require('./same-session-opening.cjs').createCurrentOpeningProvider({fetchFn:fetcher})};
     }:prepareProviders,
     ...(delayed?{runCycle:opts=>require('./delayed-model-cycle.cjs').runDelayedCycle({...opts,...(google?{pricePolicy:require('./google-quote-provider.cjs').GOOGLE_POLICY}:{})})}:{}),fetcher,enabled:true,emailEnabled,
     recipient:env.VIXALE_V2_STAGING_EMAIL_TO,allowedRecipient:env.VIXALE_V2_STAGING_EMAIL_ALLOWLIST,apiKey:env.VIXALE_V2_STAGING_RESEND_API_KEY});
   })().catch(()=>({status:'BLOCKED',reason:'STAGING_WORKBOOK_OR_RUNTIME_UNAVAILABLE'})).then(result=>{
    // Never publish provider exceptions, private inputs, recipients or credentials.
    last={status:result.status,reason:result.status==='BLOCKED'?safeStagingReason(result.reason):null,checkedAt:clock().toISOString()};
    return last;
   }).finally(()=>{flight=null});
   return flight;
  }
 };
}
function assertUniverseConfiguration(prepared,env){
 if(env.VIXALE_V2_RESEARCH_UNIVERSE===require('./index-universe.cjs').INDEX_POLICY)
  require('./universe-coverage.cjs').validateUniverseCoverage(prepared?.batch?.sourceEvidence?.artifact,{required:true});
}
module.exports={createStagingWorker,assertCachedPreopen,assertUniverseConfiguration};
