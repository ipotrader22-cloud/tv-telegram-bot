'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const express = require('express');
const { install, ledger } = require('../lib/portfolio-2027');
const { calculate, makeTrade, planPositionEdit, makeExecution, correctableOpening } = require('../lib/portfolio-2027/engine');

(async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-qa-'));
  const app = express();
  app.use(express.json());
  install(app, {
    root,
    owner: (req) => req.get('X-Test-Role') === 'owner',
    sameOrigin: (req) => req.get('origin') === 'https://www.vixale.com',
  });
  const server = app.listen(0, '127.0.0.1');
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    const admin = '/admin/portfolio-2027';
    const get = (url, role = '') => fetch(base + url, { redirect: 'manual', headers: { 'X-Test-Role': role } });
    const save = (revision, actions, role = 'owner', origin = 'https://www.vixale.com') =>
      fetch(base + admin + '/ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Test-Role': role, origin },
        body: JSON.stringify({ revision, actions }),
      }).then((r) => r.status);
    const model = async () => (await get('/api/portfolio-2027')).json();
    const b = calculate([]),
      initial = await model();
    assert.equal(initial.holdings.length, 16);
    assert.equal(initial.history.length, 13);
    assert.equal(initial.nav.toFixed(2), '1020305.12');
    assert.equal(initial.roi.toFixed(2), '2.03');
    assert.equal(initial.benchmark.toFixed(2), '4.75');
    for (const role of ['', 'viewer']) {
      assert.equal((await get(admin, role)).status, 302);
      for (const suffix of ['/ledger', '/quotes', '/editor.bundle.js'])
        assert.equal((await get(admin + suffix, role)).status, 401);
      assert.equal(await save(0, [], role), 401);
    }
    assert.equal(await save(0, [], 'owner', 'https://example.org'), 403);
    assert.equal((await get(admin + '/quotes?symbol=bad', 'owner')).status, 400);
    assert.equal(await save(0, [{ kind: 'prices', date: b.date, prices: { SPY: 500 } }]), 400);
    const close = makeTrade(b, 'MSFT', b.prices.MSFT, 0, false);
    assert.equal(await save(0, [{ ...close, targets: { '<svg>': 15 } }]), 400);
    const sold = calculate([close]);
    assert(sold.realized > 0 && Math.abs(sold.nav - b.nav) < 1e-6);
    const short = makeTrade(sold, 'NVDA', sold.prices.NVDA, -20000, false);
    const actions = [close, short];
    // Manual price edits are valuation changes; no accidental resize or cost-basis rewrite.
    const shortBook = calculate(actions);
    const q = shortBook.positions.NVDA.q;
    const price = shortBook.prices.NVDA * 0.9;
    const edit = planPositionEdit(shortBook, actions, 'NVDA', price, q * price, false);
    assert.equal(edit.edits.length, 1);
    assert.equal(edit.edits[0].kind, 'prices');
    assert.equal(edit.after.positions.NVDA.q, q);
    assert.equal(edit.after.positions.NVDA.avg, shortBook.positions.NVDA.avg);
    assert.equal(edit.after.cash, shortBook.cash);
    assert.equal(edit.after.realized, shortBook.realized);
    assert.equal(edit.after.prices.NVDA, price);
    assert.equal(edit.after.nav.toFixed(2), '1022305.12');
    assert.deepEqual(edit.after.history.slice(0, -1), shortBook.history.slice(0, -1));
    assert.equal(edit.after.benchmark, shortBook.benchmark);
    const add = planPositionEdit(sold, [close], 'NVDA', 150, 20000, false);
    assert.deepEqual(add.edits.map((x) => x.kind), ['prices', 'trade']);
    assert.equal(add.after.positions.NVDA.avg, 150);
    assert.equal(add.after.positions.NVDA.q, 20000 / 150);
    const resize = planPositionEdit(add.after, [close, ...add.edits], 'NVDA', 160, 25000, false);
    assert.equal(resize.after.positions.NVDA.q, 25000 / 160);
    const closeManual = planPositionEdit(add.after, [close, ...add.edits], 'NVDA', 165, 0, false);
    assert.equal(closeManual.after.positions.NVDA, undefined);
    assert(Math.abs(closeManual.after.realized - add.after.realized - 2000) < 1e-7);
    assert.throws(() => planPositionEdit(shortBook, actions, 'NVDA', 0, q * price, false));
    assert.throws(() => planPositionEdit(shortBook, actions, 'NVDA', shortBook.prices.NVDA, q * shortBook.prices.NVDA, false));
    const nv = makeTrade(sold, 'NVDA', sold.prices.NVDA, 50000, false);
    const legacy = [close, nv], legacyBook = calculate(legacy);
    const correction = correctableOpening(legacy, 'NVDA');
    assert.equal(correction.target, 50000);
    assert.equal(correction.entry, 140.11);
    const execution = makeExecution(correction.prior, 'NVDA', 134.75, correction.target, false, '2026-12-31');
    const fixed = calculate([...correction.prefix, execution]);
    assert.equal(fixed.positions.NVDA.avg, 134.75);
    assert.equal(fixed.positions.NVDA.q, 50000 / 134.75);
    assert.equal(fixed.prices.NVDA, 140.11);
    assert.equal(fixed.date, '2026-12-29');
    assert.equal(fixed.lastActionDate, '2026-12-31');
    assert.equal(fixed.cash, legacyBook.cash);
    assert.equal(fixed.realized, legacyBook.realized);
    assert.deepEqual(fixed.history, legacyBook.history);
    assert(Math.abs(fixed.nav - legacyBook.nav - (140.11 - 134.75) * 50000 / 134.75) < 1e-7);
    assert.equal(correctableOpening(legacy, 'MSFT'), null);
    const markedLegacy = [...legacy, {...marksFor(legacyBook), prices: {...legacyBook.prices, NVDA:134.75}}];
    const markedCorrection = correctableOpening(markedLegacy, 'NVDA');
    assert.equal(markedCorrection.suffix.length, 1);
    const pre = [...markedCorrection.prefix, ...markedCorrection.suffix];
    const correctedMarked = calculate([...pre, makeExecution(calculate(pre), 'NVDA', 134.75, markedCorrection.target, false, '2026-12-31')]);
    assert.equal(correctedMarked.positions.NVDA.avg, 134.75);
    assert.equal(correctedMarked.positions.NVDA.q, 50000/134.75);
    assert.equal(correctedMarked.prices.NVDA, 134.75);
    assert.equal(correctedMarked.cash, legacyBook.cash);
    assert.equal(correctedMarked.realized, legacyBook.realized);
    assert.deepEqual(correctedMarked.history.slice(0,-1), legacyBook.history.slice(0,-1));
    assert.equal(correctableOpening([...legacy, {...marksFor(legacyBook),date:'2026-12-30'}], 'NVDA'), null);
    function marksFor(book) { return { kind:'prices', date:book.date, prices:book.prices }; }
    assert.throws(() => calculate([...correction.prefix, execution, marksFor(fixed)]));
    const newMarks = { kind:'prices', date:'2026-12-31', prices:{...fixed.prices, NVDA:134.75} };
    const next = calculate([...correction.prefix, execution, newMarks]);
    assert.equal(next.positions.NVDA.avg,134.75);
    assert(Math.abs(next.nav - legacyBook.nav) < 1e-7);
    const statuses = await Promise.all([save(0, actions), save(0, actions)]);
    assert.deepEqual(statuses.sort(), [200, 409]);
    assert.equal((await ledger(root).read()).revision, 1);
    const snap = await model();
    assert(!snap.holdings.some((p) => p.ticker === 'MSFT'));
    assert(snap.holdings.find((p) => p.ticker === 'NVDA').quantity < 0);
    assert(!['actions', 'log', 'prices', 'targets'].some((key) => key in snap));
    const page = await get('/portfolio-2027');
    assert.equal(page.headers.get('x-vixale-portfolio-revision'), String(snap.revision));
    assert.match(page.headers.get('cache-control'), /no-store/);
    const html = await page.text();
    assert.match(html, /NVDA · SHORT/);
    assert.doesNotMatch(html, /admin\/|editor.bundle|MSFT/);
    const marks = { kind: 'prices', date: b.date, prices: { ...b.prices, NVDA: b.prices.NVDA * 0.9 } };
    assert.equal(await save(1, [...actions, marks]), 200);
    assert.equal((await model()).nav.toFixed(2), '1022305.12');
    assert.equal(await save(2, []), 200);
    assert.deepEqual(await model(), { ...initial, revision: 3 });
    assert.deepEqual(JSON.parse(await fs.readFile(path.join(root, 'portfolio-2027/1.json'), 'utf8')), actions);
    console.log(
      'PASS Portfolio 2027 baseline, privacy, authorization, validation, concurrent writes, restart, valuation, undo',
    );
  } finally {
    server.close();
    await fs.rm(root, { recursive: true, force: true });
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
