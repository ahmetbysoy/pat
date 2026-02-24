import { MarketState, Signal, Liquidation } from '../types';

type MarketEventListener = (data: any) => void;

const BASE_WS = "wss://fstream.binance.com";

export class MarketDataService {
  private ws: WebSocket | null = null;
  private symbol: string = "BTCUSDT";
  private reconnectTimer: any = null;
  private isRunning: boolean = false;
  private listeners: Record<string, MarketEventListener[]> = {};
  
  // Buffers for calculation
  private tradeBuffer: Array<{ price: number; qty: number; side: 'BUY' | 'SELL'; time: number }> = [];
  private klineBuffer: Array<{ close: number; time: number }> = [];
  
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

  public setSymbol(symbol: string) {
    if (this.symbol === symbol && this.isRunning) return;
    this.symbol = symbol.toUpperCase();
    this.state.symbol = this.symbol;
    this.connect();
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
      console.log(`[MarketData] Connected to ${this.symbol}`);
      this.isRunning = true;
      this.emit('connected', true);
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        this.handleMessage(msg);
      } catch (e) {
        console.error('[MarketData] Parse error', e);
      }
    };

    this.ws.onclose = () => {
      console.log('[MarketData] Disconnected');
      this.isRunning = false;
      this.emit('connected', false);
      this.reconnect();
    };

    this.ws.onerror = (err) => {
      console.error('[MarketData] Error', err);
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
    
    // Emit update periodically or on critical events
    // For React performance, we might throttle this in the hook, 
    // but here we emit every update type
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

    // Scalping Score Calculation (Simple Momentum)
    this.calculateScalpingScore();
  }

  private processKline(data: any) {
    const k = data.k;
    const close = parseFloat(k.c);
    
    // Update Indicators (Simplified for client-side)
    // In a real app, use a library like 'technicalindicators'
    // Here we approximate EMA
    const alpha50 = 2 / (50 + 1);
    const alpha200 = 2 / (200 + 1);
    
    if (this.state.indicators.ema50 === 0) this.state.indicators.ema50 = close;
    else this.state.indicators.ema50 = (close - this.state.indicators.ema50) * alpha50 + this.state.indicators.ema50;

    if (this.state.indicators.ema200 === 0) this.state.indicators.ema200 = close;
    else this.state.indicators.ema200 = (close - this.state.indicators.ema200) * alpha200 + this.state.indicators.ema200;

    // RSI Approximation
    if (k.x) { // Candle closed
        this.klineBuffer.push({ close, time: k.t });
        if (this.klineBuffer.length > 15) {
            this.klineBuffer.shift();
            // Calculate RSI-14
            let gains = 0, losses = 0;
            for (let i = 1; i < this.klineBuffer.length; i++) {
                const diff = this.klineBuffer[i].close - this.klineBuffer[i-1].close;
                if (diff > 0) gains += diff;
                else losses -= diff;
            }
            const avgGain = gains / 14;
            const avgLoss = losses / 14;
            const rs = avgGain / (avgLoss || 1);
            this.state.indicators.rsi14 = 100 - (100 / (1 + rs));
            this.state.scalping.rsi = this.state.indicators.rsi14;
        }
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
    
    // Generate Signal if strong
    if (Math.abs(score) > 80) {
        // Simple signal generation logic
        // In real app, check cooldown, etc.
    }
  }
}

export const marketData = new MarketDataService();
