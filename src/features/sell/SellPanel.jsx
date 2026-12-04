/*
 * Sell an Auto Invest position (Figma: "Sell Flow - Portfolio",
 * "Desktop - Order panel - SELL triggered from Auto-invest position").
 *
 * Steps: Place order (choose fractional / round number, quantity) → Check order → done.
 * A fractional sell is placed once per trading day, so it stays an outstanding
 * order until the next day. A round-number sell executes at once.
 * The sell is stored in the store (state.sells); lib/activity.js turns it into
 * orders, transactions and a smaller position.
 */
import { useState } from 'react';
import { money, toISO, today } from '../../lib/format.js';
import { useActivity } from '../../lib/activity.js';
import { useIsMobile } from '../../lib/useIsMobile.js';
import { feeFor, useStore } from '../../state/store.jsx';
import { Button, TypeBadge } from '../../components/ui/ui.jsx';
import { MobileNavBar } from '../../components/shell/MobileShell.jsx';
import { PanelHeader } from '../setup/SetupPanel.jsx';
import fractionalOn from '../../assets/icons/sell-fractional-on.svg';
import fractionalOff from '../../assets/icons/sell-fractional-off.svg';
import roundOn from '../../assets/icons/sell-round-on.svg';
import roundOff from '../../assets/icons/sell-round-off.svg';
import questionBlue from '../../assets/icons/question-blue.svg';
import statusDot from '../../assets/icons/status-dot.svg';
import chevronDown from '../../assets/icons/chevron-down.svg';
import more from '../../assets/icons/more.svg';
import './sell.css';
import SidePanel from '../../components/shell/SidePanel.jsx';

const qty6 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 6, maximumFractionDigits: 6 });
const n3 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const n2 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatQty = (q, type = 'fractional') => (type === 'round' ? String(q) : qty6.format(q));

const options = [
  {
    value: 'fractional',
    title: 'Sell a fractional quantity',
    text: 'Placed once per trading day as a market order. Your full fraction, with or without whole numbers.',
    tip: 'Sells any quantity, including fractions, together with other clients’ orders once per trading day.',
    on: fractionalOn,
    off: fractionalOff,
  },
  {
    value: 'round',
    title: 'Sell a round number',
    text: 'Placed immediately during market hours. Whole numbers only.',
    tip: 'Sells whole units straight away on Tradegate during market hours.',
    on: roundOn,
    off: roundOff,
  },
];

const venueFor = (type) => (type === 'round' ? 'Tradegate AG' : 'Societe Generale OTC');

/** Product block at the top of order panels (venue, name, price). Also used by Orders / Transactions details. */
export function ProductHeader({ product, venue }) {
  return (
    <div className="order-product">
      <div className="order-product__top">
        <span className="order-product__venue">
          {venue && <span className="subdued">{venue} |</span>}
          <img src={statusDot} alt="" width="8" height="8" />
          <span className="subdued">R</span>
          <img src={chevronDown} alt="" width="20" height="20" />
        </span>
        <img src={more} alt="" width="20" height="20" />
      </div>
      <div className="order-product__name">
        <span className="order-product__logo" aria-hidden="true">
          {product.name.slice(0, 1)}
        </span>
        <span className="h4">{product.name}</span>
        <TypeBadge />
      </div>
      <p className="body-small">
        € {n3.format(product.price)}{' '}
        <span className={product.change < 0 ? 'neg' : 'pos'}>
          {product.change < 0 ? '' : '+'}
          {n2.format(product.change)}({product.changePct < 0 ? '' : '+'}
          {n2.format(product.changePct)}%)
        </span>
      </p>
    </div>
  );
}

function parseQty(text) {
  if (!text) return 0;
  const n = Number(text.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function OptionCard({ option, selected, disabled, onSelect }) {
  return (
    <div
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      aria-label={option.title}
      tabIndex={disabled ? -1 : 0}
      className={`select-item ${selected ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
      onClick={() => !disabled && onSelect()}
      onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !disabled && (e.preventDefault(), onSelect())}
    >
      <img src={selected ? option.on : option.off} alt="" width="24" height="24" />
      <span className="select-item__text">
        <span className="body-medium">{option.title}</span>
        <span className="subdued">{option.text}</span>
      </span>
      <img src={questionBlue} alt="" title={option.tip} width="20" height="20" className="select-item__tip" />
    </div>
  );
}

function OrderForm({ position, draft, setDraft, onNext }) {
  const { type, duration, orderType, text } = draft;
  const available = position.available;
  const maxWhole = Math.floor(available + 1e-9);
  // MAX shows the quantity rounded to 6 decimals, so allow for that rounding
  const typed = parseQty(text);
  const qty = Math.abs(typed - available) < 5e-7 ? available : typed;
  const tooMuch = qty > available;
  const notWhole = type === 'round' && qty > 0 && !Number.isInteger(qty);
  const error = tooMuch ? `You can sell up to ${formatQty(type === 'round' ? maxWhole : available, type)}` : notWhole ? 'Enter a whole number' : null;
  const valid = type && qty > 0 && !error;
  const set = (changes) => setDraft((d) => ({ ...d, ...changes }));

  return (
    <div className="sell-block">
      <ProductHeader product={position.product} venue={type === 'round' ? 'INN1 • TRADEGATE' : null} />
      <div className="sell-field">
        <p className="body-small subdued" id="sell-option-label">
          Choose an option
        </p>
        <div className="select-items" role="radiogroup" aria-labelledby="sell-option-label">
          {options.map((o) => (
            <OptionCard
              key={o.value}
              option={o}
              selected={type === o.value}
              disabled={o.value === 'round' && maxWhole < 1}
              onSelect={() => set({ type: o.value, text: '' })}
            />
          ))}
        </div>
        {maxWhole < 1 && <p className="body-small subdued">You hold less than 1 unit, so you can only sell a fractional quantity.</p>}
      </div>

      {type === 'round' && (
        <div className="sell-row">
          <label className="sell-field">
            <span className="body-small subdued">Duration</span>
            <span className="filter-select sell-select">
              <select value={duration} onChange={(e) => set({ duration: e.target.value })}>
                <option>Day order</option>
                <option>GTC</option>
              </select>
            </span>
          </label>
          <label className="sell-field">
            <span className="body-small subdued">Order type</span>
            <span className="filter-select sell-select">
              <select value={orderType} onChange={(e) => set({ orderType: e.target.value })}>
                <option>Market</option>
              </select>
            </span>
          </label>
        </div>
      )}

      {type && (
        <div className="sell-field">
          <label className="body-small subdued" htmlFor="sell-qty">
            Quantity
          </label>
          <div className={`qty-input ${error ? 'is-error' : ''}`}>
            <input
              id="sell-qty"
              autoFocus
              inputMode={type === 'round' ? 'numeric' : 'decimal'}
              placeholder="Quantity"
              value={text}
              onChange={(e) => set({ text: e.target.value.replace(type === 'round' ? /[^\d]/g : /[^\d,]/g, '') })}
              onKeyDown={(e) => e.key === 'Enter' && valid && onNext(qty)}
            />
            <button
              type="button"
              className="qty-input__max label-large"
              onClick={() => set({ text: type === 'round' ? String(maxWhole) : qty6.format(available).replace(/\./g, '') })}
            >
              MAX
            </button>
          </div>
          <p className="body-small sell-available">
            {error ? (
              <span className="error-text">{error}</span>
            ) : (
              <>
                <span className="subdued">Available:</span> {formatQty(type === 'round' ? maxWhole : available, type)}
              </>
            )}
          </p>
        </div>
      )}

      <Button full disabled={!valid} onClick={() => onNext(qty)}>
        Place order
      </Button>
    </div>
  );
}

function CheckOrder({ position, draft, qty, onCancel, onConfirm }) {
  const { state } = useStore();
  const rows = [
    ['Quantity', <><span className="neg">Sell</span> {formatQty(qty, draft.type)}</>],
    ['Order Type', 'Market'],
    ['Duration', draft.type === 'round' ? draft.duration : 'GTC'],
    ['Execution venue', venueFor(draft.type)],
  ];
  return (
    <div className="sell-block">
      <ProductHeader product={position.product} />
      <dl className="detail-rows">
        {rows.map(([k, v]) => (
          <div key={k} className="detail-row">
            <dt className="subdued">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <hr className="divider" />
      <dl className="detail-rows">
        <div className="detail-row">
          <dt className="subdued">Estimated DEGIRO fees</dt>
          <dd>{money(feeFor(state.demo))}</dd>
        </div>
      </dl>
      <div className="sell-links">
        <span className="link">Download the Costs and Charges Report</span>
        <span className="link">See the Fee Schedule document</span>
      </div>
      <div className="sell-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={onConfirm}>Confirm</Button>
      </div>
    </div>
  );
}

export default function SellPanel({ productId, onClose, onDone }) {
  const { dispatch } = useStore();
  const { positions } = useActivity();
  const isMobile = useIsMobile();
  const position = positions.find((p) => p.product.id === productId);
  const [draft, setDraft] = useState({ type: null, duration: 'Day order', orderType: 'Market', text: '' });
  const [qty, setQty] = useState(null); // set → Check order step

  if (!position) return null;

  const confirm = () => {
    const placedOn = toISO(today());
    dispatch({ type: 'placeSell', sell: { id: `S${Date.now()}`, productId, qty, type: draft.type, placedOn, time: new Date().toTimeString().slice(0, 8) } });
    const what = `${formatQty(qty, draft.type)} ${position.product.name}`;
    onDone({
      title: draft.type === 'round' ? 'Order executed' : 'Order placed',
      text:
        draft.type === 'round'
          ? `You sold ${what}. You can find it under Inbox → Transactions.`
          : `Your order to sell ${what} will be executed on the next trading day. You can follow it under Inbox → Orders.`,
    });
  };

  const title = qty === null ? 'Place order' : 'Check order';
  return (
    <SidePanel label={title}>
      {isMobile ? <MobileNavBar onBack={qty === null ? onClose : () => setQty(null)} /> : <PanelHeader title={title} onClose={onClose} />}
      <div className="side-panel__scroll">
        {qty === null ? (
          <OrderForm position={position} draft={draft} setDraft={setDraft} onNext={setQty} />
        ) : (
          <CheckOrder position={position} draft={draft} qty={qty} onCancel={() => setQty(null)} onConfirm={confirm} />
        )}
      </div>
    </SidePanel>
  );
}
