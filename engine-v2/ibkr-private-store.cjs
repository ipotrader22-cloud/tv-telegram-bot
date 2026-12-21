'use strict';
// Only a fixed, private Render endpoint, grant key and dated run markers. No
// reconnect or automatic replay after a socket closes with an unknown outcome.
const net=require('node:net');
const {DATE,plan,audit}=require('./ibkr-shadow-plan.cjs');
const {fail,DataError}=require('./ibkr-mcp-client.cjs');
const KEY='vixale:probe:grant:v1';
const CAS="if (redis.call('GET',KEYS[1]) or '')~=ARGV[1] then return 0 end if ARGV[2]=='' then redis.call('DEL',KEYS[1]) else redis.call('SET',KEYS[1],ARGV[2],'EX',604800) end return 1";
const unavailable=()=>new DataError('IBKR_VAULT_UNAVAILABLE',503);
function command(args){
 return '*'+args.length+'\r\n'+args.map(v=>'$'+Buffer.byteLength(v)+'\r\n'+v+'\r\n').join('');
}
function privateStore(url,{connect=net.createConnection}={}){
 // No public host, query, extra path, redirects or uncredentialed URI.
 const m=typeof url==='string'&&/^redis:\/\/(default|red-[a-z0-9]{12,48}):([^:@/?#\s]+)@(red-[a-z0-9]{12,48}):6379\/?$/.exec(url);
 if(!m||(m[1]!=='default'&&m[1]!==m[3]))fail('IBKR_VAULT_CONFIG',503);
 const [,user,encoded,host]=m;
 let password;
 try{password=decodeURIComponent(encoded);}catch{fail('IBKR_VAULT_CONFIG',503);}
 if(!/^[!-~]{16,512}$/.test(password))fail('IBKR_VAULT_CONFIG',503);
 function execute(args){
  return new Promise((resolve,reject)=>{
   const socket=connect({host,port:6379});
   let phase=0,buf='',done=false;
   const timer=setTimeout(()=>finish(false),5000);
   function finish(ok,value){
    if(done)return;
    done=true;clearTimeout(timer);socket.destroy();
    if(ok)resolve(value);else reject(unavailable());
   }
   socket.once('error',()=>finish(false));
   socket.once('close',()=>finish(false));
   // Render accepts arbitrary passwords until internal auth is enabled.
   // Prove that anonymous reads are refused BEFORE sending any credentials.
   socket.once('connect',()=>socket.write(command(['GET',KEY])));
   socket.on('data',chunk=>{
    if(done)return;
    buf+=chunk.toString('latin1');
    if(buf.length>65536)return finish(false);
    const end=buf.indexOf('\r\n');if(end<0)return;
    const line=buf.slice(0,end),body=buf.slice(end+2);
    if(phase<2){
     if(body||!(phase===0?line.startsWith('-NOAUTH '):line==='+OK'))return finish(false);
     buf='';phase++;
     socket.write(command(phase===1?['AUTH',user,password]:args));return;
    }
    if(args[0]!=='GET')return finish(!body&&(line===':1'||line===':0'),line===':1');
    if(line==='$-1')return finish(!body,null);
    if(!/^\$[1-9]\d{0,4}$/.test(line))return finish(false);
    const size=Number(line.slice(1));if(body.length<size+2)return;
    finish(body.length===size+2&&body.endsWith('\r\n'),body.slice(0,size));
   });
  }).catch(()=>{throw unavailable();});
 }
 function marker(slot){
  if(!Number.isInteger(slot)||slot<0||(!plan[slot]&&slot!==audit.slot))fail('IBKR_SLOT_INVALID');
  return 'vixale:probe:shadow:'+DATE.replaceAll('-','')+':'+slot;
 }
 return {
  // 1 claimed, 2 measured, 3 exception. No portfolio, prices or credentials.
  claimTest:slot=>execute(['EVAL',CAS,'1',marker(slot),'','1']),
  finishTest:(slot,measured)=>execute(['EVAL',CAS,'1',marker(slot),'1',measured===true?'2':'3']),
  testState:slot=>execute(['GET',marker(slot)]),
  read:()=>execute(['GET',KEY]),
  swap:(before,after)=>execute(['EVAL',CAS,'1',KEY,before??'',after??'']),
  erase:()=>execute(['DEL',KEY])
 };
}
module.exports={privateStore};
