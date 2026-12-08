'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {observeCollection}=require('./ibkr-collection-observer.cjs');
test('progress survives before completion, records renewal, and stops on completion',async()=>{
 let finish,tick,cancelled=false,renewals=0;
 const report={mode:'universe',status:'RUNNING',universe:{requested:518,attempted:67,rows:[{secret:'PRIVATE',price:123}]}};
 const emitted=[],timer={unref(){}};
 const watched=observeCollection(new Promise(r=>{finish=r;}),{report:()=>structuredClone(report),authentication:()=>({state:'AUTHORIZED',renewals,access:'PRIVATE'}),emit:(kind,receipt)=>emitted.push({kind,receipt}),schedule:(fn,ms)=>{assert.equal(ms,60000);tick=fn;return timer;},cancel:t=>{assert.equal(t,timer);cancelled=true;}});
 assert.equal(emitted[0].receipt.status,'RUNNING');assert.equal(emitted[0].receipt.universe.attempted,67);
 renewals=1;report.universe.attempted=80;tick();assert.equal(emitted[1].receipt.renewalCount,1);assert.equal(emitted[1].receipt.universe.attempted,80);
 assert.ok(!JSON.stringify(emitted).includes('PRIVATE'));assert.ok(!JSON.stringify(emitted).includes('price'));
 report.status='MEASURED';finish();await watched;assert.equal(emitted[2].kind,'complete');assert.equal(emitted[2].receipt.status,'MEASURED');assert.ok(cancelled);
 tick();assert.equal(emitted.length,3);
});
test('unexpected task rejection is bounded and never logs error text',async()=>{
 let tick,cancelled=0;const emitted=[];
 await observeCollection(Promise.reject(Error('PRIVATE')),{report:()=>({status:'RUNNING'}),authentication:()=>({}),emit:(kind,receipt)=>emitted.push({kind,receipt}),schedule:fn=>{tick=fn;return {};},cancel:()=>cancelled++});
 assert.equal(emitted[1].kind,'failed');assert.equal(emitted[1].receipt.status,'BLOCKED');assert.equal(cancelled,1);tick();assert.equal(emitted.length,2);assert.ok(!JSON.stringify(emitted).includes('PRIVATE'));
});
test('diagnostic sink failure does not reject collection or leak a timer',async()=>{
 let cancelled=false;
 await observeCollection(Promise.resolve(),{report:()=>({status:'MEASURED'}),authentication:()=>({}),emit:()=>{throw Error('sink unavailable');},schedule:()=>({}),cancel:()=>{cancelled=true;}});
 assert.ok(cancelled);
});
