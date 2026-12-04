/*
 * Mobile Auto Invest tab (Figma: "Investment Plans" 390px and
 * "Mobile - Active / Paused / Inactive plan information").
 * Lists instead of tables, no pagination (per the design annotation);
 * tapping a plan opens its plan information page with the "⋯" actions.
 */
import { useState } from 'react';
import { etfs } from '../../data/mockData.js';
import { dateShort, money, nextExecution, ordinal } from '../../lib/format.js';
import { productById, useStore } from '../../state/store.jsx';
import { Button, IconButton, MenuButton, TypeBadge } from '../../components/ui/ui.jsx';
import { MobileNavBar } from '../../components/shell/MobileShell.jsx';
import { TopListDisclaimer } from '../setup/SetupPanel.jsx';
import { EmptyPlans, planMenuItems, summarize } from './AutoInvestPage.jsx';
import visualDiversity from '../../assets/icons/visual-diversity.svg';
import visualCoin from '../../assets/icons/visual-coin.svg';
import question from '../../assets/icons/question.svg';
import questionBlue from '../../assets/icons/question-blue.svg';
import arrowSmall from '../../assets/icons/arrow-small.svg';
import downloadButton from '../../assets/icons/download-button.svg';
import plusButton from '../../assets/icons/m-plus-button.svg';
import infoWarning from '../../assets/icons/m-info-warning.svg';
import more from '../../assets/icons/more.svg';
import autoInvestTiny from '../../assets/icons/auto-invest-tiny.svg';
import './autoInvestMobile.css';

const filters = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active plans' },
  { value: 'inactive', label: 'Inactive plans' },
];

function Summary({ plans }) {
  const { live, upcomingList, next30 } = summarize(plans);
  return (
    <section className="m-block">
      <h2 className="h4">Summary</h2>
      <div className="m-summary">
        <div className="m-summary__card">
          <div className="m-summary__top">
            <img src={visualDiversity} alt="" width="32" height="32" />
            <img src={question} alt="" title="Number of plans that are active or paused" width="20" height="20" />
          </div>
          <div>
            <p className="body-medium">{live.length}</p>
            <p className="body-small subdued">Active plans</p>
          </div>
        </div>
        <div className="m-summary__card">
          <div className="m-summary__top">
            <img src={visualCoin} alt="" width="32" height="32" />
            <img src={question} alt="" title="Total of all plan executions in the next 30 days" width="20" height="20" />
          </div>
          <div>
            <p className="body-medium">{money(next30)}</p>
            <p className="body-small subdued">Next month&apos;s total investments</p>
          </div>
        </div>
        <div className="m-summary__card m-summary__card--list">
          <p className="body-medium">Upcoming investments</p>
          <div className="m-summary__rows">
            {upcomingList.slice(0, 2).map(([iso, amount]) => (
              <div key={iso} className="m-summary__row">
                <span className="subdued">{dateShort(iso)}</span>
                <span>{money(amount)}</span>
              </div>
            ))}
            {!upcomingList.length && <span className="subdued">No upcoming investments</span>}
          </div>
        </div>
      </div>
    </section>
  );
}

function PlanList({ title, plans, onOpen }) {
  const sorted = [...plans].sort((a, b) => productById(a.productId).name.localeCompare(productById(b.productId).name));
  return (
    <section className="m-block m-block--list">
      <div className="m-list__title">
        <h2 className="h4">{title}</h2>
        <IconButton src={downloadButton} label={`Export ${title.toLowerCase()}`} />
      </div>
      <div className="m-list__head">
        <span className="m-list__sort">
          <img src={arrowSmall} alt="" width="20" height="20" />
          Product
        </span>
        <span className="m-list__sort">
          Amount and frequency
          <img src={questionBlue} alt="" title="Amount invested each time and how often" width="20" height="20" />
        </span>
      </div>
      {sorted.map((plan) => (
        <button type="button" key={plan.id} className="m-plan" onClick={() => onOpen(plan.id)}>
          <span className="m-plan__product">
            <span className="m-plan__name">{productById(plan.productId).name}</span>
            <span className="subdued">ETF</span>
          </span>
          {/* Only paused statuses are shown on mobile (design annotation) */}
          {plan.status === 'paused' && (
            <span className="m-status">
              <img src={infoWarning} alt="" width="20" height="20" />
              Paused
            </span>
          )}
          <span className="m-plan__value">
            <span className="body-medium">{money(plan.amount)}</span>
            <span className="subdued">{plan.frequency}</span>
          </span>
        </button>
      ))}
    </section>
  );
}

function PlanDetail({ plan, onBack, onAction }) {
  const product = productById(plan.productId);
  const live = plan.status !== 'inactive';
  const paused = plan.status === 'paused';
  const next = nextExecution(plan);
  const rows = [
    ['Plan ID', plan.id],
    ['Frequency', plan.frequency],
    ['Execution day', ordinal(plan.executionDay)],
    live && ['Next execution', next ? dateShort(next) : '-'],
    ['Last execution', plan.lastExecution ? dateShort(plan.lastExecution) : 'Indefinite'],
    live && ['Pause dates', paused ? `${dateShort(plan.pauseFrom)} to ${dateShort(plan.pauseUntil)}` : '-'],
    !live && ['Status', 'Cancelled'],
    ['Amount', money(plan.amount).replace('€ ', '€')],
  ].filter(Boolean);

  return (
    <div className="m-page">
      <MobileNavBar onBack={onBack} />
      <div className="m-detail">
        <div className="m-detail__product">
          <span className="h4">{product.name}</span>
          <TypeBadge />
          {live && <MenuButton trigger={more} label={`Actions for ${product.name}`} items={planMenuItems(plan, onAction)} />}
        </div>
        <hr className="divider" />
        <div className="m-detail__title">
          <h2 className="h4">Plan information</h2>
          <img src={questionBlue} alt="" title="Details of this Auto Invest plan" width="20" height="20" />
          {paused && <span className="status-tag">Paused</span>}
        </div>
        <dl className="m-detail__rows">
          {rows.map(([k, v]) => (
            <div key={k} className="m-detail__row">
              <dt className="body-small subdued">{k}</dt>
              <dd className="text-14">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function TopEtfsList({ onAutoInvest }) {
  return (
    <section className="m-block">
      <div className="m-toplist__head">
        <img src={visualDiversity} alt="" width="32" height="32" />
        <p className="h4">Most held ETFs in Auto Invest</p>
      </div>
      <p className="body-small subdued">See the 10 most-held ETFs among DEGIRO clients using Auto Invest.</p>
      {etfs.map((p, i) => (
        <div key={p.id} className="m-toprow">
          <span className="m-toprow__rank subdued">{i + 1}</span>
          <span className="m-plan__product">
            <span className="m-plan__name">{p.name}</span>
            <span className="subdued">{p.isin}</span>
          </span>
          <Button variant="tiny" icon={autoInvestTiny} onClick={() => onAutoInvest(p.id)}>
            Auto Invest
          </Button>
        </div>
      ))}
      <TopListDisclaimer />
    </section>
  );
}

export default function AutoInvestMobile({ onSetup, onAction }) {
  const { state } = useStore();
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);

  const live = state.plans.filter((p) => p.status !== 'inactive');
  const inactive = state.plans.filter((p) => p.status === 'inactive');
  const showActive = filter !== 'inactive' && live.length > 0;
  const showInactive = filter !== 'active' && inactive.length > 0;
  const openPlan = state.plans.find((p) => p.id === openId);

  return (
    <div className="m-ai">
      <div className="m-filterbar">
        <p className="body-regular subdued">
          Manage your recurring investments, view upcoming investments and update your Auto Invest plans. Learn more about{' '}
          <span className="link">Auto Invest</span> or <span className="link">Order Execution Policy</span>.
        </p>
        <div className="m-filterbar__row">
          <div className="filter-select m-filter">
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Show plans">
              {filters.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <IconButton src={plusButton} label="Set up a new plan" onClick={() => onSetup()} />
        </div>
      </div>

      {!showActive && !showInactive ? (
        <>
          <div className="m-block">
            <EmptyPlans onSetup={() => onSetup()} inactiveOnly={filter === 'inactive'} />
          </div>
          <TopEtfsList onAutoInvest={(id) => onSetup(id)} />
        </>
      ) : (
        <>
          {showActive && <Summary plans={state.plans} />}
          {showActive && <PlanList title="Active plans" plans={live} onOpen={setOpenId} />}
          {showInactive && <PlanList title="Inactive plans" plans={inactive} onOpen={setOpenId} />}
        </>
      )}

      {openPlan && <PlanDetail plan={openPlan} onBack={() => setOpenId(null)} onAction={onAction} />}
    </div>
  );
}
