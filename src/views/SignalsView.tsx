import { Signal } from "@/types";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface SignalsViewProps {
  signals: Signal[];
}

export function SignalsView({ signals }: SignalsViewProps) {
  const [tab, setTab] = useState<'active' | 'history' | 'strats'>('active');

  const activeSignals = signals.filter(s => s.status === 'OPEN');
  const historySignals = signals.filter(s => s.status === 'CLOSED'); // Assuming we keep history in the same array for now or mock it

  return (
    <div className="space-y-3 pb-24">
      {/* Tabs */}
      <div className="flex bg-bg1 p-1 rounded-xl gap-1">
        <button 
          onClick={() => setTab('active')}
          className={cn("flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all", tab === 'active' ? "bg-bg3 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-300")}
        >
          🎯 Aktif
        </button>
        <button 
          onClick={() => setTab('history')}
          className={cn("flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all", tab === 'history' ? "bg-bg3 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-300")}
        >
          📜 Geçmiş
        </button>
        <button 
          onClick={() => setTab('strats')}
          className={cn("flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all", tab === 'strats' ? "bg-bg3 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-300")}
        >
          📊 Strateji
        </button>
      </div>

      {/* Content */}
      {tab === 'active' && (
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <span className="text-[11px] font-bold text-zinc-200">Aktif Pozisyonlar <span className="text-cy">({activeSignals.length})</span></span>
          </div>
          
          {activeSignals.length === 0 ? (
            <div className="text-center py-12 text-zinc-600">
              <div className="text-4xl mb-2">🔍</div>
              <div className="text-[11px]">Sinyal bekleniyor</div>
              <div className="text-[9px] mt-1">7 strateji izlemede</div>
            </div>
          ) : (
            activeSignals.map(s => (
              <SignalCard key={s.id} signal={s} />
            ))
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-2">
           <div className="text-[11px] font-bold text-zinc-200 px-1">İşlem Geçmişi</div>
           {/* Mock History for UI demo if empty */}
           <div className="text-center py-8 text-zinc-600 text-[10px]">Henüz geçmiş veri yok</div>
        </div>
      )}

      {tab === 'strats' && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-zinc-200 px-1">Strateji Performansı</div>
          {/* Mock Strategy Stats */}
          <StrategyStatRow name="EMA Cross" winRate={65} total={12} />
          <StrategyStatRow name="Whale Follow" winRate={80} total={5} />
          <StrategyStatRow name="Liq Magnet" winRate={45} total={8} />
        </div>
      )}
    </div>
  );
}

function SignalCard({ signal }: { signal: Signal }) {
  const isLong = signal.side === 'LONG';
  const colorClass = isLong ? "border-gr bg-gradient-to-br from-gr/5 to-bg2" : "border-re bg-gradient-to-br from-re/5 to-bg2";
  const textClass = isLong ? "text-gr" : "text-re";

  return (
    <div className={cn("rounded-xl p-3 border-l-[3px] mb-2", colorClass)}>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <span className={cn("text-[13px] font-black", textClass)}>{signal.side}</span>
          <span className="text-[9px] text-zinc-400 font-medium">{signal.strategy}</span>
          <span className={cn("text-[8px] px-1.5 py-0.5 rounded font-bold", signal.score >= 80 ? "bg-gr/20 text-gr" : "bg-ye/20 text-ye")}>
            DS:{signal.score}
          </span>
        </div>
        <div className="text-[8px] text-zinc-500 font-mono">{signal.timestamp.split('T')[1]?.split('.')[0]}</div>
      </div>
      
      {signal.reason && (
        <div className="text-[9px] text-zinc-500 mb-3">{signal.reason}</div>
      )}

      <div className="grid grid-cols-3 gap-1 text-center">
        <div className="bg-black/20 rounded p-1.5">
          <div className="text-[7px] text-zinc-500 mb-0.5">GİRİŞ</div>
          <div className="text-[10px] font-bold font-mono text-zinc-200">{signal.entryPrice}</div>
        </div>
        <div className="bg-black/20 rounded p-1.5">
          <div className="text-[7px] text-zinc-500 mb-0.5">SL</div>
          <div className="text-[10px] font-bold font-mono text-re">{signal.sl}</div>
        </div>
        <div className="bg-black/20 rounded p-1.5">
          <div className="text-[7px] text-zinc-500 mb-0.5">TP</div>
          <div className="text-[10px] font-bold font-mono text-gr">{signal.tp}</div>
        </div>
      </div>
    </div>
  );
}

function StrategyStatRow({ name, winRate, total }: { name: string, winRate: number, total: number }) {
  const color = winRate >= 60 ? "bg-gr" : winRate >= 40 ? "bg-ye" : "bg-re";
  const textColor = winRate >= 60 ? "text-gr" : winRate >= 40 ? "text-ye" : "text-re";
  
  return (
    <div className="bg-bg2/50 border border-white/5 rounded-xl p-2.5 mb-1.5">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[11px] font-bold text-zinc-300">{name}</span>
        <span className={cn("text-[10px] font-bold font-mono", textColor)}>{winRate}%</span>
      </div>
      <div className="h-1 bg-bg3 rounded-full overflow-hidden mb-1.5">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${winRate}%` }} />
      </div>
      <div className="flex justify-between text-[8px] text-zinc-500">
        <span>{total} İşlem</span>
        <span>PnL: +12.5%</span> 
      </div>
    </div>
  );
}
