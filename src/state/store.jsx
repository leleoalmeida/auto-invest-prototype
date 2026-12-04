/*
 * The prototype's single source of truth. Plans you create, edit, pause or
 * cancel are kept here and saved to localStorage, so a page refresh keeps
 * the demo where it was. "Reset demo" clears it back to mockData.js.
 */
import { createContext, useContext, useEffect, useReducer } from 'react';
import { account, allProducts, initialPlans } from '../data/mockData.js';
import { setMonthsAhead, today, toISO } from '../lib/format.js';
import { noFundsCancelDate, useActivity } from '../lib/activity.js';

const STORAGE_KEY = 'auto-invest-prototype:v1';

const initialState = {
  plans: initialPlans,
  sells: [], // placed in the sell flow: { id, productId, qty, type: 'fractional' | 'round', placedOn }
  readMessages: [], // ids of Inbox messages that were opened
  hideIntro: false, // "Don't show this again" on the setup intro
  bannerDismissals: [], // ISO dates the Auto Invest banner on Markets was closed (see features/markets/MarketsBanner.jsx)
  // Demo panel switches (bottom left). Each one turns on a state from the designs.
  demo: {
    fees: false, // "Setup when fees are existing": € 1,00 fee + "Includes fees and costs"
    lowBalance: true, // Not enough cash: "Add funds" alerts in setup
    creationError: false, // Submitting a plan fails: "Something went wrong"
    maintenance: false, // Setup is closed: "Maintenance in progress"
    planLimit: false, // "Active plan limit reached"
    noFundsFrom: null, // "No funds for orders": ISO date from which Auto Invest orders fail
    monthsAhead: 0, // Fast-forward the clock so plans execute
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'createPlan':
      return { ...state, plans: [action.plan, ...state.plans] };
    case 'updatePlan':
      return {
        ...state,
        plans: state.plans.map((p) => (p.id === action.id ? { ...p, ...action.changes } : p)),
      };
    case 'pausePlan':
      return reducer(state, {
        type: 'updatePlan',
        id: action.id,
        changes: { status: 'paused', pauseFrom: action.from, pauseUntil: action.until },
      });
    case 'resumePlan':
      return reducer(state, {
        type: 'updatePlan',
        id: action.id,
        changes: { status: 'active', pauseFrom: undefined, pauseUntil: undefined },
      });
    case 'cancelPlan':
      // cancelledOn stops the plan buying more in the Portfolio tab, even after fast-forwarding.
      return reducer(state, { type: 'updatePlan', id: action.id, changes: { status: 'inactive', cancelledOn: toISO(today()) } });
    case 'autoCancelPlan':
      // 3 orders in a row failed for lack of funds
      return reducer(state, { type: 'updatePlan', id: action.id, changes: { status: 'inactive', cancelledOn: action.on, cancelReason: 'noFunds' } });
    case 'skipExecution':
      // "Delete" an outstanding Auto Invest order: the plan skips that date
      return {
        ...state,
        plans: state.plans.map((p) => (p.id === action.id ? { ...p, skipped: [...(p.skipped ?? []), action.date] } : p)),
      };
    case 'placeSell':
      return { ...state, sells: [...state.sells, action.sell] };
    case 'deleteSell':
      return { ...state, sells: state.sells.filter((s) => s.id !== action.id) };
    case 'markRead':
      return state.readMessages.includes(action.id) ? state : { ...state, readMessages: [...state.readMessages, action.id] };
    case 'setDemo':
      return { ...state, demo: { ...state.demo, ...action.changes } };
    case 'dismissBanner':
      return { ...state, bannerDismissals: [...state.bannerDismissals, action.on] };
    case 'setHideIntro':
      return { ...state, hideIntro: action.value };
    case 'reset':
      return initialState;
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...initialState, ...saved, demo: { ...initialState.demo, ...saved.demo } } : initialState;
  } catch {
    return initialState;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  setMonthsAhead(state.demo?.monthsAhead ?? 0); // before children render, so every date uses it
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  // "We cancel a plan after 3 orders in a row don't go through"
  useEffect(() => {
    for (const plan of state.plans) {
      const on = noFundsCancelDate(plan, state.demo.noFundsFrom);
      if (on) dispatch({ type: 'autoCancelPlan', id: plan.id, on });
    }
  }, [state.plans, state.demo]);
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

/** Account numbers, adjusted by the "Low balance" demo switch. Order counts come from lib/activity.js. */
export function useAccount() {
  const { state } = useStore();
  const { outstanding, transactions } = useActivity();
  const counts = { outstandingOrders: outstanding.length, latestTransactions: transactions.length };
  if (state.demo.lowBalance) return { ...account, ...counts };
  return { ...account, ...counts, availableToTrade: account.availableBalance };
}

/** Fee per execution, set by the "Fees" demo switch. */
export const feeFor = (demo) => (demo.fees ? 1 : 0);

export const productById = (id) => allProducts.find((p) => p.id === id);

export const newPlanId = () => String(Math.floor(100300 + Math.random() * 899700));
