import { Signal } from "../types";
import { cn } from "../lib/utils";

export function SignalFeed({ signals }: { signals: Signal[] }) {
  if (signals.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
        <p className="text-zinc-500 text-sm">No active signals</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {signals.map((signal) => (
        <div 
          key={signal.id}
          className={cn(
            "border rounded-lg p-3 flex justify-between items-center bg-zinc-900/50",
            signal.side === 'LONG' ? "border-emerald-900/50" : "border-rose-900/50"
          )}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-xs font-bold px-1.5 py-0.5 rounded",
                signal.side === 'LONG' ? "bg-emerald-950 text-emerald-400" : "bg-rose-950 text-rose-400"
              )}>
                {signal.side}
              </span>
              <span className="text-xs text-zinc-400 font-mono">{signal.strategy}</span>
            </div>
            <div className="mt-1 text-[10px] text-zinc-500 font-mono">
              Entry: {signal.entryPrice} | TP: {signal.tp} | SL: {signal.sl}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-mono text-zinc-300">DS:{signal.score}</div>
            <div className="text-[10px] text-zinc-500">{new Date(signal.timestamp).toLocaleTimeString()}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
