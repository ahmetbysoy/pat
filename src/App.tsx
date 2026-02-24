import { useState, useEffect } from "react";
import { useMarketData } from "./hooks/useMarketData";
import { BottomNav } from "./components/BottomNav";
import { Toast, ToastMessage } from "./components/Toast";
import { DashboardView } from "./views/DashboardView";
import { SignalsView } from "./views/SignalsView";
import { LiquidationView } from "./views/LiquidationView";
import { PyramidView } from "./views/PyramidView";
import { ChartsView } from "./views/ChartsView";
import { SettingsView } from "./views/SettingsView";

export default function App() {
  const { market, signals, connected } = useMarketData();
  const [currentView, setCurrentView] = useState('dashboard');
  const [coins, setCoins] = useState<string[]>([]);
  const [klines, setKlines] = useState<any[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    fetch('/api/coins').then(res => res.json()).then(setCoins).catch(() => {
      setCoins(['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'XRPUSDT']); // Fallback
    });
  }, []);

  // Listen for kline updates
  useEffect(() => {
    if (market?.currentPrice) {
      setKlines(prev => {
        const now = new Date();
        const newPoint = {
          timestamp: now.toISOString(),
          close: market.currentPrice,
          high: market.currentPrice,
          low: market.currentPrice
        };
        const newKlines = [...prev, newPoint];
        if (newKlines.length > 50) newKlines.shift();
        return newKlines;
      });
    }
  }, [market?.currentPrice]);

  // Signal Toasts
  useEffect(() => {
    if (signals.length > 0) {
      const last = signals[signals.length - 1];
      const now = Date.now();
      const sigTime = new Date(last.timestamp).getTime();
      if (now - sigTime < 5000) {
        setToast({
          id: String(last.id),
          type: 'signal',
          title: `Yeni Sinyal: ${last.side}`,
          message: `${last.strategy} @ ${last.entryPrice}`,
          color: last.side === 'LONG' ? '#00d4aa' : '#ff4757'
        });
        
        // Play Sound
        const audio = new Audio(
          last.side === 'LONG' 
            ? 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'
            : 'https://assets.mixkit.co/active_storage/sfx/2870/2870-preview.mp3'
        );
        audio.play().catch(() => {});
      }
    }
  }, [signals.length]);

  const switchCoin = async (symbol: string) => {
    await fetch('/api/switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol })
    }).catch(() => {});
    setKlines([]); 
    setToast({
      id: 'switch',
      type: 'info',
      title: 'Coin Değişti',
      message: `${symbol} verileri yükleniyor...`,
      color: '#ffd32a'
    });
  };

  return (
    <div className="min-h-screen bg-bg0 text-zinc-200 font-sans selection:bg-gr/30">
      <Toast toast={toast} onClose={() => setToast(null)} />
      
      <main className="max-w-[480px] mx-auto min-h-screen relative px-2 pt-2 pb-24">
        {currentView === 'dashboard' && (
          <DashboardView 
            market={market} 
            klines={klines} 
            coins={coins} 
            onSwitchCoin={switchCoin}
            connected={connected}
          />
        )}
        {currentView === 'signals' && <SignalsView signals={signals} />}
        {currentView === 'liq' && <LiquidationView market={market} />}
        {currentView === 'pyramid' && <PyramidView pyramid={market.pyramid} />}
        {currentView === 'charts' && <ChartsView />}
        {currentView === 'settings' && <SettingsView />}
      </main>

      <BottomNav currentView={currentView} onNavigate={setCurrentView} />
    </div>
  );
}

