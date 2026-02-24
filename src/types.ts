
export interface Signal {
  id?: number;
  symbol: string;
  side: 'LONG' | 'SHORT';
  entryPrice: number;
  sl: number;
  tp: number;
  status: 'OPEN' | 'CLOSED' | 'CANCELED';
  result?: 'WIN' | 'LOSS' | 'BREAKEVEN';
  strategy: string;
  score: number;
  pnlPct?: number;
  timestamp: string;
  closeTime?: string;
  closePrice?: number;
  reason?: string;
}

export interface Liquidation {
  id?: number;
  symbol: string;
  side: 'LONG_LIQ' | 'SHORT_LIQ';
  price: number;
  quantity: number;
  usdValue: number;
  timestamp: number;
}

export interface PyramidTier {
  count: number;
  impact: number;
  threshold: number;
}

export interface PyramidState {
  BUY: Record<string, PyramidTier>;
  SELL: Record<string, PyramidTier>;
  ready: boolean;
}

export interface ScalpingState {
  signal: 'AL' | 'SAT' | 'HAZIRLAN' | 'BEKLE';
  score: number;
  momentum: number;
  rsi: number;
  delta: number;
  buyPressure: number;
  history: Array<{ signal: string; price: number; time: number; score: number }>;
}

export interface MarketState {
  symbol: string;
  currentPrice: number;
  pricePrecision: number;
  qtyPrecision: number;
  indicators: {
    ema50: number;
    ema200: number;
    rsi14: number;
    atr14: number;
    atrAvg: number;
    vwap: number;
    volRatio: number;
  };
  orderbook: {
    bidWall: number;
    askWall: number;
    imbalance: number;
    spread: number;
  };
  flow: {
    buyVol1m: number;
    sellVol1m: number;
    netFlow: number;
    delta1m: number;
    cvd: number;
    aggressor: 'ALICI BASKIN' | 'SATICI BASKIN' | 'NÖTR';
    whales: Array<{ side: string; usd: number; price: number; ago: number }>;
  };
  liquidation: {
    longVol: number;
    shortVol: number;
    cascade: string;
  };
  pyramid: PyramidState;
  scalping: ScalpingState;
  session: {
    pnl: number;
    winStreak: number;
    lossStreak: number;
    bestTrade: number;
    totalTrades: number;
    startTime: number;
  };
  heatmap: Array<{
    id: number;
    buy: number;
    sell: number;
    dominance: number; // 0-1
    intensity: number; // 0-1
  }>;
  liqClusters: Array<{
    price: number;
    vol: number;
    side: 'LONG' | 'SHORT';
  }>;
}

export const COIN_LIST = [
    "BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT","XRPUSDT",
    "DOGEUSDT","ADAUSDT","AVAXUSDT","DOTUSDT","MATICUSDT",
    "LINKUSDT","UNIUSDT","ATOMUSDT","LTCUSDT","ETCUSDT",
    "FILUSDT","APTUSDT","ARBUSDT","OPUSDT","SUIUSDT",
    "NEARUSDT","FTMUSDT","INJUSDT","TIAUSDT","SEIUSDT",
    "ORDIUSDT","WIFUSDT","PEPEUSDT","FLOKIUSDT","SHIBUSDT",
    "ONDOUSDT","RENDERUSDT","FETUSDT","RUNEUSDT","ICPUSDT",
    "HBARUSDT","XLMUSDT","TRXUSDT","TONUSDT","JUPUSDT",
    "PENDLEUSDT","BLURUSDT","ENAUSDT","AAVEUSDT","MKRUSDT",
];
