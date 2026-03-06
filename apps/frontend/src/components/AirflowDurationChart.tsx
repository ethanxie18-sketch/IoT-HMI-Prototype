import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Maximize2 } from 'lucide-react';

interface AirflowDurationChartProps {
  refreshKey: number;
}

interface DataPoint {
  time: string;
  [key: string]: string | number;
}

export function AirflowDurationChart({ refreshKey }: AirflowDurationChartProps) {
  const [data, setData] = useState<DataPoint[]>([]);
  const [dags, setDags] = useState<string[]>([]);

  const dagColors = [
    '#7eb26d', '#1f78c1', '#ef843c', '#e24d42', '#6ed0e0', 
    '#ba43a9', '#eab839', '#705da0'
  ];

  useEffect(() => {
    const generateData = () => {
      const now = new Date();
      const newData: DataPoint[] = [];
      const dagList = [
        'etl_daily_job',
        'data_sync_hourly',
        'analytics_batch',
        'report_generation',
        'ml_training_pipeline',
        'data_quality_check',
        'backup_routine',
        'cleanup_task'
      ];
      
      setDags(dagList);

      for (let i = 30; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 10 * 60 * 1000);
        const dataPoint: DataPoint = {
          time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };

        dagList.forEach((dag, index) => {
          // Different base durations for different DAGs
          const baseDuration = [45, 25, 120, 60, 180, 15, 90, 30][index];
          const variance = baseDuration * 0.3; // 30% variance
          const value = baseDuration + (Math.random() * variance - variance / 2);
          dataPoint[dag] = Math.max(5, value);
        });

        newData.push(dataPoint);
      }
      return newData;
    };

    setData(generateData());
  }, [refreshKey]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded p-3 shadow-lg max-h-64 overflow-y-auto">
          <p className="text-gray-400 text-sm mb-2">{label}</p>
          {payload
            .sort((a: any, b: any) => b.value - a.value)
            .map((entry: any, index: number) => (
              <p key={index} className="text-sm" style={{ color: entry.color }}>
                {entry.name}: {entry.value.toFixed(1)} 分钟
              </p>
            ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white text-lg">Airflow 作业运行平均时长</h3>
          <p className="text-gray-400 text-sm mt-1">监控各 DAG 的执行时长趋势</p>
        </div>
        <button className="p-1 hover:bg-[#2e3035] rounded transition-colors">
          <Maximize2 className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* 统计信息 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {dags.slice(0, 4).map((dag, index) => {
          const avgDuration = data.reduce((sum, point) => sum + (point[dag] as number), 0) / data.length;
          return (
            <div key={dag} className="bg-[#2e3035]/30 rounded p-3">
              <p className="text-gray-400 text-xs mb-1 truncate">{dag}</p>
              <p className="text-white text-lg">
                {avgDuration.toFixed(1)} 
                <span className="text-gray-400 text-sm ml-1">min</span>
              </p>
            </div>
          );
        })}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2e3035" />
          <XAxis 
            dataKey="time" 
            stroke="#6c6f7c"
            tick={{ fill: '#6c6f7c' }}
            tickLine={{ stroke: '#6c6f7c' }}
          />
          <YAxis 
            stroke="#6c6f7c"
            tick={{ fill: '#6c6f7c' }}
            tickLine={{ stroke: '#6c6f7c' }}
            label={{ value: '时长 (分钟)', angle: -90, position: 'insideLeft', fill: '#6c6f7c' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ color: '#6c6f7c', fontSize: '12px' }}
            iconType="line"
          />
          {dags.map((dag, index) => (
            <Line
              key={dag}
              type="monotone"
              dataKey={dag}
              stroke={dagColors[index % dagColors.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
