'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const moduleUnderTest=require('./ibkr-historical-proof.cjs');
const {fixture}=require('./test-support/ibkr-history-fixture.cjs');
const {hash,etTime}=require('./delayed-model-policy.cjs');
const through=etTime('2026-11-30',960);
function request(f){return {archive:f.archive,position:f.prior.active[0],through,dailyBars:f.daily.bars,dailyEvidence:f.daily}}
test('production approval pin rejects synthetic or arbitrary IBKR payloads before storage',async()=>{
 const f=fixture();assert.throws(()=>moduleUnderTest.validatePacket(f.packet),/PROOF_INVALID/);
 await assert.rejects(moduleUnderTest.importPacket({packet:f.packet,store:{withLock:()=>assert.fail('no storage')}}),/PROOF_INVALID/);
});
test('all five typed contracts and valid session bars are required; source identity is retained',()=>{
 const f=fixture(),items=f.tools.validatePacket(f.packet);assert.equal(items.size,5);
 const s=f.tools.supplement(request(f));assert.equal(s.bar.date,'2026-11-27');assert.match(s.sourceId,/^IBKR_HISTORICAL_DAILY:CAH:/);
 assert.ok(!s.sourceId.includes('GOOGLE'));assert.equal(f.daily.bars.length,2);
 for(const mutate of [p=>p.requests.pop(),p=>p.requests[0].contractId=1,p=>p.requests[0].outsideRth=true,
  p=>p.requests[0].response.source='Mid',p=>p.requests[0].response.time[1]=etTime('2026-11-30',570),
  p=>p.requests[0].response.high[1]=90,p=>p.requests[0].response.volume[1]=-1,
  p=>p.capturedAt='2026-12-02T08:00:00Z',p=>p.session='2026-11-25',
  p=>p.requests[0].response.corp_actions=[{date:'20261127',type:'Split'}]]){
  const p=structuredClone(f.packet);mutate(p);assert.throws(()=>moduleUnderTest.createArchiveTools(hash(p)).validatePacket(p),/IBKR_HISTORICAL_/);
 }
});
test('archive binds prior state and original lot; tampering, wrong date and conflicting prices block',()=>{
 const f=fixture();assert.equal(f.tools.validateArchive(f.archive,{date:'2026-12-01',previous:f.prior}),f.archive);
 const changed=structuredClone(f.prior);changed.active[0].entryPrice=90;
 assert.throws(()=>f.tools.validateArchive(f.archive,{date:'2026-12-01',previous:changed}),/PROOF_INVALID/);
 assert.throws(()=>f.tools.validateArchive(f.archive,{date:'2026-12-02',previous:f.prior}),/PROOF_INVALID/);
 const bad=structuredClone(f.archive);bad.packet.requests[0].response.high[1]=999;bad.fingerprint=hash(Object.fromEntries(Object.entries(bad).filter(([k])=>k!=='fingerprint')));
 assert.throws(()=>f.tools.validateArchive(bad),/PROOF_INVALID/);
 assert.throws(()=>f.tools.supplement({...request(f),position:changed.active[0]}),/PROOF_INVALID/);
 const mismatch=structuredClone(f.daily);mismatch.bars[1].open=102;
 assert.throws(()=>f.tools.supplement({...request(f),dailyBars:mismatch.bars,dailyEvidence:mismatch}),/PRICE_CONFLICT/);
 assert.throws(()=>f.tools.supplement({...request(f),through:etTime('2026-12-01',960)}),/PROOF_INVALID/);
 const existing=structuredClone(f.daily);existing.bars.splice(1,0,{...f.tools.supplement(request(f)).bar});
 assert.equal(f.tools.supplement({...request(f),dailyBars:existing.bars,dailyEvidence:existing}),null);
 const changedResearch=structuredClone(f.daily);changedResearch.source='IBKR';
 assert.throws(()=>f.tools.supplement({...request(f),dailyEvidence:changedResearch}),/PROOF_INVALID/);
 const conflictingTarget=structuredClone(f.daily);conflictingTarget.bars[1].high=111;
 assert.throws(()=>f.tools.supplement({...request(f),dailyBars:conflictingTarget.bars,dailyEvidence:conflictingTarget}),/PRICE_CONFLICT/);
});
test('approved supplement provides negative proof and true historical opening without inventing a target time',t=>{
 const f=fixture();t.mock.method(moduleUnderTest,'supplement',f.tools.supplement);
 const {googleHistoricalExit}=require('./google-target-window.cjs');
 const scan=(a=f.archive,p=f.prior.active[0])=>googleHistoricalExit({position:p,through,bars:[],dailyBars:f.daily.bars,dailyEvidence:f.daily,historicalArchive:a});
 assert.equal(scan(),null);
 const positive=structuredClone(f.packet);positive.requests[0].response.high[1]=111;
 const positiveTools=moduleUnderTest.createArchiveTools(hash(positive)),positiveArchive=positiveTools.bindArchive(positive,f.prior);
 t.mock.method(moduleUnderTest,'supplement',positiveTools.supplement);
 assert.throws(()=>scan(positiveArchive),/GOOGLE_MINUTE_COVERAGE_GAP/);
 const stopped=structuredClone(f.packet);stopped.requests[0].response.open[1]=94;stopped.requests[0].response.low[1]=93;
 const stoppedTools=moduleUnderTest.createArchiveTools(hash(stopped)),stoppedArchive=stoppedTools.bindArchive(stopped,f.prior);
 t.mock.method(moduleUnderTest,'supplement',stoppedTools.supplement);
 const e=scan(stoppedArchive);assert.equal(e.reason,'STOP LOSS');assert.equal(e.triggerAt,etTime('2026-11-27',570));assert.match(e.sourceId,/^IBKR_/);
 const same=structuredClone(f.prior);same.active[0].entryDate='2026-11-27';same.active[0].entryTime=etTime('2026-11-27',600);same.active[0].lastTargetCheckedAt=same.active[0].entryTime;
 assert.equal(scan(stoppedTools.bindArchive(stopped,same),same.active[0]),null);
});
test('one evidence write is resumable, conflicting/tampered data and frozen preparation cannot be overwritten',async()=>{
 const f=fixture(),importer=moduleUnderTest.createImporter(f.tools),cache=new Map();let writes=0,frozen=false;
 const journal={sourceCache:{get:async()=>cache.get('archive')||null,put:async(d,k,a)=>{writes++;cache.set('archive',structuredClone(a))}},getPrepared:async()=>frozen?{}:null};
 const opts={packet:f.packet,clock:()=>new Date('2026-12-01T08:00:00Z'),store:{withLock:fn=>fn(journal)},readPrior:async()=>f.prior};
 assert.equal((await importer(opts)).status,'IMPORTED');assert.equal((await importer(opts)).status,'ALREADY_IMPORTED');assert.equal(writes,1);
 cache.get('archive').lotHashes.CAH='bad';await assert.rejects(importer(opts),/PROOF_INVALID/);assert.equal(writes,1);
 cache.clear();frozen=true;await assert.rejects(importer(opts),/ALREADY_FROZEN/);assert.equal(writes,1);
 await assert.rejects(importer({...opts,clock:()=>new Date('2026-12-01T14:28:00Z')}),/IMPORT_WINDOW/);
 frozen=false;let ticks=0;
 await assert.rejects(importer({...opts,clock:()=>new Date(++ticks===1?'2026-12-01T14:27:59Z':'2026-12-01T14:28:00Z')}),/IMPORT_WINDOW/);
 assert.equal(writes,1);
});
test('historical archive reader does not connect outside the explicit repair date or for no holdings',async()=>{
 assert.equal(await moduleUnderTest.readArchive({date:'2026-12-02',previous:{active:[{}]},clientFactory:()=>assert.fail('no connection')}),null);
 assert.equal(await moduleUnderTest.readArchive({date:'2026-12-01',previous:{active:[]},clientFactory:()=>assert.fail('no connection')}),null);
});
