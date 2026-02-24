import { cn } from "@/lib/utils";

interface LiquidationClustersProps {
  data: Array<{
    price: number;
    vol: number;
    side: 'LONG' | 'SHORT';
  }>;
}

export function LiquidationClusters({ data }: LiquidationClustersProps) {
  return (
    <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl">
      <h3 className="text-xs text-zinc-500 uppercase font-bold mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
        Liquidation Clusters
      </h3>
      
      <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
        {data.map((item, index) => {
          const isLong = item.side === 'LONG';
          // Long liquidations happen when price drops, usually below current price.
          // Short liquidations happen when price rises, usually above current price.
          
          const color = isLong ? 'text-emerald-400' : 'text-rose-400';
          const barColor = isLong ? 'bg-emerald-500/20' : 'bg-rose-500/20';
          const borderColor = isLong ? 'border-emerald-500/30' : 'border-rose-500/30';
          
          return (
            <div 
              key={index} 
              className={cn("relative flex items-center justify-between p-2 rounded border transition-all duration-300", borderColor, "bg-zinc-900/50")}
            >
              <div className="z-10 flex flex-col">
                <span className={cn("text-xs font-mono font-bold", color)}>${item.price.toFixed(2)}</span>
                <span className="text-[10px] text-zinc-500">{item.side} LIQ</span>
              </div>
              
              <div className="z-10 text-right">
                <span className="text-xs font-bold text-zinc-300">{(item.vol / 1000).toFixed(1)}K</span>
                <span className="block text-[9px] text-zinc-600">VOL</span>
              </div>
              
              {/* Volume Bar Background */}
              <div 
                className={cn("absolute inset-y-0 right-0 opacity-30 transition-all duration-500", barColor)}
                style={{ width: `${Math.min(item.vol / 5000 * 100, 100)}%` }} // Normalized to 5000 volume
              />
            </div>
          );
        })}
        
        {data.length === 0 && (
          <div className="text-center text-zinc-600 text-xs py-4 italic">
            No clusters detected...
          </div>
        )}
      </div>
    </div>
  );
}
