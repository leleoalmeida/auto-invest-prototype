/*
 * Mobile Portfolio tab (Figma "Mobile - Portfolio", 390px). Same data as the
 * desktop tables: static Shares / Trackers rows plus the Auto Invest positions
 * computed from the plans. Tap a row to reveal its Sell button (the design
 * shows it as a swipe).
 */
import { useState } from 'react';
import { autoInvestPositions } from '../../lib/positions.js';
import { feeFor, useStore } from '../../state/store.jsx';
import { IconButton } from '../../components/ui/ui.jsx';
import { shares, trackers } from './PortfolioPage.jsx';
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

function Row({ id, name, sub, value, dayPL, dayPLPct, openId, setOpenId }) {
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
        <button type="button" className="tiny-trade tiny-trade--sell" tabIndex={open ? 0 : -1}>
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

export default function PortfolioMobile({ onViewPlans }) {
  const { state } = useStore();
  const [filter, setFilter] = useState('open');
  const [openId, setOpenId] = useState(null);
  const positions = autoInvestPositions(state.plans, { fee: feeFor(state.demo) });
  const rowProps = { openId, setOpenId };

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

      {filter === 'open' && (
        <>
          <Section title="Shares">
            {shares.map((r) => (
              <Row key={r.isin} id={r.isin} name={r.name} sub={`${r.exchange} | € ${n2.format(r.price)} × ${r.qty}`} value={r.qty * r.price} dayPL={r.dayPL} dayPLPct={r.dayPLPct} {...rowProps} />
            ))}
          </Section>
          <Section title="Trackers (ETFs)">
            {trackers.map((r) => (
              <Row key={r.isin} id={r.isin} name={r.name} sub={`${r.exchange} | € ${n2.format(r.price)} × ${r.qty}`} value={r.qty * r.price} dayPL={r.dayPL} dayPLPct={r.dayPLPct} {...rowProps} />
            ))}
          </Section>
        </>
      )}

      <Section
        head={
          <div className="m-pf-ai-head">
            <div className="m-pf-ai-head__row">
              <h2 className="body-medium">Trackers (ETFs) via Auto Invest</h2>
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
        {positions.length === 0 && <p className="body-small subdued m-pf-empty">No Auto Invest positions yet. They appear here after your first plan has invested.</p>}
        {positions.map((p) => (
          <Row
            key={p.product.id}
            id={`ai-${p.product.id}`}
            name={p.product.name}
            sub={`€ ${n2.format(p.price)} × ${qtyFmt.format(p.qty)}`}
            value={p.value}
            dayPL={p.dayPL}
            dayPLPct={p.dayPLPct}
            {...rowProps}
          />
        ))}
      </Section>
    </div>
  );
}
