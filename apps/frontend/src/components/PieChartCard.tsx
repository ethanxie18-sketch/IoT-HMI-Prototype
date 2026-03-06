import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Maximize2 } from 'lucide-react';

interface PieChartCardProps {
  refreshKey: number;
}

export function PieChartCard({ refreshKey }: PieChartCardProps) {
  const [data, setData] = useState<Array<{ name: string; value: number }>>([]);

  const COLORS = ['#7eb26d', '#eab839', '#6ed0e0', '#ef843c', '#e24d42', '#1f78c1', '#ba43a9'];

  useEffect(() => {
    setData([
      { name: 'default', value: Math.floor(Math.random() * 10) + 15 },
      { name: 'production', value: Math.floor(Math.random() * 15) + 30 },
      { name: 'dev', value: Math.floor(Math.random() * 10) + 12 },
      { name: 'test', value: Math.floor(Math.random() * 8) + 10 },
      { name: 'adhoc', value: Math.floor(Math.random() * 8) + 8 },
      { name: 'analytics', value: Math.floor(Math.random() * 10) + 12 },
      { name: 'batch', value: Math.floor(Math.random() * 8) + 6 }
    ]);
  }, [refreshKey]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded p-3 shadow-lg">
          <p className="text-white font-semibold">{payload[0].name}</p>
          <p className="text-gray-400 text-sm">{payload[0].value}% 资源占用</p>
        </div>
      );
    }
    return null;
  };

  const renderCustomLabel = ({ name, percent }: any) => {
    return `${name} ${(percent * 100).toFixed(1)}%`;
  };

  return (
    <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white text-lg">YARN 队列资源分配</h3>
        <button className="p-1 hover:bg-[#2e3035] rounded transition-colors">
          <Maximize2 className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            label={renderCustomLabel}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span className="text-gray-400">{item.name}</span>
            <span className="text-gray-300 ml-auto">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}