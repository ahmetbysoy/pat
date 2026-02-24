import { MarketState } from "@/types";
import { LiquidationClusters } from "@/components/LiquidationClusters";
import { cn } from "@/lib/utils";

interface LiquidationViewProps {
  market: MarketState;
}

export function LiquidationView({ market }: LiquidationViewProps) {
  const liq = market.liquidation;
  const isCascade = liq.cascade;
  
  return (
    <div className="space-y-3 pb-24">
      {/* Cascade Alert */}
      <div className={cn(
        "panel-gradient panel-border rounded-xl p-3 flex items-center gap-3 transition-all duration-500",
        isCascade ? "border-re/50 shadow-[0_0_20px_rgba(255,71,87,0.2)]" : "opacity-50 grayscale"
      )}>
        <span className="text-3xl animate-pulse">🔥</span>
        <div>
          <div className={cn("font-bold text-[13px]", isCascade ? "text-re" : "text-zinc-500")}>
            {isCascade ? "KASKAD UYARISI" : "KASKAD YOK"}
          </div>
          <div className="text-[9px] text-zinc-500 mt-0.5">
            {isCascade ? "Yüksek likidasyon aktivitesi tespit edildi" : "Piyasa likidasyon açısından sakin"}
          </div>
        </div>
      </div>

      {/* Stats Tiles */}
      <div className="grid grid-cols-2 gap-2">
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[8px] font-bold uppercase text-zinc-500 mb-1">Long Liq (5dk)</div>
          <div className="text-xl font-black font-mono leading-none text-re">12</div>
          <div className="text-[9px] mt-1 font-mono text-re">$245K</div>
        </div>
        <div className="panel-gradient panel-border rounded-xl p-2.5">
          <div className="text-[8px] font-bold uppercase text-zinc-500 mb-1">Short Liq (5dk)</div>
          <div className="text-xl font-black font-mono leading-none text-gr">5</div>
          <div className="text-[9px] mt-1 font-mono text-gr">$82K</div>
        </div>
      </div>

      {/* Liq Depth / Clusters */}
      <LiquidationClusters data={market.liqClusters} />

      {/* Whale List */}
      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">🐋 Whale İşlemleri</span>
          <span className="text-[9px] text-zinc-600">0 event</span>
        </div>
        <div className="space-y-1.5">
          {/* Mock Whale Items */}
          <div className="flex justify-between items-center p-2 rounded-lg bg-gr/10 border border-gr/20">
            <span className="text-[10px] font-bold text-gr">↑ $1.2M</span>
            <span className="text-[8px] text-zinc-500">12s önce</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-re/10 border border-re/20">
            <span className="text-[10px] font-bold text-re">↓ $540K</span>
            <span className="text-[8px] text-zinc-500">45s önce</span>
          </div>
        </div>
      </div>
    </div>
  );
}
