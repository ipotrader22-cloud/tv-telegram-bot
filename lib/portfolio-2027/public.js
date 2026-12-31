'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { CAPITAL, etNow } = require('./engine');
const style = readFileSync(join(__dirname, 'public.css'), 'utf8');
const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const signed = (n) => (n > 0 ? '+' : '') + n.toFixed(2);
const pct = (n) => signed(n) + '%';
const tone = (n) => (n < 0 ? 'down' : n > 0 ? 'up' : '');

function chart(history, ru) {
  const lines = ['nav', 'spy'].map((k) => history.map((p) => 100 * (p[k] / CAPITAL - 1)));
  const min = Math.min(0, ...lines.flat()),
    max = Math.max(0, ...lines.flat());
  const step = Math.max(1, Math.ceil((max - min) / 4));
  const lo = Math.floor(min / step) * step,
    hi = Math.max(lo + step, Math.ceil(max / step) * step);
  const y = (value) => 12 + (190 * (hi - value)) / (hi - lo);
  const x = (i) => 1 + (i * 998) / (history.length - 1);
  let grid = '';
  for (let v = lo; v <= hi; v += step) {
    grid += `<div class="tick" style="top:${y(v) / 2.2}%"><span>${v}%</span></div>`;
  }
  const dates = [0, Math.floor(history.length / 2), history.length - 1]
    .map((i) => '<span>' + history[i].date + '</span>')
    .join('');
  return `<div class="plot">${grid}<svg role="img" aria-label="${ru ? 'Доходность относительно SPY' : 'Returns versus SPY'}" viewBox="0 0 1000 220" preserveAspectRatio="none">
    ${lines.map((list, k) => `<polyline vector-effect="non-scaling-stroke" stroke="${k ? '#4967ca' : '#008454'}" fill="none" stroke-linejoin="round" stroke-width="3" points="${list.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/>`).join('')}
    </svg></div><div class="dates">${dates}</div>`;
}

function render(b, ru) {
  const t = (en, rus) => (ru ? rus : en);
  const gap = b.roi - b.benchmark;
  const stale = Math.floor((Date.parse(etNow().date) - Date.parse(b.date)) / 86400000) > 4;
  const stat = (label, value, cls = '') =>
    `<div><small>${label}</small><strong class="${cls}">${value}</strong></div>`;
  const labels = [
    t('Symbol', 'Тикер'),
    t('Weight', 'Доля'),
    t('Shares', 'Кол-во'),
    t('Avg. entry', 'Ср. вход'),
    t('Price', 'Цена'),
    t('Value', 'Стоимость'),
    t('Open P&L', 'Открытый P&L'),
    t('Return', 'Доходность'),
  ];
  // Symbol is allowlisted by the engine. Names come exclusively from the bundled directory.
  const rows = b.holdings
    .map(
      (h) => `<tr>
    <th scope="row">${h.ticker}${h.quantity < 0 ? ' · SHORT' : ''}${h.name === h.ticker ? '' : `<small>${h.name}</small>`}</th>
    <td>${((100 * h.value) / b.nav).toFixed(2)}%</td><td>${h.quantity.toLocaleString('en-US', { maximumFractionDigits: 5 })}</td>
    <td>${money(h.entry)}</td><td>${money(h.price)}</td><td>${money(h.value)}</td>
    <td class="${tone(h.pnl)}">${money(h.pnl)}</td><td class="${tone(h.roi)}">${pct(h.roi)}</td></tr>`,
    )
    .join('');
  return `<!doctype html><html lang="${t('en', 'ru')}"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Portfolio 2027 · VIXALE</title><link rel="canonical" href="https://www.vixale.com/portfolio-2027">
  <style>${style}</style></head><body>
  <header class="topbar"><div class="wrap"><a class="brand" href="/">VIXALE</a>
    <div class="nav-links"><div class="vx-unified-public-nav"></div><div class="vx-direct-nav-actions"></div></div>
  </div></header>
  <main class="wrap p27" data-revision="${b.revision}">
    <div class="intro"><div><small>${t('Model portfolio', 'Модельный портфель')} · USD</small>
      <h1>Portfolio 2027</h1></div>
      <div class="asof">${t('Valuation date', 'Дата оценки')} <b>${b.date}</b>
        <small>${t('Since', 'Старт')} 2026-12-11 · $1,000,000</small></div></div>
    ${stale ? '<p class="down">' + t('Historical snapshot. Newer prices are pending.', 'Архивный срез. Цены ещё не обновлены.') + '</p>' : ''}
    ${b.provisional ? '<p class="down">' + t('Recent trades are included using last saved quotes. This is not a final closing valuation.', 'Новые сделки учтены по ранее сохранённым котировкам. Это не окончательная оценка закрытия.') + '</p>' : ''}
    <section class="metrics">
      ${stat(t('Portfolio value', 'Стоимость портфеля'), money(b.nav))}
      ${stat(t('Return since inception', 'С начала наблюдения'), pct(b.roi), tone(b.roi))}
      ${stat('SPY', pct(b.benchmark))}
      ${stat(t('Difference vs SPY', 'Разница со SPY'), signed(gap) + t(' pp', ' п.п.'), tone(gap))}
    </section>
    <section class="block">
      <div class="row"><h2>${t('Cumulative return', 'Динамика доходности')}</h2><div class="key"><b>Portfolio 2027</b><b>SPY</b></div></div>
      ${chart(b.history, ru)}
    </section>
    <section class="block">
      <div class="row"><h2>${t('Holdings', 'Состав портфеля')} · ${b.holdings.length}</h2>
        <small>${t('Cash', 'Денежные средства')} <b>${money(b.cash)}</b></small></div>
      <div class="scroll" tabindex="0"><table>
      <thead><tr>${labels.map((l, i) => `<th scope="col"><button type="button" data-sort="${i}">${l} ↕</button></th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div>
      <p>${t('Realized P&L', 'Закрытый P&L')} <b>${money(b.realized)}</b> · ${t('Total P&L', 'Общий P&L')} <b>${money(b.nav - CAPITAL)}</b></p>
    </section>
    <p>${t(
      'Model results at saved prices, updated by the portfolio manager. Portfolio and SPY returns exclude dividends, fees, taxes and financing costs. No broker orders are placed.',
      'Модель по сохранённым ценам. Котировки обновляет управляющий. Доходность портфеля и SPY не учитывает дивиденды, комиссии, налоги и стоимость финансирования. Заявки брокеру не отправляются.',
    )}</p>
    <p id="refresh-warning" hidden>${t('Unable to check for updates. Showing the last saved snapshot.', 'Не удалось проверить обновления. Показан последний загруженный срез.')}</p>
  </main><footer class="wrap"><nav class="vx-public-secondary-nav"></nav></footer>
  <script>
  (() => {
    const root=document.querySelector('main.p27'), body=root.querySelector('tbody')
    root.querySelectorAll('button[data-sort]').forEach(btn=>btn.onclick=()=>{
      const i=+btn.dataset.sort, th=btn.parentElement, asc=th.getAttribute('aria-sort')==='descending'
      root.querySelectorAll('[aria-sort]').forEach(h=>h.removeAttribute('aria-sort'))
      th.setAttribute('aria-sort',asc?'ascending':'descending')
      const get=r=>r.cells[i].textContent
      const num=r=>Number(get(r).replace(/[^0-9.-]/g,''))
      const rows=Array.from(body.rows).sort((a,b)=>(asc?1:-1)*(i?num(a)-num(b):get(a).localeCompare(get(b))))
      body.append(...rows)
    })
    async function check() {
      if(document.hidden)return
      const warning=document.getElementById('refresh-warning')
      try{
        const res=await fetch('/api/portfolio-2027',{cache:'no-store'})
        if(!res.ok)throw Error()
        const data=await res.json()
        if(data.revision>Number(root.dataset.revision))location.reload()
        warning.hidden=true
      }catch{warning.hidden=false}
    }
    setInterval(check,60000)
    document.addEventListener('visibilitychange',check)
  })()
  </script></body></html>`;
}
module.exports = { render };
