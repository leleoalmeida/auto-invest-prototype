/*
 * Portfolio → Auto Invest tab (Figma: "Manage your plan", Desktop - Savings Plans).
 * Shows a summary, active and inactive plans, or an empty state with the
 * "Most held ETFs in Auto Invest" table (ETF-only MVP).
 */
import { useState } from 'react';
import { etfs } from '../../data/mockData.js';
import {
  dateShort,
  executionsBetween,
  isPausedOn,
  money,
  nextExecution,
  ordinal,
  signed,
  today,
  toISO,
} from '../../lib/format.js';
import { productById, useStore } from '../../state/store.jsx';
import { Button, IconButton, MenuButton, TypeBadge } from '../../components/ui/ui.jsx';
import { TopListDisclaimer } from '../setup/SetupPanel.jsx';
import visualDiversity from '../../assets/icons/visual-diversity.svg';
import visualCoin from '../../assets/icons/visual-coin.svg';
import question from '../../assets/icons/question.svg';
import questionBlue from '../../assets/icons/question-blue.svg';
import arrowSmall from '../../assets/icons/arrow-small.svg';
import more from '../../assets/icons/more.svg';
import downloadButton from '../../assets/icons/download-button.svg';
import pagerLeft from '../../assets/icons/pager-chevron-left.svg';
import pagerRight from '../../assets/icons/pager-chevron-right.svg';
import menuPen from '../../assets/icons/menu-pen.svg';
import menuPause from '../../assets/icons/menu-pause.svg';
import menuRefresh from '../../assets/icons/menu-refresh.svg';
import menuBin from '../../assets/icons/menu-bin.svg';
import autoInvestTiny from '../../assets/icons/auto-invest-tiny.svg';
import graphVisual from '../../assets/icons/graph-visual.svg';
import './autoInvest.css';

const filters = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active plans' },
  { value: 'inactive', label: 'Inactive plans' },
];

/* Summary ----------------------------------------------------------------- */
/** Numbers for the summary cards (shared with the mobile page). */
export function summarize(plans) {
  const live = plans.filter((p) => p.status !== 'inactive');
  const start = today();
  const in30 = new Date(start);
  in30.setDate(in30.getDate() + 30);
  const horizon = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate());

  const upcoming = live
    .flatMap((p) => executionsBetween(p, start, horizon).filter((iso) => !isPausedOn(p, iso)).map((iso) => ({ iso, amount: p.amount })))
    .reduce((acc, e) => ((acc[e.iso] = (acc[e.iso] ?? 0) + e.amount), acc), {});
  const upcomingList = Object.entries(upcoming).sort(([a], [b]) => a.localeCompare(b));
  const next30 = upcomingList.filter(([iso]) => iso <= toISO(in30)).reduce((s, [, a]) => s + a, 0);
  return { live, upcomingList, next30 };
}

function SummaryCards({ plans }) {
  const { live, upcomingList, next30 } = summarize(plans);

  return (
    <section className="ai-section">
      <h2 className="h2">Summary</h2>
      <div className="summary-row">
        <div className="summary-card">
          <div className="summary-card__top">
            <img src={visualDiversity} alt="" width="32" height="32" />
            <img src={question} alt="Number of plans that are active or paused" title="Number of plans that are active or paused" width="20" height="20" />
          </div>
          <div>
            <p className="h4">{live.length}</p>
            <p className="body-regular subdued">Active plans</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-card__top">
            <img src={visualCoin} alt="" width="32" height="32" />
            <img src={question} alt="Total of all plan executions in the next 30 days" title="Total of all plan executions in the next 30 days" width="20" height="20" />
          </div>
          <div>
            <p className="h4">{money(next30)}</p>
            <p className="body-regular subdued">Investments in the next 30 days</p>
          </div>
        </div>
        <div className="summary-card summary-card--table">
          <div className="summary-card__top">
            <p className="h4">Upcoming investments</p>
            <img src={question} alt="Next scheduled executions across your plans" title="Next scheduled executions across your plans" width="20" height="20" />
          </div>
          <div className="upcoming">
            {upcomingList.slice(0, 4).map(([iso, amount]) => (
              <div key={iso} className="upcoming__row">
                <span className="body-regular">{dateShort(iso)}</span>
                <span className="h4">{money(amount)}</span>
              </div>
            ))}
            {!upcomingList.length && <p className="body-regular subdued">No upcoming investments</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Tables ------------------------------------------------------------------ */
function Th({ children, info, align = 'left', sort }) {
  return (
    <th className={`align-${align}`}>
      <span className="th">
        {children}
        {sort && <img src={arrowSmall} alt="Sorted ascending" width="20" height="20" />}
        {info && <img src={questionBlue} alt="" title={info} width="20" height="20" />}
      </span>
    </th>
  );
}

export function Pagination() {
  return (
    <div className="pagination">
      <div className="pagination__pages">
        <img src={pagerLeft} alt="Previous page" width="24" height="24" />
        <span className="pagination__current">1</span>
        <img src={pagerRight} alt="Next page" width="24" height="24" />
      </div>
      <div className="pagination__size">
        <span className="subdued text-14">Results per page</span>
        <span className="pagination__select">20</span>
      </div>
    </div>
  );
}

function SectionHeader({ title }) {
  return (
    <div className="ai-section__head">
      <h2 className="h2">{title}</h2>
      <IconButton src={downloadButton} label={`Export ${title.toLowerCase()}`} />
    </div>
  );
}

/** The "⋯" menu for a live plan (also used on the mobile plan page). */
export function planMenuItems(plan, onAction) {
  const paused = plan.status === 'paused';
  return [
    { label: 'Edit plan', icon: menuPen, onSelect: () => onAction('edit', plan) },
    paused
      ? { label: 'Edit pause dates', icon: menuPause, onSelect: () => onAction('pause', plan) }
      : { label: 'Pause plan', icon: menuPause, onSelect: () => onAction('pause', plan) },
    paused && { label: 'Resume plan', icon: menuRefresh, onSelect: () => onAction('resume', plan) },
    { label: 'Cancel plan', icon: menuBin, onSelect: () => onAction('cancel', plan) },
  ].filter(Boolean);
}

function ActivePlansTable({ plans, onAction }) {
  const sorted = [...plans].sort((a, b) => productById(a.productId).name.localeCompare(productById(b.productId).name));
  return (
    <section className="ai-section">
      <SectionHeader title="Active plans" />
      <table className="ai-table">
        <thead>
          <tr>
            <Th sort>Product</Th>
            <Th info="Unique number of your plan">Plan ID</Th>
            <Th info="How often the plan invests">Frequency</Th>
            <Th align="right" info="Day of the month the plan invests">Execution day</Th>
            <Th align="right" info="Next date the plan will invest">Next execution</Th>
            <Th align="right" info="Date of the last investment of this plan">Last execution</Th>
            <Th align="right" info="Period in which the plan is paused">Pause dates</Th>
            <Th align="right" info="Amount invested each time">Amount</Th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((plan) => {
            const product = productById(plan.productId);
            const paused = plan.status === 'paused';
            const next = nextExecution(plan);
            const items = planMenuItems(plan, onAction);
            return (
              <tr key={plan.id}>
                <td className="col-product">
                  <span className="product-cell">
                    <span className="product-cell__name">{product.name}</span>
                    {paused && <span className="status-tag">Paused</span>}
                  </span>
                </td>
                <td>{plan.id}</td>
                <td>{plan.frequency}</td>
                <td className="align-right">{ordinal(plan.executionDay)}</td>
                <td className="align-right">{next ? dateShort(next) : '-'}</td>
                <td className="align-right">{plan.lastExecution ? dateShort(plan.lastExecution) : 'Indefinite'}</td>
                <td className="align-right">{paused ? `${dateShort(plan.pauseFrom)} to ${dateShort(plan.pauseUntil)}` : '-'}</td>
                <td className="align-right">{money(plan.amount)}</td>
                <td className="col-actions">
                  <MenuButton trigger={more} label={`Actions for ${product.name}`} items={items} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Pagination />
    </section>
  );
}

function InactivePlansTable({ plans }) {
  return (
    <section className="ai-section">
      <SectionHeader title="Inactive plans" />
      <table className="ai-table ai-table--inactive">
        <thead>
          <tr>
            <Th sort>Product</Th>
            <Th info="Unique number of your plan">Plan ID</Th>
            <Th info="How often the plan invested">Frequency</Th>
            <Th align="right" info="Day of the month the plan invested">Execution day</Th>
            <Th align="right" info="Amount invested each time">Amount</Th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={plan.id}>
              <td className="col-product">{productById(plan.productId).name}</td>
              <td>{plan.id}</td>
              <td>{plan.frequency}</td>
              <td className="align-right">{ordinal(plan.executionDay)}</td>
              <td className="align-right">{money(plan.amount)}</td>
              <td className="col-actions">
                <img src={more} alt="" width="20" height="20" className="is-disabled" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination />
    </section>
  );
}

/* Empty state ------------------------------------------------------------- */
export function EmptyPlans({ onSetup, inactiveOnly }) {
  return (
    <div className="empty-plans">
      <p className="h2" style={{ fontSize: 20 }}>{inactiveOnly ? 'No inactive plans' : 'No active plans yet'}</p>
      <p className="text-14">Set up a plan to invest a set amount on a schedule you choose.</p>
      <Button variant="secondary" size="sm" className="btn--with-plus" onClick={onSetup}>
        Set up a new plan
      </Button>
    </div>
  );
}

function Sparkline() {
  return <img src={graphVisual} alt="" width="56" height="23" className="sparkline" />;
}

function TopEtfsTable({ onAutoInvest }) {
  return (
    <section className="top-list-card">
      <div className="top-list-card__head">
        <img src={visualDiversity} alt="" width="32" height="32" />
        <p className="text-14">Most held ETFs in Auto Invest</p>
      </div>
      <p className="body-regular">See the 10 most-held ETFs among DEGIRO clients using Auto Invest.</p>
      <table className="ai-table top-list">
        <thead>
          <tr>
            <th className="col-rank">#</th>
            <th className="col-name">Product</th>
            <th>Isin</th>
            <th>Latest</th>
            <th>Graph</th>
            <th className="align-right">+/-</th>
            <th className="align-right">+/- %</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {etfs.map((p, i) => (
            <tr key={p.id}>
              <td className="col-rank">{i + 1}</td>
              <td className="col-name">
                <span className="product-cell">
                  <span className="product-cell__name">{p.name}</span>
                  <TypeBadge size={20} />
                </span>
              </td>
              <td>{p.isin}</td>
              <td>{money(p.price)}</td>
              <td>
                <Sparkline />
              </td>
              <td className={`align-right ${p.change < 0 ? 'neg' : 'pos'}`}>{signed(p.change)}</td>
              <td className={`align-right ${p.change < 0 ? 'neg' : 'pos'}`}>{signed(p.changePct)}</td>
              <td className="col-actions">
                <Button variant="tiny" icon={autoInvestTiny} onClick={() => onAutoInvest(p.id)}>
                  Auto Invest
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/* Page -------------------------------------------------------------------- */
export default function AutoInvestPage({ onSetup, onAction }) {
  const { state } = useStore();
  const [filter, setFilter] = useState('all');

  const live = state.plans.filter((p) => p.status !== 'inactive');
  const inactive = state.plans.filter((p) => p.status === 'inactive');
  const showActive = filter !== 'inactive';
  const showInactive = filter !== 'active';
  const nothingToShow = (!showActive || !live.length) && (!showInactive || !inactive.length);

  return (
    <div className="ai-page">
      <div className="ai-page__inner">
        <header className="ai-page__header">
          <h1 className="ai-title">Auto Invest</h1>
          <p className="body-regular subdued">
            Manage your recurring investments, view upcoming investments and update your Auto Invest plans. Learn more about{' '}
            <span className="link">Auto Invest</span> or <span className="link">Order Execution Policy</span>.
          </p>
        </header>

        <div className="ai-page__filters">
          <div className="filter-select">
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Show plans">
              {filters.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          {!nothingToShow && (
            <Button variant="secondary" size="sm" className="btn--with-plus" onClick={() => onSetup()}>
              Set up a new plan
            </Button>
          )}
        </div>

        {nothingToShow ? (
          <>
            <EmptyPlans onSetup={() => onSetup()} inactiveOnly={filter === 'inactive'} />
            <TopEtfsTable onAutoInvest={(id) => onSetup(id)} />
            <TopListDisclaimer />
          </>
        ) : (
          <>
            {live.length > 0 && showActive && <SummaryCards plans={state.plans} />}
            {live.length > 0 && showActive && <ActivePlansTable plans={live} onAction={onAction} />}
            {inactive.length > 0 && showInactive && <InactivePlansTable plans={inactive} />}
          </>
        )}
      </div>
    </div>
  );
}

