import { MarketState, Signal, Liquidation } from '../types';
import { TechnicalAnalysis } from './math';

type MarketEventListener = (data: any) => void;

const BASE_WS = "wss://fstream.binance.com";
const BASE_API = "https://fapi.binance.com";

export class BinanceService {
  private ws: WebSocket | null = null;
  private symbol: string = "BTCUSDT";
  private reconnectTimer: any = null;
  private isRunning: boolean = false;
  private listeners: Record<string, MarketEventListener[]> = {};
  
  // Buffers for calculation
  private tradeBuffer: Array<{ price: number; qty: number; side: 'BUY' | 'SELL'; time: number }> = [];
  private klineBuffer: Array<{ open: number; high: number; low: number; close: number; volume: number; time: number }> = [];
  
  // State
  public state: MarketState = {
    symbol: "BTCUSDT",
    currentPrice: 0,
    pricePrecision: 2,
    qtyPrecision: 3,
    indicators: { ema50: 0, ema200: 0, rsi14: 50, atr14: 0, atrAvg: 0, vwap: 0, volRatio: 0 },
    orderbook: { bidWall: 0, askWall: 0, imbalance: 0.5, spread: 0 },
    flow: { 
      buyVol1m: 0, sellVol1m: 0, netFlow: 0, delta1m: 0, cvd: 0, 
      aggressor: 'NÖTR', whales: [] 
    },
    liquidation: { longVol: 0, shortVol: 0, cascade: '' },
    pyramid: { BUY: {}, SELL: {}, ready: false },
    scalping: { 
      signal: 'BEKLE', score: 0, momentum: 0, rsi: 50, delta: 0, buyPressure: 50, history: [] 
    },
    session: {
      pnl: 0, winStreak: 0, lossStreak: 0, bestTrade: 0, totalTrades: 0, startTime: Date.now()
    },
    heatmap: [],
    liqClusters: []
  };

  public activeSignals: Signal[] = [];

  constructor() {
    // Initialize
  }

  public on(event: string, callback: MarketEventListener) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  public off(event: string, callback: MarketEventListener) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  private emit(event: string, data: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  public async setSymbol(symbol: string) {
    if (this.symbol === symbol && this.isRunning) return;
    this.symbol = symbol.toUpperCase();
    this.state.symbol = this.symbol;
    
    // Reset state for new symbol
    this.resetState();
    
    // 1. Fetch History (Warm-up)
    await this.fetchHistoricalData();

    // 2. Connect WS
    this.connect();
  }

  private resetState() {
    this.tradeBuffer = [];
    this.klineBuffer = [];
    this.state.currentPrice = 0;
    this.state.indicators = { ema50: 0, ema200: 0, rsi14: 50, atr14: 0, atrAvg: 0, vwap: 0, volRatio: 0 };
    this.state.flow = { buyVol1m: 0, sellVol1m: 0, netFlow: 0, delta1m: 0, cvd: 0, aggressor: 'NÖTR', whales: [] };
    this.state.liquidation = { longVol: 0, shortVol: 0, cascade: '' };
    this.state.pyramid = { BUY: {}, SELL: {}, ready: false };
    this.state.scalping = { signal: 'BEKLE', score: 0, momentum: 0, rsi: 50, delta: 0, buyPressure: 50, history: [] };
    this.state.liqClusters = [];
    this.activeSignals = [];
  }

  private async fetchHistoricalData() {
    try {
      console.log(`[Binance] Fetching history for ${this.symbol}...`);
      const response = await fetch(`${BASE_API}/fapi/v1/klines?symbol=${this.symbol}&interval=1m&limit=200`);
      const data = await response.json();
      
      if (Array.isArray(data)) {
        this.klineBuffer = data.map((k: any) => ({
          time: k[0],
          open: parseFloat(k[1]),
          high: parseFloat(k[2]),
          low: parseFloat(k[3]),
          close: parseFloat(k[4]),
          volume: parseFloat(k[5])
        }));

        // Calculate initial indicators
        const closes = this.klineBuffer.map(k => k.close);
        const highs = this.klineBuffer.map(k => k.high);
        const lows = this.klineBuffer.map(k => k.low);
        const volumes = this.klineBuffer.map(k => k.volume);

        // Warm up EMA
        this.state.indicators.ema50 = TechnicalAnalysis.sma(closes, 50); // Start with SMA
        this.state.indicators.ema200 = TechnicalAnalysis.sma(closes, 200); // Start with SMA

        // Warm up RSI
        this.state.indicators.rsi14 = TechnicalAnalysis.rsi(closes, 14);

        // Warm up ATR
        this.state.indicators.atr14 = TechnicalAnalysis.atr(highs, lows, closes, 14);

        // Warm up VWAP
        this.state.indicators.vwap = TechnicalAnalysis.vwap(this.klineBuffer.slice(-50)); // Last 50 candles

        console.log(`[Binance] History loaded. RSI: ${this.state.indicators.rsi14.toFixed(2)}`);
        this.state.currentPrice = closes[closes.length - 1];
        this.emit('update', this.state);
      }
    } catch (e) {
      console.error('[Binance] Failed to fetch history', e);
    }
  }

  private connect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    const s = this.symbol.toLowerCase();
    // Subscribe to aggTrade, kline_1m (for fast updates), depth5 (for orderbook), forceOrder
    const streams = [
      `${s}@aggTrade`,
      `${s}@kline_1m`,
      `${s}@depth5`,
      `!forceOrder@arr`
    ].join('/');

    this.ws = new WebSocket(`${BASE_WS}/stream?streams=${streams}`);

    this.ws.onopen = () => {
      console.log(`[Binance] Connected to ${this.symbol}`);
      this.isRunning = true;
      this.emit('connected', true);
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        this.handleMessage(msg);
      } catch (e) {
        console.error('[Binance] Parse error', e);
      }
    };

    this.ws.onclose = () => {
      console.log('[Binance] Disconnected');
      this.isRunning = false;
      this.emit('connected', false);
      this.reconnect();
    };

    this.ws.onerror = (err) => {
      console.error('[Binance] Error', err);
    };
  }

  private reconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => this.connect(), 3000);
  }

  private handleMessage(msg: any) {
    if (!msg.data) return;
    const stream = msg.stream;
    const data = msg.data;

    if (stream.includes('aggTrade')) {
      this.processTrade(data);
    } else if (stream.includes('kline')) {
      this.processKline(data);
    } else if (stream.includes('depth')) {
      this.processDepth(data);
    } else if (stream.includes('forceOrder')) {
      this.processLiq(data);
    }
    
    this.emit('update', this.state);
  }

  private processTrade(data: any) {
    const price = parseFloat(data.p);
    const qty = parseFloat(data.q);
    const isBuyerMaker = data.m; // true = SELL, false = BUY
    const side = isBuyerMaker ? 'SELL' : 'BUY';
    const time = data.T;

    this.state.currentPrice = price;

    // Update Flow Metrics
    if (side === 'BUY') {
      this.state.flow.buyVol1m += qty;
      this.state.flow.netFlow += qty;
    } else {
      this.state.flow.sellVol1m += qty;
      this.state.flow.netFlow -= qty;
    }

    // Buffer for calculations
    this.tradeBuffer.push({ price, qty, side, time });
    
    // Clean old trades (> 1 min)
    const now = Date.now();
    this.tradeBuffer = this.tradeBuffer.filter(t => now - t.time < 60000);

    // Recalculate 1m stats from buffer
    const buys = this.tradeBuffer.filter(t => t.side === 'BUY').reduce((a, b) => a + b.qty, 0);
    const sells = this.tradeBuffer.filter(t => t.side === 'SELL').reduce((a, b) => a + b.qty, 0);
    this.state.flow.buyVol1m = buys;
    this.state.flow.sellVol1m = sells;
    this.state.flow.delta1m = buys - sells;
    this.state.flow.cvd += (side === 'BUY' ? qty : -qty);

    // Whale Detection (> $50k approx)
    const usdValue = price * qty;
    if (usdValue > 50000) {
      this.state.flow.whales.unshift({
        side,
        usd: usdValue,
        price,
        ago: 0 // Will be calculated in UI
      });
      if (this.state.flow.whales.length > 50) this.state.flow.whales.pop();
      
      // Update Pyramid
      const level = Math.floor(price / 10) * 10; // Group by $10
      const key = level.toString();
      const target = side === 'BUY' ? this.state.pyramid.BUY : this.state.pyramid.SELL;
      
      if (!target[key]) target[key] = { count: 0, impact: 0, threshold: 0 };
      target[key].count++;
      target[key].impact += usdValue;
    }

    // Update Heatmap (5-second buckets)
    const bucketTime = Math.floor(time / 5000) * 5000;
    let bucket = this.state.heatmap.find(h => h.id === bucketTime);
    
    if (!bucket) {
        bucket = { id: bucketTime, buy: 0, sell: 0, dominance: 0.5, intensity: 0 };
        this.state.heatmap.unshift(bucket);
        if (this.state.heatmap.length > 20) this.state.heatmap.pop();
    }

    if (side === 'BUY') bucket.buy += qty;
    else bucket.sell += qty;

    const total = bucket.buy + bucket.sell;
    bucket.dominance = bucket.buy / (total || 1);
    
    // Intensity relative to recent max (simplified)
    const maxVol = Math.max(...this.state.heatmap.map(h => h.buy + h.sell), 10);
    bucket.intensity = total / maxVol;

    // Scalping Score Calculation (Simple Momentum)
    this.calculateScalpingScore();
  }

  private processKline(data: any) {
    const k = data.k;
    const close = parseFloat(k.c);
    const high = parseFloat(k.h);
    const low = parseFloat(k.l);
    const volume = parseFloat(k.v);
    
    // Update Indicators (Real-time approximation)
    this.state.indicators.ema50 = TechnicalAnalysis.ema(close, this.state.indicators.ema50, 50);
    this.state.indicators.ema200 = TechnicalAnalysis.ema(close, this.state.indicators.ema200, 200);

    // RSI Approximation (Real-time)
    // For true RSI, we need closed candles, but we can approximate with current close
    // if we treat it as a potential close.
    // However, to keep it clean, we only update RSI on candle close or significant moves.
    
    if (k.x) { // Candle closed
        this.klineBuffer.push({ close, high, low, open: parseFloat(k.o), volume, time: k.t });
        if (this.klineBuffer.length > 200) this.klineBuffer.shift();
        
        // Recalculate precise indicators on close
        const closes = this.klineBuffer.map(k => k.close);
        const highs = this.klineBuffer.map(k => k.high);
        const lows = this.klineBuffer.map(k => k.low);

        this.state.indicators.rsi14 = TechnicalAnalysis.rsi(closes, 14);
        this.state.indicators.atr14 = TechnicalAnalysis.atr(highs, lows, closes, 14);
        this.state.scalping.rsi = this.state.indicators.rsi14;
    }
  }

  private processDepth(data: any) {
    // data.b = bids [[price, qty], ...], data.a = asks
    const bids = data.b.map((x: any) => [parseFloat(x[0]), parseFloat(x[1])]);
    const asks = data.a.map((x: any) => [parseFloat(x[0]), parseFloat(x[1])]);

    if (bids.length > 0 && asks.length > 0) {
        const bestBid = bids[0][0];
        const bestAsk = asks[0][0];
        const spread = ((bestAsk - bestBid) / bestBid) * 100;
        
        // Calculate Walls (Simple sum of top 5 levels)
        const bidVol = bids.reduce((acc: number, item: number[]) => acc + item[1], 0);
        const askVol = asks.reduce((acc: number, item: number[]) => acc + item[1], 0);
        
        this.state.orderbook.bidWall = bids[0][0]; // Simplified
        this.state.orderbook.askWall = asks[0][0];
        this.state.orderbook.spread = spread;
        this.state.orderbook.imbalance = bidVol / (bidVol + askVol);
    }
  }

  private processLiq(data: any) {
    const o = data.o;
    if (o.s !== this.symbol) return;
    
    const liq: Liquidation = {
      symbol: o.s,
      side: o.S === 'SELL' ? 'LONG_LIQ' : 'SHORT_LIQ',
      price: parseFloat(o.ap),
      quantity: parseFloat(o.q),
      usdValue: parseFloat(o.ap) * parseFloat(o.q),
      timestamp: Date.now()
    };
    
    this.state.liqClusters.unshift({
        price: liq.price,
        vol: liq.usdValue,
        side: liq.side === 'LONG_LIQ' ? 'LONG' : 'SHORT'
    });
    if (this.state.liqClusters.length > 20) this.state.liqClusters.pop();

    if (liq.side === 'LONG_LIQ') this.state.liquidation.longVol += liq.usdValue;
    else this.state.liquidation.shortVol += liq.usdValue;
    
    // Check Cascade
    if (liq.usdValue > 100000) {
        this.state.liquidation.cascade = 'WARNING';
    }
  }

  private calculateScalpingScore() {
    // Simple logic: Flow Delta + RSI + Trend
    let score = 0;
    
    // 1. Flow Contribution (-50 to +50)
    const flowRatio = this.state.flow.buyVol1m / (this.state.flow.buyVol1m + this.state.flow.sellVol1m || 1);
    score += (flowRatio - 0.5) * 100;

    // 2. RSI Contribution
    const rsi = this.state.indicators.rsi14;
    if (rsi > 70) score -= 20; // Overbought
    if (rsi < 30) score += 20; // Oversold

    // 3. Trend
    if (this.state.currentPrice > this.state.indicators.ema50) score += 10;
    else score -= 10;

    // Clamp -100 to 100
    score = Math.max(-100, Math.min(100, score));
    
    this.state.scalping.score = Math.round(score);
    this.state.scalping.signal = score > 60 ? 'AL' : score < -60 ? 'SAT' : 'BEKLE';
  }
}

export const binanceService = new BinanceService();
