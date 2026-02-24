import { cn } from "../lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function MetricCard({ title, value, subValue, trend, className }: MetricCardProps) {
  return (
    <div className={cn("bg-zinc-900 border border-zinc-800 rounded-xl p-4", className)}>
      <p className="text-xs text-zinc-500 uppercase font-medium tracking-wider">{title}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-mono font-bold text-zinc-100">{value}</span>
        {subValue && (
          <span className={cn("text-xs font-mono", {
            "text-emerald-500": trend === 'up',
            "text-rose-500": trend === 'down',
            "text-zinc-500": trend === 'neutral'
          })}>
            {subValue}
          </span>
        )}
      </div>
    </div>
  );
}
