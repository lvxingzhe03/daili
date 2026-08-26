import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, UserAccount } from '../../types';
import { formatRoleBadge } from '../../utils/permissionUtils';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import {
  Wallet,
  TrendingUp,
  Store,
  Speaker,
  Users,
  Plus,
  Zap,
  ChevronRight,
  ShieldCheck,
  Search,
  Eye,
  Sliders,
  Trash2,
  MapPin,
  Clock,
  CheckCircle2,
  Percent,
  ArrowUpRight
} from 'lucide-react';

interface MobileAppViewProps {
  onOpenAddStore: () => void;
  onOpenAddAgent: () => void;
  onOpenWithdraw: () => void;
}

export const MobileAppView: React.FC<MobileAppViewProps> = ({
  onOpenAddStore,
  onOpenAddAgent,
  onOpenWithdraw,
}) => {
  const {
    currentUser,
    userMetrics,
    accessibleStores,
    accessibleSubAccounts,
    splitOrders,
    simulateOrder
  } = useApp();

  const [activeTab, setActiveTab] = useState<'home' | 'stores' | 'team' | 'wallet'>('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStoreDetail, setSelectedStoreDetail] = useState<StoreMerchant | null>(null);
  const [splitConfigStore, setSplitConfigStore] = useState<StoreMerchant | null>(null);
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    store: StoreMerchant | null;
  }>({
    isOpen: false,
    store: null,
  });

  const badge = formatRoleBadge(currentUser.role);

  return (
    <div className="flex justify-center py-6 px-2">
      {/* Mobile Frame */}
      <div className="w-full max-w-sm bg-gray-900 rounded-[44px] p-3.5 shadow-2xl border-4 border-gray-800 relative">
        {/* Notch / Dynamic Island */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-full z-30" />

        {/* Screen Container */}
        <div className="bg-gray-50 rounded-[36px] overflow-hidden min-h-[720px] max-h-[760px] flex flex-col relative text-xs">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-4 pt-7 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                  {currentUser.levelName}
                </span>
                <h3 className="font-black text-base mt-1 tracking-tight">{currentUser.name}</h3>
              </div>
              <button
                type="button"
                onClick={simulateOrder}
                className="px-2.5 py-1 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-[11px] font-bold flex items-center gap-1"
              >
                <Zap className="w-3 h-3 text-amber-300" />
                <span>点单模拟</span>
              </button>
            </div>
          </div>

          {/* Main Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-20">
            {/* Tab 1: HOME */}
            {activeTab === 'home' && (
              <>
                {/* Balance Card */}
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-gray-500 font-semibold">可提现收益余额</span>
                    <button
                      type="button"
                      onClick={onOpenWithdraw}
                      className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white font-bold text-[11px] rounded-lg shadow-2xs"
                    >
                      申请提现
                    </button>
                  </div>
                  <div className="text-2xl font-black text-gray-900 font-mono">
                    ¥{currentUser.balance.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-gray-100">
                    <span>团队本月GMV: ¥{userMetrics.monthGMV.toLocaleString()}</span>
                    <span className="text-emerald-600 font-bold">提成: {(currentUser.commissionRate * 100).toFixed(2)}%</span>
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                      <Store className="w-3.5 h-3.5 text-orange-500" />
                      <span>辖区门店</span>
                    </div>
                    <div className="text-lg font-black text-gray-900 font-mono mt-1">
                      {userMetrics.storesCount} <span className="text-[10px] font-normal text-gray-400">家</span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                      <Speaker className="w-3.5 h-3.5 text-blue-500" />
                      <span>桌牌音箱</span>
                    </div>
                    <div className="text-lg font-black text-blue-600 font-mono mt-1">
                      {userMetrics.devicesCount} <span className="text-[10px] font-normal text-gray-400">套</span>
                    </div>
                  </div>
                </div>

                {/* Fast Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onOpenAddStore}
                    className="p-3 bg-orange-50 border border-orange-200 rounded-xl text-orange-700 font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform text-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>新商户入驻</span>
                  </button>

                  {(currentUser.role === 'HEADQUARTERS' || currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                    <button
                      type="button"
                      onClick={onOpenAddAgent}
                      className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform text-xs"
                    >
                      <Users className="w-4 h-4" />
                      <span>招募下级代理</span>
                    </button>
                  )}
                </div>

                {/* Recent Orders List */}
                <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                    <span>最新扫码点单流水</span>
                    <span className="text-[10px] text-gray-400">实时分账</span>
                  </div>
                  <div className="space-y-2 pt-1">
                    {splitOrders.slice(0, 4).map(order => (
                      <div key={order.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-xl text-[11px]">
                        <div>
                          <div className="font-bold text-gray-900">{order.storeName}</div>
                          <div className="text-[10px] text-gray-400 font-mono">{order.createdAt}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold font-mono text-gray-900">¥{order.orderAmount.toFixed(2)}</div>
                          <div className="text-[10px] text-orange-600 font-bold font-mono">
                            分润 +¥{order.level1Amount > 0 ? order.level1Amount.toFixed(2) : order.partnerAmount.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Tab 2: STORES */}
            {activeTab === 'stores' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-xs">下辖签约门店 ({accessibleStores.length})</span>
                  <button
                    type="button"
                    onClick={onOpenAddStore}
                    className="px-2.5 py-1 bg-orange-600 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>入驻</span>
                  </button>
                </div>

                {accessibleStores.map(store => {
                  const isPending = store.status === 'pending_deletion';
                  return (
                    <div key={store.id} className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-900 text-xs">{store.storeName}</span>
                            <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-bold">
                              {store.industry || store.category || '餐饮美食'}
                            </span>
                          </div>
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-gray-400" />
                            <span>{store.region}</span>
                          </div>
                        </div>
                        {isPending && (
                          <span className="text-[9px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-bold">
                            审批中
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-1 bg-gray-50 p-2 rounded-xl text-center text-[10px]">
                        <div>
                          <span className="text-gray-400 block">月流水</span>
                          <strong className="text-gray-900 font-mono">¥{(store.monthlyGMV / 10000).toFixed(1)}万</strong>
                        </div>
                        <div>
                          <span className="text-gray-400 block">音箱</span>
                          <strong className="text-blue-600 font-mono">{store.deviceCount}套</strong>
                        </div>
                        <div>
                          <span className="text-gray-400 block">扣点</span>
                          <strong className="text-orange-600 font-mono">{(store.commissionRate * 100).toFixed(1)}%</strong>
                        </div>
                      </div>

                      {/* Store Actions in Mobile: NO binding, NO split setting button in tree, but can view detail / split */}
                      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setSelectedStoreDetail(store)}
                          className="text-[11px] text-gray-600 font-bold hover:underline"
                        >
                          查看详情
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSplitConfigStore(store)}
                            className="text-[11px] text-orange-600 font-bold"
                          >
                            分账扣点
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setDeleteModalState({ isOpen: true, store })}
                            className="text-[11px] text-red-500 font-bold disabled:opacity-40"
                          >
                            解绑注销
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 3: TEAM */}
            {activeTab === 'team' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-xs">下级渠道与招商合伙人 ({accessibleSubAccounts.length})</span>
                  <button
                    type="button"
                    onClick={onOpenAddAgent}
                    className="px-2.5 py-1 bg-orange-600 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>开设</span>
                  </button>
                </div>

                {accessibleSubAccounts.map(sub => (
                  <div key={sub.id} className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900 text-xs">{sub.name}</span>
                      <span className="text-[9px] bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-bold">
                        {sub.levelName}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 flex items-center justify-between">
                      <span>区域: {sub.region}</span>
                      <span className="text-orange-600 font-bold">
                        提成: {(sub.commissionRate * 100).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 4: WALLET */}
            {activeTab === 'wallet' && (
              <div className="space-y-3">
                <div className="bg-gradient-to-br from-slate-900 to-orange-950 text-white p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-slate-400">当前可结余额</span>
                  <div className="text-2xl font-black font-mono text-amber-400">
                    ¥{currentUser.balance.toLocaleString()}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWithdraw}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-xs mt-2"
                  >
                    立即申请结算提现
                  </button>
                </div>

                <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-1 text-xs">
                  <div className="font-bold text-gray-900">分账结算规则：</div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">
                    顾客扫码就餐后，资金由拼就乐系统T+1自动划账到账，支持微信零钱、支付宝及对公卡随时提现。
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Navigation Bar */}
          <div className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-2 flex items-center justify-around z-20">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'home' ? 'text-orange-600' : 'text-gray-400'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>首页</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stores')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'stores' ? 'text-orange-600' : 'text-gray-400'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>门店</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('team')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'team' ? 'text-orange-600' : 'text-gray-400'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>渠道</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wallet')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'wallet' ? 'text-orange-600' : 'text-gray-400'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>钱包</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <StoreDetailModal
        isOpen={!!selectedStoreDetail}
        onClose={() => setSelectedStoreDetail(null)}
        store={selectedStoreDetail}
      />
      <CommissionSplitConfigModal
        isOpen={!!splitConfigStore}
        onClose={() => setSplitConfigStore(null)}
        store={splitConfigStore}
      />
      {deleteModalState.store && (
        <DeleteConfirmModal
          isOpen={deleteModalState.isOpen}
          onClose={() => setDeleteModalState({ isOpen: false, store: null })}
          targetType="STORE"
          targetId={deleteModalState.store.id}
          targetName={deleteModalState.store.storeName}
          targetDetail={`所属区域: ${deleteModalState.store.region} | 智能音箱: ${deleteModalState.store.deviceCount}套`}
        />
      )}
    </div>
  );
};
