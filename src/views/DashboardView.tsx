import { MarketState } from "@/types";
import { MetricCard } from "@/components/MetricCard";
import { LiveChart } from "@/components/LiveChart";
import { Heatmap } from "@/components/Heatmap";
import { SessionBar } from "@/components/SessionBar";
import { ScalpGauge } from "@/components/ScalpGauge";
import { cn } from "@/lib/utils";

interface DashboardViewProps {
  market: MarketState;
  klines: any[];
  coins: string[];
  onSwitchCoin: (symbol: string) => void;
  connected: boolean;
}

export function DashboardView({ market, klines, coins, onSwitchCoin, connected }: DashboardViewProps) {
  // Calculate trend for price
  const priceTrend = market.flow.netFlow > 0 ? 'up' : 'down'; // Simplified proxy

  return (
    <div className="space-y-3 pb-24">
      {/* Session Bar - Sticky */}
      <div className="sticky top-0 z-40 -mx-2 -mt-2 mb-2">
        <SessionBar 
          pnl={market.session.pnl} 
          winStreak={market.session.winStreak} 
          lossStreak={market.session.lossStreak} 
          totalTrades={market.session.totalTrades} 
        />
      </div>

      {/* Header Panel */}
      <div className="panel-gradient panel-border rounded-2xl p-3">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <select 
                className="bg-bg3 border border-white/10 text-zinc-200 text-sm rounded-lg px-2 py-1 outline-none focus:border-gr font-bold"
                value={market.symbol}
                onChange={(e) => onSwitchCoin(e.target.value)}
              >
                {coins.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <span className={cn("text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1", connected ? "bg-gr/10 text-gr border border-gr/20" : "bg-re/10 text-re border border-re/20")}>
                <span className={cn("w-1.5 h-1.5 rounded-full", connected ? "bg-gr animate-pulse" : "bg-re")} />
                {connected ? "CANLI" : "BAĞLANIYOR"}
              </span>
            </div>
            <div className="text-[9px] text-zinc-500 font-medium">7 Strat · Piramit · MTF · Akıllı TP/SL</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black font-mono text-gradient-price tracking-tight">
              ${market.currentPrice.toFixed(market.pricePrecision)}
            </div>
            <div className="flex items-center justify-end gap-1 mt-0.5">
               <span className={cn("text-[10px] font-mono", priceTrend === 'up' ? "text-gr" : "text-re")}>
                 {priceTrend === 'up' ? '▲' : '▼'} 0.00%
               </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Chart Panel */}
      <div className="panel-gradient panel-border rounded-2xl p-3">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">📈 Fiyat</span>
          <div className="flex gap-1">
            {['20', '50', '100'].map(r => (
              <button key={r} className={cn("px-2 py-0.5 rounded text-[8px] font-bold transition-colors", r === '20' ? "bg-bg3 text-white" : "text-zinc-600 hover:text-zinc-400")}>
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[150px] w-full">
          <LiveChart data={klines} signals={[]} currentPrice={market.currentPrice} height={150} />
        </div>
      </div>

      {/* Scalp Gauge */}
      <ScalpGauge score={market.scalping.score} signal={market.scalping.signal} />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[8px] font-bold uppercase text-zinc-500 mb-1">Win Rate</div>
          <div className={cn("text-xl font-black font-mono leading-none", market.session.winStreak > 0 ? "text-gr" : "text-zinc-200")}>
            {market.session.totalTrades > 0 
              ? ((market.session.winStreak / market.session.totalTrades) * 100).toFixed(0) 
              : "--"}%
          </div>
          <div className="text-[8px] mt-1 text-zinc-500">GÜVEN: <span className="text-gr">YÜKSEK</span></div>
        </div>
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[8px] font-bold uppercase text-zinc-500 mb-1">İşlem</div>
          <div className="text-xl font-black font-mono leading-none text-zinc-200">{market.session.totalTrades}</div>
          <div className="text-[8px] mt-1 text-zinc-500">
            <span className="text-gr">{market.session.winStreak}W</span> <span className="text-re">{market.session.lossStreak}L</span>
          </div>
        </div>
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[8px] font-bold uppercase text-zinc-500 mb-1">RSI</div>
          <div className={cn("text-xl font-black font-mono leading-none", market.indicators.rsi14 > 70 ? "text-re" : market.indicators.rsi14 < 30 ? "text-gr" : "text-ye")}>
            {market.indicators.rsi14.toFixed(0)}
          </div>
          <div className="text-[8px] mt-1 text-zinc-500">EMA <span className={market.indicators.ema50 > market.indicators.ema200 ? "text-gr" : "text-re"}>{market.indicators.ema50 > market.indicators.ema200 ? "↑" : "↓"}</span></div>
        </div>
      </div>

      {/* Indicators + OB */}
      <div className="grid grid-cols-2 gap-2">
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[9px] font-bold uppercase text-zinc-500 mb-2">📊 Teknik</div>
          <div className="flex flex-col gap-1.5 text-[10px] font-mono">
            <div className="flex justify-between"><span className="text-zinc-500">EMA50</span><span className="text-zinc-300">{market.indicators.ema50.toFixed(market.pricePrecision)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">EMA200</span><span className="text-zinc-300">{market.indicators.ema200.toFixed(market.pricePrecision)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">VWAP</span><span className="text-cy">{market.currentPrice.toFixed(market.pricePrecision)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">RSI14</span><span className="text-zinc-300">{market.indicators.rsi14.toFixed(1)}</span></div>
          </div>
        </div>
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[9px] font-bold uppercase text-zinc-500 mb-2">📚 Order Book</div>
          <div className="flex flex-col gap-1.5 text-[10px] font-mono">
            <div className="flex justify-between"><span className="text-zinc-500">Denge</span><span className={cn("font-bold", market.orderbook.imbalance > 0.5 ? "text-gr" : "text-re")}>{(market.orderbook.imbalance * 100).toFixed(0)}%</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Bid Wall</span><span className="text-gr">{market.orderbook.bidWall.toFixed(market.pricePrecision)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Ask Wall</span><span className="text-re">{market.orderbook.askWall.toFixed(market.pricePrecision)}</span></div>
          </div>
          <div className="h-1.5 bg-bg3 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-gr to-cy transition-all duration-500" style={{ width: `${market.orderbook.imbalance * 100}%` }} />
          </div>
        </div>
      </div>

      {/* Heat Map */}
      <Heatmap data={market.heatmap} />

    </div>
  );
}
