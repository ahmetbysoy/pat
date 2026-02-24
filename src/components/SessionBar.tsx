import { cn } from "@/lib/utils";

interface SessionBarProps {
  pnl: number;
  winStreak: number;
  lossStreak: number;
  totalTrades: number;
}

export function SessionBar({ pnl, winStreak, lossStreak, totalTrades }: SessionBarProps) {
  return (
    <div className="bg-gradient-to-r from-bg2/97 to-bg1/97 border-b border-white/5 px-3 py-1.5 flex items-center justify-between text-xs font-mono backdrop-blur-md">
      <div className="flex items-center gap-3 flex-1">
        <div className="flex flex-col items-center flex-1 min-w-0">
          <span className="text-zinc-500 text-[7px] uppercase tracking-wider font-bold">Session PnL</span>
          <span className={cn("font-black text-[11px] leading-tight", pnl >= 0 ? "text-gr" : "text-re")}>
            {pnl >= 0 ? "+" : ""}{pnl.toFixed(2)}%
          </span>
        </div>
        <div className="w-px h-5 bg-white/5" />
        <div className="flex flex-col items-center flex-1 min-w-0">
          <span className="text-zinc-500 text-[7px] uppercase tracking-wider font-bold">Sinyal</span>
          <span className="text-zinc-200 font-black text-[11px] leading-tight">{totalTrades}</span>
        </div>
        <div className="w-px h-5 bg-white/5" />
        <div className="flex flex-col items-center flex-1 min-w-0">
          <span className="text-zinc-500 text-[7px] uppercase tracking-wider font-bold">Seri</span>
          <div className="font-black text-[11px] leading-tight">
            {winStreak > 0 ? (
              <span className="text-gr flex items-center gap-0.5">
                {winStreak}W <span className="animate-pulse">🔥</span>
              </span>
            ) : lossStreak > 0 ? (
              <span className="text-re">{lossStreak}L</span>
            ) : (
              <span className="text-ye">-</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

