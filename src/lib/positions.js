/*
 * Derives the "Trackers (ETFs) via Auto Invest" positions from the plans.
 * Every past execution (first execution → today, skipping paused dates) buys
 * `amount` euros of the ETF. All numbers are fake but stable: the break-even
 * price (BEP) is the current price nudged by a fixed per-product drift.
 */
import { executionsBetween, fromISO, isPausedOn, today } from './format.js';
import { productById } from '../state/store.jsx';

/* -3% … +5%, fixed per product so numbers do not jump between renders. */
function drift(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return -0.03 + (h % 80) / 1000;
}

/** @param fee cost per execution (the demo panel's Fees switch), subtracted in Total P/L */
export function autoInvestPositions(plans, { fee = 0, until = today() } = {}) {
  const byProduct = new Map();
  for (const plan of plans) {
    const end = plan.cancelledOn && fromISO(plan.cancelledOn) < until ? fromISO(plan.cancelledOn) : until;
    const runs = executionsBetween(plan, fromISO(plan.firstExecution), end).filter((iso) => !isPausedOn(plan, iso));
    if (!runs.length) continue;
    const entry = byProduct.get(plan.productId) ?? { invested: 0, executions: 0, planIds: [] };
    entry.invested += runs.length * plan.amount;
    entry.executions += runs.length;
    entry.planIds.push(plan.id);
    byProduct.set(plan.productId, entry);
  }

  return [...byProduct.entries()].map(([productId, { invested, executions, planIds }]) => {
    const product = productById(productId);
    const bep = product.price / (1 + drift(productId));
    const qty = invested / bep;
    const value = qty * product.price;
    const unrealised = value - invested;
    return {
      product,
      planIds,
      qty,
      price: product.price,
      value,
      bep,
      dayPL: qty * product.change,
      dayPLPct: product.changePct,
      unrealised,
      unrealisedPct: (unrealised / invested) * 100,
      totalPL: unrealised - executions * fee,
    };
  });
}
