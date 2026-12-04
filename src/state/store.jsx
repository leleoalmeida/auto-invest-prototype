/*
 * The prototype's single source of truth. Plans you create, edit, pause or
 * cancel are kept here and saved to localStorage, so a page refresh keeps
 * the demo where it was. "Reset demo" clears it back to mockData.js.
 */
import { createContext, useContext, useEffect, useReducer } from 'react';
import { allProducts, initialPlans } from '../data/mockData.js';

const STORAGE_KEY = 'auto-invest-prototype:v1';

const initialState = {
  plans: initialPlans,
  hideIntro: false, // "Don't show this again" on the setup intro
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
      return reducer(state, { type: 'updatePlan', id: action.id, changes: { status: 'inactive' } });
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
    return saved ? { ...initialState, ...saved } : initialState;
  } catch {
    return initialState;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

export const productById = (id) => allProducts.find((p) => p.id === id);

export const newPlanId = () => String(Math.floor(100300 + Math.random() * 899700));
