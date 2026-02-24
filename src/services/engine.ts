import { MarketState, Signal } from '../types';
import { binanceService } from './binance';
import { audioService } from './audio';

/**
 * Strategy Engine
 * Evaluates market state against multiple strategies to generate signals.
 * NO MOCK DATA. PURE LOGIC.
 */
export class StrategyEngine {
  private signals: Signal[] = [];
  private lastSignalTime: number = 0;
  private COOLDOWN = 60000; // 1 minute cooldown between signals

  constructor() {
    // Listen to market updates
    binanceService.on('update', (state: MarketState) => {
      this.evaluate(state);
    });
  }

  public getActiveSignals(): Signal[] {
    return this.signals.filter(s => s.status === 'OPEN');
  }

  private evaluate(state: MarketState) {
    const now = Date.now();
    if (now - this.lastSignalTime < this.COOLDOWN) return;

    // 1. EMA Cross Strategy
    // Bullish: Price > EMA50 > EMA200
    // Bearish: Price < EMA50 < EMA200
    const { ema50, ema200, rsi14, vwap } = state.indicators;
    const price = state.currentPrice;

    if (price > ema50 && ema50 > ema200 && rsi14 < 70) {
      this.createSignal(state, 'LONG', 'EMA_TREND', 'Trend Following EMA50 > EMA200');
    } else if (price < ema50 && ema50 < ema200 && rsi14 > 30) {
      this.createSignal(state, 'SHORT', 'EMA_TREND', 'Trend Following EMA50 < EMA200');
    }

    // 2. RSI Reversal Strategy
    // Long: RSI < 30 (Oversold) AND Price > VWAP (Recovery)
    // Short: RSI > 70 (Overbought) AND Price < VWAP (Rejection)
    if (rsi14 < 30 && price > vwap) {
      this.createSignal(state, 'LONG', 'RSI_REVERSAL', 'Oversold RSI + VWAP Recovery');
    } else if (rsi14 > 70 && price < vwap) {
      this.createSignal(state, 'SHORT', 'RSI_REVERSAL', 'Overbought RSI + VWAP Rejection');
    }

    // 3. Orderbook Imbalance Strategy
    // Long: Bid Wall > Ask Wall * 1.5 AND Imbalance > 0.6
    // Short: Ask Wall > Bid Wall * 1.5 AND Imbalance < 0.4
    const { bidWall, askWall, imbalance } = state.orderbook;
    if (bidWall > askWall * 1.5 && imbalance > 0.6) {
      this.createSignal(state, 'LONG', 'OB_IMBALANCE', 'Strong Bid Wall Support');
    } else if (askWall > bidWall * 1.5 && imbalance < 0.4) {
      this.createSignal(state, 'SHORT', 'OB_IMBALANCE', 'Strong Ask Wall Resistance');
    }
  }

  private createSignal(state: MarketState, side: 'LONG' | 'SHORT', strategy: string, reason: string) {
    const price = state.currentPrice;
    const atr = state.indicators.atr14 || price * 0.01; // Fallback if ATR not ready

    // Smart TP/SL Calculation
    // SL = 2 * ATR
    // TP = 3 * ATR (1.5 R:R)
    const slDist = atr * 2;
    const tpDist = atr * 3;

    const sl = side === 'LONG' ? price - slDist : price + slDist;
    const tp = side === 'LONG' ? price + tpDist : price - tpDist;

    const signal: Signal = {
      id: Date.now(),
      symbol: state.symbol,
      side,
      entryPrice: price,
      sl: Number(sl.toFixed(state.pricePrecision)),
      tp: Number(tp.toFixed(state.pricePrecision)),
      status: 'OPEN',
      strategy,
      score: Math.abs(state.scalping.score),
      timestamp: new Date().toISOString(),
      reason
    };

    this.signals.push(signal);
    this.lastSignalTime = Date.now();
    
    // Play Sound
    if (side === 'LONG') audioService.playSuccess();
    else audioService.playWarning();

    // Emit signal event via BinanceService (or a dedicated event bus)
    // For now, we attach it to the service so UI can read it
    binanceService.activeSignals = this.signals.slice(-10); // Keep last 10
  }
}

export const strategyEngine = new StrategyEngine();
