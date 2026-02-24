/**
 * Advanced Mathematical Analysis Library for Trading
 * Contains pure functions for technical indicators and statistical analysis.
 * NO APPROXIMATIONS. REAL FORMULAS ONLY.
 */

export class TechnicalAnalysis {
  
  /**
   * Calculates Simple Moving Average (SMA)
   * @param data Array of numbers
   * @param period Period length
   */
  static sma(data: number[], period: number): number {
    if (data.length < period) return 0;
    const slice = data.slice(-period);
    const sum = slice.reduce((a, b) => a + b, 0);
    return sum / period;
  }

  /**
   * Calculates Exponential Moving Average (EMA)
   * Formula: (Close - PreviousEMA) * Multiplier + PreviousEMA
   * @param currentPrice Current candle close
   * @param previousEma Previous EMA value
   * @param period Period length
   */
  static ema(currentPrice: number, previousEma: number, period: number): number {
    if (previousEma === 0) return currentPrice; // Initialize with current price if no history
    const multiplier = 2 / (period + 1);
    return (currentPrice - previousEma) * multiplier + previousEma;
  }

  /**
   * Calculates Relative Strength Index (RSI) using Wilder's Smoothing
   * @param closes Array of closing prices (must be at least period + 1 length)
   * @param period RSI period (default 14)
   */
  static rsi(closes: number[], period: number = 14): number {
    if (closes.length < period + 1) return 50; // Not enough data

    let gains = 0;
    let losses = 0;

    // Calculate initial average gain/loss
    for (let i = 1; i <= period; i++) {
      const change = closes[i] - closes[i - 1];
      if (change > 0) gains += change;
      else losses += Math.abs(change);
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    // Smooth with subsequent data
    for (let i = period + 1; i < closes.length; i++) {
      const change = closes[i] - closes[i - 1];
      const gain = change > 0 ? change : 0;
      const loss = change < 0 ? Math.abs(change) : 0;

      avgGain = ((avgGain * (period - 1)) + gain) / period;
      avgLoss = ((avgLoss * (period - 1)) + loss) / period;
    }

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }

  /**
   * Calculates Average True Range (ATR)
   * Used for volatility-based Stop Loss / Take Profit
   * @param highs Array of high prices
   * @param lows Array of low prices
   * @param closes Array of close prices
   * @param period ATR period (default 14)
   */
  static atr(highs: number[], lows: number[], closes: number[], period: number = 14): number {
    if (highs.length < period + 1) return 0;

    const trs: number[] = [];
    
    // Calculate True Ranges
    for (let i = 1; i < highs.length; i++) {
      const hl = highs[i] - lows[i];
      const hc = Math.abs(highs[i] - closes[i - 1]);
      const lc = Math.abs(lows[i] - closes[i - 1]);
      trs.push(Math.max(hl, hc, lc));
    }

    // First ATR is simple average of TRs
    let atr = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;

    // Subsequent ATRs are smoothed
    for (let i = period; i < trs.length; i++) {
      atr = ((atr * (period - 1)) + trs[i]) / period;
    }

    return atr;
  }

  /**
   * Calculates Volume Weighted Average Price (VWAP)
   * Resets daily (simplified here to window based for continuous stream)
   * @param prices Array of {high, low, close, volume}
   */
  static vwap(candles: { high: number, low: number, close: number, volume: number }[]): number {
    let cumVol = 0;
    let cumVolPrice = 0;

    for (const c of candles) {
      const typicalPrice = (c.high + c.low + c.close) / 3;
      cumVolPrice += typicalPrice * c.volume;
      cumVol += c.volume;
    }

    return cumVol === 0 ? 0 : cumVolPrice / cumVol;
  }

  /**
   * Calculates Standard Deviation (for Bollinger Bands)
   * @param data Array of numbers
   * @param period Period length
   */
  static stdDev(data: number[], period: number): number {
    if (data.length < period) return 0;
    const slice = data.slice(-period);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
    return Math.sqrt(variance);
  }

  /**
   * Calculates Linear Regression Slope
   * Used to determine trend strength and direction
   * @param data Array of numbers
   * @param period Period length
   */
  static slope(data: number[], period: number): number {
    if (data.length < period) return 0;
    const y = data.slice(-period);
    const x = Array.from({ length: period }, (_, i) => i);

    const n = period;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
    const sumXX = x.reduce((a, b) => a + b * b, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return slope;
  }
}
