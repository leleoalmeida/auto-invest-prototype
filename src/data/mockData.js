/*
 * All fake data lives here. Change names, prices or the starting plans
 * in this file; nothing else needs to change.
 */

export const account = {
  balance: 93.19,
  portfolio: 59.62,
  cashEur: 33.56,
  availableToTrade: 11.96,
  // Shown under the amount input in the setup flow.
  availableBalance: 593.19,
  totalPL: -6.81,
  outstandingOrders: 3,
  latestTransactions: 8,
};

/* The "Most held ETFs in Auto Invest" list (MVP: ETFs only, 10 items). */
export const etfs = [
  { id: 'vwrl', name: 'Vanguard FTSE All-World UCITS ETF USD Dis', isin: 'IE00B3RBWM25', price: 118.42, change: 0.09, changePct: 0.54 },
  { id: 'vusa', name: 'Vanguard S&P 500 UCITS ETF USD Dis', isin: 'IE00B3XXRP09', price: 104.31, change: 0.21, changePct: 0.2 },
  { id: 'iwda', name: 'iShares Core MSCI World UCITS ETF USD (Acc)', isin: 'IE00B4L5Y983', price: 98.77, change: -0.12, changePct: -0.12 },
  { id: 'vwce', name: 'Vanguard FTSE All-World UCITS - (USD) Accumulating ETF', isin: 'IE00BK5BQT80', price: 132.05, change: 0.31, changePct: 0.23 },
  { id: 'tdiv', name: 'VanEck Ms Developed Markets Div Lead UCITS ETF', isin: 'NL0011683594', price: 43.18, change: 0.05, changePct: 0.12 },
  { id: 'tswe', name: 'VanEck World Equal Weight Screened UCITS ETF', isin: 'NL0010408704', price: 38.64, change: 0.11, changePct: 0.29 },
  { id: 'cspx', name: 'iShares Core S&P 500 UCITS ETF USD (Dist)', isin: 'IE0031442068', price: 52.9, change: 0.14, changePct: 0.27 },
  { id: 'iaex', name: 'iShares AEX UCITS ETF EUR (Dist)', isin: 'IE00B0M62Y33', price: 96.12, change: -0.2, changePct: -0.21 },
  { id: 'taex', name: 'VanEck AEX UCITS ETF', isin: 'NL0009272749', price: 87.4, change: 0.08, changePct: 0.09 },
  { id: 'sxr8', name: 'iShares Core S&P 500 UCITS ETF USD (Acc)', isin: 'IE00B5BMR087', price: 571.36, change: 1.02, changePct: 0.18 },
];

/* Extra products that only appear when searching. */
export const searchOnlyProducts = [
  { id: 'xmus', name: 'Xtrackers MSCI USA UCITS ETF 1C', isin: 'IE00BJ0KDR00', price: 168.9, change: 0.4, changePct: 0.24 },
  { id: 'ingr', name: 'Shares India INR Govt Bond', isin: 'IE000PT3UN36', price: 5.21, change: 0.01, changePct: 0.19 },
];

export const allProducts = [...etfs, ...searchOnlyProducts];

export const frequencies = ['Monthly', 'Quarterly', 'Semi-annually', 'Annually'];
export const executionDays = [5, 10, 20, 25];
export const amountPresets = [50, 100, 200];
export const minimumAmount = 1;
export const executionVenue = 'Société Générale OTC';

/*
 * Plans the demo starts with. Set this to [] to start on the empty state.
 * Dates are ISO strings (YYYY-MM-DD). lastExecution null = Indefinite.
 */
export const initialPlans = [
  { id: '100231', productId: 'vusa', amount: 50, frequency: 'Monthly', executionDay: 5, firstExecution: '2026-11-05', lastExecution: null, status: 'active' },
  { id: '100232', productId: 'xmus', amount: 50, frequency: 'Monthly', executionDay: 10, firstExecution: '2026-10-10', lastExecution: null, status: 'active' },
  { id: '100233', productId: 'iwda', amount: 75, frequency: 'Quarterly', executionDay: 20, firstExecution: '2026-09-20', lastExecution: '2027-12-20', status: 'paused', pauseFrom: '2026-12-01', pauseUntil: '2027-02-28' },
  { id: '100219', productId: 'tdiv', amount: 25, frequency: 'Monthly', executionDay: 25, firstExecution: '2026-03-25', lastExecution: '2026-09-25', status: 'inactive' },
];
