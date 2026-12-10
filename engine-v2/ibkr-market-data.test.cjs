'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {createMcpClient,DataError,validateSchema,validateCall,readReply,safeCode,errorHints,schemaProfile}=require('./ibkr-mcp-client.cjs');
const {createTokenManager}=require('./ibkr-token-manager.cjs');
const {history,quote,stockIdentity,comparison,completedSession,createCollector,collectionReceipt}=require('./ibkr-market-data.cjs');
const {previousSession,session}=require('../scripts/swing-market-calendar');
const reply=(id,result,headers={})=>new Response(JSON.stringify({jsonrpc:'2.0',id,result}),{headers:{'content-type':'application/json',...headers}});
const tool={name:'get_price_history',inputSchema:{type:'object',properties:{contract_id:{type:'integer'},security_type:{type:'string'},outside_rth:{type:'boolean'},step:{type:'string'},step_count:{type:'integer'}},required:['contract_id'],additionalProperties:false}};
const args={contract_id:265598,security_type:'STK',outside_rth:false,step:'ONE_DAY',step_count:210};
function fakeClient(custom=()=>null){const calls=[];let initializeCount=0;const client=createMcpClient({getToken:async()=>'synthetic-access',spacingMs:0,wait:async()=>{},fetchFn:async(url,options)=>{
 assert.equal(url,'https://api.ibkr.com/v1/api/mcp-public');assert.equal(options.redirect,'error');assert.equal(options.headers.Authorization,'Bearer synthetic-access');
 const body=JSON.parse(options.body);calls.push({body,headers:options.headers});const override=await custom(body,options,calls);if(override)return override;
 if(body.method==='initialize'){initializeCount++;assert.equal(options.headers['Mcp-Session-Id'],undefined);return reply(body.id,{protocolVersion:'2025-03-26',capabilities:{tools:{}}},{'mcp-session-id':'session-'+initializeCount});}
 assert.ok(options.headers['Mcp-Session-Id']);
 if(body.method==='notifications/initialized')return new Response(null,{status:202});
 if(body.method==='tools/list')return reply(body.id,{tools:[tool,{name:'submit_order',inputSchema:{type:'object'}}]});
 return reply(body.id,{content:[{type:'text',text:JSON.stringify({ok:true})}]});
 }});return {client,calls};}
test('MCP initializes, binds sessions, discovers only allowlisted tools and serializes calls',async()=>{
 const {client,calls}=fakeClient();await Promise.all([client.call('get_price_history',args),client.call('get_price_history',args)]);
 assert.deepEqual(calls.map(c=>c.body.method),['initialize','notifications/initialized','tools/list','tools/call','tools/call']);
 assert.deepEqual((await client.discover()).map(t=>t.method),['get_price_history']);
});
test('forbidden broker mutations never reach network',async()=>{const {client,calls}=fakeClient();for(const n of ['submit_order','create_order_instruction','get_account_positions','get_watchlists','anything'])await assert.rejects(client.call(n,{}),{code:'IBKR_METHOD_DENIED'});assert.equal(calls.length,0);});
test('arguments cannot expand market-only API',()=>{assert.throws(()=>validateCall('get_price_history',{...args,order_id:1}),{code:'IBKR_ARGUMENT_DENIED'});assert.throws(()=>validateCall('get_price_history',{...args,period:'ONE_YEAR'}));assert.throws(()=>validateCall('get_price_history',{...args,outside_rth:true}));assert.throws(()=>validateCall('get_price_snapshot',{contract_id_exs:Array(26).fill('1@CME'),market_data_names:['last','bid_ask','top_status','volume']}));});
test('discovered input schema rejects wrong types and unknown validation keywords',()=>{
 assert.throws(()=>validateSchema(tool.inputSchema,{...args,contract_id:'265598'}),{code:'IBKR_SCHEMA_INVALID'});
 assert.throws(()=>validateSchema({type:'string',format:'email'},'x'),{code:'IBKR_SCHEMA_UNSUPPORTED'});
 assert.throws(()=>validateSchema({type:'string',pattern:'(a+)+$'},'a'),{code:'IBKR_SCHEMA_UNSUPPORTED'});
 validateSchema({type:'object',properties:{x:{anyOf:[{type:'null'},{type:'integer'}]}}},{x:1});
});
test('SSE framing handles notifications and split chunks, returns before stream closes',async()=>{
 const enc=new TextEncoder();let cancelled=false;const stream=new ReadableStream({start(c){c.enqueue(enc.encode(': ping\n\ndata: {"jsonrpc":"2.0","method":"notifications/progress"}\n\ndata: {"jsonrpc":"2.0","id":9,'));c.enqueue(enc.encode('"result":{"ok":true}}\n\n'));},cancel(){cancelled=true;}});
 const r=await readReply(new Response(stream,{headers:{'content-type':'text/event-stream'}}),9);assert.deepEqual(r,{ok:true});assert.equal(cancelled,true);
});
test('MCP rejects mismatched IDs, malformed JSON, oversized bodies and server requests',async()=>{
 await assert.rejects(readReply(reply(2,{}),1),{code:'IBKR_RPC_ID_MISMATCH'});
 await assert.rejects(readReply(new Response('oops',{headers:{'content-type':'application/json'}}),1),{code:'IBKR_JSON_INVALID'});
 await assert.rejects(readReply(reply(1,{long:'abcdef'}),1,5),{code:'IBKR_RESPONSE_TOO_LARGE'});
});
test('429/503 have bounded retries and semantic errors are not retried',async()=>{
 let attempts=0;const {client}=fakeClient(b=>b.method==='tools/call'&&++attempts<3?new Response(null,{status:429}):null);await client.call('get_price_history',args);assert.equal(attempts,3);assert.equal(client.metrics().rateLimited,2);
 let count=0;const bad=fakeClient(b=>b.method==='tools/call'?(count++,reply(b.id,{isError:true,content:[{type:'text',text:'private credential'}]})):null);await assert.rejects(bad.client.call('get_price_history',args),{code:'IBKR_TOOL_ERROR'});assert.equal(count,1);
 const exhausted=fakeClient(b=>b.method==='tools/call'?new Response(null,{status:503}):null);await assert.rejects(exhausted.client.call('get_price_history',args),{code:'IBKR_UPSTREAM_UNAVAILABLE'});assert.equal(exhausted.client.metrics().retries,2);
});
test('long Retry-After defers, without an early retry',async()=>{const {client,calls}=fakeClient(b=>b.method==='tools/call'?new Response(null,{status:429,headers:{'retry-after':'300'}}):null);await assert.rejects(client.call('get_price_history',args),{code:'IBKR_RETRY_DEFERRED'});assert.equal(calls.filter(c=>c.body.method==='tools/call').length,1);});
test('404 resets MCP session once; 401 requires authorization',async()=>{
 let first=true;const {client,calls}=fakeClient(b=>b.method==='tools/call'&&first?(first=false,new Response(null,{status:404})):null);await client.call('get_price_history',args);assert.equal(calls.filter(c=>c.body.method==='initialize').length,2);
 const denied=fakeClient(b=>b.method==='tools/call'?new Response(null,{status:401}):null);await assert.rejects(denied.client.call('get_price_history',args),{code:'IBKR_AUTH_REQUIRED'});
});
test('network failures do not disclose provider errors',async()=>{const {client}=fakeClient(b=>{if(b.method==='tools/call')throw Error('Bearer VERY_PRIVATE');});await assert.rejects(client.call('get_price_history',args),{code:'IBKR_TRANSPORT_FAILED'});assert.equal(safeCode(Object.assign(Error('x'),{code:'TOKEN_PRIVATE'})),'IBKR_OPERATION_FAILED');});
test('renewal is single-flight, rotating and memory-only; expiry forces refresh',async()=>{
 let time=0,calls=0;const manager=createTokenManager({now:()=>time,renew:async()=>{calls++;return {access:'new',refresh:'rotated',expiresIn:3600};}});
 manager.install({access:'old',refresh:'initial',expiresIn:120,client:'test'});time=61000;
 assert.deepEqual(await Promise.all([manager.getToken(),manager.getToken()]),['new','new']);assert.equal(calls,1);
 assert.equal(manager.status().renewals,1);assert.equal(JSON.stringify(manager.status()).includes('rotated'),false);manager.clear();await assert.rejects(manager.getToken(),{code:'IBKR_AUTH_REQUIRED'});
});
test('ambiguous refresh clears tokens and does not retry',async()=>{
 let calls=0;const manager=createTokenManager({renew:async()=>{calls++;throw Error('private-token');}});manager.install({access:'old',refresh:'initial',expiresIn:120,client:'test'});
 await assert.rejects(manager.refresh(),{code:'IBKR_REAUTHORIZATION_REQUIRED'});await assert.rejects(manager.getToken(),{code:'IBKR_AUTH_REQUIRED'});assert.equal(calls,1);assert.equal(manager.status().state,'REFRESH_FAILED_REAUTHORIZE');
});
test('late refresh cannot resurrect cleared credentials',async()=>{
 let resolve;const manager=createTokenManager({renew:()=>new Promise(r=>{resolve=r;})});manager.install({access:'old',refresh:'initial',expiresIn:120,client:'test'});const promise=manager.refresh();manager.clear();resolve({access:'new',refresh:'new',expiresIn:3600});await assert.rejects(promise);await assert.rejects(manager.getToken());
});
function dailyBars(){let d='2026-12-04';const dates=[];for(let i=0;i<211;i++){dates.unshift(d);if(i<210)d=previousSession(d);}return {source:'Last',chart_step:86400,time:dates.map(d=>d+(d>='2026-03-09'&&d<'2026-11-02'?'T13:30:00Z':'T14:30:00Z')),open:dates.map(()=>100),high:dates.map(()=>102),low:dates.map(()=>99),close:dates.map(()=>101),volume:dates.map(()=>123456)};}
const context={ticker:'AAPL',contractId:265598,at:'2026-12-06T21:00:00Z'};
test('210 completed AAPL daily bars, exact calendar and source provenance',()=>{const h=history(dailyBars(),context);assert.equal(h.status,'PASS');assert.equal(h.completedBars,210);assert.equal(h.through,'2026-12-04');assert.equal(h.rawHash.length,64);assert.equal(h.engineReady,false);});
test('in-progress daily bar excluded; stale end and gaps remain incomplete',()=>{
 const raw=dailyBars();for(const k of ['time','open','high','low','close','volume'])raw[k].push(k==='time'?'2026-12-07T14:30:00Z':raw[k].at(-1));
 const h=history(raw,{...context,at:'2026-12-07T15:00:00Z'});assert.equal(h.completedBars,210);assert.equal(h.incompleteExcluded,1);
 const stale=dailyBars();for(const k of ['time','open','high','low','close','volume'])stale[k].pop();assert.equal(history(stale,context).status,'INCOMPLETE');
});
test('invalid OHLCV, volume, ordering, duplicates, and sessions fail',()=>{
 for(const edit of [r=>r.low[1]=1000,r=>r.volume[1]=-1,r=>r.close[1]=null,r=>r.time[1]=r.time[0],r=>r.time[1]='2026-03-07T14:30:00Z',r=>r.open.pop(),r=>r.source='Midpoint']){const r=dailyBars();edit(r);assert.throws(()=>history(r,context));}
});
test('early-close minute coverage is calendar-aware; missing 09:30 is separately reported',()=>{
 const time=Array.from({length:209},(_,i)=>new Date(Date.parse('2026-11-27T14:31:00Z')+i*60000).toISOString());const raw={source:'Last',chart_step:60,time};for(const k of ['open','high','low','close','volume'])raw[k]=time.map(()=>100);
 const h=history(raw,{...context,step:'ONE_MIN',at:'2026-11-28T20:00:00Z'});assert.equal(h.status,'PASS');assert.equal(h.completedBars,209);assert.equal(h.openingPresent,false);
 raw.time.splice(5,1);for(const k of ['open','high','low','close','volume'])raw[k].splice(5,1);assert.equal(history(raw,{...context,step:'ONE_MIN',at:'2026-11-28T20:00:00Z'}).missingCount,1);
});
test('unknown NYSE year cannot silently certify history',()=>{assert.throws(()=>completedSession('2029-01-04T20:00:00Z'));});
test('REALTIME entitlement cannot convert a stale quote into fresh evidence',()=>{
 const q=quote({last:{price:7300,ts:1796421599},'top-status':{status:'REALTIME'},'bid-ask':{}},{at:context.at});assert.equal(q.classification,'REALTIME');assert.equal(q.fresh,false);assert.equal(q.complete,false);assert.equal(q.bid,null);
 assert.equal(quote({'top-status':{status:'FROZEN'}}).classification,'FROZEN');assert.equal(quote({}).classification,'UNKNOWN');
});
test('missing/crossed option bid ask and Greeks are not fabricated',()=>{
 const q=quote({'bid-ask':{bid:4,ask:3},'option-greeks':{delta:0.5},'option-midpoint-iv':null});assert.equal(q.spreadValid,false);assert.equal(q.greeks,null);assert.equal(q.impliedVolatility,null);
});
test('ticker identity requires exact symbol, listing, country and STK',()=>{
 const row={symbol:'AAPL',country_code:'US',exchange:'NASDAQ',underlying_contract_id:265598,sections:[{security_type:'STK'}]};assert.equal(stockIdentity({results:[row]},'AAPL','NASDAQ'),265598);assert.throws(()=>stockIdentity({results:[row,row]},'AAPL','NASDAQ'));assert.throws(()=>stockIdentity({results:[{...row,symbol:'AAPU'}]},'AAPL','NASDAQ'));
});
test('shadow comparisons measure differences and do not approve provider substitution',()=>{const c=comparison([{date:'2026-12-04',close:100,volume:100}],[{date:'2026-12-04',close:101,volume:50}]);assert.equal(c.matched,1);assert.equal(c.maxVolumeRelative,1);assert.equal(c.interpretation,'DIFFERENCES_ONLY_NOT_PROVIDER_APPROVAL');});

test('documented share-class aliases retain exact class, country, listing and uniqueness',()=>{
 for(const [ticker,symbol] of [['BRK.B','BRK B'],['BF.B','BF B']]){
  const row={symbol,country_code:'US',exchange:'NYSE',underlying_contract_id:123,sections:[{security_type:'STK'}]};
  assert.equal(stockIdentity({results:[row]},ticker,'NYSE'),123);
  assert.equal(stockIdentity({results:[{...row,symbol:ticker}]},ticker,'NYSE'),123);
  for(const change of [{symbol:symbol.replace(/B$/,'A')},{symbol:symbol.replace(' ','-')},{country_code:'CA'},{exchange:'NASDAQ'},{sections:[{security_type:'OPT'}]}])assert.throws(()=>stockIdentity({results:[{...row,...change}]},ticker,'NYSE'),{code:'IBKR_CONTRACT_UNVERIFIED'});
  assert.throws(()=>stockIdentity({results:[row,{...row,symbol:ticker}]},ticker,'NYSE'),{code:'IBKR_CONTRACT_UNVERIFIED'});
 }
 assert.throws(()=>stockIdentity({results:[{symbol:'OTHER B',country_code:'US',exchange:'NYSE',underlying_contract_id:123,sections:[{security_type:'STK'}]}]},'OTHER.B','NYSE'),{code:'IBKR_CONTRACT_UNVERIFIED'});
});
test('collector single-flight caches data and never imports writer',async()=>{
 let calls=0;const collector=createCollector({now:()=>context.at,client:{call:async()=>{calls++;return dailyBars();}}});const [a,b]=await Promise.all([collector.daily('AAPL',265598),collector.daily('AAPL',265598)]);assert.equal(calls,1);a.rows[0].close=999;assert.notEqual(b.rows[0].close,999);assert.equal((await collector.daily('AAPL',265598)).rows[0].close,101);collector.clear();
});
test('all 518 securities remain visible when historical/intraday data are unavailable',async()=>{
 const {indexUniverse}=require('./index-universe.cjs');const u=indexUniverse();
 const queries=[];
 const client={discover:async()=>[],metrics:()=>({requests:0}),call:async(method,a)=>{
  if(method==='search_contracts'){queries.push(a.query);const canonical=({'BRK B':'BRK.B','BF B':'BF.B'})[a.query]||a.query;return {results:[{symbol:a.query,country_code:'US',exchange:u.exchanges[canonical],underlying_contract_id:a.query==='AAPL'?265598:123,sections:[{security_type:'STK'}]}]};}
  if(method==='get_price_history')throw Error('sensitive upstream error');
  if(method==='get_price_snapshot')return {};
  throw Error('unavailable');
 }};
 const c=createCollector({client});await c.start('universe');const r=c.status();
 assert.equal(r.universe.requested,518);assert.equal(r.universe.attempted,518);assert.equal(r.universe.rows.length,518);
 assert.equal(r.universe.identityVerified,518);assert.ok(queries.includes('BRK B'));assert.ok(queries.includes('BF B'));assert.equal(queries.includes('BRK.B'),false);assert.equal(queries.includes('BF.B'),false);
 for(const ticker of ['BRK.B','BF.B'])assert.ok(r.universe.rows.some(row=>row.ticker===ticker&&row.daily));
 assert.equal(r.universe.historicalPass,0);assert.equal(r.universe.intradayPass,0);assert.equal(r.universe.missingHistorical,518);
 assert.equal(JSON.stringify(r).includes('sensitive'),false);assert.equal(r.financialWriter,false);assert.equal(r.orders,false);
});
test('clearing authorization invalidates pending cache results',async()=>{
 let done;const c=createCollector({now:()=>context.at,client:{call:()=>new Promise(r=>{done=r;})}});
 const p=c.daily('AAPL',265598);c.clear();done(dailyBars());await assert.rejects(p,{code:'IBKR_AUTH_CHANGED'});
});
test('valid provider IV accepted, negative invalid sentinels rejected',()=>{
 assert.deepEqual(quote({'option-midpoint-iv':{dailyIv:1,annualIv:15.87,isValid:true}}).impliedVolatility,{daily:1,annual:15.87,units:'PROVIDER_REPORTED'});
 assert.equal(quote({'option-midpoint-iv':{dailyIv:-1,annualIv:-15.87,isValid:false}}).impliedVolatility,null);
});
test('tool diagnostics expose only fixed labels, never upstream secrets or keys',async()=>{
 const privateText='HTTP 403 forbidden session access_token=synthetic-private-value account=PRIVATE_ACCOUNT';
 const {client}=fakeClient(b=>b.method==='tools/call'?reply(b.id,{isError:true,content:[{type:'text',text:privateText}]}):null);
 await assert.rejects(client.call('get_price_history',args),{code:'IBKR_TOOL_ERROR'});
 const metrics=client.metrics();assert.equal(metrics.methods.get_price_history.failed,1);
 assert.deepEqual(metrics.methods.get_price_history.lastError.hints.httpStatuses,[403]);
 assert.deepEqual(metrics.methods.get_price_history.lastError.hints.indicators,['authorization','session']);
 assert.equal(JSON.stringify(metrics).includes('synthetic-private'),false);assert.equal(JSON.stringify(metrics).includes('PRIVATE_ACCOUNT'),false);
 metrics.methods.get_price_history.failed=99;assert.equal(client.metrics().methods.get_price_history.failed,1);
 assert.deepEqual(errorHints({content:[{type:'text',text:'opaque private response'}]}),{indicators:[],httpStatuses:[],textBlocks:1});
});
test('owner-pinned AAPL history is independently tested when search fails',async()=>{
 const calls=[];const client={discover:async()=>[],metrics:()=>({}),call:async(method,a)=>{calls.push({method,a});if(method==='search_contracts')throw new DataError('IBKR_TOOL_ERROR');if(method==='get_price_history'&&a.step==='ONE_DAY')return dailyBars();throw new DataError('IBKR_TOOL_ERROR');}};
 const c=createCollector({client,now:()=>context.at});await c.start('smoke');const r=c.status();assert.equal(r.aaplIdentity.status,'BLOCKED');assert.equal(r.aaplDaily.status,'PASS');assert.equal(r.aaplDaily.completedBars,210);assert.equal(r.aaplIntraday.status,'BLOCKED');assert.equal(r.aaplQuote.status,'BLOCKED');assert.equal(r.es.status,'BLOCKED');assert.equal(calls.filter(c=>c.method==='get_price_history').length,2);
});
test('HTTP 401 invalidates tokens even before the announced expiry',async()=>{
 const manager=createTokenManager({renew:async()=>{throw Error('must not run');}});manager.install({access:'synthetic',refresh:'synthetic',client:'synthetic',expiresIn:600});
 const c=createMcpClient({getToken:()=>manager.getToken(),onUnauthorized:()=>manager.reject(),spacingMs:0,wait:async()=>{},fetchFn:async()=>new Response(null,{status:401})});
 await assert.rejects(c.discover(),{code:'IBKR_AUTH_REQUIRED'});assert.equal(manager.status().state,'SERVER_REJECTED_REAUTHORIZE');assert.equal(manager.status().expiresAt,null);await assert.rejects(manager.getToken(),{code:'IBKR_AUTH_REQUIRED'});
});
test('interrupted universe is BLOCKED with explicit unattempted coverage',async()=>{
 let calls=0;const client={discover:async()=>[],metrics:()=>({requests:calls}),call:async()=>{calls++;throw new DataError(calls>7?'IBKR_AUTH_REQUIRED':'IBKR_TOOL_ERROR');}};
 const c=createCollector({client,now:()=>context.at});await c.start('universe');const r=c.status();assert.equal(r.status,'BLOCKED');assert.equal(r.universe.status,'BLOCKED');assert.equal(r.universe.unattempted,518-r.universe.attempted);assert.equal(r.universe.missingHistorical,518);assert.equal(r.runTransport.requests,calls);
});
test('numeric schema formats validate IDs without coercion or loss of precision',()=>{
 for(const format of ['int32','int64']){validateSchema({type:'integer',format},265598);assert.throws(()=>validateSchema({type:'integer',format},'265598'));assert.throws(()=>validateSchema({type:'integer',format},2.5));}
 validateSchema({type:'integer',format:'int32'},2147483647);assert.throws(()=>validateSchema({type:'integer',format:'int32'},2147483648));
 validateSchema({type:'integer',format:'int64'},Number.MAX_SAFE_INTEGER);assert.throws(()=>validateSchema({type:'integer',format:'int64'},Number.MAX_SAFE_INTEGER+1));
 validateSchema({type:['integer','null'],format:'int64'},null);
 validateSchema({type:'number',format:'double'},7300.25);validateSchema({type:'number',format:'float'},7300.25);
 assert.throws(()=>validateSchema({type:'number',format:'float'},1e39));assert.throws(()=>validateSchema({type:'number',format:'double'},Infinity));
 assert.throws(()=>validateSchema({type:'integer',format:'unrecognized'},1),{code:'IBKR_SCHEMA_UNSUPPORTED'});
});
test('MCP numeric format discovery reaches tool call while unsafe input stays local',async()=>{
 const formatted={...tool,inputSchema:{...tool.inputSchema,properties:{...tool.inputSchema.properties,contract_id:{type:'integer',format:'int64'}}}};
 const {client,calls}=fakeClient(b=>b.method==='tools/list'?reply(b.id,{tools:[formatted]}):null);
 await client.call('get_price_history',args);assert.equal(calls.filter(c=>c.body.method==='tools/call').length,1);
 assert.deepEqual((await client.discover())[0].schemaProfile.numericFormats,['int64']);
 await assert.rejects(client.call('get_price_history',{...args,contract_id:Number.MAX_SAFE_INTEGER+1}));assert.equal(calls.filter(c=>c.body.method==='tools/call').length,1);
});
test('schema profiles expose capabilities only, not descriptions, examples or arbitrary keys',()=>{
 const profile=schemaProfile({type:'object',properties:{PRIVATE_FIELD:{type:'integer',format:'int64',description:'PRIVATE_SECRET'},other:{format:'PRIVATE_FORMAT',pattern:'PRIVATE_PATTERN'}},PRIVATE_KEY:'PRIVATE_VALUE',$ref:'PRIVATE_REF'});
 assert.deepEqual(profile,{numericFormats:['int64'],unsupportedFormat:true,pattern:true,unsupportedKeyword:true,unsupportedReference:true,unsupportedStandardKeywords:[]});assert.equal(JSON.stringify(profile).includes('PRIVATE'),false);
 assert.deepEqual(schemaProfile({type:'integer',multipleOf:5,nullable:true}).unsupportedStandardKeywords,['multipleOf','nullable']);
});
test('completion receipt retains operational counts without credentials, prices or raw errors',()=>{
 const receipt=collectionReceipt({mode:'universe',status:'MEASURED',startedAt:context.at,finishedAt:context.at,durationMs:1000,universe:{requested:518,attempted:518,identityVerified:500,rows:[{price:123,token:'PRIVATE'}]},runTransport:{requests:520,retries:1,raw:'PRIVATE'},aaplDaily:{status:'PASS',rows:[{price:123}],reason:'PRIVATE'},es:{status:'PRIVATE'},raw:'PRIVATE'}, {state:'REFRESH_SUCCEEDED',renewals:1,access:'PRIVATE'});
 assert.equal(receipt.universe.attempted,518);assert.equal(receipt.renewalCount,1);assert.equal(receipt.gates.aaplDaily,'PASS');assert.equal(receipt.gates.es,'UNKNOWN');assert.equal(receipt.transport.requests,520);assert.equal(JSON.stringify(receipt).includes('PRIVATE'),false);assert.equal(JSON.stringify(receipt).includes('price'),false);
 const malformed=collectionReceipt({mode:'PRIVATE',durationMs:Infinity,startedAt:'PRIVATE',universe:{attempted:'PRIVATE'}},{state:'PRIVATE',renewals:'PRIVATE'});assert.equal(JSON.stringify(malformed).includes('PRIVATE'),false);assert.equal(malformed.universe.attempted,null);
});
