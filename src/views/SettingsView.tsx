import { useState } from "react";
import { cn } from "@/lib/utils";

export function SettingsView() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pyrWindow, setPyrWindow] = useState(600);
  const [pyrTrack, setPyrTrack] = useState(60);
  const [pyrCooldown, setPyrCooldown] = useState(120);
  
  const [btRunning, setBtRunning] = useState(false);
  const [btResult, setBtResult] = useState<any>(null);

  const runBacktest = () => {
    setBtRunning(true);
    setBtResult(null);
    // Simulate API call
    setTimeout(() => {
      setBtRunning(false);
      setBtResult({
        total: 142,
        winRate: 68.5,
        wins: 97,
        losses: 45,
        totalPnl: 12450.50,
        maxDd: 450.20,
        sharpe: 2.14,
        strategies: {
          'EMA_CROSSOVER': { wins: 40, losses: 15, wr: 72 },
          'WHALE_FOLLOW': { wins: 30, losses: 10, wr: 75 },
          'LIQ_MAGNET': { wins: 27, losses: 20, wr: 57 }
        }
      });
    }, 2000);
  };

  return (
    <div className="space-y-3 pb-24">
      {/* System Settings */}
      <div className="panel-gradient panel-border rounded-xl p-3 mb-2">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">⚙️ Sistem</div>
        
        <div className="flex justify-between items-center py-2 border-b border-white/5">
          <div>
            <div className="text-[11px] font-semibold text-zinc-200">Ses Bildirimleri</div>
            <div className="text-[9px] text-zinc-500">Sinyal ve sonuç sesleri</div>
          </div>
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={cn("w-9 h-5 rounded-full relative transition-colors", soundEnabled ? "bg-gr" : "bg-zinc-700")}
          >
            <div className={cn("absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform", soundEnabled && "translate-x-4")} />
          </button>
        </div>

        <div className="flex justify-between items-center py-2">
          <div>
            <div className="text-[11px] font-semibold text-zinc-200">Sistem Durumu</div>
            <div className="text-[9px] text-gr font-bold">AKTİF</div>
          </div>
          <span className="w-2 h-2 rounded-full bg-gr animate-pulse" />
        </div>
      </div>

      {/* Pyramid Settings */}
      <div className="panel-gradient panel-border rounded-xl p-3 mb-2">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">🏛️ Piramit Ayarları</div>
        
        <div className="py-2 border-b border-white/5">
          <div className="flex justify-between mb-1">
            <div className="text-[11px] font-semibold text-zinc-200">Pencere (sn)</div>
            <span className="text-[10px] font-mono text-gr">{pyrWindow}s</span>
          </div>
          <input 
            type="range" min="60" max="1800" step="60" 
            value={pyrWindow} onChange={(e) => setPyrWindow(Number(e.target.value))}
            className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-gr"
          />
        </div>

        <div className="py-2 border-b border-white/5">
          <div className="flex justify-between mb-1">
            <div className="text-[11px] font-semibold text-zinc-200">Fiyat Takip (sn)</div>
            <span className="text-[10px] font-mono text-gr">{pyrTrack}s</span>
          </div>
          <input 
            type="range" min="15" max="300" step="15" 
            value={pyrTrack} onChange={(e) => setPyrTrack(Number(e.target.value))}
            className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-gr"
          />
        </div>

        <div className="py-2">
          <div className="flex justify-between mb-1">
            <div className="text-[11px] font-semibold text-zinc-200">Sinyal Cooldown (sn)</div>
            <span className="text-[10px] font-mono text-gr">{pyrCooldown}s</span>
          </div>
          <input 
            type="range" min="30" max="600" step="30" 
            value={pyrCooldown} onChange={(e) => setPyrCooldown(Number(e.target.value))}
            className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-gr"
          />
        </div>

        <button className="w-full mt-3 py-2 rounded-xl bg-gradient-to-br from-gr to-cy text-bg0 font-bold text-[11px]">
          Kaydet
        </button>
      </div>

      {/* Backtest */}
      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">🔬 Backtest</div>
        
        <div className="flex justify-between items-center py-2 border-b border-white/5">
          <div className="text-[11px] font-semibold text-zinc-200">Coin</div>
          <select className="bg-bg3 border border-white/10 text-zinc-200 text-[11px] rounded px-2 py-1 outline-none">
            <option>BTCUSDT</option>
            <option>ETHUSDT</option>
            <option>SOLUSDT</option>
          </select>
        </div>

        <div className="py-2">
          <div className="flex justify-between mb-1">
            <div className="text-[11px] font-semibold text-zinc-200">Mum Sayısı</div>
            <span className="text-[10px] font-mono text-gr">2000</span>
          </div>
          <input 
            type="range" min="500" max="5000" step="500" defaultValue="2000"
            className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-gr"
          />
        </div>

        <button 
          onClick={runBacktest}
          disabled={btRunning}
          className="w-full mt-3 py-2 rounded-xl bg-gradient-to-br from-bl to-pu text-white font-bold text-[11px] disabled:opacity-50"
        >
          {btRunning ? "⏳ Çalışıyor..." : "▶ Backtest Başlat"}
        </button>

        {btResult && (
          <div className="mt-3 pt-3 border-t border-white/5 space-y-1 text-[10px] font-mono">
            <div className="flex justify-between"><span className="text-zinc-500">İşlem</span><span className="text-zinc-200">{btResult.total}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Win Rate</span><span className="text-gr">{btResult.winRate}%</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Kazanç/Kayıp</span><span className="text-zinc-200">{btResult.wins}W / {btResult.losses}L</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Toplam PnL</span><span className="text-gr">{btResult.totalPnl >= 0 ? '+' : ''}${btResult.totalPnl.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Max Drawdown</span><span className="text-re">${btResult.maxDd.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Sharpe</span><span className="text-ye">{btResult.sharpe}</span></div>
            
            <div className="mt-2 pt-2 border-t border-white/5">
              {Object.entries(btResult.strategies).map(([name, stats]: [string, any]) => (
                <div key={name} className="flex justify-between text-[9px] text-zinc-400">
                  <span>{name}</span>
                  <span className={stats.wr >= 50 ? "text-gr" : "text-re"}>{stats.wins}W/{stats.losses}L ({stats.wr}%)</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">ℹ️ Hakkında</div>
        <div className="space-y-1 text-[10px] text-zinc-500">
          <div className="flex justify-between"><span>Versiyon</span><span className="text-zinc-300">LiqHunter v8.0</span></div>
          <div className="flex justify-between"><span>Strateji</span><span className="text-zinc-300">7 (EMA+Liq+Whale+OF+Pyr+MTF)</span></div>
          <div className="flex justify-between"><span>Veri Kaynağı</span><span className="text-ye">Binance Futures</span></div>
        </div>
      </div>
    </div>
  );
}
