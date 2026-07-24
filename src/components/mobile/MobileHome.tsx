import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  DollarSign,
  UserPlus,
  Store,
  Speaker,
  Calculator,
  ChevronRight,
  ShieldCheck,
  Building
} from 'lucide-react';
import { MobileTab } from './MobileFrame';

interface MobileHomeProps {
  onNavigateTab: (tab: MobileTab) => void;
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
  onOpenWithdraw: () => void;
}

export const MobileHome: React.FC<MobileHomeProps> = ({
  onNavigateTab,
  onOpenAddAgent,
  onOpenAddStore,
  onOpenWithdraw
}) => {
  const { currentUser, userMetrics, accessibleOrders } = useApp();

  return (
    <div className="p-4 space-y-4">
      {/* Header Info Banner */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
            alt={currentUser.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-orange-500 shadow-xs"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-gray-900 text-xs truncate max-w-[140px]">{currentUser.name}</span>
              <span className="text-[9px] bg-orange-100 text-orange-800 font-bold px-1.5 py-0.2 rounded">
                {currentUser.role}
              </span>
            </div>
            <div className="text-[10px] text-gray-500 truncate">{currentUser.region} · 隔离视图</div>
          </div>
        </div>

        <button
          onClick={onOpenWithdraw}
          className="px-3 py-1 text-[11px] font-bold text-gray-900 bg-amber-400 rounded-full shadow-2xs"
        >
          提现
        </button>
      </div>

      {/* Primary Wallet Card */}
      <div className="bg-gradient-to-br from-orange-600 via-amber-600 to-red-600 text-white rounded-2xl p-4 shadow-md space-y-3">
        <div className="flex justify-between items-center text-[10px] text-orange-100 font-medium">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-amber-200" /> 代理数据实时同步中
          </span>
          <span>我的分润: {(currentUser.commissionRate * 100).toFixed(0)}%</span>
        </div>

        <div>
          <div className="text-[10px] text-orange-100">今日预计到账收益 (元)</div>
          <div className="text-2xl font-black text-amber-200 mt-0.5">
            ¥{userMetrics.todayRevenue.toFixed(2)}
          </div>
        </div>

        <div className="pt-2 border-t border-white/20 grid grid-cols-2 gap-2 text-center text-[11px]">
          <div>
            <div className="text-orange-100 text-[10px]">累计结算收益</div>
            <div className="font-bold text-white mt-0.5">¥{userMetrics.totalRevenue.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-orange-100 text-[10px]">可提现余额</div>
            <div className="font-bold text-amber-200 mt-0.5">¥{currentUser.balance.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons Grid */}
      <div className="grid grid-cols-4 gap-2 text-center">
        {currentUser.role !== 'STORE' && (
          <button
            onClick={onOpenAddAgent}
            className="bg-white p-2.5 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col items-center gap-1"
          >
            <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-medium text-gray-700">邀请代理</span>
          </button>
        )}

        <button
          onClick={onOpenAddStore}
          className="bg-white p-2.5 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col items-center gap-1"
        >
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
            <Store className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-medium text-gray-700">报备门店</span>
        </button>

        <button
          onClick={() => onNavigateTab('stores')}
          className="bg-white p-2.5 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col items-center gap-1"
        >
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
            <Speaker className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-medium text-gray-700">喇叭申领</span>
        </button>

        <button
          onClick={() => onNavigateTab('recruitment')}
          className="bg-white p-2.5 rounded-xl border border-gray-200/80 shadow-2xs flex flex-col items-center gap-1"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-medium text-gray-700">招商测算</span>
        </button>
      </div>

      {/* Realtime Earnings Stream Feed */}
      <div className="bg-white rounded-2xl p-3.5 border border-gray-200 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-gray-900 text-xs">辖区最新订单分润</span>
          <button
            onClick={() => onNavigateTab('wallet')}
            className="text-[10px] font-semibold text-orange-600 flex items-center gap-0.5"
          >
            完整账单 <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-2 divide-y divide-gray-100">
          {accessibleOrders.slice(0, 3).map(ord => (
            <div key={ord.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-gray-800 line-clamp-1">{ord.storeName}</div>
                <div className="text-[10px] text-gray-400 font-mono">{ord.createdAt.slice(11)}</div>
              </div>
              <div className="text-right">
                <div className="font-black text-orange-600">+¥{ord.level1Commission.toFixed(2)}</div>
                <div className="text-[9px] text-emerald-600 font-medium">自动拆账</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
