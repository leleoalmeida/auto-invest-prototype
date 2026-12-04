/*
 * Portfolio → Portfolio tab (Figma: Refined Designs → Portfolio, frame 2745:225327).
 * Regular holdings are static mock rows. The "Trackers (ETFs) via Auto Invest"
 * table is computed from the plans in the store (see lib/activity.js), so it
 * changes when you create, pause or cancel a plan.
 */
import { useState } from 'react';
import { useActivity } from '../../lib/activity.js';
import { IconButton, TypeBadge } from '../../components/ui/ui.jsx';
import { Pagination } from '../autoInvest/AutoInvestPage.jsx';
import downloadButton from '../../assets/icons/download-button.svg';
import more from '../../assets/icons/more.svg';
import note from '../../assets/icons/note.svg';
import list from '../../assets/icons/list.svg';
import statusDot from '../../assets/icons/status-dot.svg';
import question from '../../assets/icons/question.svg';
import questionBlue from '../../assets/icons/question-blue.svg';
import './portfolio.css';

const nl = (digits) => new Intl.NumberFormat('nl-NL', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const n2 = nl(2);
const n3 = nl(3);
const sign = (n) => (n > 0 ? '+' : n < 0 ? '-' : '');
const signed2 = (n) => `${sign(n)}${n2.format(Math.abs(n))}`;
const tone = (n) => (n > 0 ? 'pos' : n < 0 ? 'neg' : '');

/* Static holdings bought outside Auto Invest. Edit freely. */
export const shares = [
  { name: 'ING Group', symbol: 'INGA', isin: 'NL0011821202', exchange: 'EAM', qty: 1, price: 16.152, bep: 15.422, dayPL: 0.09, dayPLPct: 0.54, unrealised: 0.7, unrealisedPct: 4.57, totalPL: -1.64 },
];
export const trackers = [
  { name: 'Vanguard FTSE All-World UCITS ETF USD Dis', symbol: 'VWRL', isin: 'IE00B3RBWM25', exchange: 'EAM', qty: 2, price: 118.42, bep: 112.9, dayPL: 0.18, dayPLPct: 0.54, unrealised: 11.04, unrealisedPct: 4.89, totalPL: 9.04 },
  { name: 'VanEck AEX UCITS ETF', symbol: 'TAEX', isin: 'NL0009272749', exchange: 'EAM', qty: 1, price: 87.4, bep: 89.15, dayPL: 0.08, dayPLPct: 0.09, unrealised: -1.75, unrealisedPct: -1.96, totalPL: -2.75 },
];

/* Empty text for the "via Auto Invest" tables, by product type. */
export const emptyText = {
  share: 'No shares via Auto Invest yet. They appear here after a share plan has invested.',
  etf: 'No ETFs via Auto Invest yet. They appear here after an ETF plan has invested.',
};

const filters = [
  { value: 'all', label: 'All' },
  { value: 'shares', label: 'Shares' },
  { value: 'trackers', label: 'Trackers (ETFs)' },
  { value: 'autoInvest', label: 'Auto Invest' },
];

function Th({ children, info, align = 'right', className = '' }) {
  return (
    <th className={`align-${align} ${className}`}>
      <span className="th">
        {children}
        {info && <img src={questionBlue} alt="" title={info} width="20" height="20" />}
      </span>
    </th>
  );
}

function TinyTrade({ type, onClick }) {
  return (
    <button type="button" className={`tiny-trade tiny-trade--${type}`} aria-label={type === 'buy' ? 'Buy' : 'Sell'} onClick={onClick}>
      {type === 'buy' ? 'B' : 'S'}
    </button>
  );
}

function ProductCell({ name, buy = true, onSell }) {
  return (
    <td className="col-product">
      <span className="pf-product">
        <span className="pf-product__left">
          <span className="pf-product__trade">
            {buy && <TinyTrade type="buy" />}
            <TinyTrade type="sell" onClick={onSell} />
          </span>
          <img src={more} alt="" width="20" height="20" />
          <span className="pf-product__name" title={name}>
            {name}
          </span>
        </span>
        <span className="pf-product__right">
          <span className="pf-icon">
            <img src={note} alt="Notes" width="20" height="20" />
          </span>
          <TypeBadge size={20} />
        </span>
      </span>
    </td>
  );
}

function PositionCells({ row }) {
  return (
    <>
      <td className="align-right">{n2.format(row.qty)}</td>
      <td className="align-right">€ {n3.format(row.price)}</td>
      <td className="align-right">EUR</td>
      <td className="align-right">{n2.format(row.qty * row.price)}</td>
      <td className="align-right">{n3.format(row.bep)}</td>
      <td className={`align-right ${tone(row.dayPL)}`}>{signed2(row.dayPL)}</td>
      <td className={`align-right ${tone(row.dayPLPct)}`}>{signed2(row.dayPLPct)}</td>
      <td className={`align-right ${tone(row.unrealised)}`}>
        {signed2(row.unrealised)} ({sign(row.unrealisedPct)} {n2.format(Math.abs(row.unrealisedPct))})
      </td>
      <td className={`align-right ${tone(row.totalPL)}`}>{signed2(row.totalPL)}</td>
      <td className="align-right">
        <span className="market-status">
          <img src={statusDot} alt="" width="8" height="8" />R
        </span>
      </td>
      <td className="col-list">
        <span className="pf-icon">
          <img src={list} alt="Transactions" width="20" height="20" />
        </span>
      </td>
    </>
  );
}

function TableHead({ idHeader, exchange }) {
  return (
    <thead>
      <tr>
        <Th align="left" className="col-product">
          Product
        </Th>
        <Th align="left">{idHeader}</Th>
        {exchange && <Th align="left">Exc.</Th>}
        <Th>Qty</Th>
        <Th>Price</Th>
        <Th>Curr.</Th>
        <Th>Value</Th>
        <Th info="Break-even price">BEP</Th>
        <Th>P/L €</Th>
        <Th>P/L %</Th>
        <Th info="Profit or loss if you sold now">Unrealised P/L €</Th>
        <Th info="Realised and unrealised profit or loss, after costs">Total P/L €</Th>
        <Th info="Market status: R = regular trading hours" />
        <th aria-label="Transactions" />
      </tr>
    </thead>
  );
}

function HoldingsTable({ title, rows }) {
  return (
    <section className="pf-section">
      <h2 className="pf-section__title">{title}</h2>
      <div className="pf-table-wrap">
        <table className="pf-table">
          <TableHead idHeader="Symbol | ISIN" exchange />
          <tbody>
            {rows.map((row) => (
              <tr key={row.isin}>
                <ProductCell name={row.name} />
                <td>
                  {row.symbol} | {row.isin}
                </td>
                <td>{row.exchange}</td>
                <PositionCells row={row} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination />
    </section>
  );
}

function AutoInvestTable({ title, empty, positions, onViewPlans, onSell }) {
  return (
    <section className="pf-section">
      <div className="pf-section__head">
        <h3 className="h4">{title}</h3>
        <button type="button" className="pf-link" onClick={onViewPlans}>
          View all plans
        </button>
        <span className="pf-section__held">
          Held at flatexDEGIRO Bank SE
          <img src={question} alt="" title="Auto Invest positions are held separately from your other holdings" width="20" height="20" />
        </span>
      </div>
      <div className="pf-table-wrap">
        <table className="pf-table">
          <TableHead idHeader="ISIN" />
          <tbody>
            {positions.length === 0 && (
              <tr>
                <td colSpan={13} className="pf-empty">
                  {empty}
                </td>
              </tr>
            )}
            {positions.map((row) => (
              <tr key={row.product.id}>
                <ProductCell name={row.product.name} buy={false} onSell={() => onSell(row.product.id)} />
                <td>{row.product.isin}</td>
                <PositionCells row={row} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination />
    </section>
  );
}

export default function PortfolioPage({ onViewPlans, onSell }) {
  const [filter, setFilter] = useState('all');
  const { positions } = useActivity();
  const sharePositions = positions.filter((p) => p.product.type === 'share');
  const etfPositions = positions.filter((p) => p.product.type !== 'share');
  const show = (key) => filter === 'all' || filter === key;

  return (
    <div className="ai-page">
      <div className="ai-page__inner">
        <header className="pf-header">
          <h1 className="ai-title pf-title">Portfolio</h1>
          <div className="pf-filters">
            <div className="filter-select pf-filter">
              <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Show products">
                {filters.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <IconButton src={downloadButton} label="Export portfolio" />
          </div>
        </header>

        {show('shares') && <HoldingsTable title="Shares" rows={shares} />}
        {(show('shares') || filter === 'autoInvest') && (
          <AutoInvestTable title="Shares via Auto Invest" empty={emptyText.share} positions={sharePositions} onViewPlans={onViewPlans} onSell={onSell} />
        )}
        {show('trackers') && <HoldingsTable title="Trackers (ETFs)" rows={trackers} />}
        {(show('trackers') || filter === 'autoInvest') && (
          <AutoInvestTable title="Trackers (ETFs) via Auto Invest" empty={emptyText.etf} positions={etfPositions} onViewPlans={onViewPlans} onSell={onSell} />
        )}
      </div>
    </div>
  );
}
