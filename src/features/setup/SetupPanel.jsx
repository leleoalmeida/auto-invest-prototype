/*
 * "Set up Auto Invest" side panel (Figma: Setup Order panel, Desktop).
 *
 * Steps: intro → choose product → amount (+ frequency) → summary
 *        → processing animation → confirmation
 *
 * The same panel handles editing an existing plan (mode "edit"): it opens
 * on the amount step with the plan's values and saves instead of creating.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  amountPresets,
  etfs,
  topShares,
  allProducts,
  executionDays,
  executionVenue,
  frequencies,
  minimumAmount,
} from '../../data/mockData.js';
import { dateLong, dateShort, money, moneyTight, monthYear, ordinal, signed, upcomingDates } from '../../lib/format.js';
import { useIsMobile } from '../../lib/useIsMobile.js';
import { MobileNavBar } from '../../components/shell/MobileShell.jsx';
import { feeFor, newPlanId, productById, useAccount, useStore } from '../../state/store.jsx';
import { Alert, Button, IconButton, SelectionDropdown, TypeBadge } from '../../components/ui/ui.jsx';
import closeButton from '../../assets/icons/close-button.svg';
import chevronLeft from '../../assets/icons/chevron-left.svg';
import chevronRight from '../../assets/icons/chevron-right.svg';
import chevronDown from '../../assets/icons/chevron-down.svg';
import checkmark from '../../assets/icons/checkmark.svg';
import magnifyingGlass from '../../assets/icons/magnifying-glass.svg';
import illusCalendar from '../../assets/icons/illus-calendar.svg';
import illusSparkle from '../../assets/icons/illus-sparkle.svg';
import illusTriangle from '../../assets/icons/illus-triangle.svg';
import visualSwitch from '../../assets/icons/visual-switch.svg';
import visualRocket from '../../assets/icons/visual-rocket.svg';
import visualCalendar from '../../assets/icons/visual-calendar.svg';
import visualTelescope from '../../assets/icons/visual-telescope.svg';
import successCheck from '../../assets/icons/success-check.svg';
import exclamation from '../../assets/icons/exclamation.svg';
import lightbulb from '../../assets/icons/lightbulb.svg';
import gearError from '../../assets/icons/gear-error.svg';
import gearMaintenance from '../../assets/icons/gear-maintenance.svg';
import checkAnimation from '../../assets/check-animation.mp4';
import './setup.css';
import SidePanel from '../../components/shell/SidePanel.jsx';

/* Shared header: optional Back link, title, close button. */
export function PanelHeader({ title, onBack, onClose }) {
  return (
    <div className="panel-header">
      {onBack && (
        <button type="button" className="panel-header__back label-large" onClick={onBack}>
          <img src={chevronLeft} alt="" width="20" height="20" />
          Back
        </button>
      )}
      <p className="panel-header__title body-medium">{title}</p>
      <IconButton src={closeButton} label="Close" onClick={onClose} />
    </div>
  );
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="checkbox">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="checkbox__box">{checked && <img src={checkmark} alt="" width="16" height="16" />}</span>
      <span className="body-regular subdued">{label}</span>
    </label>
  );
}

/* Step 1 ------------------------------------------------------------------ */
function IntroStep({ onNext, hideIntro, setHideIntro }) {
  return (
    <div className="panel-block">
      <div className="intro-illustration" aria-hidden="true">
        <span className="ill ill--grey" />
        <span className="ill ill--light" />
        <span className="ill ill--dot" />
        <img src={illusTriangle} alt="" className="ill ill--triangle" width="23" height="20" />
        <img src={illusCalendar} alt="" className="ill ill--calendar" width="65" height="65" />
        <img src={illusSparkle} alt="" className="ill ill--sparkle" width="25" height="26" />
      </div>
      <div className="stack-6">
        <h2 className="h2">Set up a recurring investment</h2>
        <p className="body-regular subdued">Invest a set amount on a schedule you choose.</p>
      </div>
      <div className="how-it-works">
        <p className="h4">How it works?</p>
        {['Set an amount', 'Choose a frequency', 'Automate your investments'].map((s, i) => (
          <div key={s} className="how-it-works__step">
            <span className="step-badge">{i + 1}</span>
            <span className="text-14">{s}</span>
          </div>
        ))}
      </div>
      <Alert>
        <p className="h4">Auto Invest uses a dedicated venue</p>
        <p>
          Your recurring investments are executed as an aggregated order on a dedicated execution venue for Auto Invest.
          <br />
          <br />
          Learn more about <span className="link">Auto Invest</span> or our <span className="link">Order Execution Policy</span>.
        </p>
      </Alert>
      <hr className="divider" />
      <Checkbox checked={hideIntro} onChange={setHideIntro} label="Don’t show this again" />
      <Button full onClick={onNext}>
        Set up Auto Invest
      </Button>
    </div>
  );
}

/* Step 2 + 3 -------------------------------------------------------------- */
function ProductRow({ product, onSelect, showIsin }) {
  return (
    <button type="button" className="product-card" onClick={() => onSelect(product.id)}>
      <span className="product-card__name body-medium">
        {product.name}
        {showIsin && <span className="body-small subdued">{product.isin}</span>}
      </span>
      {showIsin ? (
        <span className="body-small subdued product-card__ccy">
          EUR <img src={chevronRight} alt="" width="20" height="20" />
        </span>
      ) : (
        <span className="product-card__price">
          <span className="body-medium">{money(product.price)}</span>
          <span className={`body-small ${product.change < 0 ? 'neg' : 'pos'}`}>
            {signed(product.change)} ({signed(product.changePct)})
          </span>
        </span>
      )}
    </button>
  );
}

const VISIBLE = 4; // rows shown per list before "View all"

/** One "Most held … in Auto Invest" list: 4 rows, "View all" shows the 10. */
function TopListSection({ title, products, onSelect }) {
  const [all, setAll] = useState(false);
  return (
    <div className="stack-8">
      <p className="body-small subdued">{title}</p>
      {(all ? products : products.slice(0, VISIBLE)).map((p) => (
        <ProductRow key={p.id} product={p} onSelect={onSelect} />
      ))}
      <button type="button" className="view-all body-medium" aria-expanded={all} onClick={() => setAll((a) => !a)}>
        {all ? 'Show less' : 'View all'}
        <img src={chevronDown} alt="" width="20" height="20" className={all ? 'is-flipped' : ''} />
      </button>
    </div>
  );
}

function ChooseProductStep({ onSelect }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allProducts.filter(
      (p) => p.name.toLowerCase().includes(q) || p.isin.toLowerCase().includes(q) || p.symbol?.toLowerCase().includes(q),
    );
  }, [query]);
  const groups = [
    { label: 'Shares', items: results.filter((p) => p.type === 'share') },
    { label: 'ETFs', items: results.filter((p) => p.type === 'etf') },
  ].filter((g) => g.items.length);

  return (
    <div className="panel-block">
      {!query && <p className="h4 center">Choose a product to get started</p>}
      <label className="panel-search">
        <img src={magnifyingGlass} alt="" width="20" height="20" />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter a product name to search" className="body-regular" />
        {query && (
          <button type="button" className="panel-search__clear" aria-label="Clear search" onClick={() => setQuery('')}>
            ×
          </button>
        )}
      </label>

      {query ? (
        groups.length ? (
          groups.map((g) => (
            <div key={g.label} className="stack-8">
              <p className="body-small subdued">{g.label}</p>
              {g.items.map((p) => (
                <ProductRow key={p.id} product={p} onSelect={onSelect} showIsin />
              ))}
            </div>
          ))
        ) : (
          <p className="body-regular subdued">No products found for “{query}”.</p>
        )
      ) : (
        <>
          <TopListSection title="Most held shares in Auto Invest" products={topShares} onSelect={onSelect} />
          <TopListSection title="Most held ETFs in Auto Invest" products={etfs} onSelect={onSelect} />
          <TopListDisclaimer />
        </>
      )}
    </div>
  );
}

export function TopListDisclaimer() {
  return (
    <div className="disclaimer body-small subdued">
      <p>Last updated: 27/05/2026</p>
      <ul>
        <li>The list is updated daily.</li>
        <li>The data comes from our internal Data Warehouse.</li>
        <li>The prices displayed are sourced from Tradegate.</li>
        <li>The list only shows products that are available to trade for clients who registered on our website in (localisation).</li>
        <li>The list shows most held shares/ETFs in the past 6 months that are available for Auto Invest.</li>
        <li>The products are ranked by their combined value of all client positions in that product.</li>
      </ul>
      <p>
        Investing carries risks, including potential loss and currency fluctuations. Past performance is not a reliable indicator of
        future results. Choose investments based on your expertise. Be aware of possible indirect costs. Returns depend on various
        factors. This list is for informational purposes only and does not provide advice or guarantee future results. Auto Invest
        orders use a dedicated venue.
      </p>
    </div>
  );
}

/* Product line shown above the amount ------------------------------------- */
function ProductLine({ product, onChange }) {
  return (
    <>
      <div className="product-line">
        <span className="h4">{product.name}</span>
        <TypeBadge />
        {onChange && (
          <button type="button" className="product-line__change label-large" onClick={onChange}>
            Change
          </button>
        )}
      </div>
      <hr className="divider" />
    </>
  );
}

/* Step 4 + 5 -------------------------------------------------------------- */
function AmountStep({ product, draft, setDraft, onNext, onChangeProduct, planLimit, onManagePlans }) {
  const account = useAccount();
  const [text, setText] = useState(draft.amount ? formatInput(draft.amount) : '');
  const amount = parseAmount(text);
  const belowMinimum = amount > 0 && amount < minimumAmount;
  const valid = amount >= minimumAmount && !planLimit;

  const setAmount = (n) => {
    setText(formatInput(n));
    setDraft((d) => ({ ...d, amount: n }));
  };

  return (
    <div className="panel-block">
      {planLimit && (
        <Alert icon={exclamation}>
          <p>
            <strong className="body-medium">Active plan limit reached</strong>
            <br />
            You have 100 active Auto Invest plans. Cancel an existing plan before setting up a new one.
          </p>
          <Button variant="outline" onClick={onManagePlans}>
            Manage plans
          </Button>
        </Alert>
      )}
      <ProductLine product={product} onChange={onChangeProduct} />
      <div className="setup-controls">
        <p className="h4">Enter amount</p>
        <label className={`amount-input ${text ? 'has-value' : ''} ${belowMinimum ? 'is-error' : ''}`}>
          <span className="amount-input__currency">€</span>
          <input
            autoFocus
            inputMode="decimal"
            aria-label="Amount in euro"
            value={text}
            size={Math.max(text.length, 1)}
            onChange={(e) => {
              const clean = e.target.value.replace(/[^\d,.]/g, '');
              setText(clean);
              setDraft((d) => ({ ...d, amount: parseAmount(clean) }));
            }}
            onBlur={() => amount >= minimumAmount && setText(formatInput(amount))}
            onKeyDown={(e) => e.key === 'Enter' && valid && onNext()}
          />
        </label>
        {belowMinimum ? (
          <p className="body-small error-text">Enter an amount equal to or higher than {moneyTight(minimumAmount).replace(',00', '')}</p>
        ) : (
          <p className="body-small subdued">Minimum amount: {moneyTight(minimumAmount)}</p>
        )}
        {!text ? (
          <div className="amount-presets">
            {amountPresets.map((n) => (
              <button type="button" key={n} className="chip body-medium" onClick={() => setAmount(n)}>
                {money(n)}
              </button>
            ))}
          </div>
        ) : (
          <SelectionDropdown
            icon={visualSwitch}
            label="Frequency"
            value={draft.frequency}
            options={frequencies.map((f) => ({ value: f, label: f }))}
            onChange={(frequency) => setDraft((d) => ({ ...d, frequency }))}
          />
        )}
      </div>
      <Button full disabled={!valid} onClick={onNext}>
        Next
      </Button>
      <p className="body-small subdued center">Available balance {money(account.availableBalance)}</p>
      {valid && amount > account.availableToTrade && (
        <Alert icon={exclamation}>
          <p>Add funds to your account to make sure your next Auto Invest order goes through.</p>
        </Alert>
      )}
    </div>
  );
}

function parseAmount(text) {
  if (!text) return 0;
  const n = Number(text.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}
function formatInput(n) {
  return new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

/* Step 6 ------------------------------------------------------------------ */
function SummaryStep({ product, draft, setDraft, onSubmit, submitLabel }) {
  const { state } = useStore();
  const fee = feeFor(state.demo);
  const firstOptions = upcomingDates(draft.executionDay, 6);
  const lastOptions = upcomingDates(draft.executionDay, 18).slice(5);

  const setDay = (executionDay) =>
    setDraft((d) => ({ ...d, executionDay, firstExecution: upcomingDates(executionDay, 1)[0] }));

  return (
    <div className="panel-block">
      <div className="summary-head">
        <p className="h4">{product.name}</p>
        <p className="summary-head__amount">{moneyTight(draft.amount)}</p>
        {fee > 0 && <p className="body-small subdued">Includes fees and costs</p>}
      </div>
      <div className="stack-12">
        <SelectionDropdown
          icon={visualSwitch}
          label="Frequency"
          value={draft.frequency}
          options={frequencies.map((f) => ({ value: f, label: f }))}
          onChange={(frequency) => setDraft((d) => ({ ...d, frequency }))}
        />
        <SelectionDropdown
          icon={visualRocket}
          label="Execution day"
          value={draft.executionDay}
          options={executionDays.map((d) => ({ value: d, label: ordinal(d) }))}
          onChange={setDay}
        />
        <SelectionDropdown
          icon={visualCalendar}
          label="First execution"
          value={draft.firstExecution}
          options={firstOptions.map((iso) => ({ value: iso, label: dateLong(iso) }))}
          onChange={(firstExecution) => setDraft((d) => ({ ...d, firstExecution }))}
        />
        <SelectionDropdown
          icon={visualTelescope}
          label="Last execution"
          value={draft.lastExecution ?? 'indefinite'}
          options={[{ value: 'indefinite', label: 'Indefinite' }, ...lastOptions.map((iso) => ({ value: iso, label: monthYear(iso) }))]}
          onChange={(v) => setDraft((d) => ({ ...d, lastExecution: v === 'indefinite' ? null : v }))}
        />
      </div>
      <hr className="divider" />
      <div className="stack-16">
        <div className="kv">
          <span className="body-small subdued">Execution venue</span>
          <span className="body-medium">{executionVenue}</span>
        </div>
        <div className="kv">
          <span className="body-small subdued">Estimated DEGIRO fees</span>
          <span className="body-medium">{money(fee)}</span>
        </div>
        <div className="stack-4">
          <span className="link body-medium">Download the Costs and Charges Report</span>
          <span className="link body-medium">See the Fee Schedule document</span>
        </div>
      </div>
      <Button full onClick={onSubmit}>
        {submitLabel}
      </Button>
    </div>
  );
}

/* Step 7 ------------------------------------------------------------------ */
function ProcessingStep({ onDone }) {
  return (
    <div className="processing">
      <video src={checkAnimation} autoPlay muted playsInline onEnded={onDone} onError={onDone} width="160" height="160" />
    </div>
  );
}

/* Error and maintenance screens (Figma: "Error screens", "in case of maintenance") */
function StatusScreen({ icon, title, text, onOk }) {
  return (
    <div className="panel-block status-screen">
      <img src={icon} alt="" width="64" height="64" />
      <div className="stack-12">
        <h3 className="status-screen__title">{title}</h3>
        <p className="body-regular">{text}</p>
      </div>
      <Button full onClick={onOk}>
        Okay
      </Button>
    </div>
  );
}

function LoadingStep({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="loading-step">
      <span className="spinner" aria-label="Loading" />
    </div>
  );
}

/* Step 8 ------------------------------------------------------------------ */
function ConfirmationStep({ product, plan, mode, onAnother, onDone, onGoToPage }) {
  const account = useAccount();
  const lowBalance = plan.amount > account.availableToTrade;
  return (
    <div className="panel-block panel-block--confirm">
      <img src={successCheck} alt="" width="42" height="42" className="success-check" />
      <div className="stack-12">
        <h3 className="h3">{mode === 'edit' ? 'Auto Invest plan updated' : 'Auto Invest plan set up'}</h3>
        <p className="body-regular">
          {mode === 'edit' ? 'Your next' : 'Your first'} “{product.name}” order will be executed on {dateShort(plan.firstExecution)} for{' '}
          {moneyTight(plan.amount)}.
          <br />
          <br />
          If selected date falls on a market holiday or weekend, your order will be executed on the next trading day.
          <br />
          <br />
          You can manage your plan on the{' '}
          <button type="button" className="link" onClick={onGoToPage}>
            Auto Invest page
          </button>
          .
        </p>
      </div>
      {lowBalance && (
        <Alert icon={exclamation}>
          <p>Add funds to your account to make sure your next Auto Invest order goes through.</p>
          <Button variant="outline" icon={chevronRight}>
            Add funds
          </Button>
        </Alert>
      )}
      <Alert icon={lightbulb}>
        <p>
          You can fund your account for Auto Invest by setting up a recurring transfer at your bank. <span className="link link--plain">Learn more.</span>
        </p>
      </Alert>
      <div className="stack-12">
        {mode !== 'edit' && (
          <Button variant="secondary" full onClick={onAnother}>
            Set up another plan
          </Button>
        )}
        <Button full onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}

/* The panel --------------------------------------------------------------- */
const defaultDraft = () => ({
  productId: null,
  amount: 0,
  frequency: 'Monthly',
  executionDay: 5,
  firstExecution: upcomingDates(5, 1)[0],
  lastExecution: null,
});

/**
 * @param mode     "create" | "edit"
 * @param plan     the plan being edited (edit mode)
 * @param productId preselect a product (e.g. from an "Auto Invest" button)
 */
export default function SetupPanel({ mode = 'create', plan, productId, onClose, onGoToAutoInvest }) {
  const { state, dispatch } = useStore();

  const { demo } = state;
  const isMobile = useIsMobile();
  const firstStep = mode === 'edit' || productId ? 'amount' : state.hideIntro ? 'choose' : 'intro';
  const startStep = demo.maintenance && mode === 'create' ? 'loading' : firstStep;
  const [step, setStep] = useState(startStep);
  const [history, setHistory] = useState([]);
  const [draft, setDraft] = useState(() =>
    mode === 'edit' ? { ...plan, firstExecution: upcomingDates(plan.executionDay, 1)[0] } : { ...defaultDraft(), productId: productId ?? null },
  );
  const [saved, setSaved] = useState(null);

  const go = (next) => {
    setHistory((h) => [...h, step]);
    setStep(next);
  };
  const back = () => {
    setStep(history.at(-1));
    setHistory((h) => h.slice(0, -1));
  };

  const product = draft.productId ? productById(draft.productId) : null;
  const title = mode === 'edit' ? 'Edit Auto Invest plan' : 'Set up Auto Invest';
  const canGoBack = history.length > 0 && ['choose', 'amount', 'summary'].includes(step);
  const statusStep = ['loading', 'maintenance', 'error'].includes(step);

  const submit = () => {
    if (demo.creationError) {
      setStep('error');
      return;
    }
    if (mode === 'edit') {
      const changes = {
        amount: draft.amount,
        frequency: draft.frequency,
        executionDay: draft.executionDay,
        firstExecution: draft.firstExecution,
        lastExecution: draft.lastExecution,
      };
      dispatch({ type: 'updatePlan', id: plan.id, changes });
      setSaved({ ...plan, ...changes });
    } else {
      const created = { ...draft, id: newPlanId(), status: 'active' };
      dispatch({ type: 'createPlan', plan: created });
      setSaved(created);
    }
    setHistory([]);
    setStep('processing');
  };

  const restart = () => {
    setDraft(defaultDraft());
    setSaved(null);
    setHistory([]);
    setStep('choose');
  };

  return (
    <SidePanel label={title}>
      {isMobile ? (
        // Mobile (Figma "Mobile - Setup Auto Invest"): the app's blue bar; its back chevron steps back or closes.
        <MobileNavBar onBack={canGoBack && !statusStep ? back : onClose} />
      ) : (
        step !== 'processing' && <PanelHeader title={title} onBack={canGoBack && !statusStep ? back : undefined} onClose={onClose} />
      )}
      <div className="side-panel__scroll">
        {step === 'loading' && <LoadingStep onDone={() => setStep('maintenance')} />}
        {step === 'maintenance' && (
          <StatusScreen
            icon={gearMaintenance}
            title="Maintenance in progress"
            text="You can't set up Auto Invest right now. Please try again in a few hours."
            onOk={onClose}
          />
        )}
        {step === 'error' && (
          <StatusScreen
            icon={gearError}
            title="Something went wrong"
            text="We couldn't complete this action. Please try again."
            onOk={() => setStep('summary')}
          />
        )}
        {step === 'intro' && (
          <IntroStep
            hideIntro={state.hideIntro}
            setHideIntro={(value) => dispatch({ type: 'setHideIntro', value })}
            onNext={() => go('choose')}
          />
        )}
        {step === 'choose' && (
          <ChooseProductStep
            onSelect={(id) => {
              setDraft((d) => ({ ...d, productId: id }));
              go('amount');
            }}
          />
        )}
        {step === 'amount' && product && (
          <AmountStep
            product={product}
            draft={draft}
            setDraft={setDraft}
            onNext={() => go('summary')}
            onChangeProduct={mode === 'edit' ? undefined : () => go('choose')}
            planLimit={demo.planLimit && mode === 'create'}
            onManagePlans={() => {
              onGoToAutoInvest();
              onClose();
            }}
          />
        )}
        {step === 'summary' && product && (
          <SummaryStep
            product={product}
            draft={draft}
            setDraft={setDraft}
            onSubmit={submit}
            submitLabel={mode === 'edit' ? 'Save changes' : 'Set up Auto Invest'}
          />
        )}
        {step === 'processing' && <ProcessingStep onDone={() => setStep('confirmation')} />}
        {step === 'confirmation' && saved && (
          <ConfirmationStep
            product={productById(saved.productId)}
            plan={saved}
            mode={mode}
            onAnother={restart}
            onDone={onClose}
            onGoToPage={() => {
              onGoToAutoInvest();
              onClose();
            }}
          />
        )}
      </div>
    </SidePanel>
  );
}
