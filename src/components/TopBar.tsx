import React from 'react';
import { useApp } from '../context/AppContext';
import { formatRoleBadge } from '../utils/permissionUtils';
import { PinjiuleLogo } from './common/PinjiuleLogo';
import {
  Smartphone,
  Monitor,
  Zap,
  ChevronDown,
  Store,
  Layers,
  Sparkles,
  Building,
  UserCheck,
  Wallet,
  LogOut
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
    logout,
  } = useApp();

  const currentBadge = formatRoleBadge(currentUser.role);

  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-2xs h-14">
      <div className="w-full h-full px-4 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 flex-nowrap whitespace-nowrap overflow-x-auto no-scrollbar">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg overflow-hidden shadow-xs shrink-0">
            <PinjiuleLogo className="w-full h-full" />
          </div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm font-black text-gray-900 tracking-tight">
              <span className="hidden sm:inline">拼就乐 · </span>代理商管理系统
            </h1>
            <span className="hidden md:inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 shrink-0">
              本地生活餐饮
            </span>
          </div>
        </div>

        {/* Center: Quick Simulation & Perspective Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Simulate Live Order Button */}
          <button
            type="button"
            onClick={simulateOrder}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 shrink-0"
            title="模拟一笔顾客扫码就餐点单与多级分账"
          >
            <Zap className="w-3.5 h-3.5 fill-current animate-pulse text-amber-100" />
            <span className="hidden sm:inline">模拟分账订单</span>
            <span className="sm:hidden">模拟订单</span>
          </button>

          {/* Perspective Switcher */}
          <div className="flex items-center bg-gray-50 hover:bg-gray-100 p-0.5 rounded-lg border border-gray-200 shrink-0 transition-colors">
            <span className="text-[11px] font-medium text-gray-400 pl-2 pr-1 hidden lg:inline flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-gray-500" />
              视角:
            </span>
            <select
              value={currentUser.id}
              onChange={e => switchUser(e.target.value)}
              aria-label="切换演示角色身份"
              className="text-xs font-bold text-gray-800 bg-transparent py-1 px-1.5 focus:outline-none cursor-pointer max-w-[150px] sm:max-w-[190px] truncate"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.role === 'HEADQUARTERS'
                    ? '🏢 总部: '
                    : acc.role === 'LEVEL_1'
                    ? '🥇 一代: '
                    : acc.role === 'LEVEL_2'
                    ? '🥈 二代: '
                    : acc.role === 'INVESTMENT_AGENT'
                    ? '🤝 普通: '
                    : '👥 创客: '}
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: View Mode Toggle & User Summary */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Mode Toggle (PC / Mobile) */}
          <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('PC')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition-all ${
                viewMode === 'PC'
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PC工作台</span>
              <span className="sm:hidden">PC</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('MOBILE')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition-all ${
                viewMode === 'MOBILE'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">移动端</span>
              <span className="sm:hidden">App</span>
            </button>
          </div>

          {/* Current User Card */}
          <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-gray-200 shrink-0">
            <div className="text-right text-xs">
              <div className="font-bold text-gray-900 leading-tight flex items-center justify-end gap-1.5">
                <span className="truncate max-w-[110px] sm:max-w-[170px]" title={currentUser.name}>
                  {currentUser.name}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${currentBadge.bg} ${currentBadge.color} shrink-0`}>
                  {currentUser.levelName.slice(0, 4)}
                </span>
              </div>
              <div className="text-[11px] text-gray-500 font-mono mt-0.5 flex items-center justify-end gap-2 whitespace-nowrap">
                <span className="text-gray-500 flex items-center gap-1">
                  <span className="text-gray-400 font-sans">账号:</span>
                  <span className="font-semibold text-gray-700">{currentUser.username || currentUser.phone || currentUser.id}</span>
                </span>
                <span className="text-gray-300">|</span>
                <div className="flex items-center justify-end gap-1">
                  <span className="text-gray-400 font-sans">可提现余额:</span>
                  <strong className="text-orange-600 font-black">¥{currentUser.balance.toLocaleString()}</strong>
                </div>
              </div>
            </div>
            {/* Logout Button */}
            <button
              type="button"
              onClick={logout}
              title="退出登录并返回登录页面"
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1 shrink-0 cursor-pointer flex items-center gap-1 text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xl:inline text-[11px]">退出</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
