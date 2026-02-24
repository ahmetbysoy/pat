import { PyramidState } from "@/types";
import { PyramidVisualizer } from "@/components/PyramidVisualizer";
import { cn } from "@/lib/utils";

interface PyramidViewProps {
  pyramid: PyramidState;
}

export function PyramidView({ pyramid }: PyramidViewProps) {
  return (
    <div className="space-y-3 pb-24">
      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[11px] font-bold text-zinc-200">🏛️ Whale Piramidi</span>
          <span className={cn("text-[8px] px-2 py-0.5 rounded-full font-bold", pyramid.ready ? "bg-gr/10 text-gr" : "bg-zinc-800 text-zinc-500")}>
            {pyramid.ready ? "Alpha Aktif" : "Veri Bekleniyor"}
          </span>
        </div>

        <PyramidVisualizer data={pyramid} />

        {/* Active Signal Card */}
        <div className="mt-4 p-3 rounded-xl border border-re/30 bg-re/5 animate-glow-red">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-zinc-200">👑 <span className="text-re">SHORT</span> MEGA</span>
            <span className="text-[9px] font-mono text-zinc-500">Güç:95 α:4.2</span>
          </div>
        </div>
      </div>

      <div className="panel-gradient panel-border rounded-xl p-3">
        <div className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Son Olaylar</div>
        <div className="space-y-1">
          <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
            <span className="text-[10px]">🐋 <b className="text-or">WHALE</b></span>
            <span className="text-[10px] font-bold text-gr">↑ $650K</span>
            <span className="text-[8px] text-zinc-500">5s</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-black/30 border border-white/5">
            <span className="text-[10px]">🦈 <b className="text-ye">SHARK</b></span>
            <span className="text-[10px] font-bold text-re">↓ $210K</span>
            <span className="text-[8px] text-zinc-500">12s</span>
          </div>
        </div>
      </div>
    </div>
  );
}
