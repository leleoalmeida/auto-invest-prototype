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
};

/*
 * Auto Invest works with shares and ETFs. Each list below is a "Most held … in Auto Invest"
 * top list (10 items). `type` decides which Portfolio table a position lands in.
 */
export const topShares = [
  { id: 'asml', type: 'share', name: 'ASML Holding NV', symbol: 'ASML', isin: 'NL0010273215', price: 640.1, change: -0.6, changePct: -0.09 },
  { id: 'shel', type: 'share', name: 'Shell PLC', symbol: 'SHELL', isin: 'GB00BP6MXD84', price: 31.52, change: 0.08, changePct: 0.26 },
  { id: 'tsla', type: 'share', name: 'Tesla Inc', symbol: 'TSLA', isin: 'US88160R1014', price: 236.8, change: 2.15, changePct: 0.92 },
  { id: 'nvda', type: 'share', name: 'NVIDIA Corp', symbol: 'NVDA', isin: 'US67066G1040', price: 118.25, change: 1.4, changePct: 1.2 },
  { id: 'abn', type: 'share', name: 'ABN Amro Bank NV', symbol: 'ABN', isin: 'NL0011540547', price: 16.15, change: 0.09, changePct: 0.54 },
  { id: 'adyen', type: 'share', name: 'Adyen NV', symbol: 'ADYEN', isin: 'NL0012969182', price: 1412.6, change: -8.4, changePct: -0.59 },
  { id: 'rhm', type: 'share', name: 'Rheinmetall AG', symbol: 'RHM', isin: 'DE0007030033', price: 1580.5, change: 12.5, changePct: 0.8 },
  { id: 'inga', type: 'share', name: 'ING Groep NV', symbol: 'INGA', isin: 'NL0011821202', price: 16.29, change: 0.11, changePct: 0.7 },
  { id: 'pharm', type: 'share', name: 'Pharming Group NV', symbol: 'PHARM', isin: 'NL0010391025', price: 0.87, change: -0.01, changePct: -1.14 },
  { id: 'agn', type: 'share', name: 'Aegon Ltd', symbol: 'AGN', isin: 'BMG0112X1056', price: 5.94, change: 0.03, changePct: 0.51 },
];

export const etfs = [
  { id: 'vwrl', type: 'etf', name: 'Vanguard FTSE All-World UCITS ETF USD Dis', isin: 'IE00B3RBWM25', price: 118.42, change: 0.09, changePct: 0.54 },
  { id: 'vusa', type: 'etf', name: 'Vanguard S&P 500 UCITS ETF USD Dis', isin: 'IE00B3XXRP09', price: 104.31, change: 0.21, changePct: 0.2 },
  { id: 'iwda', type: 'etf', name: 'iShares Core MSCI World UCITS ETF USD (Acc)', isin: 'IE00B4L5Y983', price: 98.77, change: -0.12, changePct: -0.12 },
  { id: 'vwce', type: 'etf', name: 'Vanguard FTSE All-World UCITS - (USD) Accumulating ETF', isin: 'IE00BK5BQT80', price: 132.05, change: 0.31, changePct: 0.23 },
  { id: 'tdiv', type: 'etf', name: 'VanEck Ms Developed Markets Div Lead UCITS ETF', isin: 'NL0011683594', price: 43.18, change: 0.05, changePct: 0.12 },
  { id: 'tswe', type: 'etf', name: 'VanEck World Equal Weight Screened UCITS ETF', isin: 'NL0010408704', price: 38.64, change: 0.11, changePct: 0.29 },
  { id: 'cspx', type: 'etf', name: 'iShares Core S&P 500 UCITS ETF USD (Dist)', isin: 'IE0031442068', price: 52.9, change: 0.14, changePct: 0.27 },
  { id: 'iaex', type: 'etf', name: 'iShares AEX UCITS ETF EUR (Dist)', isin: 'IE00B0M62Y33', price: 96.12, change: -0.2, changePct: -0.21 },
  { id: 'taex', type: 'etf', name: 'VanEck AEX UCITS ETF', isin: 'NL0009272749', price: 87.4, change: 0.08, changePct: 0.09 },
  { id: 'sxr8', type: 'etf', name: 'iShares Core S&P 500 UCITS ETF USD (Acc)', isin: 'IE00B5BMR087', price: 571.36, change: 1.02, changePct: 0.18 },
];

/* Extra products that only appear when searching. */
export const searchOnlyProducts = [
  { id: 'aapl', type: 'share', name: 'Apple Inc.', symbol: 'AAPL', isin: 'US0378331005', price: 212.4, change: 1.12, changePct: 0.53 },
  { id: 'msft', type: 'share', name: 'Microsoft Corp.', symbol: 'MSFT', isin: 'US5949181045', price: 398.7, change: -1.3, changePct: -0.33 },
  { id: 'googl', type: 'share', name: 'Alphabet Inc. Class A', symbol: 'GOOGL', isin: 'US02079K3059', price: 162.35, change: 0.85, changePct: 0.53 },
  { id: 'xmus', type: 'etf', name: 'Xtrackers MSCI USA UCITS ETF 1C', isin: 'IE00BJ0KDR00', price: 168.9, change: 0.4, changePct: 0.24 },
  { id: 'ingr', type: 'etf', name: 'Shares India INR Govt Bond', isin: 'IE000PT3UN36', price: 5.21, change: 0.01, changePct: 0.19 },
];

export const allProducts = [...topShares, ...etfs, ...searchOnlyProducts];

/** "Share" / "ETF", as shown under product names */
export const typeLabel = (product) => (product.type === 'share' ? 'Share' : 'ETF');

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
  { id: '100234', productId: 'asml', amount: 100, frequency: 'Monthly', executionDay: 20, firstExecution: '2026-09-20', lastExecution: null, status: 'active' },
  { id: '100235', productId: 'aapl', amount: 50, frequency: 'Monthly', executionDay: 10, firstExecution: '2026-11-10', lastExecution: '2027-12-10', status: 'active' },
  { id: '100219', productId: 'tdiv', amount: 25, frequency: 'Monthly', executionDay: 25, firstExecution: '2026-03-25', lastExecution: '2026-09-25', status: 'inactive' },
];

/*
 * Auto Invest banner on the Markets page. Closing it hides it with no
 * confirmation; it comes back `reappearAfterDays` later, up to
 * `reappearTimes` times (the "N" from the design notes). After that it stays
 * closed. Change these two numbers to try other rules.
 */
export const marketsBanner = { reappearAfterDays: 7, reappearTimes: 2 };
