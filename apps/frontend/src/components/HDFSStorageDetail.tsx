import React, { useEffect, useState } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown, Folder } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface HDFSStorageDetailProps {
  refreshKey: number;
  onBack: () => void;
}

interface PathData {
  path: string;
  size: number;
  change: number;
  changePercent: number;
}

export function HDFSStorageDetail({ refreshKey, onBack }: HDFSStorageDetailProps) {
  const [pathData, setPathData] = useState<PathData[]>([]);

  const paths = [
    '/user/hive/warehouse',
    '/data/logs/application',
    '/user/spark/eventlog',
    '/tmp/hadoop-yarn/staging',
    '/data/backup/daily',
    '/user/hdfs/checkpoint',
    '/data/raw/sensors',
    '/data/processed/analytics',
    '/user/mapred/history',
    '/data/archive/2024',
    '/user/hbase/data',
    '/data/kafka/topics',
    '/user/flink/checkpoints',
    '/data/ml/models',
    '/tmp/spark-temp',
    '/data/etl/staging',
    '/user/presto/cache',
    '/data/logs/system',
    '/user/airflow/logs',
    '/data/backup/weekly'
  ];

  useEffect(() => {
    const generateData = () => {
      return paths.map(path => {
        const size = Math.random() * 500 + 50; // 50-550 GB
        const change = Math.random() * 100 - 20; // -20 to +80 GB
        const changePercent = (change / size) * 100;
        return { path, size, change, changePercent };
      }).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
    };

    setPathData(generateData());
  }, [refreshKey]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded p-4 shadow-lg">
          <p className="text-white font-semibold mb-2">{data.path}</p>
          <p className="text-gray-400 text-sm">当前大小: {data.size.toFixed(1)} GB</p>
          <p className={`text-sm ${data.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            24h变化: {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)} GB ({data.changePercent.toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 space-y-6">
      {/* 返回按钮 */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a1c1f] border border-[#2e3035] rounded hover:bg-[#2e3035] transition-colors text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          返回主面板
        </button>
        <h2 className="text-2xl text-white">HDFS 存储变化详情 - Top 20 路径</h2>
      </div>

      {/* 汇总卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">总存储变化量</p>
          <p className="text-3xl text-white mb-2">
            +{pathData.reduce((sum, item) => sum + item.change, 0).toFixed(1)}
            <span className="text-lg text-gray-400 ml-1">GB</span>
          </p>
          <p className="text-sm text-green-500">过去24小时</p>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">最大增长路径</p>
          <p className="text-lg text-white mb-2 truncate">
            {pathData[0]?.path || '-'}
          </p>
          <p className="text-sm text-green-500">
            +{pathData[0]?.change.toFixed(1) || 0} GB
          </p>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">监控路径总数</p>
          <p className="text-3xl text-white mb-2">
            20
            <span className="text-lg text-gray-400 ml-1">paths</span>
          </p>
          <p className="text-sm text-gray-500">实时监控中</p>
        </div>
      </div>

      {/* 柱状图 */}
      <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
        <h3 className="text-white text-lg mb-6">存储变化量排行（GB）</h3>
        <ResponsiveContainer width="100%" height={500}>
          <BarChart data={pathData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#2e3035" />
            <XAxis 
              type="number" 
              stroke="#6c6f7c"
              tick={{ fill: '#6c6f7c' }}
              tickLine={{ stroke: '#6c6f7c' }}
            />
            <YAxis 
              type="category"
              dataKey="path" 
              stroke="#6c6f7c"
              tick={{ fill: '#6c6f7c', fontSize: 12 }}
              tickLine={{ stroke: '#6c6f7c' }}
              width={200}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="change" radius={[0, 4, 4, 0]}>
              {pathData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.change >= 0 ? '#10b981' : '#ef4444'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 详细列表 */}
      <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
        <h3 className="text-white text-lg mb-4">详细数据列表</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e3035]">
                <th className="text-left py-3 px-4 text-gray-400 text-sm">排名</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">路径</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">当前大小</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">24h变化量</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">变化率</th>
                <th className="text-center py-3 px-4 text-gray-400 text-sm">趋势</th>
              </tr>
            </thead>
            <tbody>
              {pathData.map((item, index) => (
                <tr 
                  key={index} 
                  className="border-b border-[#2e3035] hover:bg-[#2e3035]/30 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-300 text-sm">#{index + 1}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">
                    <div className="flex items-center gap-2">
                      <Folder className="w-4 h-4 text-yellow-500" />
                      {item.path}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-300 text-sm">
                    {item.size.toFixed(1)} GB
                  </td>
                  <td className={`py-3 px-4 text-right text-sm ${
                    item.change >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(1)} GB
                  </td>
                  <td className={`py-3 px-4 text-right text-sm ${
                    item.changePercent >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-center">
                    {item.change >= 0 ? (
                      <TrendingUp className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-500 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
