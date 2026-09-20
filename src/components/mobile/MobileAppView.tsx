import React, { useState, useMemo } from 'react';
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
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  FileText,
  Sliders,
  DollarSign,
  Lock,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Building,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Phone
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
    simulateOrder,
    withdrawals,
    accounts
  } = useApp();

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<'home' | 'stores' | 'team' | 'wallet' | 'policy'>('home');

  // Search terms
  const [storeSearch, setStoreSearch] = useState('');
  const [teamSearch, setTeamSearch] = useState('');

  // Policy sub-tabs
  const [policySubTab, setPolicySubTab] = useState<'policy' | 'level' | 'audit'>('policy');

  // Modals state
  const [selectedStoreDetail, setSelectedStoreDetail] = useState<StoreMerchant | null>(null);
  const [splitConfigStore, setSplitConfigStore] = useState<StoreMerchant | null>(null);
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    store: StoreMerchant | null;
  }>({
    isOpen: false,
    store: null,
  });

  // Filtered stores
  const filteredStores = useMemo(() => {
    if (!storeSearch.trim()) return accessibleStores;
    const q = storeSearch.toLowerCase();
    return accessibleStores.filter(
      s => s.storeName.toLowerCase().includes(q) || (s.region && s.region.toLowerCase().includes(q))
    );
  }, [accessibleStores, storeSearch]);

  // Filtered sub-accounts
  const filteredSubAccounts = useMemo(() => {
    if (!teamSearch.trim()) return accessibleSubAccounts;
    const q = teamSearch.toLowerCase();
    return accessibleSubAccounts.filter(
      a => a.name.toLowerCase().includes(q) || a.region.toLowerCase().includes(q) || a.phone.includes(q)
    );
  }, [accessibleSubAccounts, teamSearch]);

  return (
    <div className="flex justify-center py-6 px-2 w-full">
      {/* Mobile Frame with consistent fixed width matching Wallet module */}
      <div className="w-full max-w-[420px] bg-gray-900 rounded-[44px] p-3.5 shadow-2xl border-4 border-gray-800 relative">
        {/* Notch / Dynamic Island */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-full z-30" />

        {/* Screen Container */}
        <div className="bg-gray-50 rounded-[36px] overflow-hidden min-h-[740px] max-h-[780px] flex flex-col relative text-xs">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-4 pt-7 pb-4 shrink-0">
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
                className="px-2.5 py-1 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all"
                title="模拟顾客扫码点单触发分账"
              >
                <Zap className="w-3 h-3 text-amber-300" />
                <span>点单模拟</span>
              </button>
            </div>
          </div>

          {/* Main Body - Uniform padding across all tabs, standardized to match Wallet */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 pb-24">
            {/* ========================================================================= */}
            {/* TAB 1: 首页 (Home / Overview) */}
            {/* ========================================================================= */}
            {activeTab === 'home' && (
              <>
                {/* Balance Card - Same standard width as Wallet */}
                <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-gray-500 font-semibold">可提现收益余额</span>
                    <button
                      type="button"
                      onClick={onOpenWithdraw}
                      className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white font-bold text-[11px] rounded-lg shadow-2xs active:scale-95 transition-all"
                    >
                      收益提现
                    </button>
                  </div>
                  <div className="text-2xl font-black text-gray-900 font-mono">
                    ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 pt-2 border-t border-gray-100">
                    <span>团队本月GMV: ¥{userMetrics.monthGMV.toLocaleString()}</span>
                    <span className="text-emerald-600 font-bold">提成: {(currentUser.commissionRate * 100).toFixed(2)}%</span>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                      <Store className="w-3.5 h-3.5 text-orange-500" />
                      <span>辖区实体门店</span>
                    </div>
                    <div className="text-lg font-black text-gray-900 font-mono mt-1">
                      {userMetrics.storesCount} <span className="text-[10px] font-normal text-gray-400">家</span>
                    </div>
                  </div>

                  <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                      <Speaker className="w-3.5 h-3.5 text-blue-500" />
                      <span>智能桌牌音箱</span>
                    </div>
                    <div className="text-lg font-black text-blue-600 font-mono mt-1">
                      {userMetrics.devicesCount} <span className="text-[10px] font-normal text-gray-400">套</span>
                    </div>
                  </div>
                </div>

                {/* Fast Action Shortcuts */}
                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={onOpenAddStore}
                    className="w-full p-3 bg-orange-50/90 border border-orange-200 rounded-2xl text-orange-700 font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform text-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>新商户入驻</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAddAgent}
                    className="w-full p-3 bg-blue-50/90 border border-blue-200 rounded-2xl text-blue-700 font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform text-xs"
                  >
                    <Users className="w-4 h-4" />
                    <span>开设下级代理</span>
                  </button>
                </div>

                {/* Top Store Revenue Ranking */}
                <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>门店营收 TOP 榜</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('stores')}
                      className="text-[11px] text-orange-600 font-medium hover:underline flex items-center"
                    >
                      <span>全部门店</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {accessibleStores.slice(0, 3).map((store, index) => (
                      <div
                        key={store.id}
                        onClick={() => setSelectedStoreDetail(store)}
                        className="flex items-center justify-between p-2.5 bg-gray-50/80 hover:bg-gray-100 rounded-xl cursor-pointer text-xs transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              index === 0
                                ? 'bg-amber-400 text-gray-900'
                                : index === 1
                                ? 'bg-gray-300 text-gray-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {index + 1}
                          </span>
                          <span className="font-semibold text-gray-900 truncate">{store.storeName}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold font-mono text-gray-900">
                            ¥{(store.monthlyGMV / 10000).toFixed(1)}万
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders Stream */}
                <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                    <span>最新扫码点单流水</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                      银盛实时分账
                    </span>
                  </div>
                  <div className="space-y-2 pt-1">
                    {splitOrders.slice(0, 4).map(order => (
                      <div key={order.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl text-[11px]">
                        <div>
                          <div className="font-bold text-gray-900">{order.storeName}</div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5">{order.createdAt}</div>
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

            {/* ========================================================================= */}
            {/* TAB 2: 门店 (Stores) */}
            {/* ========================================================================= */}
            {activeTab === 'stores' && (
              <div className="space-y-3 w-full">
                {/* Search and Add Store Bar */}
                <div className="w-full flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索门店名称/区域..."
                      value={storeSearch}
                      onChange={e => setStoreSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAddStore}
                    className="px-3 py-2 bg-orange-600 text-white rounded-xl font-bold text-xs flex items-center gap-1 shadow-2xs shrink-0 active:scale-95 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>入驻</span>
                  </button>
                </div>

                <div className="text-[11px] text-gray-500 px-1">
                  共计 <strong>{filteredStores.length}</strong> 家合作商户
                </div>

                {filteredStores.map(store => {
                  const isPending = store.status === 'pending_deletion';
                  return (
                    <div key={store.id} className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-gray-900 text-xs">{store.storeName}</span>
                            <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-bold">
                              {store.industry || store.category || '餐饮美食'}
                            </span>
                          </div>
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                            <span>{store.region}</span>
                          </div>
                        </div>
                        {isPending && (
                          <span className="text-[9px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-bold shrink-0">
                            注销审批中
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-1 bg-gray-50 p-2.5 rounded-xl text-center text-[10px]">
                        <div>
                          <span className="text-gray-400 block">日均流水</span>
                          <strong className="text-gray-900 font-mono">¥{store.dailyAverageGMV}</strong>
                        </div>
                        <div>
                          <span className="text-gray-400 block">月流水</span>
                          <strong className="text-gray-900 font-mono">¥{(store.monthlyGMV / 10000).toFixed(1)}万</strong>
                        </div>
                        <div>
                          <span className="text-gray-400 block">代理分账</span>
                          <strong className="text-orange-600 font-mono">{store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? store.splitBeneficiaries.length : 3}家</strong>
                        </div>
                      </div>

                      {/* Store Actions */}
                      <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedStoreDetail(store)}
                          className="text-[11px] text-gray-600 font-bold hover:underline"
                        >
                          查看入驻资料
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSplitConfigStore(store)}
                            className="text-[11px] text-orange-600 font-bold px-2 py-1 bg-orange-50 hover:bg-orange-100 rounded-lg"
                          >
                            分润设置
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setDeleteModalState({ isOpen: true, store })}
                            className="text-[11px] text-red-500 font-bold px-2 py-1 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-40"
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

            {/* ========================================================================= */}
            {/* TAB 3: 渠道 (Team / Hierarchy) */}
            {/* ========================================================================= */}
            {activeTab === 'team' && (
              <div className="space-y-3 w-full">
                {/* Search and Add Agent Bar */}
                <div className="w-full flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索代理商名称/区域/电话..."
                      value={teamSearch}
                      onChange={e => setTeamSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAddAgent}
                    className="px-3 py-2 bg-orange-600 text-white rounded-xl font-bold text-xs flex items-center gap-1 shadow-2xs shrink-0 active:scale-95 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>开设</span>
                  </button>
                </div>

                <div className="text-[11px] text-gray-500 px-1">
                  下级服务商/合伙人：<strong>{filteredSubAccounts.length}</strong> 位
                </div>

                {filteredSubAccounts.map(sub => (
                  <div key={sub.id} className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-gray-900 text-xs">{sub.name}</div>
                        <div className="text-[10px] text-gray-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span>{sub.region}</span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-orange-50 text-orange-700 border border-orange-200 px-2 py-0.5 rounded-full font-bold shrink-0">
                        {sub.levelName}
                      </span>
                    </div>

                    {/* Contact Phone & Service Provider Status (Requirement 3: 不可分账 in red if not passed!) */}
                    <div className="bg-gray-50 p-2.5 rounded-xl space-y-1 text-[11px]">
                      <div className="flex items-center justify-between text-gray-600">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span>联系电话:</span>
                        </span>
                        <span className="font-mono">{sub.phone}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">服务商状态:</span>
                        {sub.yinshengStatus === 'PASSED' ? (
                          <span className="text-emerald-600 font-bold">正常运行</span>
                        ) : (
                          <span className="text-red-500 font-normal">不可分账</span>
                        )}
                      </div>
                    </div>

                    {/* Metrics Summary */}
                    <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-gray-100">
                      <span>
                        直属门店: <strong className="text-gray-900">{sub.storeCount}</strong> 家
                      </span>
                      <span>
                        提成比例: <strong className="text-orange-600 font-mono">{(sub.commissionRate * 100).toFixed(2)}%</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 4: 钱包 (Wallet / Settlement) */}
            {/* ========================================================================= */}
            {activeTab === 'wallet' && (
              <div className="space-y-3 w-full">
                {/* Account Balances Summary Card */}
                <div className="w-full bg-gradient-to-br from-slate-900 to-orange-950 text-white p-4 rounded-2xl space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-300">当前可结算收益总额</span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-medium">
                      银盛直清存管
                    </span>
                  </div>
                  <div className="text-2xl font-black font-mono text-amber-400">
                    ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWithdraw}
                    className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>申请收益提现</span>
                  </button>
                </div>

                {/* Two Distinct Account Cards (matching 01.png preview on mobile) */}
                <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#f28c28] text-white flex items-center justify-center font-bold text-xs">
                        ¥
                      </div>
                      <span className="font-bold text-gray-900 text-xs">综合账户 (微信/支付宝)</span>
                    </div>
                    <span className="px-1.5 py-0.5 text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 rounded">
                      生效中
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-gray-500">可提现金额</span>
                    <span className="font-bold text-gray-900 font-mono">¥ 2.39</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">银行卡账号</span>
                    <span className="text-gray-700 font-mono">尾号(**834)</span>
                  </div>
                </div>

                <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#e63946] text-white flex items-center justify-center font-bold text-[8px]">
                        拼就乐
                      </div>
                      <span className="font-bold text-gray-900 text-xs">拼就乐账户 (余额/购物币)</span>
                    </div>
                    <span className="px-1.5 py-0.5 text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 rounded">
                      生效中
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-gray-500">可提现金额</span>
                    <span className="font-bold text-gray-900 font-mono">
                      ¥ {currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">绑定提现通道</span>
                    <span className="text-gray-700">支付宝 / 微信已绑定</span>
                  </div>
                </div>

                {/* Settlement Rules */}
                <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-1.5 text-xs">
                  <div className="font-bold text-gray-900">分账结算规则：</div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">
                    顾客扫码就餐并参与抽奖或直购后，款项进入银盛直清监管专户，T+1自动化清分划账，无提现手续费。
                  </p>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 5: 政策与管理 (Policy & Management) */}
            {/* ========================================================================= */}
            {activeTab === 'policy' && (
              <div className="space-y-3 w-full">
                {/* Segmented Switcher */}
                <div className="w-full grid grid-cols-3 gap-1 bg-gray-200/80 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPolicySubTab('policy')}
                    className={`py-1.5 rounded-lg text-center transition-all ${
                      policySubTab === 'policy' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    招募方案
                  </button>
                  <button
                    type="button"
                    onClick={() => setPolicySubTab('level')}
                    className={`py-1.5 rounded-lg text-center transition-all ${
                      policySubTab === 'level' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    职级考核
                  </button>
                  <button
                    type="button"
                    onClick={() => setPolicySubTab('audit')}
                    className={`py-1.5 rounded-lg text-center transition-all ${
                      policySubTab === 'audit' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    合规审计
                  </button>
                </div>

                {policySubTab === 'policy' && (
                  <div className="space-y-3 w-full">
                    <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                        <FileText className="w-4 h-4 text-orange-600" />
                        <span>2026 招商合伙人政策指导</span>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        一级城市合伙人享有地级市全域代理权，享GMV提成1.8%~2.5%；二级区域服务商深耕区县，享GMV提成0.6%~1.0%。
                      </p>
                    </div>

                    <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
                      <div className="font-bold text-gray-900">免押硬件调配政策</div>
                      <div className="text-[11px] text-gray-600 space-y-1">
                        <div>· 城市合伙人首期免押调配：500套</div>
                        <div>· 区域服务商首期免押调配：200套</div>
                        <div>· 招商代理首期免押调配：50套</div>
                      </div>
                    </div>
                  </div>
                )}

                {policySubTab === 'level' && (
                  <div className="space-y-3 w-full">
                    <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                        <Sliders className="w-4 h-4 text-orange-600" />
                        <span>职级分润与保底说明</span>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        餐饮保底分润标准：到店就餐抽奖订单按订单固定分润结算；外卖抽奖按商品份数结算；收银业务按溢价比例分成。
                      </p>
                    </div>
                  </div>
                )}

                {policySubTab === 'audit' && (
                  <div className="space-y-3 w-full">
                    <div className="w-full bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>平台合规与操作日志</span>
                      </div>
                      <div className="space-y-2 pt-1 text-[11px]">
                        <div className="p-2 bg-gray-50 rounded-lg">
                          <div className="font-semibold text-gray-900">银盛分账协议校验通过</div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5">2026-09-14 18:22 · 系统自动</div>
                        </div>
                        <div className="p-2 bg-gray-50 rounded-lg">
                          <div className="font-semibold text-gray-900">提现资金划拨流水审计</div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5">2026-09-14 15:40 · 银行存管</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Navigation Bar - Standard 5 Tabs */}
          <div className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 py-2 flex items-center justify-around z-20">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'home' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>首页</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stores')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'stores' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>门店</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('team')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'team' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>渠道</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wallet')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'wallet' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>钱包</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('policy')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                activeTab === 'policy' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>政策</span>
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
