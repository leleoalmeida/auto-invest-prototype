/*
 * Static content for the Markets page (Figma: "Desktop - Markets").
 * None of it is live market data; numbers are copied from the design.
 */
export const indices = [
  { id: 'aex', name: 'AEX', flag: 'nl', value: '666,53', change: 0.35 },
  { id: 'eu50', name: 'Europe 50', flag: 'eu', value: '4.695,24', change: 0.43 },
  { id: 'us500', name: 'USA 500', flag: 'us', value: '5.356,05', change: 0.19 },
  { id: 'ustech', name: 'USA TECH 100', flag: 'us', value: '18.568,04', change: 0.23 },
  { id: 'de40', name: 'Germany 40', flag: 'de', value: '17.813,24', change: -0.25 },
  { id: 'uk100', name: 'UK 100', flag: 'uk', value: '8.202,43', change: -0.85 },
  { id: 'aex2', name: 'AEX', flag: 'nl', value: '5.046,05', change: -0.85 },
];

export const periods = ['YTD', '1D', '1W', '1M', '3M', '6M', '1Y', '3Y', '5Y', 'ALL'];
export const chartY = ['15.000', '12.500', '10.000', '7.500', '5.000', '2.500'];
export const chartX = ["jul '21", "jan '22", "jul '22", "jan '23", "jul '23", "jan '24"];

export const winners = ['BE Semiconductor NV', 'Adyen NV', 'Prosus NV', 'NN Group NV'];
export const losers = ['Unilever PLC', 'DSM-Firmenich AG', 'Philips Koninklijke', 'Koninklijke Ahold Delhaize NV'];

export const latestNews = [
  'Europese beurzen hoger rond middaguur',
  'Beursblik: trage jaarstart verwacht bij Kendrion',
  'Futures voorspellen lichtgroene opening Wall Street',
  'Valuta: dollar stabiliseert na zwakke banencijfers',
  'Beursupdate: verzekeraars leiden AEX hoger',
  'Producentenprijzen eurozone blijven dalen',
  'Beursblik: inderdaad zwakke jaarstart voor TKH',
  'Beursblik: Degroof verlaagt koersdoel PostNL',
];

export const topNewsItems = [
  { id: 1, tags: ['Technology', 'Media & Telecoms'], title: 'Lorem ipsum dolor sit amet consectetur' },
  { id: 2, tags: ['Technology', 'Media & Telecoms'], title: 'Lorem ipsum dolor sit amet consectetur' },
  { id: 3, tags: ['Technology', 'Media & Telecoms'], title: 'Lorem ipsum dolor sit amet consectetur', quote: { symbol: 'AAAA', price: '$68,00', change: 6.25 } },
];

/* `topList` links a row to an existing Top list page (features/topLists). */
export const top10Lists = [
  { id: 'daily', title: 'Most traded Daily' },
  { id: 'weekly', title: 'Most traded Weekly' },
  { id: 'etfs', title: 'Most Held ETFs', topList: 'etfs' },
  { id: 'nl', title: 'Most traded in The Netherlands' },
  { id: 'pink', title: 'Pink Chip' },
];
export const top10Examples = 'ASML Holding NV, BE Semiconductor, ING Group NV';

export const currencies = [
  { name: 'EUR/USD', change: 2.9 },
  { name: 'EUR/GBP', change: -2.9 },
  { name: 'EUR/CHF', change: 2.9 },
  { name: 'EUR/JPY', change: 2.9 },
  { name: 'EUR/CAD', change: 2.9 },
];
export const futures = [
  { name: 'AEX', change: 2.9 },
  { name: 'DAX', change: -2.9 },
  { name: 'EURO STOXX 50', change: 2.9 },
  { name: 'S&P 500 E-mini', change: 2.9 },
  { name: 'NASDAQ 100 E-mini', change: 2.9 },
];
export const commodities = [
  { name: 'WTI Crude Oil', price: '1,0768', change: 2.9 },
  { name: 'Natural Gas', price: '1,0768', change: -2.9 },
  { name: 'Gold', price: '1,0768', change: 2.9 },
  { name: 'Silver', price: '1,0768', change: 2.9 },
  { name: 'Copper', price: '1,0768', change: 2.9 },
  { name: 'Palladium', price: '56,789', change: 2.9 },
  { name: 'Platinum', price: '56,789', change: 2.9 },
];
