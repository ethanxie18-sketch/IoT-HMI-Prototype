import React, { useMemo, useRef } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Maximize2 } from 'lucide-react';

interface TimeSeriesChartProps {
  title: string;
  unit: string;
  color: string;
  data: Array<{ time: string; value: number }>;
}

export function TimeSeriesChart({ title, unit, color, data }: TimeSeriesChartProps) {
  const lastEndRef = useRef<number>(Date.now());
  if (data.length > 0) {
    lastEndRef.current = data[data.length - 1].time;
  }
  const end = data.length > 0 ? data[data.length - 1].time : lastEndRef.current;
  const start = data.length > 0 ? data[0].time : end - 60 * 1000;
  const span = Math.max(1, end - start);
  const ticks = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => start + (span / 6) * i),
    [start, span],
  );
  const useSeconds = true;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded p-3 shadow-lg max-h-64 overflow-y-auto">
          <p className="text-gray-400 text-sm mb-2">
            {new Date(label).toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </p>
          <p className="text-sm" style={{ color }}>
            {payload[0].value.toFixed(2)} {unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white text-lg">{title}</h3>
        <button className="p-1 hover:bg-[#2e3035] rounded transition-colors">
          <Maximize2 className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2e3035" />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={[start, end]}
            ticks={ticks}
            interval={0}
            allowDataOverflow
            tickFormatter={(value) =>
              new Date(value).toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
                second: useSeconds ? '2-digit' : undefined,
              })
            }
            stroke="#6c6f7c"
            tick={{ fill: '#6c6f7c' }}
            tickLine={{ stroke: '#6c6f7c' }}
          />
          <YAxis
            stroke="#6c6f7c"
            tick={{ fill: '#6c6f7c' }}
            tickLine={{ stroke: '#6c6f7c' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
