import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Building2,
  Store,
  Crown,
  UserCheck,
  Smartphone,
  Monitor,
  PlusCircle,
  ShieldAlert,
  ChevronDown
} from 'lucide-react';

interface TopBarProps {
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenAddAgent, onOpenAddStore }) => {
  const { currentUser, accounts, switchUser, viewMode, setViewMode } = useApp();

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'PLATFORM':
        return <Crown className="w-4 h-4 text-amber-500" />;
      case 'LEVEL_1':
        return <Building2 className="w-4 h-4 text-orange-600" />;
      case 'LEVEL_2':
        return <Users className="w-4 h-4 text-blue-600" />;
      case 'PARTNER':
        return <UserCheck className="w-4 h-4 text-emerald-600" />;
      case 'STORE':
        return <Store className="w-4 h-4 text-purple-600" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'PLATFORM':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'LEVEL_1':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'LEVEL_2':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'PARTNER':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'STORE':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 via-amber-500 to-red-500 flex items-center justify-center text-white font-black text-xl shadow-md">
              拼
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-gray-900 text-lg tracking-tight">拼就乐</h1>
                <span className="text-xs bg-orange-50 text-orange-600 font-semibold px-2 py-0.5 rounded-full border border-orange-200">
                  代理商与合作伙伴管理
                </span>
              </div>
              <p className="text-xs text-gray-500 hidden sm:block">
                餐饮0费用入驻 · 订单分润 · 多层级代理数据隔离体系
              </p>
            </div>
          </div>

          {/* Center: Interactive Persona Role Switcher */}
          <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-200">
            <span className="text-xs font-medium text-gray-500 px-2 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-orange-500" />
              当前登录:
            </span>
            <div className="relative inline-block">
              <select
                value={currentUser.id}
                onChange={e => switchUser(e.target.value)}
                className="appearance-none bg-white text-xs font-semibold text-gray-800 pl-8 pr-8 py-1.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-xs cursor-pointer"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    [{acc.levelName.split(' ')[0]}] {acc.name} ({acc.contactName})
                  </option>
                ))}
              </select>
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                {getRoleIcon(currentUser.role)}
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border hidden md:inline-block ${getRoleBadgeStyle(currentUser.role)}`}>
              {currentUser.role === 'PLATFORM' && '看全盘数据'}
              {currentUser.role === 'LEVEL_1' && '看本一级及下辖数据'}
              {currentUser.role === 'LEVEL_2' && '看本二级及属下BD门店'}
              {currentUser.role === 'PARTNER' && '仅看拓展门店分润'}
              {currentUser.role === 'STORE' && '仅看门店订单账单'}
            </span>
          </div>

          {/* Right Actions: Add Agent/Store & Dual View Switcher */}
          <div className="flex items-center gap-3">
            {currentUser.role !== 'STORE' && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={onOpenAddAgent}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors shadow-xs"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  新增下级代理
                </button>
                <button
                  onClick={onOpenAddStore}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg transition-colors"
                >
                  <Store className="w-3.5 h-3.5" />
                  报备门店
                </button>
              </div>
            )}

            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 p-1 rounded-lg border border-gray-200">
              <button
                onClick={() => setViewMode('PC')}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  viewMode === 'PC'
                    ? 'bg-white text-gray-900 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden md:inline">PC后台</span>
              </button>
              <button
                onClick={() => setViewMode('MOBILE')}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  viewMode === 'MOBILE'
                    ? 'bg-white text-gray-900 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-orange-600" />
                <span className="hidden md:inline">移动APP</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
