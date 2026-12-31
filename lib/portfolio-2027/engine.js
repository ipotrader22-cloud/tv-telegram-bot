'use strict';
const seed = require('./prices.json');
const CAPITAL = 1000000,
  START = '2026-12-11',
  LAST = '2026-12-29';
const series = { ...seed.other, SPY: seed.spy };
const original = {};
for (const row of seed.rows) {
  series[row[0]] = [row[1], ...row.slice(3, 15)];
  original[row[0]] = row[2];
}
const dates = [11, 11, 14, 15, 16, 17, 18, 21, 22, 23, 24, 28, 29].map((d) => '2026-12-' + d);
const names = {
  MSFT: 'Microsoft',
  AVGO: 'Broadcom',
  ABBV: 'AbbVie',
  VRTX: 'Vertex Pharmaceuticals',
  GE: 'GE Aerospace',
  LMT: 'Lockheed Martin',
  JPM: 'JPMorgan Chase',
  V: 'Visa',
  XOM: 'Exxon Mobil',
  EOG: 'EOG Resources',
  LIN: 'Linde',
  PM: 'Philip Morris',
  NEE: 'NextEra Energy',
  SIVR: 'Physical Silver',
  GLDM: 'SPDR Gold MiniShares',
  SGOV: 'iShares Treasury 0–3M',
  SPY: 'SPDR S&P 500',
  AAPL: 'Apple',
  NVDA: 'NVIDIA',
  TSLA: 'Tesla',
  AMZN: 'Amazon',
  META: 'Meta Platforms',
  GOOGL: 'Alphabet A',
  GOOG: 'Alphabet C',
  AMD: 'Advanced Micro Devices',
  NFLX: 'Netflix',
  QQQ: 'Invesco QQQ',
  VOO: 'Vanguard S&P 500',
  SPMO: 'S&P 500 Momentum',
  PLTR: 'Palantir',
  COIN: 'Coinbase',
  COST: 'Costco',
  WMT: 'Walmart',
  ORCL: 'Oracle',
  MU: 'Micron',
  INTC: 'Intel',
  TSM: 'TSMC',
  CRM: 'Salesforce',
  AMAT: 'Applied Materials',
  CAT: 'Caterpillar',
  UNH: 'UnitedHealth',
  JNJ: 'Johnson & Johnson',
  BAC: 'Bank of America',
  KO: 'Coca-Cola',
  HD: 'Home Depot',
  DIS: 'Walt Disney',
  GS: 'Goldman Sachs',
};
const tickerOK = (t) => /^[A-Z][A-Z0-9]{0,8}([.-][A-Z0-9]{1,3})?$/.test(t);
const priceOK = (v) => Number.isFinite(v) && v >= 0.000001 && v <= 1e8;
function validDay(d) {
  if (!/^\d{4}-\d\d-\d\d$/.test(d)) return false;
  const dt = new Date(d + 'T12:00Z');
  return Number.isFinite(+dt) && dt.toISOString().slice(0, 10) === d && dt.getUTCDay() > 0 && dt.getUTCDay() < 6;
}
function etNow(now = new Date()) {
  let f = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: 'America/New_York',
  });
  let p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day, hour: +p.hour };
}
function assert(x, m = 'Неверные данные портфеля.') {
  if (!x) throw Error(m);
}
function calculate(actions) {
  assert(Array.isArray(actions) && actions.length < 5001);
  const positions = {},
    history = dates.map((date, i) => ({
      date,
      nav: Object.keys(original).reduce((n, t) => n + (original[t] * series[t][i]) / series[t][0], 0),
      spy: (series.SPY[i] / series.SPY[0]) * CAPITAL,
    }));
  for (let t in original) positions[t] = { q: original[t] / series[t][0], avg: series[t][0] };
  let prices = Object.fromEntries(Object.entries(series).map(([k, v]) => [k, v[12]]));
  let cash = 0,
    realized = 0,
    date = LAST, lastActionDate = LAST;
  const log = [];
  const nav = () => Object.keys(positions).reduce((sum, t) => sum + positions[t].q * prices[t], cash);
  const gross = () => Object.keys(positions).reduce((sum, t) => sum + Math.abs(positions[t].q * prices[t]), 0);
  const now = etNow();
  for (const a of actions) {
    assert(
      a &&
        typeof a === 'object' &&
        typeof a.date === 'string' &&
        validDay(a.date) &&
        a.date >= lastActionDate &&
        a.date <= now.date,
      'Проверьте дату операции.',
    );
    assert(Object.keys(a).every((k) => ['kind', 'date', 'prices', 'targets'].includes(k)));
    assert(a.prices && typeof a.prices === 'object' && !Array.isArray(a.prices));
    for (const [t, v] of Object.entries(a.prices)) assert(tickerOK(t) && priceOK(v), 'Проверьте тикеры и цены.');
    const changes = [];
    if (a.kind === 'prices') {
      assert(!('targets' in a));
      assert(
        ['SPY', ...Object.keys(positions)].every((t) => priceOK(a.prices[t])),
        'Заполните все цены, включая SPY.',
      );
      if (a.date !== date) prices = {};
      Object.assign(prices, a.prices);
      date = a.date;
      const mark = { date, nav: nav(), spy: (prices.SPY / series.SPY[0]) * CAPITAL };
      if (history.at(-1).date === date) history[history.length - 1] = mark;
      else history.push(mark);
    } else {
      assert(
        (a.kind === 'execution' || ((a.kind === 'trade' || a.kind === 'allocation') && a.date === date)) &&
          a.targets &&
          typeof a.targets === 'object' &&
          !Array.isArray(a.targets),
      );
      let oldGross = gross(),
        before = nav(), executionPnl = 0;
      assert(before > 0, 'Капитал исчерпан.');
      for (let [t, dollars] of Object.entries(a.targets)) {
        assert(tickerOK(t) && Number.isFinite(dollars) && Math.abs(dollars) < 1e12);
        let p = a.prices[t] ?? prices[t];
        assert(priceOK(p) && (a.kind === 'execution' || !(t in prices) || prices[t] === p), 'Сначала обновите цену в разделе котировок.');
        if (a.kind === 'execution') assert(priceOK(a.prices[t]), 'Укажите цену исполнения для каждого тикера.');
        // Keep a known market mark separate from the execution; a new unquoted asset starts at its fill.
        if (!(t in prices)) prices[t] = p;
        const prev = positions[t] || { q: 0, avg: p },
          q = Math.abs(dollars) < 1e-7 ? 0 : dollars / p,
          delta = q - prev.q;
        if (Math.abs(delta * p) < 1e-6) continue;
        let pnl = 0,
          avg = prev.avg;
        if (prev.q * delta < 0)
          pnl = Math.min(Math.abs(prev.q), Math.abs(delta)) * Math.sign(prev.q) * (p - prev.avg);
        if (prev.q * q <= 0) avg = p;
        else if (Math.abs(q) > Math.abs(prev.q)) avg = (prev.q * prev.avg + delta * p) / q;
        realized += pnl;
        cash -= delta * p;
        executionPnl += delta * (prices[t] - p);
        if (q) positions[t] = { q, avg };
        else delete positions[t];
        changes.push({ ticker: t, delta, price: p, pnl, after: q });
      }
      assert(changes.length, 'Состав не изменился.');
      assert(Object.keys(positions).length <= 150, 'Максимум 150 позиций.');
      assert(
        gross() <= nav() + 0.0001 ||
          (gross() < oldGross && changes.every((c) => Math.abs(c.after) <= Math.abs(c.after - c.delta))),
        'Выделите меньше капитала или сократите другие позиции.',
      );
      assert(Math.abs(nav() - before - executionPnl) < 0.001);
    }
    if (a.kind === 'execution' && a.date === date)
      history[history.length - 1] = { date, nav: nav(), spy: (prices.SPY / series.SPY[0]) * CAPITAL };
    lastActionDate = a.date;
    log.push({ a, changes, nav: nav() });
  }
  assert(Number.isFinite(nav()) && nav() > 0, 'Проверьте стоимость портфеля.');
  const value = nav(),
    exposure = gross(),
    free = Math.max(0, value - exposure);
  return {
    positions,
    prices,
    history,
    log,
    nav: value,
    gross: exposure,
    free: free < 1e-6 ? 0 : free,
    cash: Math.abs(cash) < 1e-6 ? 0 : cash,
    realized,
    date,
    lastActionDate,
    roi: 100 * (value / CAPITAL - 1),
    benchmark: 100 * (prices.SPY / series.SPY[0] - 1),
  };
}
function makeTrade(b, t, p, target, fund) {
  assert(tickerOK(t), 'Введите тикер, например NVDA.');
  assert(priceOK(p), 'Введите цену акции.');
  assert(Number.isFinite(target), 'Укажите размер позиции.');
  const old = Math.abs((b.positions[t]?.q || 0) * p),
    rest = Math.max(0, b.gross - old);
  const targets = { [t]: target };
  if (fund && rest > 0 && Math.abs(target) + rest > b.nav + 1e-6 && Math.abs(target) > old) {
    const factor = Math.max(0, (b.nav - Math.abs(target)) / rest);
    for (let k in b.positions) if (k !== t) targets[k] = b.positions[k].q * b.prices[k] * factor;
  }
  return { kind: 'trade', date: b.date, prices: { [t]: p }, targets };
}
// A manual current-date mark is a valuation action, never a trade or a basis edit.
function priceEdit(b, t, p) {
  assert(tickerOK(t), 'Проверьте тикер.');
  assert(priceOK(p), 'Введите цену акции.');
  if (!(t in b.prices) || b.prices[t] === p) return [];
  return [{ kind: 'prices', date: b.date, prices: { ...b.prices, [t]: p } }];
}
function planPositionEdit(b, actions, t, p, target, fund) {
  const marks = priceEdit(b, t, p);
  const marked = marks.length ? calculate([...actions, ...marks]) : b;
  const current = (marked.positions[t]?.q || 0) * p;
  if (marks.length && Math.abs(current - target) < 1e-6 && t in marked.positions)
    return { edits: marks, after: marked };
  const edits = [...marks, makeTrade(marked, t, p, target, fund)];
  return { edits, after: calculate([...actions, ...edits]) };
}
function makeExecution(b, t, p, target, fund, date) {
  assert(tickerOK(t) && priceOK(p) && Number.isFinite(target), 'Укажите тикер, цену исполнения и размер.');
  const mark = b.prices[t] || p;
  const old = Math.abs((b.positions[t]?.q || 0) * mark);
  const rest = Math.max(0, b.gross - old);
  const targetMark = Math.abs(target / p * mark);
  const targets = { [t]: target }, prices = { [t]: p };
  // Capacity is based on signed exposure at the mark and the actual execution cash impact.
  const newNav = b.nav + (target / p - (b.positions[t]?.q || 0)) * (mark - p);
  if (fund && rest > 0 && targetMark + rest > newNav + 1e-6 && targetMark > old) {
    const factor = Math.max(0, (newNav - targetMark) / rest);
    for (const k in b.positions) if (k !== t) {
      prices[k] = b.prices[k];
      targets[k] = b.positions[k].q * b.prices[k] * factor;
    }
  }
  return { kind: 'execution', date, prices, targets };
}
// Only replace a last, standalone opening trade; never rewrite other trades or initial holdings.
function correctableOpening(actions, t) {
  let index = actions.length - 1;
  while (index >= 0 && actions[index].kind === 'prices') index--;
  const last = actions[index], suffix = actions.slice(index + 1);
  if (!last || !['trade', 'execution'].includes(last.kind) ||
      Object.keys(last.targets || {}).length !== 1 || !last.targets[t]) return null;
  // Permit only same-session valuation edits after the opening, not later session history.
  if (suffix.some(a => a.date !== last.date)) return null;
  const prefix = actions.slice(0, index), prior = calculate(prefix);
  if (prior.positions[t]) return null;
  return { prior, prefix, suffix, target: last.targets[t], date: last.date, entry: last.prices[t] };
}
module.exports = { calculate, makeTrade, priceEdit, planPositionEdit, makeExecution, correctableOpening, series, names, CAPITAL, original, etNow, validDay, tickerOK, priceOK };
