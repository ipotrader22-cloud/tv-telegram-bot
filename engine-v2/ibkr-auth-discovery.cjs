'use strict';
// Isolated read-only service. Optional encrypted refresh recovery; no production dependencies.
const http=require('node:http');
const crypto=require('node:crypto');
const {createMcpClient,DataError,safeCode}=require('./ibkr-mcp-client.cjs');
const {createTokenManager}=require('./ibkr-token-manager.cjs');
const {createCollector,collectionReceipt}=require('./ibkr-market-data.cjs');
const {createShadowComparison}=require('./ibkr-shadow-comparison.cjs');
const {observeCollection}=require('./ibkr-collection-observer.cjs');
const {BATCH_COUNT,coverageBatch}=require('./ibkr-coverage-batches.cjs');
const endpoint='https://api.ibkr.com/v1/api/mcp-public';
const issuer='https://api.ibkr.com';
const redirect='https://vixale-ibkr-auth-probe.onrender.com/callback';
const scope='mcp.read';
const random=()=>crypto.randomBytes(32).toString('base64url');
const hash=x=>crypto.createHash('sha256').update(x).digest();
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&crypto.timingSafeEqual(hash(a),hash(b));
const challenge=x=>hash(x).toString('base64url');
const owner=process.env.IBKR_PROBE_OWNER_SECRET||'';
const enabled=()=>owner.length>=32;
let pending=null, session=null, busy=false, disconnectEpoch=0;
const fail=(code,status=400)=>new DataError(code,status);
const vault=require('./ibkr-refresh-vault.cjs').configuredVault(process.env);
const storageNotice=vault?'Encrypted refresh recovery enabled. Loss of the private cache or revoked consent requires authorization again.':'Credentials remain in memory; restart requires IBKR authorization again.';
const tokens=createTokenManager({vault,audit:event=>console.warn('IBKR_RENEWAL',JSON.stringify(event)),
 renew:({client,refresh})=>token({grant_type:'refresh_token',client_id:client,refresh_token:refresh,resource:endpoint,scope})});
const marketClient=createMcpClient({getToken:()=>tokens.getToken(),onUnauthorized:presented=>{collector.clear();return tokens.reject(presented);}});
const collector=createCollector({client:marketClient,compareSources:createShadowComparison()});
const equityQuotes=require('./ibkr-equity-quotes.cjs').createEquityQuotes({collector,tokens});
let shadowSchedule;
let authWindow=0,authAttempts=0;
async function request(url,options={}){
 if(new URL(url).origin!==issuer)throw fail('UNEXPECTED_ORIGIN',502);
 return fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(20000)});
}
async function jsonRequest(url,options={}){
 const r=await request(url,options);
 if(!r.ok){
  if(url===issuer+'/oauth2/api/v1/token'&&[400,401].includes(r.status)){
   let code;
   try{const text=await r.text();if(text.length<=262144)code=JSON.parse(text)?.error;}catch{}
   if(['invalid_grant','invalid_client','invalid_scope'].includes(code))throw fail('IBKR_OAUTH_'+code.toUpperCase(),502);
  }else await r.body?.cancel();
  throw fail('IBKR_HTTP_'+r.status,502);
 }
 const text=await r.text();if(text.length>262144)throw fail('IBKR_RESPONSE_TOO_LARGE',502);
 try{return JSON.parse(text);}catch{throw fail('IBKR_JSON_INVALID',502);}
}
async function discover(){
 const r=await request(endpoint,{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'vixale-data-probe',version:'0.2.0'}}})});
 const challenge=r.headers.get('www-authenticate');await r.body?.cancel();
 return {status:r.status,challenge,endpoint};
}
async function metadata(){
 const resource=await jsonRequest(endpoint+'/.well-known/oauth-protected-resource');
 const authorization=await jsonRequest(issuer+'/.well-known/oauth-authorization-server');
 return {resource,servers:[{issuer,authorization}]};
}
async function register(){
 const j=await jsonRequest(issuer+'/oauth2/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({client_name:'VIXALE isolated read-only probe',redirect_uris:[redirect],grant_types:['authorization_code','refresh_token'],response_types:['code'],token_endpoint_auth_method:'none',scope})});
 if(typeof j.client_id!=='string'||!j.client_id||j.client_secret|| (j.token_endpoint_auth_method&&j.token_endpoint_auth_method!=='none'))throw fail('UNEXPECTED_CLIENT_REGISTRATION',502);
 return j.client_id;
}
// Fixed categories only: never log arbitrary scope strings or token payloads.
function tokenScopeProfile(value){
 const format=value===undefined?'ABSENT':value===null?'NULL':Array.isArray(value)?'ARRAY':typeof value==='string'?'STRING':'OTHER';
 const names=typeof value==='string'&&value.length<=4096?value.split(' ').filter(Boolean):[];
 const known=['mcp.read','mcp.write','mcp.orders.stage','mcp.orders.submit','openid','profile','email','account-ids','offline_access'];
 return {format,exactRead:value===scope,readPresent:names.includes(scope),writePresent:names.includes('mcp.write'),
  orderStagePresent:names.includes('mcp.orders.stage'),orderSubmitPresent:names.includes('mcp.orders.submit'),
  identityScopePresent:names.some(n=>['openid','profile','email','account-ids'].includes(n)),
  offlineAccessPresent:names.includes('offline_access'),unknownPresent:names.some(n=>!known.includes(n)),
  oversized:typeof value==='string'&&value.length>4096};
}
function validateToken(t){
 if(!t||typeof t.access_token!=='string'||!t.access_token||String(t.token_type).toLowerCase()!=='bearer')throw fail('INVALID_TOKEN_RESPONSE',502);
 if(t.refresh_token!==undefined&&(typeof t.refresh_token!=='string'||!t.refresh_token))throw fail('INVALID_TOKEN_RESPONSE',502);
 if(t.scope!==undefined&&t.scope!==scope)throw fail('UNEXPECTED_TOKEN_SCOPE',502);
 if(!Number.isFinite(t.expires_in)||t.expires_in<=60||t.expires_in>86400)throw fail('INVALID_TOKEN_EXPIRY',502);
 return {access:t.access_token,refresh:typeof t.refresh_token==='string'?t.refresh_token:null,expiresIn:Number.isFinite(t.expires_in)?t.expires_in:null};
}
async function token(params){
 const response=await jsonRequest(issuer+'/oauth2/api/v1/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',accept:'application/json'},body:new URLSearchParams({...params,scope})});
 try{return validateToken(response);}catch(e){
  if(safeCode(e)==='UNEXPECTED_TOKEN_SCOPE')console.warn('IBKR_TOKEN_SCOPE_REJECTED',JSON.stringify(tokenScopeProfile(response.scope)));
  throw e;
 }
}
const cookie=(req,name)=>String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1);
const setCookie=(res,name,value,age)=>res.setHeader('Set-Cookie',name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age);
const authorized=req=>session&&session.expires>Date.now()&&equal(cookie(req,'__Host-vixale_session'),session.id);
function grantOwnerSession(res){
 session={id:random(),expires:Date.now()+7200000};
 setCookie(res,'__Host-vixale_session',session.id,7200);
 res.writeHead(303,{Location:'/'});res.end();
}
function sessionMonitor(res){
 const auth=tokens.status(),remaining=session.expires-Date.now();
 const renewable=auth.refreshTokenReceived&&Date.parse(auth.expiresAt)>Date.now();
 const watching=renewable&&remaining>60000;
 if(watching)res.setHeader('Refresh','60; url=/session');
 const message=!auth.expiresAt||Date.parse(auth.expiresAt)<=Date.now()?'IBKR authorization required.':
  !renewable?'Automatic renewal unavailable.':watching?'Automatic renewal is enabled. This page checks local status every minute.':'Browser session ending. Reopen controls with the probe owner secret.';
 return html(res,'<h2>Session monitor</h2><p>'+message+'</p>'+
  '<p>Last authorization state: '+escapeHtml(auth.state)+'. Successful renewals since startup: '+auth.renewals+'.</p>'+
  (auth.renewalFailure?'<p>Renewal stopped during '+escapeHtml(auth.renewalFailure.phase)+' ('+escapeHtml(auth.renewalFailure.reason)+'). Reconnect from the controls.</p>':'')+
  '<p>Current access expires: '+(auth.expiresAt||'unavailable')+'<br>Browser access ends: '+new Date(session.expires).toISOString()+'</p>'+
  '<p>The monitor does not extend browser access or contact IBKR. '+storageNotice+'</p>'+
  '<a href="/">Return to controls</a>');
}
const escapeHtml=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const control=(csrf,action,label)=>'<form method="post" action="'+action+'"><input type="hidden" name="csrf" value="'+csrf+'"><button>'+label+'</button></form>';
function output(res,status,obj){res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(obj));}
function html(res,body){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end('<!doctype html><meta charset="utf-8"><title>VIXALE IBKR probe</title><h1>VIXALE IBKR read-only probe</h1>'+body);}
async function form(req){
 if(!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))throw fail('INVALID_FORM');
 let body='';for await(const chunk of req){body+=chunk;if(body.length>4096)throw fail('FORM_TOO_LARGE',413);}
 return new URLSearchParams(body);
}
function verifyForm(req,f){const origin=req.headers.origin;if(origin&&origin!=='null'&&origin!=='https://vixale-ibkr-auth-probe.onrender.com')throw fail('CROSS_ORIGIN',403);const value=cookie(req,'__Host-vixale_csrf');if(!value||!equal(value,f.get('csrf')))throw fail('CSRF_INVALID',403);}
function pathPolicy(req){return new URL(req.url,'http://localhost').pathname==='/callback'?'no-referrer':'same-origin';}
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy',pathPolicy(req));res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'none'; form-action 'self' https://api.ibkr.com; frame-ancestors 'none'; base-uri 'none'");
 const url=new URL(req.url,'http://localhost'),path=url.pathname;
 try{
  if(req.method==='GET'&&path==='/health')return output(res,200,{ok:true,mode:'read-only-market-data-staging',version:'1.0.0',commit:/^[a-f0-9]{40}$/.test(process.env.RENDER_GIT_COMMIT||'')?process.env.RENDER_GIT_COMMIT:null,ownerConfigured:enabled(),orders:false,persistentTokens:!!vault,financialWriter:false,productionProvider:false});
  if(req.method==='GET'&&path==='/discover')return output(res,200,await discover());
  if(req.method==='GET'&&path==='/metadata')return output(res,200,await metadata());
  if(!enabled())return output(res,503,{error:'OWNER_SECRET_NOT_CONFIGURED'});
  if(req.method==='GET'&&(path==='/'||path==='/authorize')){
   const csrf=random();setCookie(res,'__Host-vixale_csrf',csrf,600);
   const quotes=authorized(req)?control(csrf,'/collect/quotes','Check internal portfolio quotes')+'<p><a href="/quotes">Portfolio quote results</a></p>':'';
   if(authorized(req)&&tokens.status().expiresAt)return html(res,quotes+'<p>Read-only market-data staging. '+storageNotice+'</p><p><a href="/session">Monitor automatic renewal</a></p>'+control(csrf,'/collect/smoke','Run AAPL and ES acceptance sample')+'<p>Measure the full universe in eight short batches. Each batch has a separate completion receipt. Completed batches can be verified after a restart; authorization must be renewed separately. Run all eight on the same deployed version and completed trading session.</p>'+Array.from({length:BATCH_COUNT},(_,i)=>control(csrf,'/collect/batch/'+(i+1),'Measure batch '+(i+1)+' of '+BATCH_COUNT+' ('+coverageBatch(i+1).metadata.size+' securities)')).join('')+control(csrf,'/collect/universe','Measure all 518 in one long run')+control(csrf,'/refresh','Verify token renewal')+control(csrf,'/disconnect','Disconnect and clear authorization')+'<p><a href="/results">View results</a> · <a href="/status">JSON status</a></p>');
   return html(res,quotes+'<p>Enter the separate probe owner secret configured in Render. Never enter your IBKR password here.</p><p>'+storageNotice+'</p><p>Resume the existing read-only connection if available. Otherwise continue to IBKR to authorize access.</p><form method="post" action="/authorize"><input type="hidden" name="csrf" value="'+csrf+'"><label>Probe owner secret <input type="password" name="secret" required autocomplete="off"></label><button>Resume or connect IBKR read-only</button><button formaction="/unlock">Unlock quote checks without connecting</button></form>');
  }
  if(req.method==='POST'&&(path==='/authorize'||path==='/unlock')){
   console.info('IBKR authorization form received');
   const f=await form(req);verifyForm(req,f);
   if(Date.now()-authWindow>600000){authWindow=Date.now();authAttempts=0;}
   if(++authAttempts>10)throw fail('AUTHORIZATION_RATE_LIMIT',429);
   if(!equal(f.get('secret'),owner))throw fail('FORBIDDEN',403);
   if(path==='/unlock')return grantOwnerSession(res);
   if(busy)throw fail('BUSY',409);busy=true;
   const epoch=disconnectEpoch;
   try{
    // Browser expiry is independent of the broker grant. Only the verified
    // owner can resume; rotate browser access without disturbing a running job.
    const auth=tokens.status();
    if(auth.expiresAt&&!auth.refreshTokenReceived&&Date.parse(auth.expiresAt)-Date.now()<=60000)tokens.clear();
    if(tokens.status().expiresAt){
     try{
      await tokens.getToken();
      if(epoch!==disconnectEpoch)throw fail('IBKR_AUTH_CHANGED',409);
      return grantOwnerSession(res);
     }catch(e){
      if(safeCode(e)!=='IBKR_REAUTHORIZATION_REQUIRED'||tokens.status().state!=='REFRESH_FAILED_REAUTHORIZE')throw e;
      // A rejected refresh clears the grant. Require a new consent flow.
     }
    }
    if(epoch!==disconnectEpoch)throw fail('IBKR_AUTH_CHANGED',409);
    if(collector.running()||equityQuotes.running()||shadowSchedule?.running())throw fail('IBKR_COLLECTION_BUSY',409);
    const client=await register(),state=random(),verifier=random(),browser=random();
    if(epoch!==disconnectEpoch)throw fail('IBKR_AUTH_CHANGED',409);
    pending={client,state,verifier,browser,expires:Date.now()+600000};
    const u=new URL(issuer+'/oauth2/authorize');
    u.search=new URLSearchParams({response_type:'code',client_id:client,redirect_uri:redirect,scope,state,code_challenge:challenge(verifier),code_challenge_method:'S256',resource:endpoint});
    setCookie(res,'vixale_pending',browser,600);
    console.info('IBKR read-only registration succeeded; authorization link issued');
    return html(res,'<p>Client registration succeeded. Continue on the official IBKR website.</p><p><a href="'+u.toString().replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" rel="noreferrer">Continue to Interactive Brokers</a></p><p>Only approve read-only access.</p>');
   }finally{busy=false;}
  }
  if(req.method==='GET'&&path==='/callback'){
   if(!pending||pending.expires<Date.now()||!equal(url.searchParams.get('state'),pending.state)||!equal(cookie(req,'vixale_pending'),pending.browser))throw fail('INVALID_OR_EXPIRED_STATE',403);
   if(busy)throw fail('BUSY',409);
   const p=pending,epoch=disconnectEpoch;pending=null;
   if(url.searchParams.get('iss')&&url.searchParams.get('iss')!==issuer)throw fail('INVALID_ISSUER',403);
   const code=url.searchParams.get('code');if(!code||url.searchParams.has('error'))throw fail('AUTHORIZATION_NOT_GRANTED',403);
   busy=true;
   try{
    const t=await token({grant_type:'authorization_code',client_id:p.client,code,redirect_uri:redirect,code_verifier:p.verifier,resource:endpoint});
    if(epoch!==disconnectEpoch)throw fail('IBKR_AUTH_CHANGED',409);
    await tokens.accept({...t,client:p.client});
    if(epoch!==disconnectEpoch)throw fail('IBKR_AUTH_CHANGED',409);
    marketClient.reset();collector.clear();equityQuotes.clear();
    return grantOwnerSession(res);
   }finally{busy=false;}
  }
  if(!authorized(req))throw fail('FORBIDDEN',403);
  if(req.method==='GET'&&path==='/quotes.json')return output(res,200,equityQuotes.status());
  if(req.method==='GET'&&path==='/quotes'){
   if(equityQuotes.running())res.setHeader('Refresh','10; url=/quotes');
   return html(res,'<a href="/">Controls</a> · <a href="/quotes.json">JSON</a>'+
    '<h2>Internal portfolio quotes</h2><p>Read-only snapshot. Google minute closes are indicative. Outside trading hours only the last completed session is shown.</p>'+
    '<pre>'+escapeHtml(JSON.stringify(equityQuotes.status(),null,2))+'</pre>');
  }
  if(req.method==='POST'&&path==='/collect/quotes'){
   verifyForm(req,await form(req));
   if(!authorized(req))throw fail('FORBIDDEN',403);
   if(busy||collector.running()||equityQuotes.running()||shadowSchedule?.running())throw fail('IBKR_COLLECTION_BUSY',409);
   equityQuotes.run().then(({ibkr,google,missing,status})=>{
    console.info('IBKR_INTERNAL_QUOTES',JSON.stringify({ibkr,google,missing,status}));
   }).catch(()=>console.warn('IBKR_INTERNAL_QUOTES_BLOCKED'));
   res.writeHead(303,{Location:'/quotes'});return res.end();
  }
  if(req.method==='GET'&&path==='/session')return sessionMonitor(res);
  if(req.method==='GET'&&path==='/status')return output(res,200,{authorized:true,requestedScope:scope,authentication:tokens.status(),marketData:collector.status(),persistentTokens:!!vault,orders:false});
  if(req.method==='GET'&&path==='/results'){
   const updating=collector.running();
   if(updating)res.setHeader('Refresh','30; url=/results');
   return html(res,'<p><a href="/">Controls</a> · <a href="/results">Refresh results</a> · <a href="/status">JSON report</a></p>'+(updating?'<p>Collection is running. This page refreshes every 30 seconds until collection stops. Keep it open and your computer awake to follow progress.</p>':'')+'<p>MEASURED means collection finished, not acceptance. Missing fields, stale quotes and unverified volume units remain explicit gates.</p><pre>'+escapeHtml(JSON.stringify({authentication:tokens.status(),marketData:collector.status()},null,2))+'</pre>');
  }
  const batchRoute=/^\/collect\/batch\/([1-8])$/.exec(path);
  if(req.method==='POST'&&(['/collect/smoke','/collect/universe'].includes(path)||batchRoute)){
   const f=await form(req);verifyForm(req,f);await tokens.getToken();
   if(collector.running()||equityQuotes.running()||shadowSchedule?.running())throw fail('IBKR_COLLECTION_BUSY',409);
   observeCollection(collector.start(batchRoute?'batch':path.endsWith('universe')?'universe':'smoke',batchRoute?{batchIndex:Number(batchRoute[1])}:{}),{report:()=>collector.status(),authentication:()=>tokens.status(),emit:(kind,receipt)=>console.info({progress:'IBKR_MARKET_DATA_PROGRESS',complete:'IBKR_MARKET_DATA_RECEIPT',failed:'IBKR_COLLECTION_FAILED'}[kind],JSON.stringify(receipt))}).catch(()=>console.warn('IBKR_COLLECTION_FAILED'));
   res.writeHead(303,{Location:'/results'});return res.end();
  }
  if(req.method==='POST'&&path==='/disconnect'){
   const f=await form(req);verifyForm(req,f);disconnectEpoch++;pending=null;shadowSchedule?.cancel();collector.clear();equityQuotes.clear();marketClient.reset();await tokens.disconnect();session=null;
   setCookie(res,'__Host-vixale_session','',0);res.writeHead(303,{Location:'/'});return res.end();
  }
  if(req.method==='POST'&&path==='/refresh'){
   const f=await form(req);verifyForm(req,f);if(busy)throw fail('BUSY',409);busy=true;
   try{await tokens.refresh();return output(res,200,{refreshTest:'PASS',authentication:tokens.status(),orders:false});}
   finally{busy=false;}
  }
  return output(res,404,{error:'NOT_FOUND'});
 }catch(e){const code=safeCode(e),status=e instanceof DataError?e.status:502;console.warn('IBKR probe request failed',status,code);return output(res,status,{error:code});}
}
if(require.main===module){
 const server=http.createServer(handler);server.requestTimeout=30000;
 process.once('SIGTERM',()=>{
  if(collector.running())console.info('IBKR_MARKET_DATA_INTERRUPTED',JSON.stringify(collectionReceipt(collector.status(),tokens.status())));
  shadowSchedule?.cancel();collector.clear();equityQuotes.clear();tokens.clear();server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),5000).unref();
 });
 async function start(){
  if(vault){
   if(!enabled())throw fail('OWNER_SECRET_NOT_CONFIGURED',503);
   try{await tokens.recover();}
   catch(e){if(safeCode(e)!=='IBKR_REAUTHORIZATION_REQUIRED')throw e;}
   shadowSchedule=require('./ibkr-shadow-schedule.cjs').startShadowSchedule({
    env:process.env,collector,tokens,client:marketClient,equityQuotes,busy:()=>busy,
    store:require('./ibkr-private-store.cjs').privateStore(process.env.IBKR_RECOVERY_URL)
   });
  }
  server.listen(process.env.PORT||10000,'0.0.0.0',()=>console.info('IBKR_MARKET_DATA_STAGING_STARTED orders=false persistentTokens='+!!vault+' financialWriter=false'));
 }
 start().catch(()=>{console.error('IBKR_RECOVERY_STARTUP_BLOCKED');process.exitCode=1;});
}
module.exports={handler,challenge,validateToken,tokenScopeProfile};
