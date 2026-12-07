'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const http=require('node:http');
// Synthetic test-only secret. No runtime environment or credentials are loaded.
process.env.IBKR_PROBE_OWNER_SECRET='synthetic-test-owner-'.repeat(4);
const {handler,validateToken}=require('./ibkr-auth-discovery.cjs');
test('token response cannot expand mcp.read or omit expiry',()=>{
 assert.throws(()=>validateToken({access_token:'x',token_type:'bearer',scope:'mcp.write',expires_in:3600}));
 assert.throws(()=>validateToken({access_token:'x',token_type:'bearer',scope:'mcp.read'}));
 assert.equal(validateToken({access_token:'x',token_type:'bearer',scope:'mcp.read',expires_in:3600}).expiresIn,3600);
});
test('real HTTP OAuth/CSRF/session controls and credential-safe errors',async()=>{
 const nativeFetch=global.fetch;const server=http.createServer(handler);await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port,origin='https://vixale-ibkr-auth-probe.onrender.com';let tokenRequests=0;
 const brokerCalls=[];
 global.fetch=async(url,opts={})=>{
  if(String(url).startsWith(base))return nativeFetch(url,opts);
  brokerCalls.push(String(url));assert.equal(new URL(url).origin,'https://api.ibkr.com');assert.equal(opts.redirect,'error');
  if(String(url).endsWith('/register'))return Response.json({client_id:'synthetic-client',token_endpoint_auth_method:'none'});
  if(String(url).endsWith('/token')){tokenRequests++;const p=new URLSearchParams(opts.body);assert.equal(p.get('resource'),'https://api.ibkr.com/v1/api/mcp-public');return Response.json({access_token:'synthetic-private-access',refresh_token:'synthetic-private-refresh',token_type:'Bearer',scope:'mcp.read',expires_in:3600});}
  throw Object.assign(Error('synthetic-private-access'),{code:'SYNTHETIC_PRIVATE'});
 };
 try{
  const health=await nativeFetch(base+'/health');assert.equal(health.headers.get('cache-control'),'no-store');assert.equal((await health.json()).financialWriter,false);
  for(const path of ['/status','/results'])assert.equal((await nativeFetch(base+path)).status,403);
  const root=await nativeFetch(base+'/');const csrfCookie=root.headers.get('set-cookie').split(';')[0],csrf=csrfCookie.split('=')[1];await root.text();
  const post=(path,body,cookies=csrfCookie,requestOrigin=origin)=>nativeFetch(base+path,{method:'POST',redirect:'manual',headers:{'content-type':'application/x-www-form-urlencoded',origin:requestOrigin,cookie:cookies},body:new URLSearchParams(body)});
  assert.equal((await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf},csrfCookie,'https://attacker.invalid')).status,403);
  assert.equal((await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf:'bad'})).status,403);
  assert.equal((await post('/authorize',{secret:'incorrect',csrf})).status,403);assert.equal(brokerCalls.length,0);
  const auth=await post('/authorize',{secret:process.env.IBKR_PROBE_OWNER_SECRET,csrf});const body=await auth.text();const pendingCookie=auth.headers.get('set-cookie').split(';')[0];
  const link=body.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&'),u=new URL(link);assert.equal(u.searchParams.get('scope'),'mcp.read');assert.equal(u.searchParams.get('code_challenge_method'),'S256');
  const state=u.searchParams.get('state');
  const invalid=await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{redirect:'manual'});assert.equal(invalid.status,403);assert.equal(tokenRequests,0);
  const callback=await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{redirect:'manual',headers:{cookie:pendingCookie}});assert.equal(callback.status,303);assert.equal(callback.headers.get('referrer-policy'),'no-referrer');
  const sessionCookie=callback.headers.get('set-cookie').split(';')[0],cookies=csrfCookie+'; '+sessionCookie;
  assert.match(callback.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);
  const status=await nativeFetch(base+'/status',{headers:{cookie:cookies}});const text=await status.text();assert.equal(status.status,200);assert.equal(text.includes('synthetic-private'),false);assert.equal(text.includes('synthetic-client'),false);
  assert.equal((await nativeFetch(base+'/callback?state='+state+'&code=synthetic-code',{headers:{cookie:pendingCookie}})).status,403);
  assert.equal((await post('/collect/smoke',{csrf:'bad'},cookies)).status,403);
  const refresh=await post('/refresh',{csrf},cookies);assert.equal(refresh.status,200);assert.equal((await refresh.json()).refreshTest,'PASS');assert.equal(tokenRequests,2);
  const disconnect=await post('/disconnect',{csrf},cookies);assert.equal(disconnect.status,303);assert.equal((await nativeFetch(base+'/status',{headers:{cookie:cookies}})).status,403);
  // No mutation tools or market data were reached by unauthorized requests.
  assert.ok(brokerCalls.every(u=>u.endsWith('/register')||u.endsWith('/token')));
 }finally{global.fetch=nativeFetch;server.closeAllConnections();await new Promise(r=>server.close(r));}
});
