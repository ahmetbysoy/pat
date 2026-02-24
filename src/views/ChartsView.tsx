import { LiveChart } from "@/components/LiveChart";
import { cn } from "@/lib/utils";

export function ChartsView() {
  return (
    <div className="space-y-3 pb-24">
      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">CVD (Kümülatif Volume Delta)</div>
        <div className="h-[180px] w-full bg-black/20 rounded-lg flex items-center justify-center text-zinc-700 text-xs">
          {/* Placeholder for CVD Chart - In real app, pass data here */}
          <div className="text-center">
            <div className="text-2xl mb-2">💜</div>
            <div>CVD Grafiği</div>
          </div>
        </div>
      </div>

      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">RSI (14)</div>
        <div className="h-[120px] w-full bg-black/20 rounded-lg flex items-center justify-center text-zinc-700 text-xs">
          {/* Placeholder for RSI Chart */}
          <div className="text-center">
            <div className="text-2xl mb-2">📊</div>
            <div>RSI Grafiği</div>
          </div>
        </div>
      </div>

      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Alış / Satış Hacmi</div>
        <div className="h-[120px] w-full bg-black/20 rounded-lg flex items-center justify-center text-zinc-700 text-xs">
          {/* Placeholder for Volume Chart */}
          <div className="text-center">
            <div className="text-2xl mb-2">📉</div>
            <div>Hacim Grafiği</div>
          </div>
        </div>
      </div>

      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Win Rate Trendi</div>
        <div className="h-[120px] w-full bg-black/20 rounded-lg flex items-center justify-center text-zinc-700 text-xs">
          {/* Placeholder for Win Rate Chart */}
          <div className="text-center">
            <div className="text-2xl mb-2">📈</div>
            <div>Win Rate Trendi</div>
          </div>
        </div>
      </div>
    </div>
  );
}
