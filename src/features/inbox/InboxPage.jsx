/*
 * Inbox (Figma: "Push notifications + Inbox messages + Email", "Orders - Outstanding",
 * "Orders - History", "Transactions"). Tabs: Messages, Orders, Transactions
 * (the other tabs are placeholders). All rows come from lib/activity.js.
 *
 * Desktop and mobile share the data and the detail panels; only the list
 * layout differs (tables on desktop, lists on mobile).
 */
import { useState } from 'react';
import { dateShort, dateTime, money } from '../../lib/format.js';
import { daysUntil, messageTitle, useActivity } from '../../lib/activity.js';
import { useIsMobile } from '../../lib/useIsMobile.js';
import { useStore } from '../../state/store.jsx';
import { IconButton, MenuButton, TypeBadge } from '../../components/ui/ui.jsx';
import { PortfolioTabs } from '../../components/shell/Shell.jsx';
import { MobileNavBar } from '../../components/shell/MobileShell.jsx';
import { PanelHeader } from '../setup/SetupPanel.jsx';
import { ConfirmModal } from '../autoInvest/PlanActions.jsx';
import { ProductHeader, formatQty } from '../sell/SellPanel.jsx';
import downloadButton from '../../assets/icons/download-button.svg';
import penDisabled from '../../assets/icons/order-pen-disabled.svg';
import bin from '../../assets/icons/order-bin.svg';
import more from '../../assets/icons/more.svg';
import list from '../../assets/icons/list.svg';
import recurring from '../../assets/icons/recurring-grey.svg';
import magnifyingGlass from '../../assets/icons/magnifying-glass.svg';
import '../portfolio/portfolio.css';
import '../sell/sell.css';
import './inbox.css';

const n2 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n3 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const CUT_OFF = 'Deleting this order is not possible since the cut-off time has passed.';

/* Shared bits ------------------------------------------------------------ */

function Action({ order }) {
  if (order.kind === 'sell') return <span className="neg">Sell</span>;
  return (
    <span className="ib-action">
      <span className="pos">Buy</span>
      <img src={recurring} alt="Auto Invest" title="Auto Invest order" width="20" height="20" />
    </span>
  );
}

const exchangeOf = (order) => (order.kind === 'sell' && order.type === 'round' ? 'TDG' : 'SCG');
const venueOf = (order) => (exchangeOf(order) === 'TDG' ? 'XGAT' : 'XSGA');
const orderValue = (o) => (o.kind === 'buy' ? o.amount : o.qty * o.price);
const feeCell = (fee) => money(fee ? -fee : 0); // fees show as negative amounts, but never as -0,00

function useOrderActions({ onEditPlan, onSell }) {
  const { dispatch } = useStore();
  const { positions } = useActivity();
  const [toDelete, setToDelete] = useState(null);

  const canDelete = (o) => o.status === 'outstanding' && daysUntil(o.date) > 1;
  const menuFor = (o) =>
    [
      o.kind === 'buy' && { label: 'Edit plan', onSelect: () => onEditPlan(o.plan) },
      positions.some((p) => p.product.id === o.product.id) && { label: 'Sell', onSelect: () => onSell(o.product.id) },
    ].filter(Boolean);

  const modal = toDelete && (
    <ConfirmModal
      title="Delete this order?"
      text={
        toDelete.kind === 'buy'
          ? `Your ${money(toDelete.amount)} Auto Invest order for “${toDelete.product.name}” on ${dateShort(toDelete.date)} won’t be placed. Your plan carries on with its next execution.`
          : `Your order to sell ${formatQty(toDelete.qty)} “${toDelete.product.name}” will be deleted.`
      }
      cancelLabel="Keep order"
      confirmLabel="Delete order"
      onCancel={() => setToDelete(null)}
      onConfirm={() => {
        if (toDelete.kind === 'buy') dispatch({ type: 'skipExecution', id: toDelete.plan.id, date: toDelete.date });
        else dispatch({ type: 'deleteSell', id: toDelete.id });
        setToDelete(null);
      }}
    />
  );
  return { canDelete, menuFor, askDelete: setToDelete, modal };
}

function Segmented({ value, options, onChange }) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? 'is-active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Search({ value, onChange, placeholder }) {
  return (
    <label className="ib-search">
      <img src={magnifyingGlass} alt="" width="20" height="20" />
      <input className="body-regular" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

const matches = (o, q) => !q || `${o.product.name} ${o.product.isin}`.toLowerCase().includes(q.toLowerCase());

/* Detail panels ---------------------------------------------------------- */

function DetailPanel({ title, onClose, children }) {
  const isMobile = useIsMobile();
  return (
    <>
      {!isMobile && <div className="side-panel-scrim" onClick={onClose} />}
      <aside className="side-panel" aria-label={title}>
        {isMobile ? <MobileNavBar onBack={onClose} /> : <PanelHeader title={title} onClose={onClose} />}
        <div className="side-panel__scroll">
          <div className="sell-block">{children}</div>
        </div>
      </aside>
    </>
  );
}

function Rows({ rows }) {
  return (
    <dl className="detail-rows">
      {rows.filter(Boolean).map(([k, v]) => (
        <div key={k} className="detail-row">
          <dt className="subdued">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const statusLabel = { outstanding: 'Outstanding', executed: 'Executed', failed: 'Not executed: not enough funds' };

function OrderPanel({ order, onClose }) {
  const buy = order.kind === 'buy';
  return (
    <DetailPanel title="Order information" onClose={onClose}>
      <ProductHeader product={order.product} venue={exchangeOf(order) === 'TDG' ? 'INN1 • Tradegate AG' : 'Societe Generale OTC'} />
      <Rows
        rows={[
          ['Date', dateTime(order.date, order.time)],
          ['Order ID', order.id.replace(/^S/, '')],
          buy && ['Plan ID', order.plan.id],
          ['Action', <Action key="a" order={order} />],
          ['Order Type', 'Market'],
          ['Order Duration', buy ? 'GTC' : order.type === 'round' ? 'Day order' : 'GTC'],
          !buy && ['Qty', <span key="q"><span className="neg">Sell</span> {formatQty(order.qty, order.type)}</span>],
          ['Value', money(orderValue(order))],
          ['Status', statusLabel[order.status]],
        ]}
      />
    </DetailPanel>
  );
}

function TransactionPanel({ tx, onClose }) {
  const value = orderValue(tx);
  const total = tx.kind === 'buy' ? -(value + tx.fee) : value - tx.fee;
  return (
    <DetailPanel title="Transaction details" onClose={onClose}>
      <ProductHeader product={tx.product} venue={exchangeOf(tx) === 'TDG' ? 'INN1 • Tradegate AG' : 'Societe Generale OTC'} />
      <Rows
        rows={[
          ['Date', dateTime(tx.date, tx.time)],
          ['Transaction ID', tx.id.replace(/^S/, '')],
          ['Action', <Action key="a" order={tx} />],
          ['Execution venue', exchangeOf(tx)],
          ['Qty', formatQty(tx.qty, tx.type)],
          ['Price', `€ ${n3.format(tx.price)}`],
          ['Local value', money(value)],
          ['Value', money(value)],
          ['Exchange Rate', '-'],
        ]}
      />
      <hr className="divider" />
      <Rows
        rows={[
          ['AutoFX Fee', money(0)],
          ['Transaction and/or third party fees', feeCell(tx.fee)],
          ['Total fee', feeCell(tx.fee)],
        ]}
      />
      <hr className="divider" />
      <Rows rows={[['Total', money(total)]]} />
      <hr className="divider" />
      <Rows
        rows={[
          ['Counterparty', 'MK'],
          ['Reporting firm', '2344555D6KUBG4K52'],
        ]}
      />
    </DetailPanel>
  );
}

/* Messages --------------------------------------------------------------- */

function MessageBody({ m, onGoToAutoInvest }) {
  const link = (label, onClick) => (
    <button type="button" className="link ib-inline-link" onClick={onClick}>
      {label}
    </button>
  );
  if (m.type === 'reminder') {
    const total = m.orders.reduce((s, o) => s + o.amount, 0);
    return (
      <>
        <p>
          Your next Auto Invest orders are scheduled for {dateShort(m.runDate)}. If that date falls on a non-trading day, your order will be processed on the
          next trading day.
        </p>
        <table className="ib-msg-table">
          <thead>
            <tr>
              <th>
                Product Name
                <br />
                ISIN
              </th>
              <th>Plan ID</th>
              <th className="align-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {m.orders.map((o) => (
              <tr key={o.id}>
                <td>
                  {o.product.name}
                  <br />
                  {o.product.isin}
                </td>
                <td>{o.plan.id}</td>
                <td className="align-right">{money(o.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>Total</td>
              <td className="align-right">{money(total)}</td>
            </tr>
          </tfoot>
        </table>
        <p>If there isn’t enough funds, your orders for that date might not go through.</p>
        <p>We cancel a plan after 3 orders in a row don’t go through because there isn’t enough funds in your account.</p>
      </>
    );
  }
  if (m.type === 'failed') {
    return (
      <>
        <p>
          Your <strong>{money(m.order.amount)}</strong> order for <strong>{m.order.product.name}</strong> didn’t go through on {dateShort(m.date)}.
        </p>
        {m.nextDate && (
          <p>
            Make sure to {link('deposit funds')} before your next scheduled order on {dateShort(m.nextDate)}.
          </p>
        )}
        <p>We cancel a plan after 3 orders in a row don’t go through because there isn’t enough funds in your account.</p>
      </>
    );
  }
  if (m.type === 'cancelled') {
    return (
      <>
        <p>
          We’ve cancelled your Auto Invest plan for <strong>{m.product.name}</strong>.
        </p>
        <p>
          No more orders will be placed for this plan. Cancelling the plan doesn’t change the positions you already hold in your portfolio.{' '}
          {link('Learn more about plan cancellations.')}
        </p>
        <p>You can set up a new plan by going to your {link('Auto Invest page', onGoToAutoInvest)}.</p>
      </>
    );
  }
  return (
    <>
      <p>
        Your last order for <strong>{m.product.name}</strong> is scheduled on {dateShort(m.plan.lastExecution)}.
      </p>
      <p>After that, we won’t place any more orders for this plan.</p>
      <p>Your existing position isn’t affected and is kept in your portfolio.</p>
      <p>You can change the end date of the plan before the last order is executed by going to your {link('Auto Invest page', onGoToAutoInvest)}.</p>
    </>
  );
}

function MessageDetail({ m, onGoToAutoInvest }) {
  return (
    <article className="ib-msg">
      <div className="ib-msg__head">
        <h2 className="ib-msg__title">{messageTitle(m)}</h2>
        <IconButton src={downloadButton} label="Download message" />
      </div>
      <div className="ib-msg__body">
        <MessageBody m={m} onGoToAutoInvest={onGoToAutoInvest} />
      </div>
    </article>
  );
}

function Messages({ onGoToAutoInvest }) {
  const { state, dispatch } = useStore();
  const { messages } = useActivity();
  const isMobile = useIsMobile();
  const [openId, setOpenId] = useState(isMobile ? null : messages[0]?.id);
  const open = messages.find((m) => m.id === openId) ?? (isMobile ? null : messages[0]);
  const select = (id) => {
    setOpenId(id);
    dispatch({ type: 'markRead', id });
  };

  if (!messages.length) {
    return <p className="body-regular subdued ib-empty">No messages yet. Auto Invest reminders and alerts appear here.</p>;
  }

  const listView = (
    <ul className="ib-msg-list">
      {messages.map((m) => {
        const unread = !state.readMessages.includes(m.id);
        return (
          <li key={m.id}>
            <button type="button" className={`ib-msg-item ${open?.id === m.id && !isMobile ? 'is-active' : ''} ${unread ? 'is-unread' : ''}`} onClick={() => select(m.id)}>
              <span className="ib-msg-item__dot" aria-label={unread ? 'Unread' : undefined} />
              <span className="ib-msg-item__text">
                <span className="ib-msg-item__title">{messageTitle(m)}</span>
                <span className="body-small subdued">{dateShort(m.date)}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  if (isMobile) {
    return (
      <>
        {listView}
        {open && (
          <div className="m-page">
            <MobileNavBar onBack={() => setOpenId(null)} />
            <MessageDetail m={open} onGoToAutoInvest={onGoToAutoInvest} />
          </div>
        )}
      </>
    );
  }
  return (
    <div className="ib-messages">
      {listView}
      {open && <MessageDetail m={open} onGoToAutoInvest={onGoToAutoInvest} />}
    </div>
  );
}

/* Orders ----------------------------------------------------------------- */

function OrdersTable({ rows, view, actions, onOpen }) {
  return (
    <div className="pf-table-wrap">
      <table className="pf-table ib-table">
        <thead>
          <tr>
            <th className="align-left col-product">Product</th>
            <th className="align-left">Date</th>
            <th className="align-left">Symbol | ISIN</th>
            <th className="align-left">Exc.</th>
            <th className="align-left">Action</th>
            <th className="align-right">Qty</th>
            <th className="align-right">Limit</th>
            <th className="align-right">Stop Price</th>
            <th className="align-right">Value</th>
            {view === 'outstanding' ? (
              <>
                <th className="align-right">Outstanding</th>
                <th className="align-right">Executed</th>
              </>
            ) : (
              <th className="align-left">Status</th>
            )}
            <th className="col-list">
              <img src={list} alt="" width="20" height="20" />
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={13} className="pf-empty">
                {view === 'outstanding' ? 'No outstanding orders.' : 'No orders yet.'}
              </td>
            </tr>
          )}
          {rows.map((o) => {
            const deletable = actions.canDelete(o);
            const buy = o.kind === 'buy';
            return (
              <tr key={o.id}>
                <td className="col-product">
                  <span className="pf-product">
                    <span className="pf-product__left">
                      {view === 'outstanding' && (
                        <>
                          <img src={penDisabled} alt="" title="Auto Invest and fractional orders can’t be edited" width="20" height="20" />
                          <button
                            type="button"
                            className={`ib-icon-btn ${deletable ? '' : 'is-disabled'}`}
                            aria-label="Delete order"
                            title={deletable ? 'Delete order' : CUT_OFF}
                            onClick={() => deletable && actions.askDelete(o)}
                          >
                            <img src={bin} alt="" width="20" height="20" />
                          </button>
                        </>
                      )}
                      <MenuButton trigger={more} label={`Actions for ${o.product.name}`} items={actions.menuFor(o)} />
                      <span className="pf-product__name ib-product-name" title={o.product.name}>
                        {o.product.name}
                      </span>
                    </span>
                    <span className="pf-product__right">
                      <TypeBadge size={20} />
                    </span>
                  </span>
                </td>
                <td className="subdued">{dateTime(o.date, o.time)}</td>
                <td>{o.product.isin}</td>
                <td>{exchangeOf(o)}</td>
                <td>
                  <Action order={o} />
                </td>
                <td className="align-right">{buy ? (o.qty ? formatQty(o.qty) : '-') : formatQty(o.qty, o.type)}</td>
                <td className="align-right">€ -</td>
                <td className="align-right">€ -</td>
                <td className="align-right">{n2.format(orderValue(o))}</td>
                {view === 'outstanding' ? (
                  <>
                    <td className="align-right">{buy ? '-' : formatQty(o.qty, o.type)}</td>
                    <td className="align-right">{buy ? '-' : '0'}</td>
                  </>
                ) : (
                  <td className={o.status === 'failed' ? 'neg' : ''}>{o.status === 'failed' ? 'Not executed' : 'Executed'}</td>
                )}
                <td className="col-list">
                  <button type="button" className="ib-icon-btn" aria-label="Order information" onClick={() => onOpen(o)}>
                    <img src={list} alt="" width="20" height="20" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MobileOrderList({ rows, empty, onOpen, renderRight }) {
  if (!rows.length) return <p className="body-regular subdued ib-empty">{empty}</p>;
  return (
    <ul className="ib-m-list">
      {rows.map((o) => (
        <li key={o.id}>
          <button type="button" className="ib-m-row" onClick={() => onOpen(o)}>
            <span className="ib-m-row__left">
              <span className="ib-m-row__name">{o.product.name}</span>
              <span className="ib-m-row__meta">
                <Action order={o} />
                <span className="subdued">{dateShort(o.date)}</span>
              </span>
            </span>
            <span className="ib-m-row__right">{renderRight(o)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Orders({ onEditPlan, onSell }) {
  const { outstanding, history } = useActivity();
  const isMobile = useIsMobile();
  const [view, setView] = useState('outstanding');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);
  const actions = useOrderActions({ onEditPlan, onSell });
  const rows = (view === 'outstanding' ? outstanding : history).filter((o) => matches(o, query));

  return (
    <div className="ib-section">
      <div className="ib-section__head">
        {!isMobile && <h1 className="ai-title">Orders</h1>}
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'outstanding', label: 'Outstanding' },
            { value: 'history', label: 'History' },
          ]}
        />
      </div>
      <Search value={query} onChange={setQuery} placeholder="Search for an order" />
      {isMobile ? (
        <MobileOrderList
          rows={rows}
          empty={view === 'outstanding' ? 'No outstanding orders.' : 'No orders yet.'}
          onOpen={setOpen}
          renderRight={(o) => (
            <>
              <span className="body-medium">{money(orderValue(o))}</span>
              <span className={`body-small ${o.status === 'failed' ? 'neg' : 'subdued'}`}>
                {o.status === 'failed' ? 'Not executed' : o.kind === 'sell' ? formatQty(o.qty, o.type) : o.status === 'executed' ? 'Executed' : 'Auto Invest'}
              </span>
            </>
          )}
        />
      ) : (
        <OrdersTable rows={rows} view={view} actions={actions} onOpen={setOpen} />
      )}
      {open && <OrderPanel order={open} onClose={() => setOpen(null)} />}
      {actions.modal}
    </div>
  );
}

/* Transactions ----------------------------------------------------------- */

const periods = [
  { value: 7, label: 'Last 7 days' },
  { value: 31, label: 'Last month' },
  { value: 92, label: 'Last 3 months' },
  { value: 0, label: 'All' },
];

function Transactions() {
  const { transactions } = useActivity();
  const isMobile = useIsMobile();
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState(92);
  const [open, setOpen] = useState(null);
  const rows = transactions.filter((t) => matches(t, query) && (!period || -daysUntil(t.date) <= period));
  const total = (t) => (t.kind === 'buy' ? -(orderValue(t) + t.fee) : orderValue(t) - t.fee);

  return (
    <div className="ib-section">
      {!isMobile && <h1 className="ai-title">Transactions</h1>}
      <Search value={query} onChange={setQuery} placeholder="Search for a transaction" />
      <div className="ib-periods">
        {periods.map((p) => (
          <button key={p.value} type="button" className={`ib-period ${period === p.value ? 'is-active' : ''}`} onClick={() => setPeriod(p.value)}>
            {p.label}
          </button>
        ))}
      </div>
      {isMobile ? (
        <MobileOrderList
          rows={rows}
          empty="No transactions in this period."
          onOpen={setOpen}
          renderRight={(t) => (
            <>
              <span className="body-medium">{money(total(t))}</span>
              <span className="body-small subdued">
                {formatQty(t.qty, t.type)} × € {n3.format(t.price)}
              </span>
            </>
          )}
        />
      ) : (
        <div className="pf-table-wrap">
          <table className="pf-table ib-table">
            <thead>
              <tr>
                <th className="align-left col-product">Product</th>
                <th className="align-left">Date</th>
                <th className="align-left">Symbol | ISIN</th>
                <th className="align-left">Exch.</th>
                <th className="align-left">Venue</th>
                <th className="align-left">Action</th>
                <th className="align-right">Qty</th>
                <th className="align-right">Price</th>
                <th className="align-right">Loc. Value</th>
                <th className="align-right">Value</th>
                <th className="align-right">Exch. Rate</th>
                <th className="align-right">AutoFX Fee</th>
                <th className="align-right">Fees</th>
                <th className="align-right">Total</th>
                <th className="col-list">
                  <img src={list} alt="" width="20" height="20" />
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={15} className="pf-empty">
                    No transactions in this period. Move the clock forward in the Demo panel to let plans execute.
                  </td>
                </tr>
              )}
              {rows.map((t) => (
                <tr key={t.id}>
                  <td className="col-product">
                    <span className="pf-product">
                      <span className="pf-product__left">
                        <span className="pf-product__trade">
                          <span className="tiny-trade tiny-trade--buy">B</span>
                          <span className="tiny-trade tiny-trade--sell">S</span>
                        </span>
                        <span className="pf-product__name ib-product-name" title={t.product.name}>
                          {t.product.name}
                        </span>
                      </span>
                      <span className="pf-product__right">
                        <TypeBadge size={20} />
                      </span>
                    </span>
                  </td>
                  <td className="subdued">{dateTime(t.date, t.time)}</td>
                  <td>{t.product.isin}</td>
                  <td>{exchangeOf(t)}</td>
                  <td>{venueOf(t)}</td>
                  <td>
                    <Action order={t} />
                  </td>
                  <td className="align-right">{formatQty(t.qty, t.type)}</td>
                  <td className="align-right">€ {n3.format(t.price)}</td>
                  <td className="align-right">{money(orderValue(t))}</td>
                  <td className="align-right">{money(orderValue(t))}</td>
                  <td className="align-right">-</td>
                  <td className="align-right">-</td>
                  <td className="align-right">{feeCell(t.fee)}</td>
                  <td className="align-right">{money(total(t))}</td>
                  <td className="col-list">
                    <button type="button" className="ib-icon-btn" aria-label="Transaction details" onClick={() => setOpen(t)}>
                      <img src={list} alt="" width="20" height="20" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && <TransactionPanel tx={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* Page ------------------------------------------------------------------- */

export function useUnreadCount() {
  const { state } = useStore();
  const { messages } = useActivity();
  return messages.filter((m) => !state.readMessages.includes(m.id)).length;
}

export default function InboxPage({ tab, onTab, onEditPlan, onSell, onGoToAutoInvest }) {
  const isMobile = useIsMobile();
  const unread = useUnreadCount();
  const tabs = [
    { id: 'messages', label: 'Messages', badge: unread },
    { id: 'orders', label: 'Orders' },
    { id: 'transactions', label: 'Transactions' },
    ...(isMobile
      ? [{ id: 'corporate', label: 'Corporate Actions' }]
      : [
          { id: 'statement', label: 'Account statement' },
          { id: 'depreciation', label: 'Portfolio depreciation' },
          { id: 'documents', label: 'Documents' },
        ]),
  ];
  const known = ['messages', 'orders', 'transactions'].includes(tab);

  return (
    <>
      <PortfolioTabs tabs={tabs} active={tab} onChange={onTab} />
      <div className="ai-page ib-page">
        <div className="ai-page__inner">
          {tab === 'messages' && <Messages onGoToAutoInvest={onGoToAutoInvest} />}
          {tab === 'orders' && <Orders onEditPlan={onEditPlan} onSell={onSell} />}
          {tab === 'transactions' && <Transactions />}
          {!known && <p className="body-regular subdued ib-empty">Not part of this prototype.</p>}
        </div>
      </div>
    </>
  );
}
