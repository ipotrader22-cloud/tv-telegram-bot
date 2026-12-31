'use strict';
const {createCipheriv,createDecipheriv,randomBytes,hkdfSync}=require('node:crypto');
const {fail,DataError}=require('./ibkr-mcp-client.cjs');
const {privateStore}=require('./ibkr-private-store.cjs');
const service='srv-dc2fh66k1f9s73fr7n4g';
const context=Buffer.from('v1|'+service+'|https://api.ibkr.com|https://api.ibkr.com/v1/api/mcp-public|mcp.read');
const invalid=()=>fail('IBKR_VAULT_INVALID',503);
function encrypt(key,bytes){
 const nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,nonce);
 cipher.setAAD(context);
 return Buffer.concat([nonce,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]);
}
function decrypt(key,bytes){
 const cipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12));
 cipher.setAAD(context);cipher.setAuthTag(bytes.subarray(-16));
 return Buffer.concat([cipher.update(bytes.subarray(12,-16)),cipher.final()]);
}
function valid(s){return typeof s==='string'&&s.length>0&&s.length<=16384;}
function createVault({store,key,audit=()=>{},wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}){
 if(!Buffer.isBuffer(key)||key.length!==32)fail('IBKR_VAULT_CONFIG',503);
 function seal({client,refresh}){
  if(!valid(client)||!valid(refresh)||client.length>2048)invalid();
  const dataKey=randomBytes(32),plain=Buffer.from(JSON.stringify({client,refresh}));
  try{
   if(plain.length>32768)invalid();
   return 'v1.'+Buffer.concat([encrypt(key,dataKey),encrypt(dataKey,plain)]).toString('base64url');
  }finally{dataKey.fill(0);plain.fill(0);}
 }
 function open(record){
  if(!/^v1\.[A-Za-z0-9_-]{120,48000}$/.test(record))invalid();
  const bytes=Buffer.from(record.slice(3),'base64url');
  if(bytes.toString('base64url')!==record.slice(3))invalid();
  let dataKey,plain;
  try{
   dataKey=decrypt(key,bytes.subarray(0,60));
   plain=decrypt(dataKey,bytes.subarray(60));
   const {client,refresh}=JSON.parse(plain.toString());
   if(!valid(client)||!valid(refresh))invalid();
   return {client,refresh};
  }catch{invalid();}finally{dataKey?.fill(0);plain?.fill(0);}
 }
 // Serialize local mutations, including disconnect. A cross-instance CAS
 // prevents a retiring process overwriting a grant claimed by its successor.
 let reference=null,tail=Promise.resolve();
 function serial(fn){
  const action=tail.then(fn);
  tail=action.catch(()=>{});
  return action;
 }
 async function read(){
  for(let attempt=0;;attempt++){
   try{return await store.read();}
   catch(e){
    if(e?.code!=='IBKR_VAULT_UNAVAILABLE'||attempt>=2)throw e;
    audit('READ_RETRY');await wait(250*2**attempt);
   }
  }
 }
 async function swap(from,to){
  // Keep the exact ticket/ciphertext across attempts. Only retry a cache
  // mutation after reading back the original expected value. This never
  // invokes the token endpoint, including after a lost commit acknowledgement.
  for(let attempt=0;;attempt++){
   try{
    if(!await store.swap(from,to))fail('IBKR_VAULT_CHANGED',409);
    break;
   }catch(e){
    if(e?.code!=='IBKR_VAULT_UNAVAILABLE'||!from||!to)throw e;
    const actual=await read();
    if(actual===to){audit('WRITE_CONFIRMED');break;}
    if(actual!==from)fail('IBKR_VAULT_CHANGED',409);
    if(attempt>=2)throw e;
    audit('WRITE_RETRY');await wait(250*2**attempt);
   }
  }
  reference=to;
 }
 return {
  save:grant=>serial(async()=>{
   const current=await read();
   // A new interactive consent may replace a stranded claim, never a
   // different usable grant. A key mismatch requires deliberate reset.
   if(current&&!current.startsWith('claimed.')&&current!==reference)fail('IBKR_VAULT_CHANGED',409);
   await swap(current,seal(grant));audit('SAVED');
  }),
  claim:startup=>serial(async()=>{
   let record=startup?await read():reference;
   // A rolling deploy can overlap a healthy refresh on the prior instance.
   // Wait only for a *new ciphertext*. A ticket is never a reusable grant.
   if(startup&&record?.startsWith('claimed.')){
    const initial=record;
    // Cover one 20s OAuth request plus a short commit margin. Only read
    // the marker. A timeout never authorizes a second exchange.
    for(const delay of [500,1000,2000,4000,5000,5000,5000]){
     await wait(delay);record=await read();
     if(record!==initial)break;
    }
   }
   if(startup&&(!record||record.startsWith('claimed.'))){
    audit(record?'UNFINISHED_CLAIM':'EMPTY');return null;
   }
   if(!record)fail('IBKR_VAULT_CHANGED',409);
   const grant=open(record),ticket='claimed.'+randomBytes(32).toString('hex');
   await swap(record,ticket);audit('CLAIMED');
   return {grant,ticket};
  }),
  commit:(ticket,grant)=>serial(async()=>{
   if(reference!==ticket)fail('IBKR_VAULT_CHANGED',409);
   await swap(ticket,seal(grant));audit('ROTATED');
  }),
  reject:()=>serial(async()=>{if(reference)await swap(reference,null);audit('REJECTED');}),
  disconnect:()=>serial(async()=>{await store.erase();reference=null;audit('CLEARED');})
 };
}
function configuredVault(env){
 const url=env.IBKR_RECOVERY_URL,secret=env.IBKR_RECOVERY_KEY;
 if(url===undefined&&secret===undefined)return null;
 if(env.RENDER_SERVICE_ID!==service||!url||!secret||secret===env.IBKR_PROBE_OWNER_SECRET||
    url.includes(secret)||!/^[!-~]{32,256}$/.test(secret))throw new DataError('IBKR_VAULT_CONFIG',503);
 // A dedicated random Render secret, never an owner password or broker grant.
 const key=Buffer.from(hkdfSync('sha256',secret,context,'IBKR refresh wrapping key',32));
 return createVault({store:privateStore(url),key,audit:event=>console.info('IBKR_VAULT',event)});
}
module.exports={createVault,configuredVault};
