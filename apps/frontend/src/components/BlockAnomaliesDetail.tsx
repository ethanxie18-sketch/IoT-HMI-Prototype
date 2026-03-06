import React, { useEffect, useState } from 'react';
import { ArrowLeft, AlertTriangle, Server, HardDrive, XCircle } from 'lucide-react';

interface BlockAnomaliesDetailProps {
  refreshKey: number;
  onBack: () => void;
}

interface BlockAnomaly {
  blockId: string;
  type: string;
  dataNode: string;
  filePath: string;
  size: number;
  replicaCount: number;
  expectedReplicas: number;
  lastChecked: string;
  status: 'under_replicated' | 'corrupted' | 'missing' | 'excess_replicas';
}

export function BlockAnomaliesDetail({ refreshKey, onBack }: BlockAnomaliesDetailProps) {
  const [anomalies, setAnomalies] = useState<BlockAnomaly[]>([]);

  const statusLabels = {
    under_replicated: '副本不足',
    corrupted: '数据损坏',
    missing: '副本丢失',
    excess_replicas: '副本过多'
  };

  const statusColors = {
    under_replicated: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500',
    corrupted: 'bg-red-500/10 border-red-500/20 text-red-500',
    missing: 'bg-red-500/10 border-red-500/20 text-red-500',
    excess_replicas: 'bg-blue-500/10 border-blue-500/20 text-blue-500'
  };

  const paths = [
    '/user/hive/warehouse/sales_db/orders',
    '/data/logs/application/2024-01',
    '/user/spark/checkpoint/job_12345',
    '/tmp/hadoop-yarn/staging/user1',
    '/data/backup/daily/20240115',
    '/user/hdfs/data/import_20240116',
    '/data/processed/analytics/monthly',
    '/user/mapred/history/done/2024/01',
    '/data/raw/sensors/temperature',
    '/user/hbase/data/table1/region_01'
  ];

  useEffect(() => {
    const generateAnomalies = () => {
      const types: BlockAnomaly['status'][] = ['under_replicated', 'corrupted', 'missing', 'excess_replicas'];
      return Array.from({ length: 15 }, (_, i) => {
        const status = types[Math.floor(Math.random() * types.length)];
        const expectedReplicas = 3;
        let replicaCount = expectedReplicas;
        
        if (status === 'under_replicated') replicaCount = Math.floor(Math.random() * 2) + 1;
        if (status === 'missing') replicaCount = 0;
        if (status === 'excess_replicas') replicaCount = Math.floor(Math.random() * 2) + 4;
        if (status === 'corrupted') replicaCount = Math.floor(Math.random() * 3) + 1;

        const now = new Date();
        const lastChecked = new Date(now.getTime() - Math.random() * 3600000);

        return {
          blockId: `blk_${Math.floor(Math.random() * 9000000000) + 1000000000}`,
          type: status,
          dataNode: `node-${Math.floor(Math.random() * 10) + 1}.cluster.local`,
          filePath: paths[Math.floor(Math.random() * paths.length)],
          size: Math.floor(Math.random() * 512) + 64,
          replicaCount,
          expectedReplicas,
          lastChecked: lastChecked.toLocaleTimeString('en-US'),
          status
        };
      }).sort((a, b) => {
        const priority = { missing: 0, corrupted: 1, under_replicated: 2, excess_replicas: 3 };
        return priority[a.status] - priority[b.status];
      });
    };

    setAnomalies(generateAnomalies());
  }, [refreshKey]);

  const statusCounts = anomalies.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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
        <h2 className="text-2xl text-white">Block 块异常详情</h2>
      </div>

      {/* 告警提示 */}
      <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-orange-400 font-semibold mb-1">Block 异常监控</p>
          <p className="text-gray-300 text-sm">
            检测到多个 Block 块存在异常状态。副本不足或丢失可能导致数据丢失，建议立即处理高优先级问题。
          </p>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded bg-red-500/20 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">副本丢失</p>
              <p className="text-2xl text-white">{statusCounts.missing || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded bg-red-500/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">数据损坏</p>
              <p className="text-2xl text-white">{statusCounts.corrupted || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded bg-yellow-500/20 flex items-center justify-center">
              <HardDrive className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">副本不足</p>
              <p className="text-2xl text-white">{statusCounts.under_replicated || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded bg-blue-500/20 flex items-center justify-center">
              <Server className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">副本过多</p>
              <p className="text-2xl text-white">{statusCounts.excess_replicas || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 详细列表 */}
      <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
        <h3 className="text-white text-lg mb-4">异常 Block 详细列表</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e3035]">
                <th className="text-left py-3 px-4 text-gray-400 text-sm">Block ID</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">文件路径</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">数据节点</th>
                <th className="text-center py-3 px-4 text-gray-400 text-sm">副本数</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">Block 大小</th>
                <th className="text-center py-3 px-4 text-gray-400 text-sm">状态</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">最后检查</th>
              </tr>
            </thead>
            <tbody>
              {anomalies.map((anomaly, index) => (
                <tr 
                  key={index} 
                  className="border-b border-[#2e3035] hover:bg-[#2e3035]/30 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-300 text-sm font-mono">
                    {anomaly.blockId}
                  </td>
                  <td className="py-3 px-4 text-gray-300 text-sm truncate max-w-xs">
                    {anomaly.filePath}
                  </td>
                  <td className="py-3 px-4 text-gray-300 text-sm">
                    {anomaly.dataNode}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-sm ${
                      anomaly.replicaCount < anomaly.expectedReplicas 
                        ? 'text-red-400' 
                        : anomaly.replicaCount > anomaly.expectedReplicas
                        ? 'text-blue-400'
                        : 'text-green-400'
                    }`}>
                      {anomaly.replicaCount} / {anomaly.expectedReplicas}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-300 text-sm">
                    {anomaly.size} MB
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-1 rounded text-xs border ${statusColors[anomaly.status]}`}>
                      {statusLabels[anomaly.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-300 text-sm">
                    {anomaly.lastChecked}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 处理建议 */}
      <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
        <h3 className="text-white text-lg mb-4">处理建议</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs font-semibold">!</span>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">立即处理副本丢失和数据损坏</p>
              <p className="text-gray-400 text-sm">
                运行 <code className="bg-[#2e3035] px-2 py-1 rounded text-cyan-400">hdfs fsck / -files -blocks -locations</code> 进行全面检查
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">2</span>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">修复副本不足问题</p>
              <p className="text-gray-400 text-sm">
                使用 <code className="bg-[#2e3035] px-2 py-1 rounded text-cyan-400">hdfs dfsadmin -triggerBlockReport</code> 触发 DataNode 报告
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">3</span>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">清理多余副本</p>
              <p className="text-gray-400 text-sm">
                HDFS 会自动删除多余副本，也可以手动运行 Balancer 进行优化
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
