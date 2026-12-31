'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { calculate, names, tickerOK, priceOK, etNow, validDay } = require('./engine');
const { render } = require('./public');

const admin = '/admin/portfolio-2027';
const page = '/portfolio-2027';

// Each commit creates a complete, immutable revision. A hard link publishes it
// atomically only if no other writer already took this revision number.
function ledger(root) {
  const dir = path.join(root, 'portfolio-2027');
  const file = (n) => path.join(dir, n + '.json');
  let cached;
  async function read() {
    await fs.mkdir(dir, { mode: 0o700 }).catch((e) => {
      if (e.code !== 'EEXIST') throw e;
    });
    const revision = (await fs.readdir(dir)).reduce(
      (max, name) => (/^[1-9]\d*\.json$/.test(name) ? Math.max(max, parseInt(name, 10)) : max),
      0,
    );
    if (cached?.revision === revision) return cached;
    const actions = revision ? JSON.parse(await fs.readFile(file(revision), 'utf8')) : [];
    return (cached = { revision, actions, book: calculate(actions) });
  }
  async function commit(expected, actions) {
    if ((await read()).revision !== expected) return false;
    const tmp = path.join(dir, randomUUID() + '.tmp');
    try {
      await fs.writeFile(tmp, JSON.stringify(actions), { flag: 'wx', mode: 0o600, flush: true });
      await fs.link(tmp, file(expected + 1));
      return true;
    } catch (e) {
      if (e.code === 'EEXIST') return false;
      throw e;
    } finally {
      await fs.unlink(tmp).catch(() => {});
    }
  }
  return { read, commit };
}

function snapshot({ revision, book: b }) {
  return {
    revision,
    date: b.date,
    lastActionDate: b.lastActionDate,
    provisional: b.lastActionDate > b.date,
    nav: b.nav,
    roi: b.roi,
    benchmark: b.benchmark,
    cash: b.cash,
    realized: b.realized,
    history: b.history,
    holdings: Object.entries(b.positions)
      .map(([ticker, { q, avg }]) => ({
        ticker,
        name: names[ticker] || ticker,
        quantity: q,
        entry: avg,
        price: b.prices[ticker],
        value: q * b.prices[ticker],
        pnl: q * (b.prices[ticker] - avg),
        roi: Math.sign(q) * 100 * (b.prices[ticker] / avg - 1),
      }))
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value)),
  };
}

async function quote(t, day) {
  const symbol = t.replace('.', '-'),
    now = etNow();
  for (const host of ['query1', 'query2']) {
    try {
      const res = await fetch(
        'https://' +
          host +
          '.finance.yahoo.com/v8/finance/chart/' +
          symbol +
          '?range=1mo&interval=1d&includePrePost=false',
        {
          headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' },
          signal: AbortSignal.timeout(6500),
          redirect: 'error',
        },
      );
      if (!res.ok) continue;
      const r = (await res.json()).chart.result[0];
      if (
        r.meta.currency !== 'USD' ||
        r.meta.symbol !== symbol ||
        r.meta.exchangeTimezoneName !== 'America/New_York'
      )
        continue;
      for (let i = r.timestamp.length - 1; i >= 0; i--) {
        const date = new Date(r.timestamp[i] * 1000).toISOString().slice(0, 10);
        const p = r.indicators.quote[0].close[i];
        if (
          (day && day !== date) ||
          !validDay(date) ||
          date > now.date ||
          (date === now.date && now.hour < 17) ||
          !priceOK(p)
        )
          continue;
        const price = Number(p.toFixed(p < 1 ? 6 : 2));
        if (priceOK(price)) return { symbol: t, date, price };
      }
    } catch {
      /* Try the other host. Never fill a gap with an invented price. */
    }
  }
}

function install(app, { owner, sameOrigin, root = '/var/data' }) {
  const store = ledger(root);
  const route = (handler) => async (req, res) => {
    res.set({
      'Cache-Control': 'private, no-store, max-age=0',
      'Surrogate-Control': 'no-store',
      Pragma: 'no-cache',
      Expires: '0',
      'X-Content-Type-Options': 'nosniff',
    });
    try {
      await handler(req, res);
    } catch (e) {
      console.error('Portfolio 2027 unavailable', e.code || e.name);
      if (!res.headersSent) res.status(503).send('Portfolio 2027 temporarily unavailable');
    }
  };
  const secure = (handler) =>
    route((req, res) => {
      res.set({ 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' });
      if (!owner(req)) return req.path === admin ? res.redirect('/admin/login') : res.sendStatus(401);
      return handler(req, res);
    });
  app.get(
    admin,
    secure((req, res) =>
      res.send(`<!doctype html><html lang="ru"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Portfolio 2027 · VIXALE Admin</title><link rel="stylesheet" href="${admin}/editor.css">
    <script defer src="${admin}/editor.bundle.js"></script></head><body><div id="root"></div></body></html>`),
    ),
  );
  for (const file of ['editor.css', 'editor.bundle.js']) {
    app.get(
      admin + '/' + file,
      secure(async (req, res) =>
        res.type(file.endsWith('.css') ? 'css' : 'js').send(await fs.readFile(path.join(__dirname, file))),
      ),
    );
  }
  app.get(
    admin + '/ledger',
    secure(async (req, res) => {
      const { revision, actions } = await store.read();
      res.json({ revision, actions });
    }),
  );
  app.post(
    admin + '/ledger',
    secure(async (req, res) => {
      if (!sameOrigin(req) || !req.is('application/json') || req.get('Sec-Fetch-Site') === 'cross-site')
        return res.sendStatus(403);
      const { revision, actions } = req.body || {};
      if (!Number.isSafeInteger(revision) || revision < 0 || !Array.isArray(actions)) return res.sendStatus(400);
      if (Buffer.byteLength(JSON.stringify(actions)) > 1200000) return res.sendStatus(413);
      try {
        calculate(actions);
      } catch {
        return res.sendStatus(400);
      }
      if (!(await store.commit(revision, actions))) return res.sendStatus(409);
      res.json({ revision: revision + 1 });
    }),
  );
  app.get(
    admin + '/quotes',
    secure(async (req, res) => {
      const { symbol, date = '' } = req.query;
      if (typeof symbol !== 'string' || !tickerOK(symbol) || typeof date !== 'string' || (date && !validDay(date)))
        return res.sendStatus(400);
      const result = await quote(symbol, date);
      if (!result) return res.sendStatus(502);
      res.json(result);
    }),
  );
  for (const url of [page, '/api' + page]) {
    app.get(
      url,
      route(async (req, res) => {
        const model = snapshot(await store.read());
        res.set('X-Vixale-Portfolio-Revision', String(model.revision));
        if (url === page) return res.send(render(model, req.hostname === 'ru.vixale.com'));
        res.json(model);
      }),
    );
  }
}
module.exports = { install, ledger, snapshot };
