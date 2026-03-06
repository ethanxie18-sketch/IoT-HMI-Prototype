import React, { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { MetricsCards } from './components/MetricsCards';
import { TimeSeriesChart } from './components/TimeSeriesChart';
import { DataTable } from './components/DataTable';
import { useTelemetryStream } from './hooks/useTelemetryStream';
import { useAlarmStream } from './hooks/useAlarmStream';
import { toChartPoint } from './utils/normalize';
import { http } from './api/http';
import { fetchCommands } from './api/command';
import { CommandRecord } from '@iot-hmi/shared';
import { Button } from './components/ui/button';

export default function App() {
  const [timeRange, setTimeRange] = useState('最近6小时');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const { latest, history } = useTelemetryStream('device-001', {
    enablePoll: autoRefresh,
    pollIntervalMs: 1000,
  });
  const { alarms } = useAlarmStream();
  const [commands, setCommands] = useState<CommandRecord[]>([]);
  const [pendingType, setPendingType] = useState<string | null>(null);

  const chartData = useMemo(() => {
    const points = history
      .map((item) => toChartPoint(item))
      .filter(
        (point) =>
          Number.isFinite(point.time) &&
          Number.isFinite(point.temp_c) &&
          Number.isFinite(point.humidity_pct) &&
          Number.isFinite(point.smoke_ppm),
      );
    points.sort((a, b) => a.time - b.time);
    return points;
  }, [history]);

  const sendCommand = async (
    type: 'play_sound' | 'clear_alarm' | 'start_suppression' | 'stop_suppression',
  ) => {
    setPendingType(type);
    await http('/commands', {
      method: 'POST',
      body: JSON.stringify({ device_id: 'device-001', type }),
    });
    await refreshCommands();
    setTimeout(async () => {
      const data = await refreshCommands();
      const latest = data.find((item) => item.type === type);
      const statusText = statusLabel(latest?.status);
      window.alert(`指令结果：${statusText}`);
      setPendingType(null);
    }, 1500);
  };

  const confirmAndSend = async (
    type: 'play_sound' | 'clear_alarm' | 'start_suppression' | 'stop_suppression',
    message: string,
  ) => {
    const ok = window.confirm(message);
    if (!ok) return;
    await sendCommand(type);
  };

  const statusLabel = (status?: string) => {
    if (!status) return '未执行';
    if (status === 'pending') return '执行中';
    if (status === 'success') return '成功';
    if (status === 'timeout') return '超时';
    return '失败';
  };

  const refreshCommands = async () => {
    const data = await fetchCommands(50);
    setCommands(data);
    return data;
  };

  React.useEffect(() => {
    refreshCommands();
    if (!autoRefresh) return;
    const timer = window.setInterval(refreshCommands, 1000);
    return () => window.clearInterval(timer);
  }, [autoRefresh]);

  return (
    <div className="min-h-screen bg-[#0b0c0e]">
      <Header 
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        autoRefresh={autoRefresh}
        setAutoRefresh={setAutoRefresh}
      />
      
      <div className="p-6 space-y-6">
        <MetricsCards telemetry={latest} alarmCount={alarms.filter((a) => a.status !== 'resolved').length} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <TimeSeriesChart
            title="温度趋势"
            unit="℃"
            color="#ef4444"
            data={chartData.map((item) => ({ time: item.time, value: item.temp_c }))}
          />
          <TimeSeriesChart
            title="湿度趋势"
            unit="%"
            color="#38bdf8"
            data={chartData.map((item) => ({ time: item.time, value: item.humidity_pct }))}
          />
          <TimeSeriesChart
            title="烟雾浓度趋势"
            unit="ppm"
            color="#f97316"
            data={chartData.map((item) => ({ time: item.time, value: item.smoke_ppm }))}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
            <h3 className="text-white text-lg mb-4">设备状态</h3>
            <div className="space-y-3 text-gray-300 text-sm">
              <div className="flex items-center justify-between">
                <span>设备编号</span>
                <span>{latest?.device_id || 'device-001'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>系统状态</span>
                <span>{latest?.system_status || 'offline'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>上报时间</span>
                <span>{latest ? new Date(latest.ts).toLocaleString('zh-CN') : '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>服务器时间</span>
                <span>{latest ? new Date(latest.server_ts).toLocaleString('zh-CN') : '-'}</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-lg">控制面板</h3>
              <div className="text-xs text-gray-400">最近指令状态实时刷新</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#14161a] border border-[#2e3035] rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-300">启动声光报警</div>
                </div>
                <div className="text-xs text-gray-500 mb-3">手动启动声光报警</div>
                <Button
                  className="w-full bg-[#2e3035] border border-[#3d3f43] text-white hover:bg-[#353739]"
                  disabled={pendingType === 'play_sound'}
                  onClick={() => confirmAndSend('play_sound', '确认启动声光报警？')}
                >
                  {pendingType === 'play_sound' ? '执行中...' : '启动声光报警'}
                </Button>
              </div>

              <div className="bg-[#14161a] border border-[#2e3035] rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-300">停止声光报警</div>
                </div>
                <div className="text-xs text-gray-500 mb-3">手动停止声光报警</div>
                <Button
                  className="w-full bg-[#2e3035] border border-[#3d3f43] text-white hover:bg-[#353739]"
                  disabled={pendingType === 'clear_alarm'}
                  onClick={() => confirmAndSend('clear_alarm', '确认停止声光报警？')}
                >
                  {pendingType === 'clear_alarm' ? '执行中...' : '停止声光报警'}
                </Button>
              </div>

              <div className="bg-[#14161a] border border-[#2e3035] rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-300">启动灭火装置</div>
                </div>
                <div className="text-xs text-gray-500 mb-3">高风险操作，请确认</div>
                <Button
                  className="w-full bg-red-500 text-white hover:bg-red-600"
                  disabled={pendingType === 'start_suppression'}
                  onClick={() => confirmAndSend('start_suppression', '高风险操作，确认启动灭火装置？')}
                >
                  {pendingType === 'start_suppression' ? '执行中...' : '启动灭火装置'}
                </Button>
              </div>

              <div className="bg-[#14161a] border border-[#2e3035] rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-300">关闭灭火装置</div>
                </div>
                <div className="text-xs text-gray-500 mb-3">手动关闭灭火装置</div>
                <Button
                  className="w-full bg-[#2e3035] border border-[#3d3f43] text-white hover:bg-[#353739]"
                  disabled={pendingType === 'stop_suppression'}
                  onClick={() => confirmAndSend('stop_suppression', '确认关闭灭火装置？')}
                >
                  {pendingType === 'stop_suppression' ? '执行中...' : '关闭灭火装置'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <DataTable alarms={alarms} />
      </div>
    </div>
  );
}
