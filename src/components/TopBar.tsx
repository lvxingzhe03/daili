import React from 'react';
import { useApp } from '../context/AppContext';
import { formatRoleBadge } from '../utils/permissionUtils';
import {
  Smartphone,
  Monitor,
  Zap,
  ChevronDown,
  Store,
  Layers,
  Sparkles
} from 'lucide-react';

interface TopBarProps {
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenAddAgent, onOpenAddStore }) => {
  const {
    currentUser,
    accounts,
    switchUser,
    viewMode,
    setViewMode,
    simulateOrder,
  } = useApp();

  const currentBadge = formatRoleBadge(currentUser.role);

  return (
    <header className="w-full bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 shadow-2xs">
      <div className="w-full px-5 py-2.5 flex items-center justify-between gap-3 flex-nowrap whitespace-nowrap">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 flex items-center justify-center text-white font-black text-lg shadow-xs tracking-tight shrink-0">
            拼
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm md:text-base font-black text-gray-900 tracking-tight">
              拼就乐 · 代理商全链路管理系统
            </h1>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 shrink-0">
              本地生活线下餐饮
            </span>
          </div>
        </div>

        {/* Center: Role Switcher & Simulation */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Simulate Live Order Button */}
          <button
            type="button"
            onClick={simulateOrder}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 shrink-0"
            title="模拟一笔门店顾客扫码就餐点单与分账分润"
          >
            <Zap className="w-3.5 h-3.5 fill-current animate-pulse text-amber-100" />
            <span>模拟实时分账订单</span>
          </button>

          {/* Role Switcher Dropdown */}
          <div className="flex items-center bg-gray-100/90 p-1 rounded-xl border border-gray-200 shrink-0">
            <span className="text-[11px] font-semibold text-gray-500 px-2 hidden lg:inline">
              身份视角:
            </span>
            <select
              value={currentUser.id}
              onChange={e => switchUser(e.target.value)}
              aria-label="模拟切换用户身份"
              className="text-xs font-bold text-gray-900 bg-white border border-gray-300 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer max-w-[210px] truncate"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.role === 'HEADQUARTERS' ? '🏢 [平台总部] ' : acc.role === 'LEVEL_1' ? '🥇 [一级代理] ' : acc.role === 'LEVEL_2' ? '🥈 [二级服务商] ' : acc.role === 'INVESTMENT_AGENT' ? '🤝 [招商代理] ' : '👥 [合作伙伴] '}
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Dual View (PC / Mobile) & User Status */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* PC / Mobile Toggle */}
          <div className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('PC')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'PC'
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>PC工作台</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('MOBILE')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'MOBILE'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>移动端预览</span>
            </button>
          </div>

          {/* User Status Chip */}
          <div className="flex items-center gap-2 pl-2.5 border-l border-gray-200 shrink-0">
            <div className="text-right text-xs">
              <div className="font-bold text-gray-900 leading-tight flex items-center justify-end gap-1.5">
                <span className="truncate max-w-[130px]">{currentUser.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${currentBadge.bg} ${currentBadge.color}`}>
                  {currentUser.levelName.split(' ')[0]}
                </span>
              </div>
              <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                可提余额: <strong className="text-orange-600 font-black">¥{currentUser.balance.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

