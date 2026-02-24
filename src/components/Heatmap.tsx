import { cn } from "@/lib/utils";

interface HeatmapProps {
  data: Array<{
    id: number;
    buy: number;
    sell: number;
    dominance: number; // 0-1, >0.5 is BUY dominant
    intensity: number; // 0-1
  }>;
}

export function Heatmap({ data }: HeatmapProps) {
  return (
    <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.3)]">
      <h3 className="text-xs text-zinc-500 uppercase font-bold mb-3 flex items-center gap-2 tracking-wider">
        <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_orange]" />
        Order Flow Heatmap
      </h3>
      
      {data.length === 0 ? (
        <div className="h-24 flex items-center justify-center text-[10px] text-zinc-600 font-mono animate-pulse">
          VERİ TOPLANIYOR...
        </div>
      ) : (
        <div className="grid grid-cols-10 gap-1 h-24 items-end">
          {data.map((item) => {
            // Calculate color based on dominance
            const isBuy = item.dominance > 0.5;
            const strength = Math.abs(item.dominance - 0.5) * 2; // 0 to 1
            
            let colorClass = "bg-zinc-800";
            if (isBuy) {
              colorClass = strength > 0.6 ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" : strength > 0.3 ? "bg-emerald-600" : "bg-emerald-800";
            } else {
              colorClass = strength > 0.6 ? "bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.5)]" : strength > 0.3 ? "bg-rose-600" : "bg-rose-800";
            }

            return (
              <div 
                key={item.id}
                className="relative group flex flex-col justify-end rounded-sm overflow-hidden bg-zinc-900/50 h-full"
              >
                <div 
                  className={cn("w-full transition-all duration-500 ease-out", colorClass)}
                  style={{ 
                    height: `${Math.max(item.intensity * 100, 5)}%`, // Min 5% height
                    opacity: 0.6 + (item.intensity * 0.4) 
                  }}
                />
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-20 bg-black/90 border border-zinc-700 p-2 rounded text-[9px] whitespace-nowrap backdrop-blur-md shadow-xl">
                  <div className="text-emerald-400 font-mono">Buy: {item.buy.toFixed(2)}</div>
                  <div className="text-rose-400 font-mono">Sell: {item.sell.toFixed(2)}</div>
                  <div className="text-zinc-400 font-mono">Dom: {(item.dominance * 100).toFixed(0)}%</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="flex justify-between mt-2 text-[9px] text-zinc-600 font-mono uppercase tracking-widest">
        <span>&lt; Geçmiş</span>
        <span className="animate-pulse text-zinc-500">Canlı &gt;</span>
      </div>
    </div>
  );
}
