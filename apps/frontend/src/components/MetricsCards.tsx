import React from 'react';
import {
  Thermometer,
  Droplets,
  Flame,
  Eye,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { TelemetryPayload } from '../types/telemetry';

interface MetricsCardsProps {
  telemetry: TelemetryPayload | null;
  alarmCount: number;
}

export function MetricsCards({ telemetry, alarmCount }: MetricsCardsProps) {
  const status = telemetry?.system_status || 'offline';
  const statusText =
    status === 'normal'
      ? '正常'
      : status === 'alarm'
        ? '报警'
        : status === 'fault'
          ? '故障'
          : '离线';
  const statusColor =
    status === 'normal'
      ? 'bg-green-500'
      : status === 'alarm'
        ? 'bg-red-500'
        : status === 'fault'
          ? 'bg-yellow-500'
          : 'bg-gray-500';

  const cards = [
    {
      title: '温度',
      value: telemetry?.metrics.temp_c,
      suffix: '℃',
      icon: Thermometer,
      color: 'from-orange-500 to-red-500',
    },
    {
      title: '湿度',
      value: telemetry?.metrics.humidity_pct,
      suffix: '%',
      icon: Droplets,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: '烟雾浓度',
      value: telemetry?.metrics.smoke_ppm,
      suffix: 'ppm',
      icon: Flame,
      color: 'from-red-500 to-orange-500',
    },
    {
      title: '感光度',
      value: telemetry?.metrics.light_lux,
      suffix: 'lux',
      icon: Eye,
      color: 'from-yellow-500 to-amber-500',
    },
    {
      title: '系统状态',
      value: statusText,
      suffix: '',
      icon: Activity,
      color: 'from-emerald-500 to-green-500',
      statusDot: statusColor,
    },
    {
      title: '当前告警',
      value: alarmCount,
      suffix: '条',
      icon: AlertTriangle,
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="bg-[#1a1c1f] border border-[#2e3035] rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              {card.statusDot && (
                <span
                  className={`w-3 h-3 rounded-full ${card.statusDot} shadow-[0_0_8px_rgba(0,0,0,0.4)]`}
                />
              )}
            </div>
            <p className="text-gray-400 text-sm mb-2">{card.title}</p>
            <p className="text-3xl text-white mb-2">
              {typeof card.value === 'number' && Number.isFinite(card.value)
                ? card.value.toFixed(1)
                : card.value ?? '--'}
              <span className="text-lg text-gray-400 ml-1">{card.suffix}</span>
            </p>
            {telemetry?.quality === 'spike' && card.title === '温度' && (
              <div className="text-xs text-yellow-400">检测到温度跳变</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
