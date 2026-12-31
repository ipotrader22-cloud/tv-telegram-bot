'use client';
import { createRoot } from 'react-dom/client';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  SlidersHorizontal,
  History,
  RefreshCw,
  Plus,
  X,
  Pencil,
  Search,
  Upload,
  CloudCheck,
  CloudOff,
  Undo2,
  Trash2,
  Info,
  ChevronDown,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  ArrowDownUp,
  CalendarDays,
  Wallet,
  Database,
  CloudDownload,
  Equal,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react';
import {
  calculate,
  makeTrade,
  priceEdit,
  planPositionEdit,
  makeExecution,
  correctableOpening,
  series,
  names,
  CAPITAL,
  original,
  etNow,
  validDay,
  tickerOK,
  priceOK,
} from './engine';

type Prices = Record<string, number>;
type Action = { kind: 'prices' | 'trade' | 'allocation' | 'execution'; date: string; prices: Prices; targets?: Prices };
type Book = ReturnType<typeof calculate>;
const fmt = (x: number, d = 2) =>
  Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sign = (x: number) => (x > 0.0000001 ? '+' : x < -0.0000001 ? '−' : '');
const usd = (x: number, s = false, d = 2) => (s ? sign(x) : x < -0.000001 ? '−' : '') + '$' + fmt(x, d);
const pct = (x: number, s = true) => (s ? sign(x) : x < -0.000001 ? '−' : '') + fmt(x) + '%';
const pp = (x: number) => sign(x) + fmt(x) + ' п.п.';
const tone = (x: number) => (x > 1e-7 ? 'pos' : x < -1e-7 ? 'neg' : 'muted');
const n = (s: string) => (s.trim() ? Number(s.trim().replace(',', '.')) : NaN);
const round = (x: number, d = 6) => String(+x.toFixed(d));
const qty = (x: number) => Number(x.toFixed(5)).toLocaleString('en-US', { maximumFractionDigits: 5 });
const ds = (s: string, year = true) =>
  +s.slice(8) +
  ' ' +
  ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][+s.slice(5, 7) - 1] +
  (year ? ' ' + s.slice(0, 4) : '');
const err = (e: unknown) => (e instanceof Error ? e.message : 'Проверьте данные');
const all = Object.keys(series).sort();
const groups = [
  ['Технологии', '#445ce3', 'MSFT AVGO AAPL NVDA AMD ORCL PLTR INTC CRM MU TSM AMAT'],
  ['Облигации', '#17b6a1', 'SGOV BIL TLT SHY IEF BND'],
  ['Металлы', '#efb342', 'GLDM SIVR GLD SLV IAU'],
  ['Здоровье', '#9360db', 'VRTX ABBV UNH JNJ'],
  ['Финансы', '#5499ef', 'V JPM GS BAC COIN'],
  ['Промышленность', '#fa8e68', 'GE LMT CAT'],
  ['Энергетика', '#627692', 'XOM EOG NEE'],
  ['Другие активы', '#9da8be', ''],
  ['Свободно', '#e0e5f1', ''],
];
const group = (t: string) => {
  let i = groups.findIndex((g) => g[2].split(' ').includes(t));
  return i < 0 ? 7 : i;
};
function Asset({ t }: { t: string }) {
  const color = groups[group(t)][1];
  return (
    <div className="asset">
      <span
        className={'mark mark' + t}
        style={{ background: color + '17', color: group(t) === 2 ? '#9c6b15' : color }}
      >
        {t === 'MSFT' ? (
          <span className="tiles">
            <i />
            <i />
            <i />
            <i />
          </span>
        ) : t === 'V' ? (
          <b style={{ fontStyle: 'italic', fontSize: 19, color: '#173392' }}>V</b>
        ) : (
          t.slice(0, 2)
        )}
      </span>
      <div>
        <b>{t}</b>
        <small>{names[t] || 'Пользовательская позиция'}</small>
      </div>
    </div>
  );
}
function Chart({ b }: { b: Book }) {
  const [range, setRange] = useState(0),
    [hover, setHover] = useState(-1);
  let h = range ? b.history.slice(-range - 1) : b.history;
  let a = h.map((p) => 100 * (p.nav / h[0].nav - 1)),
    s = h.map((p) => 100 * (p.spy / h[0].spy - 1));
  const min = Math.min(0, ...a, ...s),
    max = Math.max(0, ...a, ...s),
    step =
      [0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000].find((v) => (max - min) / v <= 5.4) ||
      Math.ceil((max - min) / 5);
  const lo = Math.floor(min / step) * step,
    hi = Math.max(lo + step, Math.ceil(max / step) * step);
  const ticks = Array.from({ length: 1 + Math.round((hi - lo) / step) }, (_, i) => lo + step * i);
  const X = (i: number) => (i / (h.length - 1)) * 1000,
    Y = (v: number) => (200 * (hi - v)) / (hi - lo);
  const points = (l: number[]) => l.map((v, i) => X(i) + ',' + Y(v)).join(' ');
  const ix = hover >= 0 && hover < h.length ? hover : h.length - 1;
  const labs = Array.from(
    new Set(
      Array.from({ length: Math.min(6, h.length) }, (_, i) =>
        Math.round((i * (h.length - 1)) / (Math.min(6, h.length) - 1)),
      ),
    ),
  );
  return (
    <section className="panel graph">
      <div className="line">
        <h2>Динамика доходности</h2>
        <div className="pills">
          {[
            [5, '5 сессий'],
            [0, 'Весь период'],
          ].map(([v, k]) => (
            <button
              key={k}
              className={range === v ? 'on' : ''}
              onClick={() => {
                setRange(+v);
                setHover(-1);
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="legend">
        <span>
          <i />
          Портфель <b>{pct(a[ix])}</b>
        </span>
        <span>
          <i />
          SPY <b>{pct(s[ix])}</b>
        </span>
      </div>
      <div
        className="chart"
        onPointerMove={(e) => {
          let r = e.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(0, Math.min(h.length - 1, Math.round(((e.clientX - r.x) / r.width) * (h.length - 1)))),
          );
        }}
        onPointerLeave={() => setHover(-1)}
      >
        {ticks.map((v) => (
          <div key={v} className={'tick ' + (v === 0 ? 'zero' : '')} style={{ top: Y(v) / 2 + '%' }}>
            <span>{+v.toFixed(2)}%</span>
          </div>
        ))}
        <svg
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          role="img"
          aria-label="Сравнение доходности портфеля и SPY"
        >
          <defs>
            <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#4961ee" stopOpacity=".19" />
              <stop offset="1" stopColor="#4961ee" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <polygon points={'0,200 ' + points(a) + ' 1000,200'} fill="url(#fill)" />
          <polyline
            vectorEffect="non-scaling-stroke"
            points={points(s)}
            fill="none"
            stroke="#0da990"
            strokeWidth="2.25"
            strokeDasharray="6 5"
            strokeLinejoin="round"
          />
          <polyline
            vectorEffect="non-scaling-stroke"
            points={points(a)}
            fill="none"
            stroke="#405cec"
            strokeWidth="2.9"
            strokeLinejoin="round"
          />
        </svg>
        {labs.map((i, j) => (
          <span
            className="xlab"
            key={i}
            style={{
              left: X(i) / 10 + '%',
              transform: 'translateX(' + (j === 0 ? 0 : j === labs.length - 1 ? -100 : -50) + '%)',
            }}
          >
            {ds(h[i].date, false)}
          </span>
        ))}
        {[a[ix], s[ix]].map((v, i) => (
          <span
            className="dot"
            key={i}
            style={{ left: X(ix) / 10 + '%', top: Y(v) / 2 + '%', background: i ? '#0da990' : '#405cec' }}
          />
        ))}
        {hover >= 0 && (
          <>
            <div className="cross" style={{ left: X(ix) / 10 + '%' }} />
            <div
              className="tooltip"
              style={{
                left: X(ix) / 10 + '%',
                transform: X(ix) > 500 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)',
              }}
            >
              {ds(h[ix].date)}
              {!range && ix === 0 ? ' · открытие' : ''}
              <b>{usd(h[ix].nav)}</b>Портфель {pct(a[ix])}
              <br />
              SPY {pct(s[ix])}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
function Donut({ b }: { b: Book }) {
  const [over, set] = useState(-1);
  let g = groups.map(([label, color], i) => ({ label, color, v: i === 8 ? b.free : 0, i }));
  for (let k in b.positions) g[group(k)].v += Math.abs(b.positions[k].q * b.prices[k]);
  const rows = g.filter((x) => x.v > 0).sort((a, b) => b.v - a.v),
    total = b.gross + b.free || 1;
  let acc = 0;
  const focus = rows.find((r) => r.i === over);
  return (
    <section className="panel alloc">
      <div className="line">
        <h2>Структура портфеля</h2>
        <small>По капиталу</small>
      </div>
      <div className="donmain">
        <div className="donut">
          <svg viewBox="0 0 120 120">
            {rows.map(({ v, i, color }) => {
              let pc = (v / total) * 100,
                start = acc;
              acc += pc;
              return (
                <circle
                  key={i}
                  stroke={color}
                  opacity={focus && focus.i !== i ? 0.3 : 1}
                  cx="60"
                  cy="60"
                  r="48"
                  pathLength="100"
                  strokeWidth={focus?.i === i ? 17 : 14}
                  fill="none"
                  transform="rotate(-90 60 60)"
                  strokeDasharray={
                    Math.max(0.005, pc - (rows.length > 1 ? Math.min(0.55, pc * 0.08) : 0)) + ' 100'
                  }
                  strokeDashoffset={-start}
                  onMouseEnter={() => set(i)}
                  onMouseLeave={() => set(-1)}
                />
              );
            })}
          </svg>
          <div>
            {focus ? (
              <>
                <b style={{ fontSize: 19 }}>{pct((focus.v / total) * 100, false)}</b>
                <small>{usd(focus.v, false, 0)}</small>
              </>
            ) : (
              <>
                <b>{Object.keys(b.positions).length}</b>
                <small>Позиций</small>
              </>
            )}
          </div>
        </div>
        <div className="sectors">
          {rows.map(({ label, color, v, i }) => (
            <div key={i} onMouseEnter={() => set(i)} onMouseLeave={() => set(-1)}>
              <i style={{ background: color }} />
              {label}
              <b>{fmt((v / total) * 100, 1)}%</b>
            </div>
          ))}
        </div>
      </div>
      <div className="donfoot">
        <span>
          <Wallet size={17} /> Свободно для сделок
        </span>
        <b>{usd(b.free)}</b>
      </div>
    </section>
  );
}
function Stats({ b }: { b: Book }) {
  const diff = b.roi - b.benchmark,
    prev = b.history.at(-2)!.nav;
  return (
    <div className="stats">
      {[
        ['Стоимость портфеля', usd(b.nav), usd(b.nav - prev, true) + ' с прошлой оценки', 0, b.nav - prev],
        ['ROI портфеля', pct(b.roi), usd(b.nav - CAPITAL, true), b.roi, 0],
        ['Доходность SPY', pct(b.benchmark), usd((CAPITAL * b.benchmark) / 100, true), b.benchmark, 0],
        ['Разница со SPY', pp(diff), usd((diff * CAPITAL) / 100, true), diff, 0],
      ].map(([label, v, sub, color, hint], i) => (
        <div key={i}>
          <span>{label}</span>
          <strong className={color ? tone(+color) : ''}>{v}</strong>
          <small className={hint ? tone(+hint) : ''}>{sub}</small>
        </div>
      ))}
    </div>
  );
}
type TradeSpec = { ticker?: string; close?: boolean };
function Positions({ b, open }: { b: Book; open: (s: TradeSpec) => void }) {
  const [filter, set] = useState(''),
    [sort, order] = useState(''),
    [asc, dir] = useState(false);
  const rows = Object.keys(b.positions)
    .map((t) => {
      const { q, avg } = b.positions[t],
        p = b.prices[t],
        v = p * q,
        pnl = q * (p - avg),
        w = (100 * Math.abs(v)) / b.nav,
        roi = 100 * Math.sign(q) * (p / avg - 1);
      return { t, q, avg, p, v, pnl, w, roi };
    })
    .filter((r) => (r.t + ' ' + (names[r.t] || '')).toLowerCase().includes(filter.toLowerCase().trim()));
  if (sort)
    rows.sort((a, b) => {
      let k = sort as keyof typeof a;
      return (asc ? 1 : -1) * (k === 't' ? a.t.localeCompare(b.t) : Number(a[k]) - Number(b[k]));
    });
  return (
    <section className="panel book">
      <div className="line">
        <h2>
          Позиции <em>{rows.length}</em>
        </h2>
        <label className="search">
          <Search size={17} />
          <input
            aria-label="Поиск позиций"
            placeholder="Тикер или компания"
            value={filter}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                ['t', 'Актив'],
                ['w', 'Доля'],
                ['q', 'Количество'],
                ['avg', 'Вход'],
                ['p', 'Цена'],
                ['v', 'Стоимость'],
                ['pnl', 'Прибыль / убыток'],
                ['roi', 'ROI'],
              ].map(([key, label]) => (
                <th key={key}>
                  <button
                    onClick={() => {
                      order(key);
                      dir(sort === key ? !asc : key === 't');
                    }}
                  >
                    {label}
                    {sort === key ? (
                      <ChevronDown size={14} style={{ transform: asc ? 'rotate(180deg)' : '' }} />
                    ) : (
                      <ArrowDownUp size={12} />
                    )}
                  </button>
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ t, q, avg, p, v, pnl, w, roi }) => (
              <tr key={t}>
                <td>
                  <Asset t={t} />
                </td>
                <td>
                  {q < 0 && <span className="short">Short </span>}
                  {pct(w, false)}
                </td>
                <td>{qty(q)}</td>
                <td>{usd(avg)}</td>
                <td>{usd(p)}</td>
                <td>
                  <b>{usd(v)}</b>
                </td>
                <td className={tone(pnl)}>{usd(pnl, true)}</td>
                <td>
                  <b className={'tag ' + tone(roi)}>{pct(roi)}</b>
                </td>
                <td>
                  <div className="controls">
                    <button
                      className="icon"
                      title={'Изменить ' + t}
                      aria-label={'Изменить ' + t}
                      onClick={() => open({ ticker: t })}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="icon red"
                      title={'Закрыть ' + t}
                      aria-label={'Закрыть ' + t}
                      onClick={() => open({ ticker: t, close: true })}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="empty">{filter ? 'Ничего не найдено' : 'Все позиции закрыты'}</p>}
      </div>
      <div className="foot">
        Денежный остаток <b>{usd(b.cash)}</b>
        <span>
          Закрытые сделки <b className={tone(b.realized)}>{usd(b.realized, true)}</b>
        </span>
        <span>
          Открытые позиции <b>{usd(b.nav - CAPITAL - b.realized, true)}</b>
        </span>
      </div>
    </section>
  );
}
type Commit = (a: Action[]) => void;
function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={wide ? 'wide' : ''}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="line">
        <h2>{title}</h2>
        <button className="icon" onClick={close} aria-label="Закрыть окно">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
async function quote(t: string, date = '') {
  const res = await fetch('/admin/portfolio-2027/quotes?symbol=' + encodeURIComponent(t) + '&date=' + date);
  if (!res.ok) throw Error('Цена недоступна');
  const z = (await res.json()) as { symbol: string; price: number; date: string };
  if (z.symbol !== t || !priceOK(z.price) || !validDay(z.date) || (date && z.date !== date))
    throw Error('Цена недоступна');
  return z;
}
function Trade({
  b,
  spec,
  actions,
  commit,
  close,
}: {
  b: Book;
  spec: TradeSpec;
  actions: Action[];
  commit: Commit;
  close: () => void;
}) {
  const [t, T] = useState(spec.ticker || ''),
    [manual, P] = useState<string | null>(null),
    [resized, R] = useState(false),
    [mode, Mode] = useState<'trade' | 'quote' | 'correction'>('trade'),
    [tradeDate, D] = useState(validDay(etNow().date) ? etNow().date : b.lastActionDate),
    [side, S] = useState((b.positions[t]?.q || 1) > 0 ? 1 : -1),
    [unit, U] = useState('USD'),
    [amt, A] = useState(
      spec.close ? '0' : spec.ticker ? round(Math.abs(b.positions[t].q * b.prices[t]), 8) : '50000',
    ),
    [fund, F] = useState(false),
    [msg, M] = useState('');
  const correction = spec.ticker && !spec.close ? correctableOpening(actions, t) : null;
  const isCorrection = mode === 'correction' && !!correction;
  const quoteMode = mode === 'quote';
  const moveMarks = isCorrection && tradeDate > correction!.date;
  const prefix = isCorrection ? [...correction!.prefix, ...(moveMarks ? correction!.suffix : [])] : actions;
  const base = isCorrection ? (moveMarks ? calculate(prefix) : correction!.prior) : b;
  const p = n(manual ?? (quoteMode ? String(b.prices[t] ?? '') : ''));
  const mark = b.prices[t] ?? p;
  const factor = unit === 'Доля, %' ? base.nav / 100 : unit === 'Акции' ? p : 1;
  const keepSize = !!spec.ticker && !spec.close && !resized;
  const currentValue = Math.abs((b.positions[t]?.q || 0) * p);
  const shownAmount = keepSize && priceOK(p) ? round(currentValue / factor, 8) : amt;
  const amount = n(shownAmount);
  const target = isCorrection ? correction!.target : side * (keepSize ? currentValue : amount * factor);
  let problem = '',
    edits: Action[] | undefined,
    after: Book | undefined;
  if (t in b.positions && !spec.ticker) problem = 'Эта позиция уже есть. Измените её в таблице.';
  else if (!tickerOK(t)) problem = t ? 'Проверьте тикер.' : '';
  else if (!priceOK(p)) problem = quoteMode ? 'Введите цену оценки.' : 'Введите фактическую цену исполнения.';
  else if (!quoteMode && !isCorrection && (!(amount >= 0) || (!spec.close && amount === 0 && !spec.ticker)))
    problem = 'Введите положительную сумму.';
  else
    try {
      if (quoteMode) {
        edits = priceEdit(b, t, p);
        if (!edits.length) throw Error('Цена не изменилась.');
      } else {
        edits = [makeExecution(base, t, p, target, !isCorrection && fund, tradeDate), ...(isCorrection && !moveMarks ? correction!.suffix : [])];
      }
      after = calculate([...prefix, ...edits]);
    } catch (e) {
      problem = err(e);
    }
  const need = Math.abs(target / p * mark) > Math.abs((base.positions[t]?.q || 0) * mark) + base.free + 0.0001;
  const change = (isCorrection ? after?.log.findLast((x) => x.a.kind === 'execution') : after?.log.at(-1))?.changes || [];
  const active = useRef(0);
  return (
    <Modal
      title={spec.close ? 'Закрыть позицию' : spec.ticker ? 'Изменить позицию' : 'Добавить позицию'}
      close={close}
    >
      <div className="datehint">Рыночная оценка на {ds(b.date)} · Модельная операция</div>
      {spec.ticker ? (
        <div className="summary">
          <Asset t={t} />
          <b>{usd(b.positions[t].q * b.prices[t])}</b>
        </div>
      ) : (
        <label>
          Тикер акции или ETF
          <input
            autoFocus
            placeholder="Например, NVDA"
            list="assets"
            value={t}
            onChange={(e) => {
              T(e.target.value.toUpperCase().trim());
              P(null);
              M('');
              active.current++;
            }}
          />
        </label>
      )}
      {spec.ticker && !spec.close && (
        <div className="stack">
          <button onClick={() => { Mode('trade'); P(null); M(''); active.current++; }}>Изменить размер / исполнение</button>
          <button onClick={() => { Mode('quote'); P(null); M(''); active.current++; }}>Изменить цену оценки</button>
          {correction && <button onClick={() => { Mode('correction'); P(null); M(''); active.current++; }}>Исправить цену последнего открытия</button>}
        </div>
      )}
      {isCorrection && <p>Последний вход: {usd(correction!.entry)}. Сумма {usd(Math.abs(correction!.target))} сохраняется; количество акций пересчитается. Предыдущая версия журнала сохранится.</p>}
      {!quoteMode && <label>Дата модельной сделки
        <input type="date" min={base.lastActionDate} max={etNow().date} value={tradeDate} onChange={(e) => D(e.target.value)} />
      </label>}
      <div className="split">
        <label>
          {quoteMode ? 'Цена оценки, $' : 'Цена исполнения, $'}
          <input
            inputMode="decimal"
            placeholder="Укажите цену"
            value={manual ?? (quoteMode ? String(b.prices[t] ?? '') : '')}
            onChange={(e) => {
              active.current++;
              M('');
              P(e.target.value);
            }}
          />
        </label>
        {tickerOK(t) ? (
          <button
            disabled={!tickerOK(t)}
            onClick={async () => {
              let k = ++active.current;
              M('Загрузка…');
              try {
                const r = await quote(t, b.date);
                if (active.current === k) {
                  P(String(r.price));
                  M('Yahoo Finance · ' + ds(r.date));
                }
              } catch {
                if (active.current === k) M('Введите цену вручную.');
              }
            }}
          >
            <CloudDownload />
            {quoteMode ? 'Найти цену' : 'Взять цену закрытия'}
          </button>
        ) : (
          <div className="quiet">{names[t] || t}</div>
        )}
      </div>
      {msg && <small>{msg}</small>}
      <small>{b.prices[t] ? 'Последняя сохранённая рыночная цена: ' + usd(b.prices[t]) + ' · ' + ds(b.date) + '. ' : ''}
        {quoteMode ? 'Количество и цена входа сохраняются.' : 'Цена исполнения вводится отдельно и не заменяет рыночную оценку.'}</small>
      {!spec.close && !quoteMode && !isCorrection && (
        <>
          <div className="pills side">
            {[1, -1].map((v) => (
              <button key={v} className={v === side ? 'on' : ''} onClick={() => S(v)}>
                {v === 1 ? 'Long · покупка' : 'Short · продажа'}
              </button>
            ))}
          </div>
          <label>Итоговый размер позиции</label>
          <div className="split">
            <input
              aria-label="Размер позиции"
              inputMode="decimal"
              value={shownAmount}
              onChange={(e) => { R(true); A(e.target.value); }}
            />
            <div className="select">
              <select
                aria-label="Единицы"
                value={unit}
                onChange={(e) => {
                  const u = e.target.value;
                  U(u);
                  A(
                    Number.isFinite(target) && p > 0
                      ? round(Math.abs(target) / (u === 'USD' ? 1 : u === 'Акции' ? p : base.nav / 100), 8)
                      : '',
                  );
                }}
              >
                {['USD', 'Доля, %', 'Акции'].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <ChevronDown />
            </div>
          </div>
          <small>
            Свободно {usd(base.free)}
            {Number.isFinite(target) && p > 0
              ? ' · ' + qty(Math.abs(target) / p) + ' шт. · ' + pct((Math.abs(target) / base.nav) * 100, false)
              : ''}
          </small>
          {need && Math.abs(target) <= base.nav && (
            <label className="check">
              <input type="checkbox" checked={fund} onChange={(e) => F(e.target.checked)} />
              Пропорционально сократить остальные позиции для финансирования сделки
            </label>
          )}
        </>
      )}
      {after && (
        <div className="preview">
          {quoteMode ? <div>Новая цена оценки <b>{usd(p)}</b></div> : <><div>Цена исполнения <b>{usd(p)}</b></div><div>Количество после операции <b>{qty(after.positions[t]?.q || 0)} шт.</b></div><div>Средняя цена входа <b>{after.positions[t] ? usd(after.positions[t].avg) : '—'}</b></div></>}
          <div>
            Будет свободно <b>{usd(after.free)}</b>
          </div>
          <div>
            Фиксируемый результат{' '}
            <b className={tone(after.realized - b.realized)}>{usd(after.realized - b.realized, true)}</b>
          </div>
          <details>
            <summary>Изменения по тикерам ({change.length})</summary>
            {change.map((c) => (
              <div key={c.ticker}>
                {c.ticker} <b>{sign(c.delta) + qty(Math.abs(c.delta))} шт.</b>
              </div>
            ))}
          </details>
        </div>
      )}
      {problem && (
        <div className="error">
          {need && !fund && Math.abs(target) <= base.nav
            ? 'Недостаточно свободных средств. Включите перераспределение или закройте часть позиций.'
            : problem}
        </div>
      )}
      <div className="actions">
        <button onClick={close}>Отмена</button>
        <button
          className={spec.close ? 'danger' : 'primary'}
          disabled={!after || !edits?.length}
          onClick={() => edits && commit([...prefix, ...edits])}
        >
          {spec.close ? 'Закрыть ' + t : spec.ticker ? (isCorrection ? 'Исправить вход' : 'Сохранить') : 'Добавить'}
        </button>
      </div>
    </Modal>
  );
}
function Quotes({ b, actions, commit, close }: { b: Book; actions: Action[]; commit: Commit; close: () => void }) {
  const ts = Array.from(new Set(['SPY', ...Object.keys(b.positions)]));
  const [d, D] = useState(b.lastActionDate),
    [values, V] = useState<Record<string, string>>(() =>
      b.lastActionDate === b.date ? Object.fromEntries(ts.map((t) => [t, String(b.prices[t])])) : {},
    ),
    [busy, B] = useState(false),
    [info, I] = useState(''),
    [csv, C] = useState('');
  const a: Action = {
    kind: 'prices',
    date: d,
    prices: Object.fromEntries(ts.map((t) => [t, n(values[t] || '')])),
  };
  let after,
    problem = '';
  try {
    after = calculate([...actions, a]);
  } catch (e) {
    problem = err(e);
  }
  async function fetchAll() {
    B(true);
    I('Проверяю дату последнего закрытия SPY…');
    try {
      const ref = await quote('SPY');
      if (ref.date < b.lastActionDate) throw Error();
      const out: Record<string, string> = { SPY: String(ref.price) };
      let cursor = 1,
        done = 1;
      async function step() {
        while (cursor < ts.length) {
          let t = ts[cursor++];
          try {
            out[t] = String((await quote(t, ref.date)).price);
          } catch {
            out[t] = '';
          }
          done++;
          I('Проверено ' + done + ' из ' + ts.length);
        }
      }
      await Promise.all(Array.from({ length: 4 }, step));
      const missing = ts.filter((t) => !out[t]);
      D(ref.date);
      V(out);
      I(
        'Yahoo Finance · ' +
          ds(ref.date) +
          (missing.length
            ? ' · Заполните вручную: ' + missing.join(', ')
            : ' · Проверьте цены перед сохранением.'),
      );
    } catch {
      I('Источник не вернул актуальную цену SPY. Данные не изменены. Введите цены вручную или вставьте таблицу.');
    } finally {
      B(false);
    }
  }
  function paste() {
    let q = { ...values },
      count = 0;
    for (const line of csv.split(/\r?\n/)) {
      let m = line
        .trim()
        .toUpperCase()
        .match(/^([A-Z0-9.-]+)[,;\s]+\$?(\d+(?:[.,]\d+)?)$/);
      if (m && ts.includes(m[1]) && priceOK(n(m[2]))) {
        q[m[1]] = m[2];
        count++;
      }
    }
    V(q);
    I('Распознано строк: ' + count + '. Проверьте дату и все значения.');
  }
  return (
    <Modal title="Обновить цены" close={close} wide>
      <p>Цены закрытия в USD без корректировки на дивиденды. На новую дату нужны все позиции и SPY.</p>
      <div className="split">
        <label>
          Дата закрытия
          <input
            type="date"
            disabled={busy}
            min={b.lastActionDate}
            max={etNow().date}
            value={d}
            onChange={(e) => {
              D(e.target.value);
              V({});
              I('');
            }}
          />
        </label>
        <button disabled={busy} onClick={fetchAll}>
          {busy ? <LoaderCircle className="spin" /> : <CloudDownload />}Загрузить из Yahoo
        </button>
      </div>
      {info && <p role="status">{info}</p>}
      <details>
        <summary>Вставить цены из таблицы</summary>
        <textarea placeholder={'MSFT,461.84\nAVGO,397.98'} value={csv} onChange={(e) => C(e.target.value)} />
        <button disabled={busy} onClick={paste}>
          Распознать
        </button>
      </details>
      <div className="quotegrid">
        {ts.map((t) => (
          <label key={t}>
            {t}
            <input
              disabled={busy}
              inputMode="decimal"
              value={values[t] ?? ''}
              placeholder={'Было ' + b.prices[t]}
              onChange={(e) => V({ ...values, [t]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {problem ? (
        <div className="error">{problem}</div>
      ) : (
        <div className="summary">
          Стоимость портфеля <b>{usd(after!.nav)}</b>
        </div>
      )}
      <div className="actions">
        <button onClick={close}>Отмена</button>
        <button
          className="primary"
          disabled={!after || busy || (d === b.date && ts.every((t) => a.prices[t] === b.prices[t]))}
          onClick={() => commit([...actions, a])}
        >
          Сохранить цены
        </button>
      </div>
    </Modal>
  );
}
type Draft = { t: string; w: string; p: string; start: string };
const startDraft = (b: Book) =>
  Object.keys(original).map((t) => ({
    t,
    w: String((original[t] / CAPITAL) * 100),
    start: String(series[t][0]),
    p: String(b.prices[t] || ''),
  }));
const makeDraft = (b: Book) =>
  Object.keys(b.positions).map((t) => ({
    t,
    w: round((100 * b.positions[t].q * b.prices[t]) / b.nav, 9),
    p: String(b.prices[t]),
    start: String(series[t]?.[0] || ''),
  }));
function WhatIf({
  b,
  actions,
  commit,
  draft,
  setDraft,
}: {
  b: Book;
  actions: Action[];
  commit: Commit;
  draft: Draft[];
  setDraft: (rows: Draft[]) => void;
}) {
  const [ticker, T] = useState(''),
    [question, Q] = useState(false),
    [goal, G] = useState(''),
    [focused, focus] = useState('');
  useEffect(() => {
    try {
      G(localStorage.getItem(KEY + '-goal') || '');
    } catch {}
  }, []);
  const rows = draft,
    update = (i: number, row: Partial<Draft>) => setDraft(rows.map((r, j) => (j === i ? { ...r, ...row } : r)));
  const sum = rows.reduce((v, r) => v + Math.abs(n(r.w)), 0);
  const valid = rows.every((r) => priceOK(n(r.p)) && Number.isFinite(n(r.w))) && sum <= 100.0000001;
  const roi =
    valid && rows.every((r) => priceOK(n(r.start)) || n(r.w) === 0)
      ? rows.reduce((v, r) => v + (n(r.w) ? n(r.w) * (n(r.p) / n(r.start) - 1) : 0), 0)
      : NaN;
  const targets: Prices = Object.fromEntries(Object.keys(b.positions).map((t) => [t, 0]));
  const prices: Prices = {};
  for (let r of rows) {
    targets[r.t] = (b.nav * n(r.w)) / 100;
    prices[r.t] = n(r.p);
  }
  const a: Action = { kind: 'allocation', targets, prices, date: b.date };
  let next,
    problem = '';
  if (valid)
    try {
      next = calculate([...actions, a]);
    } catch (e) {
      problem = err(e);
    }
  function balance(equal: boolean) {
    const total = rows.reduce((v, r) => v + (Math.abs(n(r.w)) || 0), 0);
    setDraft(
      rows.map((r) => ({
        ...r,
        w: round(equal || !total ? (n(r.w) < 0 ? -100 : 100) / rows.length : (100 * (n(r.w) || 0)) / total, 10),
      })),
    );
  }
  return (
    <>
      <div className="scenario panel">
        <h2>Если бы я держал этот состав с 11 декабря</h2>
        <p>
          Проверка по историческим ценам до {ds(b.date)}. Укажите доли в процентах, для шортов используйте минус.
          Остаток остаётся в деньгах. Текущие доли учитывают движение цен с начала периода.
        </p>
        <div className="choices">
          <button onClick={() => setDraft(startDraft(b))}>Доли на 11 декабря</button>
          <button onClick={() => setDraft(makeDraft(b))}>Текущие доли</button>
          <label>
            Цель ROI за период, %{' '}
            <input
              value={goal}
              inputMode="decimal"
              placeholder="Цель"
              onChange={(e) => {
                G(e.target.value);
                try {
                  localStorage.setItem(KEY + '-goal', e.target.value);
                } catch {}
              }}
            />
          </label>
          {goal && Number.isFinite(roi) && Number.isFinite(n(goal)) && (
            <b className={tone(roi - n(goal))}>{pp(roi - n(goal))} к цели</b>
          )}
        </div>
        <div className="figures">
          {[
            ['Сумма долей', Number.isFinite(sum) ? pct(sum, false) : '—'],
            ['ROI сценария', Number.isFinite(roi) ? pct(roi) : '—'],
            ['К портфелю', Number.isFinite(roi) ? pp(roi - b.roi) : '—'],
            ['К SPY', Number.isFinite(roi) ? pp(roi - b.benchmark) : '—'],
          ].map(([k, v]) => (
            <div key={k}>
              {k}
              <strong
                className={
                  k === 'Сумма долей'
                    ? sum > 100.0000001
                      ? 'neg'
                      : ''
                    : v.startsWith('−')
                      ? 'neg'
                      : v === '—'
                        ? ''
                        : 'pos'
                }
              >
                {v}
              </strong>
            </div>
          ))}
        </div>
        {!valid && (
          <div className="error">
            {sum > 100.0000001
              ? 'Сумма абсолютных долей превышает 100%. Выровняйте веса или сократите доли.'
              : 'Заполните цены и доли.'}
          </div>
        )}
        <div className="tools">
          <input
            aria-label="Новый тикер"
            list="assets"
            value={ticker}
            onChange={(e) => T(e.target.value.trim().toUpperCase())}
            placeholder="Тикер"
          />
          <button
            disabled={!tickerOK(ticker) || rows.some((r) => r.t === ticker)}
            onClick={() => {
              setDraft([
                { t: ticker, p: String(b.prices[ticker] || ''), start: String(series[ticker]?.[0] || ''), w: '0' },
                ...rows,
              ]);
              T('');
            }}
          >
            <Plus />
            Добавить
          </button>
          <button onClick={() => balance(true)}>
            <Equal />
            Поровну
          </button>
          <button onClick={() => balance(false)}>Привести к 100%</button>
          <button className="primary" disabled={!next} title={problem} onClick={() => Q(true)}>
            Применить доли
          </button>
        </div>
      </div>
      <section className="panel scroll">
        <table className="weights">
          <thead>
            <tr>
              {['Актив', 'Старт, $', 'Текущая цена, $', 'Доля, %', 'Вклад в ROI', 'Целевая сумма', ''].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              let gain = n(r.w) * (n(r.p) / n(r.start) - 1);
              return (
                <tr key={r.t}>
                  <td>
                    <Asset t={r.t} />
                  </td>
                  {(['start', 'p', 'w'] as const).map((k) => (
                    <td key={k}>
                      <input
                        inputMode="decimal"
                        aria-label={r.t + ' ' + k}
                        value={k === 'w' && focused !== r.t && Number.isFinite(n(r[k])) ? round(n(r[k]), 4) : r[k]}
                        onFocus={() => {
                          if (k === 'w') focus(r.t);
                        }}
                        onBlur={() => focus('')}
                        readOnly={(k === 'p' && !!b.prices[r.t]) || (k === 'start' && !!series[r.t])}
                        onChange={(e) => update(i, { [k]: e.target.value })}
                      />
                    </td>
                  ))}
                  <td className={tone(gain)}>{Number.isFinite(gain) ? pp(gain) : '—'}</td>
                  <td>{Number.isFinite(n(r.w)) ? usd((n(r.w) * b.nav) / 100) : '—'}</td>
                  <td>
                    <button
                      className="icon red"
                      title={'Убрать ' + r.t}
                      onClick={() => setDraft(rows.filter((x) => x !== r))}
                    >
                      <Trash2 />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {question && (
        <Modal title="Применить новые доли?" close={() => Q(false)}>
          <p>
            Позиции изменятся по ценам на {ds(b.date)}. Накопленный ROI останется {pct(b.roi)}. Исторический
            результат сценария не переносится в портфель.
          </p>
          <div className="preview">
            {next?.log.at(-1)?.changes.map((c) => (
              <div key={c.ticker}>
                {c.ticker}
                <b>{sign(c.delta) + qty(Math.abs(c.delta))} шт.</b>
              </div>
            ))}
          </div>
          <div className="actions">
            <button onClick={() => Q(false)}>Отмена</button>
            <button className="primary" onClick={() => commit([...actions, a])}>
              Подтвердить
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function Journal({ b, undo }: { b: Book; undo: () => void }) {
  return (
    <section className="panel journal">
      <div className="line">
        <h2>История изменений</h2>
        <button disabled={!b.log.length} onClick={undo}>
          <Undo2 />
          Отменить последнее
        </button>
      </div>
      {[...b.log].reverse().map(({ a, changes, nav }, i) => (
        <details key={b.log.length - i} open={i === 0}>
          <summary>
            {ds(a.date)} ·{' '}
            {a.kind === 'allocation'
              ? 'Ребалансировка'
              : a.kind === 'prices'
                ? 'Обновление цен'
                : 'Изменение позиции'}{' '}
            · {usd(nav)}
          </summary>
          {a.kind === 'prices'
            ? Object.entries(a.prices).map(([t, p]) => (
                <div key={t}>
                  {t}
                  <b>{usd(p)}</b>
                </div>
              ))
            : changes.map((c) => (
                <div key={c.ticker}>
                  {c.ticker} · {sign(c.delta) + qty(Math.abs(c.delta))} шт. × {usd(c.price)}
                  <b className={tone(c.pnl)}>P&amp;L {usd(c.pnl, true)}</b>
                </div>
              ))}
        </details>
      ))}
      <details>
        <summary>11 дек 2026 · Открытие портфеля · $1,000,000</summary>
        {Object.entries(original).map(([t, v]) => (
          <div key={t}>
            {t} · {qty(v / series[t][0])} шт. × {usd(series[t][0])}
            <b>{usd(v)}</b>
          </div>
        ))}
      </details>
      <h2>Стоимость по датам</h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Стоимость</th>
              <th>ROI</th>
              <th>SPY</th>
              <th>Разница</th>
            </tr>
          </thead>
          <tbody>
            {b.history
              .map((h, i) => (
                <tr key={i}>
                  <td>
                    {ds(h.date)}
                    {i === 0 ? ' · открытие' : ''}
                  </td>
                  <td>{usd(h.nav)}</td>
                  <td>{pct((h.nav / CAPITAL - 1) * 100)}</td>
                  <td>{pct((h.spy / CAPITAL - 1) * 100)}</td>
                  <td className={tone(h.nav - h.spy)}>{pp((100 * (h.nav - h.spy)) / CAPITAL)}</td>
                </tr>
              ))
              .reverse()}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function download(name: string, s: string, mime: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([s], { type: mime }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const KEY = 'vixale-paper-27-v1';
export default function App() {
  const [actions, setActions] = useState<Action[]>([]),
    [revision, rev] = useState(0),
    [storage, mode] = useState('loading'),
    [busy, B] = useState(false),
    [tab, go] = useState(0),
    [trade, open] = useState<TradeSpec | null>(null),
    [modal, show] = useState(''),
    [notification, tell] = useState(''),
    [problem, error] = useState(''),
    [draft, setDraft] = useState<Draft[]>([]),
    [backup, storeBackup] = useState<Action[] | null>(null);
  const b = useMemo(() => calculate(actions), [actions]);
  const file = useRef<HTMLInputElement>(null);
  const pasteBackup = useRef<HTMLTextAreaElement>(null);
  function previewBackup(json: string) {
    try {
      if (json.length > 1200100) throw Error();
      const v = JSON.parse(json);
      if (v.model !== KEY) throw Error();
      calculate(v.actions);
      storeBackup(v.actions);
      show('import');
    } catch {
      error('Проверьте формат и данные резервной копии Portfolio 2027.');
    }
  }
  useEffect(() => {
    let live = true;
    async function init() {
      try {
        const res = await fetch('/admin/portfolio-2027/ledger', { cache: 'no-store' });
        if (!res.ok) throw Error();
        const z = (await res.json()) as { actions: Action[]; revision: number };
        calculate(z.actions);
        if (!live) return;
        setActions(z.actions);
        rev(z.revision);
        mode('cloud');
      } catch {
        if (!live) return;
        mode('error');
      }
    }
    init();
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!notification) return;
    let id = setTimeout(() => tell(''), 4500);
    return () => clearTimeout(id);
  }, [notification]);
  function close() {
    if (!busy) {
      show('');
      open(null);
      error('');
    }
  }
  const commit = async (next: Action[]) => {
    if (busy || storage === 'loading' || storage === 'error') return;
    B(true);
    error('');
    try {
      calculate(next);
      const payload = { actions: next, revision };
      {
        const res = await fetch('/admin/portfolio-2027/ledger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.status === 409) throw Error('Есть изменения в другой вкладке. Перезагрузите страницу.');
        if (res.status === 401) throw Error('Сессия завершена. Войдите в админку и обновите страницу.');
        if (!res.ok) throw Error('Не удалось записать изменения. Перезагрузите страницу и проверьте журнал.');
        const data = (await res.json()) as { revision: number };
        if (data.revision !== revision + 1) throw Error('Проверьте сохранение в журнале.');
      }
      setActions(next);
      rev(revision + 1);
      open(null);
      show('');
      setDraft([]);
      go(0);
      tell('Портфель обновлён на сайте');
      window.scrollTo({ top: 0 });
    } catch (e) {
      error(err(e));
    } finally {
      B(false);
    }
  };
  function csv() {
    const lines = [
      'ticker,quantity,average_price,price,market_value,weight_percent,unrealized_pnl,roi_percent,date',
    ];
    for (let t in b.positions) {
      let { q, avg } = b.positions[t],
        p = b.prices[t];
      lines.push(
        [
          t,
          q,
          avg,
          p,
          q * p,
          (100 * q * p) / b.nav,
          q * (p - avg),
          Math.sign(q) * 100 * (p / avg - 1),
          b.date,
        ].join(','),
      );
    }
    lines.push('CASH,,,1,' + b.cash + ',' + (100 * b.cash) / b.nav + ',,,' + b.date);
    download('VIXALE-' + b.date + '.csv', lines.join('\r\n'), 'text/csv');
  }
  const menu = ['Обзор', 'Что если', 'Журнал'],
    icons = [LayoutDashboard, SlidersHorizontal, History];
  function navigate(i: number) {
    if (i === 1 && !draft.length)
      setDraft(actions.some((x) => x.kind !== 'prices') ? makeDraft(b) : startDraft(b));
    go(i);
    window.scrollTo({ top: 0 });
  }
  const ready = !busy && storage !== 'loading' && storage !== 'error';
  if (storage === 'loading') return <p className="shell">Загрузка портфеля…</p>;
  if (storage === 'error')
    return (
      <p className="shell">
        Не удалось открыть журнал. <a href="/admin/live">Вернуться в админку</a>
      </p>
    );
  const cloud = storage === 'cloud';
  return (
    <>
      <header>
        <div className="shell top">
          <a className="brand" href="/admin/live">
            ← VIXALE
          </a>
          <nav>
            {menu.map((label, i) => {
              const Icon = icons[i];
              return (
                <button
                  disabled={!ready}
                  key={i}
                  className={tab === i ? 'active' : ''}
                  onClick={() => navigate(i)}
                >
                  <Icon />
                  {label}
                </button>
              );
            })}
          </nav>
          <div className="headtools">
            <span className="status">
              {busy ? <LoaderCircle className="spin" /> : cloud ? <CloudCheck /> : <CloudOff />}
              {busy ? 'Сохраняю…' : 'Сохранено'}
            </span>
            <button className="file" onClick={() => show('file')} disabled={!ready}>
              <Database />
              Данные
              <ChevronDown size={14} />
            </button>
            <button aria-label="Справка" className="icon" onClick={() => show('about')}>
              <Info />
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        <div className="publish">
          Сохранённые изменения сразу видны на сайте. Сценарии «Что если» остаются приватными до применения.{' '}
          <a href="/portfolio-2027" target="_blank" rel="noopener">
            Открыть Portfolio 2027 ↗
          </a>
        </div>
        <div className="heading">
          <div>
            <h1>
              {['Портфель 2027', 'Что если', 'Журнал операций'][tab]} <span className="paper">Модельный</span>
            </h1>
            <div className="datehint">
              <CalendarDays />
              11 дек 2026 — {ds(b.date)}
              <span>·</span> USD
            </div>
          </div>
          {tab === 0 && (
            <div className="tools">
              <button disabled={!ready} onClick={() => show('quotes')}>
                <RefreshCw />
                Обновить цены
              </button>
              <button disabled={!ready} className="primary" onClick={() => open({})}>
                <Plus />
                Добавить позицию
              </button>
            </div>
          )}
        </div>
        {tab === 0 ? (
          <>
            {b.lastActionDate > b.date && <p className="publish">Новые сделки на {ds(b.lastActionDate)} учтены по ранее сохранённым котировкам. Обновите цены для окончательного P&amp;L.</p>}
            <Stats b={b} />
            <div className="panels">
              <Chart b={b} />
              <Donut b={b} />
            </div>
            <Positions b={b} open={(s) => ready && open(s)} />
          </>
        ) : tab === 1 ? (
          <WhatIf b={b} actions={actions} commit={commit} draft={draft} setDraft={setDraft} />
        ) : (
          <Journal b={b} undo={() => show('undo')} />
        )}
        <footer>
          Модельный портфель · Без отправки ордеров{' '}
          <button onClick={() => show('about')}>Источники и методика</button>
        </footer>
      </main>
      <datalist id="assets">
        {all.map((t) => (
          <option key={t} value={t}>
            {names[t]}
          </option>
        ))}
      </datalist>
      {trade && <Trade b={b} actions={actions} spec={trade} close={close} commit={commit} />}
      {modal === 'quotes' && <Quotes b={b} actions={actions} commit={commit} close={close} />}
      {modal === 'file' && (
        <Modal title="Управление данными" close={close}>
          <p>
            {cloud
              ? 'Сохранённый портфель виден на сайте. Журнал доступен только в админке.'
              : 'Сохранение в этом браузере.'}{' '}
            Резервная копия включает цены и операции. Черновик сценария хранится до обновления страницы или
            изменения портфеля.
          </p>
          <div className="stack">
            <button
              onClick={() =>
                download('VIXALE-' + b.date + '.json', JSON.stringify({ model: KEY, actions }), 'application/json')
              }
            >
              <FileJson />
              Скачать резервную копию
            </button>
            <button onClick={csv}>
              <FileSpreadsheet />
              Экспорт позиций в CSV
            </button>
            <button onClick={() => file.current?.click()}>
              <Upload />
              Восстановить из JSON
            </button>
            <input
              type="file"
              hidden
              ref={file}
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                try {
                  if (f.size > 1200100) throw Error();
                  previewBackup(await f.text());
                } catch {
                  error('Файл не подходит или содержит ошибки.');
                }
              }}
            />
            <details>
              <summary>Вставить резервную копию</summary>
              <textarea ref={pasteBackup} aria-label="JSON портфеля" maxLength={1200100} spellCheck={false} />
              <button onClick={() => previewBackup(pasteBackup.current?.value || '')}>Проверить копию</button>
            </details>
            <button disabled={!actions.length} onClick={() => show('undo')}>
              <Undo2 />
              Отменить последнее изменение
            </button>
            <button disabled={!actions.length} className="neg" onClick={() => show('reset')}>
              <RotateCcw />
              Вернуть исходный портфель
            </button>
          </div>
        </Modal>
      )}
      {['reset', 'import', 'undo'].includes(modal) && (
        <Modal
          title={
            modal === 'reset'
              ? 'Сбросить изменения?'
              : modal === 'undo'
                ? 'Отменить последнее изменение?'
                : 'Заменить данные портфеля?'
          }
          close={close}
        >
          <p>
            {modal === 'undo'
              ? 'Последняя запись исчезнет из журнала. Позиции и цены вернутся к предыдущему состоянию.'
              : modal === 'reset'
                ? 'Ваши операции и обновления цен будут удалены. Восстановятся 16 позиций и цены на 29 декабря 2026 года.'
                : 'Текущий журнал будет заменён. В резервной копии записей: ' + backup?.length + '.'}
          </p>
          {modal === 'import' && backup && (
            <p>
              После публикации на сайте будут показаны позиции на {ds(calculate(backup).date)}
              <br />
              {Object.keys(calculate(backup).positions).join(', ')}
            </p>
          )}
          <div className="actions">
            <button onClick={close}>Отмена</button>
            <button
              className="danger"
              onClick={() => commit(modal === 'reset' ? [] : modal === 'undo' ? actions.slice(0, -1) : backup!)}
            >
              Подтвердить
            </button>
          </div>
        </Modal>
      )}
      {modal === 'about' && (
        <Modal title="Как рассчитан результат" close={close}>
          <p>
            Старт — $1 000 000 на открытии 11 декабря 2026 года. Входы из IBKR, начальная история закрытий из
            вечернего отчёта по 29 декабря включительно. Для SPY зафиксирована цена $702,85. Для дополнительных
            тикеров использована история Yahoo Finance.
          </p>
          <p>
            ROI равен изменению стоимости позиций и денег относительно стартового капитала. Дивиденды, дробления
            после старта, комиссии, проценты, налоги и стоимость займа не учитываются. Котировки обновляются по
            запросу. Сегодняшнее закрытие из Yahoo доступно после 17:00 Нью-Йорка, возможны задержки.
          </p>
          <p>
            Цена исполнения вводится отдельно от рыночной оценки; дата сделки может быть позднее последнего закрытия. Цена оценки не заменяет цену входа. При продаже учитывается средняя цена входа. Закрытие по
            текущей цене сохраняет общий ROI. Цены за пропущенные дни не восстанавливаются. На графике показаны
            сохранённые наблюдения.
          </p>
          <p>
            Доступный лимит равен капиталу за вычетом абсолютной стоимости всех позиций. Шорты учитываются по
            модулю в структуре. Раздел «Что если» рассчитывает результат при покупке на стартовые доли и удержании
            до даты портфеля. Результат сценария ретроспективный.
          </p>
          <p>Операции влияют только на эту модель. Вечерний отчёт использует сохранённый портфель; брокерский счёт не подключён.</p>
          <button onClick={close}>Понятно</button>
        </Modal>
      )}
      {notification && (
        <div className="toast">
          <CheckCircle2 />
          {notification}
        </div>
      )}
      {problem && (
        <Modal title="Не удалось сохранить" close={() => error('')}>
          <p>{problem}</p>
          <button onClick={() => error('')}>Понятно</button>
        </Modal>
      )}
      {busy && <div className="veil" />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
