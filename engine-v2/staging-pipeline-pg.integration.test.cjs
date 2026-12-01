'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {Client}=require('pg');
const {createPipelineStore}=require('./staging-pipeline-store.cjs');
const {readCleanRun,commitShadowRun}=require('./clean-ledger.cjs');
const {harness}=require('./test-support/staging-harness.cjs');
const {date}=require('./test-support/staging-fixture.cjs');
const url=process.env.VIXALE_V2_PIPELINE_TEST_DATABASE_URL;
test('real PostgreSQL pipeline: JSONB roundtrip, lock competition, durable restart, unique run and one delivered email',{skip:!url},async t=>{
 const target=new URL(url);assert.ok(['localhost','127.0.0.1','[::1]'].includes(target.hostname));assert.equal(target.pathname,'/vixale_engine_v2_shadow_20990101');
 const db=new Client({connectionString:url});await db.connect();
 try{
  await db.query('DROP SCHEMA IF EXISTS vixale_v2 CASCADE');
  const store=createPipelineStore({url}),competitor=createPipelineStore({url});
  await store.withLock(async()=>assert.equal((await competitor.withLock(()=>{throw Error('Second writer entered')})).status,'BUSY'));
  const checkpoint={identity:{date,group:['AMD']},mapped:[{ticker:'AMD',privateEvidence:'source'.repeat(100000)}]};
  await store.withLock(j=>j.sourceCache.put(date,'checkpoint-test',checkpoint));
  await competitor.withLock(async j=>{
   assert.deepEqual(await j.sourceCache.get(date,'checkpoint-test'),checkpoint);
   const parallel=await Promise.all(Array.from({length:4},()=>j.sourceCache.get(date,'checkpoint-test')));
   assert.ok(parallel.every(x=>JSON.stringify(x)===JSON.stringify(checkpoint)));
   assert.equal(await j.sourceCache.get('2026-10-23','checkpoint-test'),null);
   await j.sourceCache.put(date,'checkpoint-test',{changed:true});
   assert.deepEqual(await j.sourceCache.get(date,'checkpoint-test'),checkpoint);
  });
  const {POLICY,hash}=require('./delayed-model-policy.cjs');
  const prep={policy:POLICY,date,preparedAt:date+'T12:00:00Z',items:[{ticker:'AMD',score:90}],privateEvidence:'retained'.repeat(50000)};prep.fingerprint=hash(prep);
  await store.withLock(j=>j.savePrepared(prep));
  assert.equal((await db.query('SELECT artifact FROM vixale_v2.preopen_preparations WHERE session_date=$1',[date])).rows[0].artifact.__vixaleEvidenceEncoding,'gzip-json-v1');
  await competitor.withLock(async j=>{
   assert.deepEqual(await j.getPrepared(date),prep);
   await j.savePrepared(prep);
   const changed={...prep,preparedAt:date+'T12:01:00Z'};delete changed.fingerprint;changed.fingerprint=hash(changed);
   await assert.rejects(j.savePrepared(changed),/IMMUTABLE_CONFLICT/);
   assert.deepEqual(await j.getPrepared(date),prep);
  });
  const h=await harness(t,{store,ledger:{}});h.args.url=url;
  const first=await h.run();assert.equal(first.status,'ACCEPTED_NOT_DELIVERED',JSON.stringify(first));
  await store.withLock(async journal=>{
   assert.equal(await journal.pending(date),date);
   assert.equal(await journal.pending('2026-10-23'),null);
   await journal.update(date,{publication:'PENDING'});
   assert.equal(await journal.pending('2026-10-23'),date);
   await journal.update(date,{publication:'VERIFIED'});
  });
  const record=await readCleanRun({url,date});assert.equal(record.evidence_manifest.inputs.researchBatch.sourceEvidence.artifact.mode,'CLEAN_EPOCH');
  assert.equal((await commitShadowRun({url,inputs:record.evidence_manifest.inputs})).status,'IDEMPOTENT_REPLAY');
  h.args.store=competitor;h.deliver();assert.equal((await h.run()).status,'DELIVERED');assert.equal(h.sends,1);assert.equal(h.sheets.writes,1);
  const liveAudit=await require('./staging-db-integrity.cjs').auditStagingDb({url,date});
  assert.equal(liveAudit.status,'PASS',JSON.stringify(liveAudit));
  assert.equal(liveAudit.deliveryStatus,'DELIVERED');
  assert.equal(liveAudit.writesPerformed,false);
  assert.equal((await db.query('SELECT count(*)::int n FROM vixale_v2.clean_runs')).rows[0].n,1);
  assert.equal((await db.query('SELECT count(*)::int n FROM vixale_v2.clean_events')).rows[0].n,1);
  assert.equal((await db.query("SELECT state->>'delivery' status FROM vixale_v2.staging_pipeline")).rows[0].status,'DELIVERED');
  // The delayed policy must also survive real JSONB storage and ledger commits.
  const previous=await require('./clean-ledger.cjs').readLastCleanState({url});
  const {priorIdentity,etTime}=require('./delayed-model-policy.cjs');
  const next='2026-10-23',at=next+'T14:00:00Z';
  const batch=JSON.parse(JSON.stringify(record.evidence_manifest.inputs.researchBatch).replaceAll('2026-10-22','2026-10-23').replaceAll('2026-10-21','2026-10-22').replaceAll('14:00:00','12:59:00').replaceAll('13:59:00','12:58:00'));
  const frozen={policy:POLICY,date:next,sourceSession:date,preparedAt:next+'T12:59:00Z',priorHash:hash(priorIdentity(previous)),batch,exits:[],checkedThrough:date+'T20:00:00.000Z'};frozen.fingerprint=hash(frozen);
  const quote={ticker:'AMD',price:113,timestamp:etTime(next,580),fetchedAt:at,provider:'YAHOO_CHART',sourceId:'pg-fixed-cutoff',session:'REGULAR',exchangeVolume:100,verified:true,policy:POLICY,priceKind:'MINUTE_BAR_CLOSE',indicative:true,modelFill:false};
  const opening=d=>({ticker:'AMD',date:d,open:120,time:etTime(d,570),minuteET:'09:30',
  sourceId:'YAHOO_1M:AMD:'+Date.parse(etTime(d,570)),confirmed:true,
  session:'REGULAR',priceKind:'MINUTE_BAR_OPEN',indicative:true});
 const inputs=require('./delayed-model-cycle.cjs').proposeDelayed({date:next,runAt:at,prepared:frozen,previous,quotes:[quote],openings:[opening(next)]});
  await assert.rejects(commitShadowRun({url,inputs}),/PREOPEN_DURABLE_ARTIFACT_MISMATCH/);
  await store.withLock(j=>j.savePrepared(frozen));
  assert.equal((await commitShadowRun({url,inputs})).status,'SHADOW_COMMITTED');
  assert.equal((await commitShadowRun({url,inputs})).status,'IDEMPOTENT_REPLAY');
  const saved=await readCleanRun({url,date:next});
  assert.equal(saved.evidence_manifest.inputs.priceAsOf,etTime(next,580));
  require('./staging-artifact.cjs').buildStagingArtifact(saved);

  // Google morning policy must retain identical durable preparation/prior gates.
  const googlePrevious=await require('./clean-ledger.cjs').readLastCleanState({url});
  const googleDate='2026-10-26',googleAt=googleDate+'T14:00:00.000Z';
  const googleBatch=JSON.parse(JSON.stringify(batch).replace(/2026-10-(22|23)/g,x=>({'2026-10-22':'2026-10-23','2026-10-23':'2026-10-26'}[x])));
  googleBatch.sourceEvidence.artifact.privateEvidence='retained'.repeat(50000);
  const googleFrozen={policy:POLICY,date:googleDate,sourceSession:next,preparedAt:googleDate+'T12:59:00Z',priorHash:hash(priorIdentity(googlePrevious)),batch:googleBatch,exits:[],checkedThrough:next+'T20:00:00.000Z'};
  googleFrozen.fingerprint=hash(googleFrozen);
  const {normalizeGoogleQuote,GOOGLE_POLICY}=require('./google-quote-provider.cjs');
  const googleQuote=normalizeGoogleQuote({symbol:'NASDAQ:AMD',price:114,tradeTimeET:googleDate+' 09:51:00',delayMinutes:15,dailyVolume:123456},{date:googleDate,fetchedAt:googleAt});
  const googleInputs=require('./delayed-model-cycle.cjs').proposeDelayed({date:googleDate,runAt:googleAt,prepared:googleFrozen,previous:googlePrevious,quotes:[googleQuote],openings:[opening(googleDate)],pricePolicy:GOOGLE_POLICY});
  await assert.rejects(commitShadowRun({url,inputs:googleInputs}),/PREOPEN_DURABLE_ARTIFACT_MISMATCH/);
  await store.withLock(j=>j.savePrepared(googleFrozen));
  assert.equal((await commitShadowRun({url,inputs:googleInputs})).status,'SHADOW_COMMITTED');
  assert.equal((await commitShadowRun({url,inputs:googleInputs})).status,'IDEMPOTENT_REPLAY');
  const googleSaved=await readCleanRun({url,date:googleDate});
  assert.equal((await db.query('SELECT evidence_manifest FROM vixale_v2.clean_runs WHERE session_date=$1',[googleDate])).rows[0].evidence_manifest.inputs.__vixaleEvidenceEncoding,'gzip-json-v1');
  assert.deepEqual(googleSaved.evidence_manifest.inputs,googleInputs);
  assert.equal(googleSaved.evidence_manifest.inputs.pricePolicy,GOOGLE_POLICY);
  assert.equal(googleSaved.evidence_manifest.inputs.priceAsOf,googleDate+'T13:51:00.000Z');
  const googleArtifact=require('./staging-artifact.cjs').buildStagingArtifact(googleSaved);
  assert.equal(googleArtifact.feed.quote_times[0].provider,'GOOGLEFINANCE');

  // Synthetic historical evidence uses the same locked, durable cache and
  // never mutates financial journals, frozen preparations or delivery state.
  const historyFixture=require('./test-support/ibkr-history-fixture.cjs').fixture();
  const {createImporter,CACHE_KEY}=require('./ibkr-historical-proof.cjs');
  const historicalImport=createImporter(historyFixture.tools);
  const finance=async()=>JSON.stringify((await db.query(`SELECT
   (SELECT jsonb_agg(to_jsonb(x) ORDER BY x.run_id) FROM vixale_v2.clean_runs x) AS runs,
   (SELECT jsonb_agg(to_jsonb(x) ORDER BY x.event_id) FROM vixale_v2.clean_events x) AS events,
   (SELECT jsonb_agg(to_jsonb(x) ORDER BY x.session_date) FROM vixale_v2.preopen_preparations x) AS prepared,
   (SELECT jsonb_agg(to_jsonb(x) ORDER BY x.session_date) FROM vixale_v2.staging_pipeline x) AS delivery`)).rows);
  const financeBefore=await finance();
  const importOptions={packet:historyFixture.packet,url,store,clock:()=>new Date('2026-12-01T08:00:00Z'),readPrior:async()=>historyFixture.prior};
  assert.equal((await historicalImport(importOptions)).status,'IMPORTED');
  assert.equal((await historicalImport({...importOptions,store:competitor})).status,'ALREADY_IMPORTED');
  await competitor.withLock(async j=>historyFixture.tools.validateArchive(await j.sourceCache.get('2026-12-01',CACHE_KEY),{date:'2026-12-01',previous:historyFixture.prior}));
  assert.equal(await finance(),financeBefore);

 }finally{await db.query('DROP SCHEMA IF EXISTS vixale_v2 CASCADE');await db.end()}
});
