import React from 'react';
import { Clock, RefreshCw, Settings, Share2 } from 'lucide-react';

interface HeaderProps {
  timeRange: string;
  setTimeRange: (range: string) => void;
  autoRefresh: boolean;
  setAutoRefresh: (refresh: boolean) => void;
}

export function Header({ timeRange, setTimeRange, autoRefresh, setAutoRefresh }: HeaderProps) {
  const timeRanges = ['最近5分钟', '最近15分钟', '最近1小时', '最近6小时', '最近24小时', '最近7天'];

  return (
    <header className="bg-[#1a1c1f] border-b border-[#2e3035] px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-xl text-white flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded flex items-center justify-center">
              <span className="text-white font-bold">F</span>
            </div>
            灭火管理系统看板
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* 时间范围选择器 */}
          <div className="relative">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-[#2e3035] text-white px-4 py-2 rounded border border-[#3d3f43] appearance-none pr-10 cursor-pointer hover:bg-[#353739] transition-colors"
            >
              {timeRanges.map(range => (
                <option key={range} value={range}>{range}</option>
              ))}
            </select>
            <Clock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* 自动刷新按钮 */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-4 py-2 rounded border transition-colors ${
              autoRefresh 
                ? 'bg-blue-600 border-blue-500 text-white' 
                : 'bg-[#2e3035] border-[#3d3f43] text-gray-300 hover:bg-[#353739]'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            <span>{autoRefresh ? '自动刷新' : '手动刷新'}</span>
          </button>

          {/* 操作按钮 */}
          <button className="p-2 bg-[#2e3035] border border-[#3d3f43] rounded hover:bg-[#353739] transition-colors">
            <Share2 className="w-4 h-4 text-gray-300" />
          </button>
          <button className="p-2 bg-[#2e3035] border border-[#3d3f43] rounded hover:bg-[#353739] transition-colors">
            <Settings className="w-4 h-4 text-gray-300" />
          </button>
        </div>
      </div>
    </header>
  );
}
