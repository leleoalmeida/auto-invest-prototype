/*
 * Mobile Portfolio tab (Figma "Mobile - Portfolio", 390px). Same data as the
 * desktop tables: static Shares / Trackers rows plus the Auto Invest positions
 * computed from the plans. Tap a row to reveal its Sell button (the design
 * shows it as a swipe).
 */
import { useState } from 'react';
import { useActivity } from '../../lib/activity.js';
import { IconButton } from '../../components/ui/ui.jsx';
import { emptyText, shares, trackers } from './PortfolioPage.jsx';
import downloadButton from '../../assets/icons/download-button.svg';
import arrowSmall from '../../assets/icons/arrow-small.svg';
import question from '../../assets/icons/question-blue.svg';
import './portfolioMobile.css';

const n2 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qtyFmt = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 2 });
const abs2 = (n) => n2.format(Math.abs(n));
const tone = (n) => (n > 0 ? 'pos' : n < 0 ? 'neg' : '');

const filters = [
  { value: 'open', label: 'Open positions' },
  { value: 'autoInvest', label: 'Auto Invest' },
];

function Row({ id, name, sub, value, dayPL, dayPLPct, openId, setOpenId, onSell }) {
  const open = openId === id;
  return (
    <div className={`m-pos ${open ? 'is-open' : ''}`}>
      <button type="button" className="m-pos__main" onClick={() => setOpenId(open ? null : id)}>
        <span className="m-pos__left">
          <span className="m-pos__name">{name}</span>
          <span className="subdued">{sub}</span>
        </span>
        <span className="m-pos__right">
          <span className="body-medium">€ {n2.format(value)}</span>
          <span>
            <span className={tone(dayPL)}>
              {dayPL < 0 ? '-' : ''}
              {abs2(dayPL)}
            </span>{' '}
            -{' '}
            <span className={tone(dayPLPct)}>
              ({dayPLPct < 0 ? '-' : ''}
              {abs2(dayPLPct)}%)
            </span>
          </span>
        </span>
      </button>
      <span className="m-pos__actions" aria-hidden={!open}>
        <button type="button" className="tiny-trade tiny-trade--sell" tabIndex={open ? 0 : -1} aria-label={`Sell ${name}`} onClick={onSell}>
          S
        </button>
      </span>
    </div>
  );
}

function Section({ title, head, children }) {
  return (
    <section className="m-pf-section">
      {head ?? <h2 className="m-pf-section__title">{title}</h2>}
      <div className="m-pf-head">
        <span className="m-pf-head__sort">
          <img src={arrowSmall} alt="" width="20" height="20" className="m-pf-head__arrow" />
          Price x <span className="m-pf-head__accent">Qty</span>
        </span>
        <span className="m-pf-head__accent">Day +/-</span>
      </div>
      {children}
    </section>
  );
}

function AutoInvestSection({ title, empty, positions, onViewPlans, onSell, rowProps }) {
  return (
    <Section
      head={
        <div className="m-pf-ai-head">
          <div className="m-pf-ai-head__row">
            <h2 className="body-medium">{title}</h2>
            <button type="button" className="pf-link" onClick={onViewPlans}>
              View all plans
            </button>
          </div>
          <span className="m-pf-ai-head__held">
            Held at flatexDEGIRO Bank SE
            <img src={question} alt="" title="Auto Invest positions are held separately from your other holdings" width="20" height="20" />
          </span>
        </div>
      }
    >
      {positions.length === 0 && <p className="body-small subdued m-pf-empty">{empty}</p>}
      {positions.map((p) => (
        <Row
          key={p.product.id}
          id={`ai-${p.product.id}`}
          name={p.product.name}
          sub={`€ ${n2.format(p.price)} × ${qtyFmt.format(p.qty)}`}
          value={p.value}
          dayPL={p.dayPL}
          dayPLPct={p.dayPLPct}
          onSell={() => onSell(p.product.id)}
          {...rowProps}
        />
      ))}
    </Section>
  );
}

function HoldingsSection({ title, rows, rowProps }) {
  return (
    <Section title={title}>
      {rows.map((r) => (
        <Row key={r.isin} id={r.isin} name={r.name} sub={`${r.exchange} | € ${n2.format(r.price)} × ${r.qty}`} value={r.qty * r.price} dayPL={r.dayPL} dayPLPct={r.dayPLPct} {...rowProps} />
      ))}
    </Section>
  );
}

export default function PortfolioMobile({ onViewPlans, onSell }) {
  const [filter, setFilter] = useState('open');
  const [openId, setOpenId] = useState(null);
  const { positions } = useActivity();
  const rowProps = { openId, setOpenId };
  const aiProps = { onViewPlans, onSell, rowProps };
  const open = filter === 'open';

  return (
    <div className="m-pf">
      <div className="m-pf-filter">
        <div className="filter-select m-pf-filter__select">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Show positions">
            {filters.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <IconButton src={downloadButton} label="Export portfolio" />
      </div>

      {open && <HoldingsSection title="Shares" rows={shares} rowProps={rowProps} />}
      <AutoInvestSection title="Shares via Auto Invest" empty={emptyText.share} positions={positions.filter((p) => p.product.type === 'share')} {...aiProps} />
      {open && <HoldingsSection title="Trackers (ETFs)" rows={trackers} rowProps={rowProps} />}
      <AutoInvestSection title="Trackers (ETFs) via Auto Invest" empty={emptyText.etf} positions={positions.filter((p) => p.product.type !== 'share')} {...aiProps} />
    </div>
  );
}
