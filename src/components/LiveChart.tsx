import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot
} from 'recharts';
import { MarketState, Signal } from '../types';

interface LiveChartProps {
  data: any[]; // Kline data
  signals: Signal[];
  currentPrice: number;
}

export function LiveChart({ data, signals, currentPrice }: LiveChartProps) {
  // Format data for chart
  const chartData = data.map(k => ({
    time: new Date(k.timestamp).toLocaleTimeString(),
    price: k.close,
    high: k.high,
    low: k.low,
    original: k
  }));

  // Add current price point if needed or just rely on klines
  // Filter signals to show on chart
  const activeSignals = signals.filter(s => s.status === 'OPEN');

  return (
    <div className="w-full h-[400px] bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs text-zinc-500 uppercase font-medium">Live Market Action (15m)</h3>
        <span className="font-mono text-emerald-400 text-sm animate-pulse">
          ${currentPrice.toFixed(2)}
        </span>
      </div>
      
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#52525b" 
            tick={{ fontSize: 10 }} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            stroke="#52525b" 
            tick={{ fontSize: 10 }} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}
            itemStyle={{ color: '#e4e4e7' }}
            labelStyle={{ color: '#a1a1aa' }}
          />
          
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={false} 
            animationDuration={300}
          />

          {/* Signal Markers */}
          {activeSignals.map((sig) => (
            <ReferenceDot
              key={sig.id}
              x={chartData[chartData.length - 1]?.time} // Approximate position
              y={sig.entryPrice}
              r={6}
              fill={sig.side === 'LONG' ? '#10b981' : '#f43f5e'}
              stroke="none"
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
