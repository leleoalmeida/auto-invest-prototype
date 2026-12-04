/*
 * Everything that "happened" in the demo, derived from the plans, the sells
 * you placed and the demo settings. Nothing here is stored: change a plan or
 * move the clock and the Portfolio, Orders, Transactions and Inbox all follow.
 *
 *   executions   each plan date up to today (paused, skipped dates left out)
 *                → done, or failed when "No funds for orders" is on
 *   sells        from the sell flow; round numbers execute at once,
 *                fractional sells execute on the next trading day
 *   positions    buys − executed sells, per product
 *   outstanding  next order of every live plan + sells not executed yet
 *   history      executed and failed orders
 *   transactions executed buys and sells
 *   messages     Inbox messages (reminder, failed order, plan cancelled, plan ending)
 */
import { useMemo } from 'react';
import { executionsBetween, fromISO, isPausedOn, nextExecution, toISO, today } from './format.js';
import { productById, feeFor, useStore } from '../state/store.jsx';

const DAY = 86400000;
const addDays = (iso, n) => toISO(new Date(fromISO(iso).getTime() + n * DAY));
export const daysUntil = (iso) => Math.round((fromISO(iso) - today()) / DAY);

/* -3% … +5%, fixed per product so numbers do not jump between renders. */
function drift(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return -0.03 + (h % 80) / 1000;
}
/** Every Auto Invest buy of a product fills at this price (so it is also the break-even price). */
export const buyPrice = (product) => product.price / (1 + drift(product.id));

/* Fake but stable order ids */
const orderId = (...parts) => {
  let h = 7;
  for (const c of parts.join('|')) h = (h * 31 + c.charCodeAt(0)) % 9_000_000_000;
  return String(1_000_000_000 + h);
};

/** Plan dates up to `until` that should have run (inclusive). */
function planRuns(plan, until) {
  const end = plan.cancelledOn && fromISO(plan.cancelledOn) < until ? fromISO(plan.cancelledOn) : until;
  return executionsBetween(plan, fromISO(plan.firstExecution), end).filter(
    (iso) => !isPausedOn(plan, iso) && !plan.skipped?.includes(iso),
  );
}

/** The date a plan should be cancelled on after 3 failed orders in a row, or null. */
export function noFundsCancelDate(plan, noFundsFrom, until = today()) {
  if (!noFundsFrom || plan.status === 'inactive') return null;
  const failed = planRuns(plan, until).filter((iso) => iso >= noFundsFrom);
  return failed.length >= 3 ? failed[2] : null;
}

export function buildActivity({ plans: storedPlans, sells = [], demo }) {
  const now = today();
  // Apply the "3 failed orders" cancellation right away, so this render is consistent.
  // (StoreProvider saves the same change to the store.)
  const plans = storedPlans.map((plan) => {
    const on = noFundsCancelDate(plan, demo.noFundsFrom, now);
    return on ? { ...plan, status: 'inactive', cancelledOn: on, cancelReason: 'noFunds' } : plan;
  });
  const todayISO = toISO(now);
  const fee = feeFor(demo);

  /* Buys ------------------------------------------------------------------ */
  const executions = [];
  for (const plan of plans) {
    const product = productById(plan.productId);
    const price = buyPrice(product);
    for (const date of planRuns(plan, now)) {
      const failed = Boolean(demo.noFundsFrom && date >= demo.noFundsFrom);
      executions.push({
        id: orderId(plan.id, date),
        kind: 'buy',
        plan,
        product,
        date,
        amount: plan.amount,
        price,
        qty: failed ? 0 : plan.amount / price,
        fee: failed ? 0 : fee,
        status: failed ? 'failed' : 'executed',
        time: '09:00:00',
      });
    }
  }

  /* Sells ----------------------------------------------------------------- */
  const sellOrders = sells.map((s) => {
    const product = productById(s.productId);
    const executed = s.type === 'round' ? s.placedOn <= todayISO : s.placedOn < todayISO;
    return {
      id: s.id,
      kind: 'sell',
      type: s.type,
      product,
      date: executed && s.type === 'fractional' ? addDays(s.placedOn, 1) : s.placedOn,
      placedOn: s.placedOn,
      time: s.type === 'fractional' && executed ? '09:00:00' : s.time,
      qty: s.qty,
      price: product.price,
      amount: s.qty * product.price,
      fee: executed ? fee : 0,
      status: executed ? 'executed' : 'outstanding',
    };
  });

  /* Positions ------------------------------------------------------------- */
  const byProduct = new Map();
  const entry = (product) => {
    if (!byProduct.has(product.id)) byProduct.set(product.id, { product, bought: 0, sold: 0, pendingSell: 0, fees: 0, planIds: new Set() });
    return byProduct.get(product.id);
  };
  for (const e of executions) {
    if (e.status !== 'executed') continue;
    const p = entry(e.product);
    p.bought += e.qty;
    p.fees += e.fee;
    p.planIds.add(e.plan.id);
  }
  for (const s of sellOrders) {
    const p = entry(s.product);
    if (s.status === 'executed') {
      p.sold += s.qty;
      p.fees += s.fee;
    } else p.pendingSell += s.qty;
  }
  const positions = [];
  for (const { product, bought, sold, pendingSell, fees, planIds } of byProduct.values()) {
    const qty = bought - sold;
    if (qty < 1e-6) continue;
    const bep = buyPrice(product);
    const value = qty * product.price;
    const unrealised = qty * (product.price - bep);
    const realised = sold * (product.price - bep);
    positions.push({
      product,
      planIds: [...planIds],
      qty,
      available: Math.max(0, qty - pendingSell),
      price: product.price,
      value,
      bep,
      dayPL: qty * product.change,
      dayPLPct: product.changePct,
      unrealised,
      unrealisedPct: (unrealised / (qty * bep)) * 100,
      totalPL: unrealised + realised - fees,
    });
  }
  positions.sort((a, b) => a.product.name.localeCompare(b.product.name));

  /* Orders ---------------------------------------------------------------- */
  const upcoming = plans
    .map((plan) => {
      const date = nextExecution(plan, { afterToday: true });
      if (!date) return null;
      const product = productById(plan.productId);
      return { id: orderId(plan.id, date), kind: 'buy', plan, product, date, amount: plan.amount, qty: null, price: null, fee: 0, status: 'outstanding', time: '09:00:00' };
    })
    .filter(Boolean);
  const outstanding = [...upcoming, ...sellOrders.filter((s) => s.status === 'outstanding')].sort((a, b) => a.date.localeCompare(b.date));
  const history = [...executions, ...sellOrders.filter((s) => s.status === 'executed')].sort((a, b) => b.date.localeCompare(a.date));
  const transactions = history.filter((o) => o.status === 'executed');

  /* Inbox messages -------------------------------------------------------- */
  const messages = [];
  // Reminder for the next execution day, sent 3 days before
  const nextDay = upcoming.map((o) => o.date).sort()[0];
  if (nextDay && daysUntil(nextDay) <= 3) {
    const orders = upcoming.filter((o) => o.date === nextDay);
    messages.push({ id: `reminder-${nextDay}`, type: 'reminder', date: addDays(nextDay, -3), runDate: nextDay, orders });
  }
  for (const e of executions) {
    if (e.status !== 'failed') continue;
    const next = executionsBetween(e.plan, fromISO(addDays(e.date, 1)), fromISO(addDays(e.date, 400)))[0];
    const cancelled = e.plan.cancelReason === 'noFunds' && e.plan.cancelledOn <= e.date;
    messages.push({ id: `failed-${e.id}`, type: 'failed', date: e.date, order: e, nextDate: cancelled ? null : next });
  }
  for (const plan of plans) {
    const product = productById(plan.productId);
    if (plan.cancelReason === 'noFunds') {
      messages.push({ id: `cancelled-${plan.id}`, type: 'cancelled', date: plan.cancelledOn, plan, product });
    }
    if (plan.lastExecution) {
      const sent = addDays(plan.lastExecution, -30);
      const stillRunning = !plan.cancelledOn || plan.cancelledOn >= sent;
      if (sent <= todayISO && stillRunning) messages.push({ id: `ending-${plan.id}`, type: 'ending', date: sent, plan, product });
    }
  }
  messages.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));

  return { executions, positions, outstanding, history, transactions, messages };
}

/** Memoised activity for the current store state. */
export function useActivity() {
  const { state } = useStore();
  const { plans, sells, demo } = state;
  // today() depends on demo.monthsAhead, which is part of `demo`
  return useMemo(() => buildActivity({ plans, sells, demo }), [plans, sells, demo]);
}

/** Inbox title for a message (also used for push notifications). */
export function messageTitle(m) {
  if (m.type === 'reminder') return 'Upcoming Auto Invest reminder';
  if (m.type === 'failed') return `Auto Invest order didn’t go through (Plan ID: ${m.order.plan.id})`;
  if (m.type === 'cancelled') return `Your Auto Invest plan has been cancelled (Plan ID: ${m.plan.id})`;
  return `Auto Invest plan ending soon (Plan ID: ${m.plan.id})`;
}
