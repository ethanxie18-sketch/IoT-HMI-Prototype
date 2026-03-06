import React, { useEffect, useState } from 'react';
import { ArrowLeft, File, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SmallFilesDetailProps {
  refreshKey: number;
  onBack: () => void;
}

interface DirectoryData {
  path: string;
  fileCount: number;
  avgSize: number;
  totalSize: number;
}

export function SmallFilesDetail({ refreshKey, onBack }: SmallFilesDetailProps) {
  const [directoryData, setDirectoryData] = useState<DirectoryData[]>([]);

  const paths = [
    '/user/hive/warehouse/logs_db',
    '/tmp/spark-events',
    '/user/mapred/history/done',
    '/data/kafka/consumer-offsets',
    '/user/hbase/.tmp',
    '/data/flink/checkpoints/metadata',
    '/user/yarn/app-logs',
    '/tmp/hadoop-temp',
    '/data/backup/incremental',
    '/user/spark/shuffle-data',
    '/data/logs/application/debug',
    '/user/airflow/task-logs',
    '/tmp/presto-spill',
    '/data/etl/temp-staging',
    '/user/hdfs/.snapshot',
    '/data/archive/old-logs',
    '/user/hive/scratch',
    '/tmp/tez-staging',
    '/data/ml/feature-cache',
    '/user/sqoop/staging'
  ];

  useEffect(() => {
    const generateData = () => {
      return paths.map(path => {
        const fileCount = Math.floor(Math.random() * 30000) + 5000; // 5k-35k files
        const avgSize = Math.random() * 50 + 5; // 5-55 KB
        const totalSize = (fileCount * avgSize) / 1024; // Convert to MB
        return { path, fileCount, avgSize, totalSize };
      }).sort((a, b) => b.fileCount - a.fileCount);
    };

    setDirectoryData(generateData());
  }, [refreshKey]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded p-4 shadow-lg">
          <p className="text-white font-semibold mb-2">{data.path}</p>
          <p className="text-gray-400 text-sm">文件数量: {data.fileCount.toLocaleString()}</p>
          <p className="text-gray-400 text-sm">平均大小: {data.avgSize.toFixed(1)} KB</p>
          <p className="text-gray-400 text-sm">总大小: {data.totalSize.toFixed(1)} MB</p>
        </div>
      );
    }
    return null;
  };

  const totalFiles = directoryData.reduce((sum, item) => sum + item.fileCount, 0);
  const totalSize = directoryData.reduce((sum, item) => sum + item.totalSize, 0);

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
        <h2 className="text-2xl text-white">小文件分析 - Top 20 目录</h2>
      </div>

      {/* 告警提示 */}
      <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-orange-400 font-semibold mb-1">小文件问题警告</p>
          <p className="text-gray-300 text-sm">
            小文件过多会导致 NameNode 内存压力增大，影响 HDFS 性能。建议定期合并小文件或使用 HAR (Hadoop Archive) 进行归档。
          </p>
        </div>
      </div>

      {/* 汇总卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">小文件总数 (&lt;100KB)</p>
          <p className="text-3xl text-white mb-2">
            {(totalFiles / 1000).toFixed(1)}
            <span className="text-lg text-gray-400 ml-1">K</span>
          </p>
          <p className="text-sm text-red-500">建议合并处理</p>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">占用总空间</p>
          <p className="text-3xl text-white mb-2">
            {(totalSize / 1024).toFixed(1)}
            <span className="text-lg text-gray-400 ml-1">GB</span>
          </p>
          <p className="text-sm text-gray-500">但占用大量元数据</p>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <p className="text-gray-400 text-sm mb-2">最严重目录</p>
          <p className="text-lg text-white mb-2 truncate">
            {directoryData[0]?.path || '-'}
          </p>
          <p className="text-sm text-orange-500">
            {directoryData[0]?.fileCount.toLocaleString() || 0} 个小文件
          </p>
        </div>
      </div>

      {/* 柱状图 */}
      <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
        <h3 className="text-white text-lg mb-6">小文件数量排行</h3>
        <ResponsiveContainer width="100%" height={500}>
          <BarChart data={directoryData} layout="vertical">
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
              width={220}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="fileCount" fill="#ef4444" radius={[0, 4, 4, 0]} />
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
                <th className="text-left py-3 px-4 text-gray-400 text-sm">目录路径</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">文件数量</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">平均大小</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">总空间占用</th>
                <th className="text-center py-3 px-4 text-gray-400 text-sm">严��程度</th>
              </tr>
            </thead>
            <tbody>
              {directoryData.map((item, index) => {
                let severity = 'low';
                let severityColor = 'text-yellow-500';
                if (item.fileCount > 20000) {
                  severity = 'critical';
                  severityColor = 'text-red-500';
                } else if (item.fileCount > 15000) {
                  severity = 'high';
                  severityColor = 'text-orange-500';
                } else if (item.fileCount > 10000) {
                  severity = 'medium';
                  severityColor = 'text-yellow-500';
                }

                return (
                  <tr 
                    key={index} 
                    className="border-b border-[#2e3035] hover:bg-[#2e3035]/30 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-300 text-sm">#{index + 1}</td>
                    <td className="py-3 px-4 text-gray-300 text-sm">
                      <div className="flex items-center gap-2">
                        <File className="w-4 h-4 text-blue-400" />
                        {item.path}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-gray-300 text-sm">
                      {item.fileCount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-300 text-sm">
                      {item.avgSize.toFixed(1)} KB
                    </td>
                    <td className="py-3 px-4 text-right text-gray-300 text-sm">
                      {item.totalSize.toFixed(1)} MB
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs border ${
                        severity === 'critical' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                        severity === 'high' ? 'bg-orange-500/10 border-orange-500/20 text-orange-500' :
                        severity === 'medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' :
                        'bg-blue-500/10 border-blue-500/20 text-blue-500'
                      }`}>
                        {severity.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 优化建议 */}
      <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
        <h3 className="text-white text-lg mb-4">优化建议</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">1</span>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">定期合并小文件</p>
              <p className="text-gray-400 text-sm">使用 Hadoop 的 getmerge 或 Hive 的 CONCATENATE 命令合并同目录下的小文件</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">2</span>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">使用 HAR 归档</p>
              <p className="text-gray-400 text-sm">对于不常访问的历史数据，使用 Hadoop Archive 将多个小文件打包成 HAR 文件</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">3</span>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">调整写入策略</p>
              <p className="text-gray-400 text-sm">在数据写入时使用批量写入，避免产生大量小文件</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
