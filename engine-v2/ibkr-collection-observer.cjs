'use strict';
const {collectionReceipt}=require('./ibkr-market-data.cjs');
// Observe an existing task only. No network calls, credentials or job retries.
function observeCollection(task,{report,authentication,emit,schedule=setInterval,cancel=clearInterval}){
 let closed=false;
 function write(kind){
  if(closed)return;
  try{
   const snapshot=report();
   if(kind==='failed')snapshot.status='BLOCKED';
   emit(kind,collectionReceipt(snapshot,authentication()));
  }catch{/* A diagnostic failure must not alter the collection outcome. */}
 }
 write('progress');
 const timer=schedule(()=>write('progress'),60000);timer.unref?.();
 return Promise.resolve(task).then(()=>write('complete'),()=>write('failed')).finally(()=>{closed=true;cancel(timer);});
}
module.exports={observeCollection};
