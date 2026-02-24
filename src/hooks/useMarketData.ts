import { useEffect, useState, useRef } from 'react';
import { MarketState, Signal } from '../types';
import { binanceService } from '../services/binance';
import { strategyEngine } from '../services/engine';

export function useMarketData() {
  const [market, setMarket] = useState<MarketState>(binanceService.state);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [connected, setConnected] = useState(false);
  
  // Throttle updates to prevent excessive re-renders
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    // Initial connection
    binanceService.setSymbol('BTCUSDT'); // Default

    const handleUpdate = (newState: MarketState) => {
      const now = Date.now();
      if (now - lastUpdateRef.current > 100) { // Max 10 updates per second
        setMarket({ ...newState }); // Create new object reference to trigger render
        setSignals([...binanceService.activeSignals]); // Update signals
        lastUpdateRef.current = now;
      }
    };

    const handleConnected = (status: boolean) => {
      setConnected(status);
    };

    binanceService.on('update', handleUpdate);
    binanceService.on('connected', handleConnected);

    return () => {
      binanceService.off('update', handleUpdate);
      binanceService.off('connected', handleConnected);
    };
  }, []);

  return { market, signals, connected };
}
