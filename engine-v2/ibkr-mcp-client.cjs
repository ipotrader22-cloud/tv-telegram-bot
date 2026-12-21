'use strict';
// Independent market-data transport. No accounts, orders, resources or prompts API.
const {createHash}=require('node:crypto');
const ENDPOINT='https://api.ibkr.com/v1/api/mcp-public';
const METHODS=Object.freeze(['search_contracts','search_futures','get_price_history','get_price_snapshot','get_option_parameters','get_option_data']);
const VERSIONS=['2025-03-26','2025-06-18','2025-11-25'];
class DataError extends Error { constructor(code,status=502){super(code);this.code=code;this.status=status;} }
const fail=(code,status)=>{throw new DataError(code,status);};
const safeCode=e=>e instanceof DataError?e.code:'IBKR_OPERATION_FAILED';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const SCHEMA_KEYS=new Set(['$schema','$id','$defs','definitions','$ref','title','description','default','examples','deprecated','readOnly','writeOnly','type','properties','required','additionalProperties','items','enum','const','anyOf','oneOf','allOf','minimum','maximum','exclusiveMinimum','exclusiveMaximum','minLength','maxLength','minItems','maxItems','uniqueItems','pattern','format']);
const NUMERIC_FORMATS=['int32','int64','float','double'];
const STANDARD_EXTRA_KEYS=['$comment','$anchor','$dynamicRef','$dynamicAnchor','$vocabulary','nullable','multipleOf','minProperties','maxProperties','dependencies','dependentRequired','dependentSchemas','contains','minContains','maxContains','prefixItems','additionalItems','propertyNames','patternProperties','unevaluatedProperties','unevaluatedItems','if','then','else','not','contentEncoding','contentMediaType','contentSchema'];
function schemaProfile(schema){
 const profile={numericFormats:[],unsupportedFormat:false,pattern:false,unsupportedKeyword:false,unsupportedReference:false,unsupportedStandardKeywords:[]};
 function visit(s,depth=0){
  if(!object(s)||depth>24)return;
  if(Object.keys(s).some(k=>!SCHEMA_KEYS.has(k)))profile.unsupportedKeyword=true;
  for(const key of STANDARD_EXTRA_KEYS)if(Object.hasOwn(s,key)&&!profile.unsupportedStandardKeywords.includes(key))profile.unsupportedStandardKeywords.push(key);
  if(s.format){if(NUMERIC_FORMATS.includes(s.format)){if(!profile.numericFormats.includes(s.format))profile.numericFormats.push(s.format);}else profile.unsupportedFormat=true;}
  if(s.pattern)profile.pattern=true;
  if(s.$ref&&!/^#\/(\$defs|definitions)\/[A-Za-z0-9_-]+$/.test(s.$ref))profile.unsupportedReference=true;
  for(const k of ['properties','$defs','definitions'])if(object(s[k]))for(const value of Object.values(s[k]))visit(value,depth+1);
  for(const k of ['items','additionalProperties'])visit(s[k],depth+1);
  for(const k of ['anyOf','oneOf','allOf'])if(Array.isArray(s[k]))for(const value of s[k])visit(value,depth+1);
 }
 visit(schema);profile.numericFormats.sort();profile.unsupportedStandardKeywords.sort();return profile;
}

// Only fixed local labels leave the response parser. Never copy provider error
// text, arbitrary object keys, identifiers or credentials into diagnostics.
function errorHints(result){
 const text=JSON.stringify(result).slice(0,65536).toLowerCase();
 const rules={authorization:/unauthori[sz]ed|not authorized|authentication|log.?in|sign.?in|access denied|forbidden|permission|consent|scope|oauth|token/,
  session:/session|connected|connection required/,entitlement:/entitle|subscri|market data permission/,
  validation:/validation|invalid argument|invalid parameter|required|missing|unexpected|not supported/,
  unavailable:/unavailable|maintenance|temporar|not initialized|not initialised|timeout|timed out/,
  notFound:/not found|unknown tool|does not exist/,internal:/internal|exception|error executing|failed to/};
 return {indicators:Object.entries(rules).filter(([,rule])=>rule.test(text)).map(([name])=>name),
  httpStatuses:[400,401,403,404,409,422,429,500,502,503,504].filter(n=>new RegExp('(?:http|status|code|error)[^0-9]{0,12}'+n+'\\b').test(text)),
  textBlocks:Array.isArray(result?.content)?result.content.filter(c=>c.type==='text').length:0};
}

// A deliberately bounded JSON Schema subset. Unknown validation keywords fail
// closed, instead of silently accepting a newly expanded upstream contract.
function validateSchema(s,v,root=s,depth=0){
 if(depth>24)fail('IBKR_SCHEMA_DEPTH');
 if(s===true)return;if(s===false)fail('IBKR_SCHEMA_INVALID');
 if(!object(s))fail('IBKR_SCHEMA_INVALID');
 if(Object.keys(s).some(k=>!SCHEMA_KEYS.has(k)))fail('IBKR_SCHEMA_UNSUPPORTED');
 if(s.$ref){
  if(!/^#\/(\$defs|definitions)\/[A-Za-z0-9_-]+$/.test(s.$ref))fail('IBKR_SCHEMA_UNSUPPORTED');
  const [,group,key]=s.$ref.split('/');validateSchema(root[group]?.[key],v,root,depth+1);
 }
 for(const key of ['anyOf','oneOf','allOf'])if(s[key]){
  if(!Array.isArray(s[key])||s[key].length>20)fail('IBKR_SCHEMA_UNSUPPORTED');
  const valid=s[key].filter(c=>{try{validateSchema(c,v,root,depth+1);return true;}catch(e){if(e.code==='IBKR_SCHEMA_UNSUPPORTED')throw e;return false;}}).length;
  if((key==='anyOf'&&!valid)||(key==='oneOf'&&valid!==1)||(key==='allOf'&&valid!==s[key].length))fail('IBKR_SCHEMA_INVALID');
 }
 if(s.type){const types=Array.isArray(s.type)?s.type:[s.type];
  if(!types.some(t=>({object:object(v),array:Array.isArray(v),string:typeof v==='string',number:typeof v==='number'&&Number.isFinite(v),integer:Number.isSafeInteger(v),boolean:typeof v==='boolean',null:v===null})[t]))fail('IBKR_SCHEMA_INVALID');}
 if(s.format){
  if(!NUMERIC_FORMATS.includes(s.format))fail('IBKR_SCHEMA_UNSUPPORTED');
  // Numeric contract IDs remain JSON numbers within JavaScript's exact range.
  // Never coerce strings or silently round a 64-bit identifier.
  if(v!==null){
   if(typeof v!=='number'||!Number.isFinite(v))fail('IBKR_SCHEMA_INVALID');
   if(['int32','int64'].includes(s.format)&&!Number.isSafeInteger(v))fail('IBKR_SCHEMA_INVALID');
   if(s.format==='int32'&&(v< -2147483648||v>2147483647))fail('IBKR_SCHEMA_INVALID');
   if(s.format==='float'&&Math.abs(v)>3.4028234663852886e38)fail('IBKR_SCHEMA_INVALID');
  }
 }
 if(s.enum&&!s.enum.some(x=>JSON.stringify(x)===JSON.stringify(v)))fail('IBKR_SCHEMA_INVALID');
 if(Object.hasOwn(s,'const')&&JSON.stringify(s.const)!==JSON.stringify(v))fail('IBKR_SCHEMA_INVALID');
 if(object(v)){
  if((s.required||[]).some(k=>!Object.hasOwn(v,k)))fail('IBKR_SCHEMA_INVALID');
  for(const [k,value]of Object.entries(v)){
   if(['__proto__','constructor','prototype'].includes(k))fail('IBKR_SCHEMA_INVALID');
   if(Object.hasOwn(s.properties||{},k))validateSchema(s.properties[k],value,root,depth+1);
   else if(s.additionalProperties===false)fail('IBKR_SCHEMA_INVALID');
   else if(object(s.additionalProperties))validateSchema(s.additionalProperties,value,root,depth+1);
  }
 }
 if(Array.isArray(v)){
  if(v.length<(s.minItems??0)||v.length>(s.maxItems??10000))fail('IBKR_SCHEMA_INVALID');
  if(s.uniqueItems&&new Set(v.map(JSON.stringify)).size!==v.length)fail('IBKR_SCHEMA_INVALID');
  if(s.items)for(const x of v)validateSchema(s.items,x,root,depth+1);
 }
 if(typeof v==='string'){
  if(v.length<(s.minLength??0)||v.length>(s.maxLength??10000))fail('IBKR_SCHEMA_INVALID');
  // Do not run arbitrary provider-supplied regexes (ReDoS) in this process.
  if(s.pattern)fail('IBKR_SCHEMA_UNSUPPORTED');
 }
 if(typeof v==='number'&&(v<(s.minimum??-Infinity)||v>(s.maximum??Infinity)||v<=(s.exclusiveMinimum??-Infinity)||v>=(s.exclusiveMaximum??Infinity)))fail('IBKR_SCHEMA_INVALID');
}
function validateCall(name,args){
 if(!METHODS.includes(name)||!object(args))fail('IBKR_METHOD_DENIED',403);
 const allowed={search_contracts:['query'],search_futures:['underlying_contract_id','include_expired','representative_only'],get_price_history:['contract_id','exchange','security_type','outside_rth','step','period','step_count','include_corporate_actions'],get_price_snapshot:['contract_id','contract_id_exs','exchange','market_data_names'],get_option_parameters:['underlying_contract_id','option_sec_type','option_exchange'],get_option_data:['expiration_id','min_strike','max_strike']}[name];
 if(Object.keys(args).some(k=>!allowed.includes(k)))fail('IBKR_ARGUMENT_DENIED',400);
 if(name==='search_contracts'&&!/^[A-Z][A-Z0-9. -]{0,14}$/.test(args.query||''))fail('IBKR_ARGUMENT_DENIED',400);
 for(const k of ['contract_id','underlying_contract_id'])if(Object.hasOwn(args,k)&&(!Number.isSafeInteger(args[k])||args[k]<=0))fail('IBKR_ARGUMENT_DENIED',400);
 if(name==='get_price_history'){
  if(!['STK','FUT','FOP','OPT'].includes(args.security_type)||args.outside_rth!==false||!['ONE_DAY','ONE_MIN','ONE_HOUR'].includes(args.step)||Boolean(args.period)===Boolean(args.step_count))fail('IBKR_ARGUMENT_DENIED',400);
  if(args.step==='ONE_HOUR'&&(args.security_type!=='STK'||args.exchange!=='SMART'||!args.contract_id||args.period!==undefined||args.step_count!==1500||args.include_corporate_actions!==undefined))fail('IBKR_ARGUMENT_DENIED',400);
  if(args.step_count!==undefined&&(!Number.isSafeInteger(args.step_count)||args.step_count<1||args.step_count>2000))fail('IBKR_ARGUMENT_DENIED',400);
 }
 if(name==='get_price_snapshot'){
  const fields=args.market_data_names;
  if(!Array.isArray(fields)||!fields.length||fields.some(f=>!['bid_ask','last','volume','top_status','option_greeks','option_midpoint_iv'].includes(f)))fail('IBKR_ARGUMENT_DENIED',400);
  const ids=args.contract_id_exs;
  if(ids&&(!Array.isArray(ids)||!ids.length||args.contract_id||args.exchange||ids.some(x=>!/^\d+@[A-Z0-9]+$/.test(x))))fail('IBKR_ARGUMENT_DENIED',400);
  if(!ids&&!args.contract_id)fail('IBKR_ARGUMENT_DENIED',400);
  if((ids?.length||1)*fields.length>100)fail('IBKR_ARGUMENT_DENIED',400);
 }
 if(name==='get_option_data'&&(!args.expiration_id||!Number.isFinite(args.min_strike)||!Number.isFinite(args.max_strike)||args.min_strike<0||args.max_strike<args.min_strike||args.max_strike-args.min_strike>200))fail('IBKR_ARGUMENT_DENIED',400);
}
async function readReply(response,id,maxBytes=4*1024*1024){
 const type=response.headers.get('content-type')||'';
 if(!type.includes('application/json')&&!type.includes('text/event-stream'))fail('IBKR_CONTENT_TYPE');
 const reader=response.body?.getReader();if(!reader)fail('IBKR_EMPTY_RESPONSE');
 const decoder=new TextDecoder();let pending='',total=0;
 const match=value=>{
  for(const message of Array.isArray(value)?value:[value]){
   if(!object(message)||message.jsonrpc!=='2.0')fail('IBKR_RPC_INVALID');
   if(message.id===id){if(message.error)fail('IBKR_RPC_ERROR');if(!Object.hasOwn(message,'result'))fail('IBKR_RPC_INVALID');return {found:true,value:message.result};}
   // Server requests are never executed. Only harmless notifications are ignored.
   if(Object.hasOwn(message,'id')||typeof message.method!=='string')fail('IBKR_RPC_ID_MISMATCH');
  }return {found:false};
 };
 try{while(true){
  const {done,value}=await reader.read();if(done)break;
  total+=value.byteLength;if(total>maxBytes)fail('IBKR_RESPONSE_TOO_LARGE');
  pending+=decoder.decode(value,{stream:true});
  if(type.includes('text/event-stream')){
   pending=pending.replace(/\r\n/g,'\n');let end;
   while((end=pending.indexOf('\n\n'))>=0){
    const event=pending.slice(0,end);pending=pending.slice(end+2);
    const data=event.split('\n').filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n');
    if(data){let parsed;try{parsed=JSON.parse(data);}catch{fail('IBKR_JSON_INVALID');}const result=match(parsed);if(result.found)return result.value;}
   }
  }
 }
 if(type.includes('application/json')){let parsed;try{parsed=JSON.parse(pending);}catch{fail('IBKR_JSON_INVALID');}const result=match(parsed);if(result.found)return result.value;}
 fail('IBKR_RPC_MISSING_RESPONSE');
 }finally{await reader.cancel().catch(()=>{});}
}
function unwrap(result){
 if(!object(result))fail('IBKR_TOOL_ERROR');
 if(result.isError){const error=new DataError('IBKR_TOOL_ERROR');error.hints=errorHints(result);throw error;}
 if(object(result.structuredContent))return result.structuredContent;
 const blocks=result.content?.filter(c=>c.type==='text');
 if(blocks?.length!==1)fail('IBKR_TOOL_SHAPE');
 try{const v=JSON.parse(blocks[0].text);if(!object(v))fail('IBKR_TOOL_SHAPE');return v;}catch(e){if(e instanceof DataError)throw e;fail('IBKR_TOOL_SHAPE');}
}
function createMcpClient({getToken,onUnauthorized=()=>{},fetchFn=fetch,timeoutMs=20000,wait=sleep,spacingMs=1100}={}){
 let sessionId=null,version=VERSIONS[0],ready=false,sequence=0,tail=Promise.resolve(),lastRequest=0;
 const tools=new Map();const metrics={requests:0,retries:0,rateLimited:0,sessionResets:0,totalMs:0,methods:{}};
 function reset(){sessionId=null;ready=false;tools.clear();}
 async function rpc(method,params,{notify=false,retry=true}={}){
  const id=notify?undefined:++sequence;
  for(let attempt=0;attempt<(retry?3:1);attempt++){
   await wait(Math.max(0,spacingMs-(Date.now()-lastRequest)));
   const token=await getToken();if(typeof token!=='string'||!token)fail('IBKR_AUTH_REQUIRED',401);
   const headers={Authorization:'Bearer '+token,'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':version};
   if(sessionId)headers['Mcp-Session-Id']=sessionId;
   let response;const started=Date.now();lastRequest=started;metrics.requests++;
   try{
    response=await fetchFn(ENDPOINT,{method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(timeoutMs),body:JSON.stringify({jsonrpc:'2.0',...(notify?{}:{id}),method,params})});
    if(response.status===401){
     await response.body?.cancel().catch(()=>{});
     reset();
     try{await onUnauthorized(token);}catch{fail('IBKR_AUTH_REQUIRED',401);}
     fail('IBKR_AUTH_REQUIRED',401);
    }
    if(response.status===404&&sessionId){reset();fail('IBKR_SESSION_EXPIRED',409);}
    if(response.status===429){metrics.rateLimited++;}
    if(response.status===429||response.status>=500){
     const delay=response.headers.get('retry-after');await response.body?.cancel();
     if(attempt===(retry?2:0))fail(response.status===429?'IBKR_RATE_LIMIT':'IBKR_UPSTREAM_UNAVAILABLE');
     const seconds=Number(delay);const ms=delay&&Number.isFinite(seconds)?seconds*1000:2000*2**attempt;
     // Never retry earlier than a long server Retry-After; defer instead.
     if(ms>30000)fail('IBKR_RETRY_DEFERRED');metrics.retries++;await wait(Math.max(1000,ms));continue;
    }
    if(!response.ok){await response.body?.cancel();fail('IBKR_HTTP_REJECTED');}
    const sid=response.headers.get('mcp-session-id');
    if(method==='initialize'&&sid){if(!/^[\x21-\x7e]{1,512}$/.test(sid))fail('IBKR_SESSION_INVALID');sessionId=sid;}
    else if(sid&&sessionId&&sid!==sessionId)fail('IBKR_SESSION_INVALID');
    if(notify){await response.body?.cancel();return;}
    return await readReply(response,id);
   }catch(e){
    if(e instanceof DataError)throw e;
    if(attempt===(retry?2:0))fail('IBKR_TRANSPORT_FAILED');
    metrics.retries++;await wait(2000*2**attempt);
   }finally{metrics.totalMs+=Date.now()-started;}
  }
 }
 async function initialize(){
  reset();const init=await rpc('initialize',{protocolVersion:VERSIONS[0],capabilities:{},clientInfo:{name:'vixale-market-data-staging',version:'1.0.0'}});
  if(!VERSIONS.includes(init?.protocolVersion)||!object(init.capabilities?.tools))fail('IBKR_INITIALIZATION_INVALID');
  version=init.protocolVersion;await rpc('notifications/initialized',{}, {notify:true});
  let cursor;const seen=new Set();
  for(let page=0;page<20;page++){
   const list=await rpc('tools/list',cursor?{cursor}:{});
   if(!Array.isArray(list?.tools)||list.tools.length>500)fail('IBKR_DISCOVERY_INVALID');
   for(const t of list.tools){
    const name=METHODS.find(n=>[n,'ibkr_'+n,'interactive_brokers_ibkr_'+n].includes(t.name));
    if(!name)continue;if(tools.has(name)||!object(t.inputSchema)||t.annotations?.readOnlyHint===false||t.annotations?.destructiveHint===true)fail('IBKR_DISCOVERY_INVALID');
    tools.set(name,{name:t.name,inputSchema:t.inputSchema,schemaHash:digest(t.inputSchema)});
   }
   cursor=list.nextCursor;if(!cursor){ready=true;return;}
   if(typeof cursor!=='string'||seen.has(cursor)||page===19)fail('IBKR_DISCOVERY_INVALID');seen.add(cursor);
  }
 }
 function serial(fn){const p=tail.then(fn);tail=p.catch(()=>{});return p;}
 async function invoke(name,args){
  validateCall(name,args);
  for(let recovery=0;recovery<2;recovery++){
   if(!ready)await initialize();const tool=tools.get(name);if(!tool)fail('IBKR_TOOL_UNAVAILABLE');
   const stat=metrics.methods[name]??={attempted:0,succeeded:0,failed:0};stat.attempted++;
   try{validateSchema(tool.inputSchema,args);const result=unwrap(await rpc('tools/call',{name:tool.name,arguments:args}));stat.succeeded++;return result;}
   catch(e){stat.failed++;stat.lastError={code:safeCode(e),...(e instanceof DataError&&e.hints?{hints:e.hints}:{})};if(e.code!=='IBKR_SESSION_EXPIRED'||recovery)throw e;metrics.sessionResets++;}
  }
 }
 return {call:(name,args)=>serial(()=>invoke(name,args)),discover:()=>serial(async()=>{if(!ready)await initialize();return [...tools].map(([method,t])=>({method,schemaHash:t.schemaHash,schemaProfile:schemaProfile(t.inputSchema)}));}),reset,metrics:()=>structuredClone(metrics)};
}
module.exports={ENDPOINT,METHODS,DataError,fail,safeCode,digest,validateSchema,validateCall,readReply,unwrap,createMcpClient,errorHints,schemaProfile};
