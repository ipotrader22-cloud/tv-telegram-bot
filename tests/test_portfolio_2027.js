'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const express = require('express');
const { install, ledger } = require('../lib/portfolio-2027');
const { calculate, makeTrade } = require('../lib/portfolio-2027/engine');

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
