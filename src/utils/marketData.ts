export interface AssetMetadata {
  id: string;
  name: string;
  category: 'Forex' | 'Crypto' | 'Commodities' | 'Indices' | 'Synthetic Indices';
  basePrice: number;
  decimals: number;
  spread: number;
  volume24h: string;
  status: 'Market Open' | 'Market Closed';
}

export const ASSETS_LIST: AssetMetadata[] = [
  // Forex
  { id: 'EURUSD', name: 'EUR/USD', category: 'Forex', basePrice: 1.08450, decimals: 5, spread: 0.00012, volume24h: '5.2T', status: 'Market Open' },
  { id: 'GBPUSD', name: 'GBP/USD', category: 'Forex', basePrice: 1.27210, decimals: 5, spread: 0.00018, volume24h: '3.1T', status: 'Market Open' },
  { id: 'USDJPY', name: 'USD/JPY', category: 'Forex', basePrice: 157.350, decimals: 3, spread: 0.015, volume24h: '4.8T', status: 'Market Open' },
  
  // Crypto
  { id: 'BTCUSD', name: 'BTC/USD', category: 'Crypto', basePrice: 104283.50, decimals: 2, spread: 1.20, volume24h: '35.4B', status: 'Market Open' },
  { id: 'ETHUSD', name: 'ETH/USD', category: 'Crypto', basePrice: 3450.25, decimals: 2, spread: 0.35, volume24h: '18.1B', status: 'Market Open' },

  // Commodities
  { id: 'XAUUSD', name: 'Gold (XAU/USD)', category: 'Commodities', basePrice: 2335.50, decimals: 2, spread: 0.28, volume24h: '12.4B', status: 'Market Open' },
  { id: 'XAGUSD', name: 'Silver', category: 'Commodities', basePrice: 29.40, decimals: 2, spread: 0.02, volume24h: '2.8B', status: 'Market Open' },

  // Indices
  { id: 'US30', name: 'US30', category: 'Indices', basePrice: 39120.00, decimals: 2, spread: 2.10, volume24h: '8.4B', status: 'Market Open' },
  { id: 'NAS100', name: 'NAS100', category: 'Indices', basePrice: 19650.00, decimals: 2, spread: 1.80, volume24h: '11.2B', status: 'Market Open' },

  // Synthetic Indices
  { id: 'R_10', name: 'Volatility 10', category: 'Synthetic Indices', basePrice: 12500.00, decimals: 2, spread: 0.50, volume24h: '850M', status: 'Market Open' },
  { id: 'R_25', name: 'Volatility 25', category: 'Synthetic Indices', basePrice: 25320.00, decimals: 2, spread: 1.00, volume24h: '940M', status: 'Market Open' },
  { id: 'R_50', name: 'Volatility 50', category: 'Synthetic Indices', basePrice: 50120.00, decimals: 2, spread: 2.00, volume24h: '1.2B', status: 'Market Open' },
  { id: 'R_75', name: 'Volatility 75', category: 'Synthetic Indices', basePrice: 75410.00, decimals: 2, spread: 3.00, volume24h: '1.5B', status: 'Market Open' },
  { id: 'R_100', name: 'Volatility 100', category: 'Synthetic Indices', basePrice: 124530.80, decimals: 2, spread: 5.00, volume24h: '2.1B', status: 'Market Open' },
  { id: 'C_300', name: 'Crash 300', category: 'Synthetic Indices', basePrice: 3200.00, decimals: 2, spread: 0.80, volume24h: '420M', status: 'Market Open' },
  { id: 'B_500', name: 'Boom 500', category: 'Synthetic Indices', basePrice: 5100.00, decimals: 2, spread: 1.10, volume24h: '610M', status: 'Market Open' },
  { id: 'J_10', name: 'Jump 10', category: 'Synthetic Indices', basePrice: 10420.00, decimals: 2, spread: 0.40, volume24h: '310M', status: 'Market Open' },
  { id: 'J_25', name: 'Jump 25', category: 'Synthetic Indices', basePrice: 25150.00, decimals: 2, spread: 0.90, volume24h: '430M', status: 'Market Open' },
  { id: 'J_50', name: 'Jump 50', category: 'Synthetic Indices', basePrice: 50320.00, decimals: 2, spread: 1.70, volume24h: '520M', status: 'Market Open' },
  { id: 'J_75', name: 'Jump 75', category: 'Synthetic Indices', basePrice: 75240.00, decimals: 2, spread: 2.50, volume24h: '590M', status: 'Market Open' },
  { id: 'J_100', name: 'Jump 100', category: 'Synthetic Indices', basePrice: 100450.00, decimals: 2, spread: 3.40, volume24h: '780M', status: 'Market Open' },
];

export const getAssetById = (id: string): AssetMetadata => {
  return ASSETS_LIST.find(a => a.id === id) || ASSETS_LIST[0];
};

export const INITIAL_PRICE_MAP = ASSETS_LIST.reduce((acc, curr) => {
  acc[curr.id] = curr.basePrice;
  return acc;
}, {} as Record<string, number>);

export const DECIMALS_MAP = ASSETS_LIST.reduce((acc, curr) => {
  acc[curr.id] = curr.decimals;
  return acc;
}, {} as Record<string, number>);
