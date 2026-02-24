import { PyramidState } from "@/types";
import { cn } from "@/lib/utils";

const TIERS = [
  { id: 'MEGA', emoji: '👑', color: 'text-rose-500', border: 'border-rose-500/30', bg: 'bg-rose-500/10' },
  { id: 'WHALE', emoji: '🐋', color: 'text-orange-500', border: 'border-orange-500/30', bg: 'bg-orange-500/10' },
  { id: 'SHARK', emoji: '🦈', color: 'text-yellow-500', border: 'border-yellow-500/30', bg: 'bg-yellow-500/10' },
  { id: 'DOLPHIN', emoji: '🐬', color: 'text-emerald-500', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
  { id: 'FISH', emoji: '🐟', color: 'text-zinc-400', border: 'border-zinc-500/30', bg: 'bg-zinc-500/10' },
];

export function PyramidVisualizer({ data }: { data: PyramidState }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* BUY SIDE */}
      <div className="space-y-2">
        <h3 className="text-center text-[10px] uppercase tracking-widest text-emerald-500 font-bold mb-2">Buy Pressure</h3>
        {TIERS.map((tier) => {
          const info = data.BUY[tier.id] || { count: 0, impact: 0 };
          const isActive = info.count > 0;
          
          return (
            <div 
              key={`buy-${tier.id}`}
              className={cn(
                "relative flex items-center justify-between p-2 rounded-lg border transition-all duration-300",
                isActive ? `${tier.border} ${tier.bg}` : "border-transparent bg-zinc-900/50 opacity-40"
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{tier.emoji}</span>
                <span className={cn("text-[10px] font-bold", tier.color)}>{tier.id}</span>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono font-bold text-zinc-200">{info.count}x</div>
                {isActive && <div className="text-[9px] text-zinc-400">Imp: {info.impact.toFixed(1)}</div>}
              </div>
              {isActive && (
                <div className={cn("absolute inset-0 rounded-lg animate-pulse opacity-20", tier.bg)} />
              )}
            </div>
          );
        })}
      </div>

      {/* SELL SIDE */}
      <div className="space-y-2">
        <h3 className="text-center text-[10px] uppercase tracking-widest text-rose-500 font-bold mb-2">Sell Pressure</h3>
        {TIERS.map((tier) => {
          const info = data.SELL[tier.id] || { count: 0, impact: 0 };
          const isActive = info.count > 0;
          
          return (
            <div 
              key={`sell-${tier.id}`}
              className={cn(
                "relative flex items-center justify-between p-2 rounded-lg border transition-all duration-300",
                isActive ? `${tier.border} ${tier.bg}` : "border-transparent bg-zinc-900/50 opacity-40"
              )}
            >
              <div className="text-left">
                <div className="text-xs font-mono font-bold text-zinc-200">{info.count}x</div>
                {isActive && <div className="text-[9px] text-zinc-400">Imp: {info.impact.toFixed(1)}</div>}
              </div>
              <div className="flex items-center gap-2">
                <span className={cn("text-[10px] font-bold", tier.color)}>{tier.id}</span>
                <span className="text-lg">{tier.emoji}</span>
              </div>
              {isActive && (
                <div className={cn("absolute inset-0 rounded-lg animate-pulse opacity-20", tier.bg)} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
