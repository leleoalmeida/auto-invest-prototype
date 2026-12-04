/* Formatting and date helpers. DEGIRO uses European number formats. */

const eur = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** € 1.234,56 (with a space, as in tables) */
export const money = (n) => `€ ${eur.format(n)}`;

/** €1.234,56 (no space, as in the big amount display) */
export const moneyTight = (n) => `€${eur.format(n)}`;

export const signed = (n) => `${n > 0 ? '+' : ''}${eur.format(n)}`;

export const ordinal = (d) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = d % 100;
  return d + (s[(v - 20) % 10] || s[v] || s[0]);
};

const pad = (n) => String(n).padStart(2, '0');

export const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const fromISO = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** 05-10-2026 (tables) */
export const dateShort = (iso) => {
  const d = fromISO(iso);
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
};

/** 05/12/2026 09:00:00 (Orders and Transactions tables) */
export const dateTime = (iso, time = '09:00:00') => `${dateShort(iso).replace(/-/g, '/')} ${time}`;

/** October 5, 2026 (setup flow) */
export const dateLong = (iso) =>
  fromISO(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** April, 2026 (last execution menu) */
export const monthYear = (iso) => {
  const d = fromISO(iso);
  return `${d.toLocaleDateString('en-US', { month: 'long' })}, ${d.getFullYear()}`;
};

export const monthsPerPeriod = { Monthly: 1, Quarterly: 3, 'Semi-annually': 6, Annually: 12 };

/* The demo panel can move the clock forward by whole months ("fast-forward"). */
let monthsAhead = 0;
export const setMonthsAhead = (n) => {
  monthsAhead = n;
};

export const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (monthsAhead) d.setMonth(d.getMonth() + monthsAhead);
  return d;
};

/** The next `count` dates that fall on `day` of the month, from tomorrow on. */
export function upcomingDates(day, count = 6, from = today()) {
  const dates = [];
  const d = new Date(from.getFullYear(), from.getMonth(), day);
  if (d <= from) d.setMonth(d.getMonth() + 1);
  while (dates.length < count) {
    dates.push(toISO(d));
    d.setMonth(d.getMonth() + 1);
  }
  return dates;
}

/** Every execution date of a plan between two dates (inclusive). */
export function executionsBetween(plan, start, end) {
  const step = monthsPerPeriod[plan.frequency];
  const out = [];
  const d = fromISO(plan.firstExecution);
  const last = plan.lastExecution ? fromISO(plan.lastExecution) : null;
  let guard = 0;
  while (d <= end && guard++ < 500) {
    if (last && d > last) break;
    if (d >= start) out.push(toISO(d));
    d.setMonth(d.getMonth() + step);
  }
  return out;
}

export function isPausedOn(plan, iso) {
  return plan.status === 'paused' && plan.pauseFrom <= iso && iso <= plan.pauseUntil;
}

/** Next date this plan will actually run (paused and deleted dates left out), or null. */
export function nextExecution(plan, { afterToday = false } = {}) {
  if (plan.status === 'inactive') return null;
  const start = today();
  if (afterToday) start.setDate(start.getDate() + 1);
  const end = new Date(start.getFullYear() + 5, start.getMonth(), start.getDate());
  return executionsBetween(plan, start, end).find((iso) => !isPausedOn(plan, iso) && !plan.skipped?.includes(iso)) ?? null;
}
