import { cn } from "@/lib/utils";

export function ScalpGauge({ score, signal }: { score: number, signal: string }) {
  // Normalize score -100 to 100 -> 0 to 100%
  const percentage = (score + 100) / 2;
  
  return (
    <div className="relative p-4 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-[0_0_15px_rgba(0,0,0,0.5)]">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 via-yellow-500 to-emerald-500 opacity-20" />
      
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs text-zinc-500 uppercase font-bold tracking-wider flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full animate-pulse", score > 0 ? "bg-emerald-500" : "bg-rose-500")} />
          Scalp Momentum (5s)
        </h3>
        <span className={cn(
          "text-xs font-black px-3 py-1 rounded shadow-sm transition-all duration-300",
          signal === 'AL' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)] animate-pulse" :
          signal === 'SAT' ? "bg-rose-500/20 text-rose-400 border border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)] animate-pulse" :
          "bg-zinc-800 text-zinc-400 border border-zinc-700"
        )}>
          {signal}
        </span>
      </div>

      {/* Gauge Bar */}
      <div className="relative h-6 bg-zinc-950 rounded-full overflow-hidden mb-2 border border-zinc-800 shadow-inner">
        {/* Grid Lines */}
        <div className="absolute inset-0 flex justify-between px-1">
            {[...Array(11)].map((_, i) => (
                <div key={i} className="w-px h-full bg-zinc-800/50" />
            ))}
        </div>

        {/* Center Marker */}
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-500 z-10" />
        
        {/* Fill */}
        <div 
          className={cn(
            "absolute top-0 bottom-0 transition-all duration-200 ease-out shadow-[0_0_15px_currentColor]",
            score > 0 ? "bg-emerald-500 left-1/2 rounded-r-full" : "bg-rose-500 right-1/2 rounded-l-full"
          )}
          style={{ width: `${Math.abs(score) / 2}%` }}
        />
        
        {/* Value Text Overlay */}
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <span className="text-[10px] font-black font-mono text-white drop-shadow-md">{score > 0 ? '+' : ''}{score}</span>
        </div>
      </div>
      
      <div className="flex justify-between text-[9px] font-mono text-zinc-600 uppercase tracking-widest">
        <span className="text-rose-700 font-bold">Strong Sell</span>
        <span className="text-zinc-700">Neutral</span>
        <span className="text-emerald-700 font-bold">Strong Buy</span>
      </div>
    </div>
  );
}
