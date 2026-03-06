import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Maximize2 } from 'lucide-react';

interface BarChartCardProps {
  refreshKey: number;
}

export function BarChartCard({ refreshKey }: BarChartCardProps) {
  const [data, setData] = useState<Array<{ name: string; requests: number; errors: number }>>([]);

  useEffect(() => {
    setData([
      { name: 'API Gateway', requests: Math.floor(Math.random() * 5000) + 15000, errors: Math.floor(Math.random() * 100) + 50 },
      { name: 'Auth Service', requests: Math.floor(Math.random() * 4000) + 12000, errors: Math.floor(Math.random() * 80) + 30 },
      { name: 'Data Service', requests: Math.floor(Math.random() * 6000) + 18000, errors: Math.floor(Math.random() * 120) + 60 },
      { name: 'Storage', requests: Math.floor(Math.random() * 3000) + 10000, errors: Math.floor(Math.random() * 50) + 20 },
      { name: 'Analytics', requests: Math.floor(Math.random() * 4500) + 13000, errors: Math.floor(Math.random() * 90) + 40 },
      { name: 'Cache', requests: Math.floor(Math.random() * 5500) + 16000, errors: Math.floor(Math.random() * 60) + 25 }
    ]);
  }, [refreshKey]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded p-3 shadow-lg">
          <p className="text-white font-semibold mb-2">{label}</p>
          <p className="text-blue-400 text-sm">Requests: {payload[0].value.toLocaleString()}</p>
          <p className="text-red-400 text-sm">Errors: {payload[1].value.toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white text-lg">Service Performance</h3>
        <button className="p-1 hover:bg-[#2e3035] rounded transition-colors">
          <Maximize2 className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2e3035" />
          <XAxis 
            dataKey="name" 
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
          <Legend 
            wrapperStyle={{ color: '#6c6f7c' }}
            iconType="circle"
          />
          <Bar dataKey="requests" fill="#1f78c1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="errors" fill="#e24d42" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
