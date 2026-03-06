import React, { useEffect, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { AlarmRecord } from '../types/alarm';
import { acknowledgeAlarm, resolveAlarm } from '../api/alarm';
import { http } from '../api/http';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { Button } from './ui/button';

interface DataTableProps {
  alarms: AlarmRecord[];
}

interface OpLogRecord {
  id: string;
  actor: string;
  action: string;
  result: 'success' | 'failed';
  message?: string;
  created_at: number;
}

export function DataTable({ alarms }: DataTableProps) {
  const [activeTab, setActiveTab] = useState<'alarms' | 'logs'>('alarms');
  const [logs, setLogs] = useState<OpLogRecord[]>([]);

  useEffect(() => {
    http<{ data: OpLogRecord[] }>('/op-logs?limit=50').then((res) => setLogs(res.data));
  }, [alarms]);

  const handleAck = async (id: string) => {
    await acknowledgeAlarm(id);
  };

  const handleResolve = async (id: string) => {
    await resolveAlarm(id);
  };

  return (
    <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            className={`px-3 py-1.5 rounded text-sm ${
              activeTab === 'alarms'
                ? 'bg-blue-600 text-white'
                : 'bg-[#2e3035] text-gray-300'
            }`}
            onClick={() => setActiveTab('alarms')}
          >
            告警列表
          </button>
          <button
            className={`px-3 py-1.5 rounded text-sm ${
              activeTab === 'logs'
                ? 'bg-blue-600 text-white'
                : 'bg-[#2e3035] text-gray-300'
            }`}
            onClick={() => setActiveTab('logs')}
          >
            操作日志
          </button>
        </div>
        <button className="p-1 hover:bg-[#2e3035] rounded transition-colors">
          <Maximize2 className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {activeTab === 'alarms' ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e3035]">
                <th className="text-left py-3 px-4 text-gray-400 text-sm">时间</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">指标</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">当前值</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">等级</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">状态</th>
                <th className="text-right py-3 px-4 text-gray-400 text-sm">操作</th>
              </tr>
            </thead>
            <tbody>
              {alarms.map((alarm) => (
                <tr
                  key={alarm.id}
                  className="border-b border-[#2e3035] hover:bg-[#2e3035]/30 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-300 text-sm">
                    {new Date(alarm.triggered_at).toLocaleString('zh-CN')}
                  </td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{alarm.metric}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{alarm.value.toFixed(1)}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{alarm.level}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{alarm.status}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" disabled={alarm.status !== 'active'}>
                            确认
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>确认告警</AlertDialogTitle>
                            <AlertDialogDescription>
                              该操作会把告警状态标记为已确认。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleAck(alarm.id)}>
                              确认
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="secondary" size="sm" disabled={alarm.status === 'resolved'}>
                            恢复
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>恢复告警</AlertDialogTitle>
                            <AlertDialogDescription>
                              该操作会把告警状态标记为已恢复。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleResolve(alarm.id)}>
                              确认
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2e3035]">
                <th className="text-left py-3 px-4 text-gray-400 text-sm">时间</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">操作者</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">动作</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">结果</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm">备注</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-[#2e3035] hover:bg-[#2e3035]/30 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-300 text-sm">
                    {new Date(log.created_at).toLocaleString('zh-CN')}
                  </td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{log.actor}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{log.action}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{log.result}</td>
                  <td className="py-3 px-4 text-gray-300 text-sm">{log.message || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
