'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const http=require('node:http');
// Synthetic test-only secret. No runtime environment or credentials are loaded.
delete process.env.IBKR_RECOVERY_URL;
delete process.env.IBKR_RECOVERY_KEY;
process.env.IBKR_PROBE_OWNER_SECRET='synthetic-test-owner-'.repeat(4);
// MCP captures fetch at construction. Bind it to a test-only transport before
// loading the handler so collection tests can never contact the real broker.
const initialFetch=global.fetch;let brokerFetch=()=>{throw Error('Unmocked test transport');};
global.fetch=(...args)=>brokerFetch(...args);
const {handler,validateToken,tokenScopeProfile}=require('./ibkr-auth-discovery.cjs');
global.fetch=initialFetch;
test('token response cannot expand mcp.read or omit expiry',()=>{
 assert.throws(()=>validateToken({access_token:'x',token_type:'bearer',scope:'mcp.write',expires_in:3600}));
 assert.throws(()=>validateToken({access_token:'x',token_type:'bearer',scope:'mcp.read'}));
 assert.equal(validateToken({access_token:'x',token_type:'bearer',scope:'mcp.read',expires_in:3600}).expiresIn,3600);
});
test('scope diagnostics expose only fixed categories and never relax the scope gate',()=>{
 const base={access_token:'synthetic-private-access',token_type:'bearer',expires_in:600};
 for(const scope of [null,[],['mcp.read'],{},42,'','mcp.read ','mcp.read mcp.read','mcp.read mcp.write','mcp.read mcp.orders.stage','mcp.read mcp.orders.submit','openid mcp.read','private-scope-sentinel','x'.repeat(4097)]){
  assert.throws(()=>validateToken({...base,scope}),{code:'UNEXPECTED_TOKEN_SCOPE'});
  const profile=tokenScopeProfile(scope);assert.equal(profile.exactRead,false);
  assert.ok(!JSON.stringify(profile).includes('private-scope-sentinel'));
  assert.ok(Object.values(profile).every(v=>typeof v==='boolean'||['ABSENT','NULL','ARRAY','STRING','OTHER'].includes(v)));
 }
 assert.equal(tokenScopeProfile('mcp.read mcp.orders.submit').orderSubmitPresent,true);
 assert.equal(tokenScopeProfile('mcp.read mcp.write').writePresent,true);
 assert.equal(tokenScopeProfile('mcp.read openid').identityScopePresent,true);
 assert.equal(tokenScopeProfile('mcp.read unknown').unknownPresent,true);
 assert.equal(tokenScopeProfile(undefined).format,'ABSENT');
 assert.equal(validateToken(base).expiresIn,600);
 assert.equal(tokenScopeProfile('mcp.read').exactRead,true);
});
test('real HTTP OAuth/CSRF/session controls and credential-safe errors',async()=>{
 const nativeFetch=global.fetch,nativeWarn=console.warn,nativeNow=Date.now,warnings=[];console.warn=(...args)=>warnings.push(args.join(' '));
 const server=http.createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port,origin='https://vixale-ibkr-auth-probe.onrender.com';let tokenRequests=0;
 const brokerCalls=[];let responseScope='mcp.read mcp.orders.submit private-scope-sentinel',allowMcp=false,releaseMcp,enteredMcp;
 const mcpEntered=new Promise(resolve=>{enteredMcp=resolve;});
 global.fetch=async(url,opts={})=>{
  if(String(url).startsWith(base))return nativeFetch(url,opts);
  brokerCalls.push(String(url));assert.equal(new URL(url).origin,'https://api.ibkr.com');assert.equal(opts.redirect,'error');
  if(String(url).endsWith('/register'))return Response.json({client_id:'synthetic-client',token_endpoint_auth_method:'none'});
  if(String(url).endsWith('/token')){tokenRequests++;const p=new URLSearchParams(opts.body);assert.equal(p.get('resource'),'https://api.ibkr.com/v1/api/mcp-public');assert.equal(p.get('scope'),'mcp.read');return Response.json({access_token:'synthetic-private-access',refresh_token:'synthetic-private-refresh',token_type:'Bearer',scope:responseScope,expires_in:3600});}
  if(allowMcp&&String(url).endsWith('/mcp-public'))return new Promise(resolve=>{releaseMcp=()=>resolve(Response.json({jsonrpc:'2.0',id:JSON.parse(opts.body).id,error:{code:-32600,message:'synthetic-private-error'}}));enteredMcp();});
  throw Object.assign(Error('synthetic-private-access'),{code:'SYNTHETIC_PRIVATE'});
 };
 brokerFetch=global.fetch;
 try{
  const health=await nativeFetch(base+'/health');assert.equal(health.headers.get('cache-control'),'no-store');assert.equal((await health.json()).financialWriter,false);
  for(const path of ['/status','/results','/session'])assert.equal((await nativeFetch(base+path)).status,403);
  const root=await nativeFetch(base+'/');const csrfCookie=root.headers.get('set-cookie').split(';')[0],csrf=csrfCookie.split('=')[1];await root.text();
  const post=(path,body,cookies=csrfCookie,requestOrigin=origin)=>nativeFetch(base+path,{method:'POST',redirect:'manual',headers:{'content-type':'application/x-www-form-urlencoded',origin:requestOrigin,cookie:cookies},body:new URLSearchParams(body)});
  assert.equal((await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf},csrfCookie,'https://attacker.invalid')).status,403);
  assert.equal((await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf:'bad'})).status,403);
  assert.equal((await post('/authorize',{secret:'incorrect',csrf})).status,403);assert.equal(brokerCalls.length,0);
  const auth=await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf});const body=await auth.text();const pendingCookie=auth.headers.get('set-cookie').split(';')[0];
  const link=body.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&'),u=new URL(link);assert.equal(u.searchParams.get('scope'),'mcp.read');assert.equal(u.searchParams.get('code_challenge_method'),'S256');
  let state=u.searchParams.get('state');
  const invalid=await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{redirect:'manual'});assert.equal(invalid.status,403);assert.equal(tokenRequests,0);
  const rejected=await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{redirect:'manual',headers:{cookie:pendingCookie}});
  assert.equal(rejected.status,502);assert.deepEqual(await rejected.json(),{error:'UNEXPECTED_TOKEN_SCOPE'});assert.equal(rejected.headers.get('set-cookie'),null);
  assert.equal((await nativeFetch(base+'/status',{headers:{cookie:pendingCookie}})).status,403);
  const receipt=warnings.find(s=>s.startsWith('IBKR_TOKEN_SCOPE_REJECTED '));assert.ok(receipt);assert.equal(JSON.parse(receipt.slice('IBKR_TOKEN_SCOPE_REJECTED '.length)).orderSubmitPresent,true);
  assert.ok(!warnings.join('').includes('synthetic-private'));assert.ok(!warnings.join('').includes('private-scope-sentinel'));
  responseScope='mcp.read';
  const retry=await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf});const retryBody=await retry.text(),retryCookie=retry.headers.get('set-cookie').split(';')[0];
  state=new URL(retryBody.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&')).searchParams.get('state');
  const callback=await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{redirect:'manual',headers:{cookie:retryCookie}});assert.equal(callback.status,303);assert.equal(callback.headers.get('referrer-policy'),'no-referrer');
  const sessionCookie=callback.headers.get('set-cookie').split(';')[0];let cookies=csrfCookie+'; '+sessionCookie;
  assert.match(callback.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);
  const status=await nativeFetch(base+'/status',{headers:{cookie:cookies}});const text=await status.text();assert.equal(status.status,200);assert.equal(text.includes('synthetic-private'),false);assert.equal(text.includes('synthetic-client'),false);
  assert.equal((await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{headers:{cookie:pendingCookie}})).status,403);
  assert.equal((await post('/collect/smoke',{csrf:'bad'},cookies)).status,403);
  assert.equal((await post('/collect/batch/1',{csrf:'bad'},cookies)).status,403);
  for(const path of ['/collect/batch/0','/collect/batch/9','/collect/batch/1x'])assert.equal((await post(path,{csrf},cookies)).status,404);
  const refresh=await post('/refresh',{csrf},cookies);assert.equal(refresh.status,200);assert.equal((await refresh.json()).refreshTest,'PASS');assert.equal(tokenRequests,3);
  // No market calls were made by unauthorized requests or ordinary results reads.
  assert.ok(brokerCalls.every(u=>u.endsWith('/register')||u.endsWith('/token')));
  const idle=await nativeFetch(base+'/results',{headers:{cookie:cookies}});assert.equal(idle.headers.get('refresh'),null);await idle.text();
  allowMcp=true;assert.equal((await post('/collect/batch/2',{csrf},cookies)).status,303);await mcpEntered;
  const monitor=await nativeFetch(base+'/session',{headers:{cookie:cookies}});
  assert.equal(monitor.headers.get('refresh'),'60; url=/session');
  assert.equal(monitor.headers.get('set-cookie'),null);
  assert.equal(monitor.headers.get('cache-control'),'no-store');
  const monitorText=await monitor.text();assert.match(monitorText,/Successful renewals since startup: 1/);
  assert.doesNotMatch(monitorText,/synthetic|access_token|refresh_token/);
  const beforeResume=brokerCalls.length,previous=cookies;
  // Expire only the browser clock; the manager's injected clock stays live.
  Date.now=()=>nativeNow()+7201000;
  assert.equal((await nativeFetch(base+'/session',{headers:{cookie:previous}})).status,403);
  const freshRoot=await nativeFetch(base+'/');
  const freshCookie=freshRoot.headers.get('set-cookie').split(';')[0],freshCsrf=freshCookie.split('=')[1];
  assert.match(await freshRoot.text(),/Resume or connect/);
  assert.equal((await post('/authorize',{secret:'incorrect',csrf:freshCsrf},freshCookie)).status,403);
  assert.equal((await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf:'bad'},freshCookie)).status,403);
  const resumed=await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf:freshCsrf},freshCookie);
  Date.now=nativeNow;
  assert.equal(resumed.status,303);assert.equal(resumed.headers.get('location'),'/');
  assert.match(resumed.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax; Max-Age=7200/);
  cookies=csrfCookie+'; '+resumed.headers.get('set-cookie').split(';')[0];
  assert.notEqual(cookies,previous);
  assert.equal((await nativeFetch(base+'/status',{headers:{cookie:previous}})).status,403);
  assert.equal(brokerCalls.length,beforeResume);
  const live=await nativeFetch(base+'/results',{headers:{cookie:cookies}});assert.equal(live.status,200);assert.equal(live.headers.get('refresh'),'30; url=/results');assert.equal(live.headers.get('cache-control'),'no-store');assert.match(await live.text(),/refreshes every 30 seconds/);
  const anonymous=await nativeFetch(base+'/results');assert.equal(anonymous.status,403);assert.equal(anonymous.headers.get('refresh'),null);
  releaseMcp();
  let result;for(let attempt=0;attempt<20;attempt++){result=await (await nativeFetch(base+'/status',{headers:{cookie:cookies}})).json();if(result.marketData.status!=='RUNNING')break;await new Promise(setImmediate);}
  assert.equal(result.marketData.status,'BLOCKED');
  assert.equal(result.marketData.mode,'batch');assert.equal(result.marketData.batch.index,2);assert.equal(result.marketData.batch.size,65);
  const stopped=await nativeFetch(base+'/results',{headers:{cookie:cookies}});assert.equal(stopped.headers.get('refresh'),null);assert.ok(!(await stopped.text()).includes('synthetic-private'));
  assert.equal(brokerCalls.filter(u=>u.endsWith('/mcp-public')).length,1);
  responseScope='mcp.write';
  assert.equal((await post('/refresh',{csrf},cookies)).status,401);
  const lost=await nativeFetch(base+'/session',{headers:{cookie:cookies}});
  assert.equal(lost.headers.get('refresh'),null);assert.match(await lost.text(),/authorization required/);
  const reconnect=await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf});
  const page=await reconnect.text();
  assert.equal(reconnect.status,200);assert.match(page,/Continue to Interactive Brokers/);
  const outstanding=new URL(page.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&')).searchParams.get('state');
  const waitingCookie=reconnect.headers.get('set-cookie').split(';')[0];
  assert.equal(tokenRequests,4);
  responseScope='mcp.read';
  let tokenSent,completeExchange;
  const exchanging=new Promise(resolve=>{tokenSent=resolve;});
  global.fetch=async url=>{
   assert.ok(String(url).endsWith('/token'));tokenRequests++;
   return new Promise(resolve=>{
    completeExchange=()=>resolve(Response.json({access_token:'fixture',refresh_token:'fixture',token_type:'bearer',scope:responseScope,expires_in:600}));
    tokenSent();
   });
  };
  const late=nativeFetch(base+'/callback?state='+outstanding+'&code=synthetic-code',{redirect:'manual',headers:{cookie:waitingCookie}});
  await exchanging;
  const disconnect=await post('/disconnect',{csrf},cookies);assert.equal(disconnect.status,303);assert.equal((await nativeFetch(base+'/status',{headers:{cookie:cookies}})).status,403);
  completeExchange();
  const discarded=await late;assert.equal(discarded.status,409);assert.equal(discarded.headers.get('set-cookie'),null);
  assert.equal((await nativeFetch(base+'/session',{headers:{cookie:cookies}})).status,403);
  const cancelled=await nativeFetch(base+'/callback?state='+outstanding+'&code=synthetic-code',{redirect:'manual',headers:{cookie:waitingCookie}});
  assert.equal(cancelled.status,403);assert.equal(tokenRequests,5);
 }finally{Date.now=nativeNow;global.fetch=nativeFetch;brokerFetch=()=>{throw Error('Unmocked test transport');};console.warn=nativeWarn;server.closeAllConnections();await new Promise(r=>server.close(r));}
});
