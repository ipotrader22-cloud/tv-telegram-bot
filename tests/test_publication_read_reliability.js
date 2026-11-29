'use strict';
// Offline only: real callback handlers, in-memory Sheets, no network or credentials.
const assert = require('node:assert/strict');
const Module = require('node:module');
const path = require('node:path');
const { createMockSheets } = require('./mock_sheets');
process.env.SHEET_ID = 'publication-fixture';
process.env.QUOTE_BRIDGE_KEY = 'fixture-key';
process.env.BRIDGE_URL = 'http://fixture.invalid';
process.env.BRIDGE_FORWARD_ENABLED = 'true';
process.env.BRIDGE_DRY_RUN = 'false';
process.env.MAX_BRIDGE_QTY = '10000';
const source = process.env.VECO_APP_SOURCE || path.resolve(__dirname, '../app.js');
function loadApi() {
  function express() { return { set() {}, use() {}, get() {}, post() {} }; }
  express.json = express.urlencoded = express.text = () => () => {};
  const original = Module._load;
  Module._load = function(request, ...args) {
    if (request === 'express') return express;
    if (request === 'googleapis') return { google: { auth: { GoogleAuth: class {} }, sheets: () => ({}) } };
    return original.call(this, request, ...args);
  };
  try { delete require.cache[require.resolve(source)]; return require(source).__test; }
  finally { Module._load = original; }
}
let api = loadApi();
let sequence = 0;
function pair(family = 'SMIO', event = 'EOD_CLOSE') {
  const id = ++sequence, symbol = 'QA' + String.fromCharCode(65 + id % 26) + String.fromCharCode(65 + Math.floor(id / 26) % 26);
  const end = 1795705200000 + id, start = end - 45 * 60000;
  const config = 'PINE01:20:5:5:2:true:true:8:21:200:ATR:1:Stocks RTH:true';
  const setup = family === 'SMIO' ? `SMIO_RSI_RESEARCH:${config}:NASDAQ:${symbol}:45:LONG:${start}` : `VIXALE_PRIME:${symbol}:45:LONG:${start}`;
  const base = { source: 'IB_BRIDGE', system_id: family === 'SMIO' ? 'TRADING_LAB_SMIO_RSI_PAPER' : 'VIXALE_PRIME',
    strategy_id: family === 'SMIO' ? 'SMIO_RSI_RESEARCH' : 'SHREK_1_4',
    ...(family === 'PRIME' ? { strategy: 'SHREK_1_4', variant: 'ATR_LIMIT_OPPOSITE_FLIP' } : {}),
    experimental_contract: 'SMIO_RSI_PINE01_TV_EQUITY_EXACT_DEMO_20261013',
    mode: 'PAPER', paper_contract_version: 1, research_version: 'PINE_0.1', sec_type: 'STK',
    symbol, tickerid: `NASDAQ:${symbol}`, timeframe: '45', configuration_id: config, setup_id: setup,
    event_id: `${setup}:BUY:${end}:RSI_ENTRY`, signal: 'BUY', side: 'LONG', reason: 'RSI_ENTRY',
    signal_bar_time: start, signal_bar_close: end, qty: 10, qty_source: 'TV Strategy Properties', initial_capital: 1000000,
    entry: 100, price: 100, entry_order_type: 'MARKET', target_mode: 'ATR', target: 110, target_price: 110,
    session_timezone: 'America/New_York', render_forwarded_at: '2026-11-26T14:00:00-05:00' };
  if (family === 'PRIME') {
    for (const key of ['experimental_contract','mode','paper_contract_version','research_version','configuration_id','event_id','signal','reason','qty_source','initial_capital','target_mode']) delete base[key];
  }
  return [{ ...base, event: 'ENTRY_FILL', entry_filled: true, ib_status: 'FILLED', ib_entry_status: 'Filled',
    ib_entry_fill_price: 100, ib_entry_filled_qty: 10, ib_order_id: id * 3, ib_order_ref: `SMIOE_${id}`,
    entry_exec_ids: [`entry-${id}`], ib_target_order_id: id * 3 + 1, ib_target_order_ref: `SMIOT_${id}` },
  { ...base, event, price: 106.5, broker_confirmed_flat: true, position_after_close: 0,
    ib_status: 'position_flat_target_reconcile', close_filled: true, ib_close_status: 'Filled', ib_target_status: 'Filled',
    ib_close_filled_qty: 10, ib_close_fill_price: 106.5, reconciliation_id: `close-${id}`, exit_execution_id: `IB_BRIDGE:close-${id}`,
    bridge_delivery_id: `fixture:exit:${id}`, ib_order_id: id * 3 + 2, ib_order_ref: `SMIOC_${id}`,
    execution_components: { close: { qty: 10, price: 106.5 } } }];
}
function fixture() {
  const sheets = createMockSheets(), m = { reads: [], writes: 0, clock: 0, telegram: 0, retries: 0 };
  const rawGet = sheets.spreadsheets.values.get.bind(sheets.spreadsheets.values);
  sheets.spreadsheets.values.batchGet = async ({ spreadsheetId, ranges }) => ({ data: { spreadsheetId,
    valueRanges: await Promise.all(ranges.map(async range => ({ range, ...(await rawGet({range})).data }))) } });
  // Logical service clock: each API operation costs 10 ms; no wall-clock performance claim.
  for (const [object, methods] of [[sheets.spreadsheets, ['get', 'batchUpdate']],
    [sheets.spreadsheets.values, ['get', 'batchGet', 'append', 'update', 'batchUpdate']]]) {
    for (const method of methods) {
      const original = object[method].bind(object);
      object[method] = async (...args) => {
        m.clock += 10;
        if (['get', 'batchGet'].includes(method)) {
          m.reads.push({ at: m.clock, range: args[0]?.range || args[0]?.ranges || 'grid' });
          if (m.failReads) { m.failReads--; throw Object.assign(new Error('fixture read outage'), { code: m.errorCode || 429 }); }
        } else m.writes++;
        await Promise.resolve();
        const result = await original(...args);
        if (m.ambiguousSheet && args[0]?.range?.includes(m.ambiguousSheet) && method === 'update') {
          m.ambiguousSheet = null; throw new Error('fixture response lost after write');
        }
        return result;
      };
    }
  }
  const deps = { sheets, getSheetsClient: async () => sheets,
    sendTelegram: async () => { if(m.failTelegram) { m.failTelegram--; throw Error('fixture unavailable before send'); } m.telegram++; return { ok: true }; },
    forwardToBridge: async () => ({forwarded: false, skipped: true}) };
  async function deliver(body) {
    if(body.system_id==='VIXALE_PRIME') {
      try { await api.processRecognizedTradingViewWebhookLifecycle(body,api.parseJsonTradingViewAlert(body),'',true,deps); return {code:200}; }
      catch(error) { return {code:503,error:error.message}; }
    }
    const response = { status(n) { this.code = n; return this; }, send(s) { this.body = s; return this; } };
    await api.handleTradingViewWebhookWithDependencies({body, headers:{'x-vixale-quote-key':'fixture-key'},query:{}},response,deps);
    return response;
  }
  return { sheets, m, deliver };
}
async function burst(count, mixed = false) {
  const f = fixture(), items = Array.from({length:count}, (_,i) => pair(mixed && i % 2 ? 'PRIME' : 'SMIO', ['TP','CLOSE_STOP','EOD_CLOSE'][i%3]));
  for (const [entry] of items) {
    const r=await f.deliver(entry); assert.equal(r.code,200);
    assert(f.sheets.rows['Open Positions'].some(row=>String(row[11]).includes(entry.setup_id)), JSON.stringify({entry,response:r,parsed:api.parseJsonTradingViewAlert(entry)}));
  }
  f.m.reads = []; f.m.writes = 0; f.m.clock = 0; f.m.telegram = 0;
  const completed = [];
  await Promise.all(items.map(async ([,exit]) => { assert.equal((await f.deliver(exit)).code,200); completed.push(f.m.clock); }));
  assert.equal(f.sheets.rows['Open Positions'].length,1);
  assert.equal(f.sheets.rows['Closed Trades'].length,count+1);
  assert.equal(f.sheets.rows.Trades.length,count*2+1);
  assert.equal(f.m.telegram,count);
  assert(f.sheets.rows['Trade Metadata'].slice(1).every(r=>r[23] === true));
  const measured = { count, mixed, reads:f.m.reads.length, writes:f.m.writes,
    max_reads_rolling_60s:Math.max(...f.m.reads.map(r=>f.m.reads.filter(v=>v.at>r.at-60000 && v.at<=r.at).length)),
    reads_per_callback:f.m.reads.length/count, logical_ms:f.m.clock,
    median_logical_ms:completed.sort((a,b)=>a-b)[Math.floor(count/2)], p95_logical_ms:completed[Math.ceil(count*.95)-1],
    retries:0, completed:count, incomplete:0, duplicate_ledger:0, duplicate_telegram:0, backlog:0 };
  // Persistent completed duplicates survive a new module/process state.
  api = loadApi();
  await Promise.all(items.flatMap(([,exit])=>[f.deliver(exit),f.deliver(exit)]));
  assert.equal(f.sheets.rows['Closed Trades'].length,count+1);
  assert.equal(f.m.telegram,count);
  return measured;
}
async function faults() {
  for (const code of [429,500,503,'ETIMEDOUT']) {
    const f = fixture(), [entry,exit] = pair();
    assert.equal((await f.deliver(entry)).code,200);
    f.m.errorCode = code;
    for(let n=0;n<3;n++) { f.m.failReads=100; assert.equal((await f.deliver(exit)).code,503); f.m.clock += 60000; }
    f.m.failReads=0;
    assert.equal(f.sheets.rows['Closed Trades'].length,1);
    assert.equal((await f.deliver(exit)).code,200);
    assert.equal(f.sheets.rows['Closed Trades'].length,2);
    assert.equal(f.m.telegram,2);
  }
  for (const stage of ['Trades','Closed Trades','telegram']) {
    const f=fixture(), [entry,exit]=pair(); await f.deliver(entry);
    if(stage==='telegram') f.m.failTelegram=1; else f.m.ambiguousSheet=stage;
    assert.equal((await f.deliver(exit)).code,503);
    api=loadApi(); // durable rows retained; process-local state lost
    assert.equal((await f.deliver(exit)).code,200);
    assert.equal(f.sheets.rows.Trades.length,3);
    assert.equal(f.sheets.rows['Closed Trades'].length,2);
    assert.equal(f.m.telegram,2);
  }
  const f=fixture(), [entry,exit]=pair();
  assert.equal((await f.deliver(exit)).code,503,'exit before entry must retain retry ownership');
  await f.deliver(entry);
  await Promise.all([f.deliver(exit),f.deliver(Object.fromEntries(Object.entries(exit).reverse()))]);
  await f.deliver(exit);
  assert.equal(f.sheets.rows['Closed Trades'].length,2);
  assert.equal(f.m.telegram,process.env.VECO_EXPECT_BASELINE_RACE ? 3 : 2);
  if(api.readPublicationSheets) {
    const ranges=[['Open Positions','A:L'],['Trades','A:K']];
    const a=fixture(), b=fixture();
    const initial=await api.readPublicationSheets(a.sheets,ranges);
    a.sheets.rows['Open Positions'].push(['fresh']);
    const next=await api.readPublicationSheets(a.sheets,ranges);
    assert.equal(initial[0].length,1); assert.equal(next[0].length,2);
    assert.equal((await api.readPublicationSheets(b.sheets,ranges))[0].length,1);
    a.sheets.rows['Open Positions'].splice(1,1);
    assert.equal((await api.readPublicationSheets(a.sheets,ranges))[0].length,1);
    for(const data of [{spreadsheetId:'wrong',valueRanges:[]}, {spreadsheetId:'publication-fixture',valueRanges:[{range:'x'}]}]) {
      a.sheets.spreadsheets.values.batchGet=async()=>({data});
      await assert.rejects(api.readPublicationSheets(a.sheets,ranges),/Incomplete/);
    }
    a.sheets.spreadsheets.values.batchGet=async()=>({data:{spreadsheetId:'publication-fixture',valueRanges:[{range:'Trades!A:K'},{range:"'Open Positions'!A:L"}]}});
    await assert.rejects(api.readPublicationSheets(a.sheets,ranges),/Incomplete/);
    const competing=fixture(), [open,close]=pair();
    await competing.deliver(open);
    await Promise.all([competing.deliver(close), ...Array.from({length:12},()=>
      competing.sheets.spreadsheets.values.get({spreadsheetId:'publication-fixture',range:"'Open Positions'!A:L"}))]);
    assert.equal(competing.sheets.rows['Closed Trades'].length,2);
    assert.equal(competing.m.telegram,2);
  }
}
const log=console.log; console.log=()=>{};
(async()=>{
  const metrics=[];
  for(const n of [1,12,25,50]) metrics.push(await burst(n));
  metrics.push(await burst(12,true));
  await faults();
  if(process.env.VECO_BRIDGE_CALLBACK_FIXTURE) {
    const callbacks=JSON.parse(require('node:fs').readFileSync(process.env.VECO_BRIDGE_CALLBACK_FIXTURE,'utf8'));
    const f=fixture();
    for(const entry of callbacks.entries) assert.equal((await f.deliver(entry)).code,200);
    f.m.failReads=100;
    assert.equal((await f.deliver(callbacks.exits[0])).code,503);
    f.m.failReads=0; api=loadApi();
    await Promise.all(callbacks.exits.map(async exit=>assert.equal((await f.deliver(exit)).code,200)));
    await Promise.all(callbacks.exits.map(exit=>f.deliver(exit)));
    assert.equal(f.sheets.rows['Open Positions'].length,1);
    assert.equal(f.sheets.rows['Closed Trades'].length,callbacks.exits.length+1);
    assert.equal(f.m.telegram,callbacks.entries.length+callbacks.exits.length);
    log('Combined patched bridge → patched Render fixture: PASS; twelve closes, retry/restart, no duplicates');
  }
  log(JSON.stringify({fixture:'10ms logical service cost per API operation; no network',metrics,regressions:'PASS'},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
