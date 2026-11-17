import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant } from '../../types';
import { formatStoreId, isAgentContractExpired } from '../../utils/permissionUtils';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { YinshengOnboardModal } from '../modals/YinshengOnboardModal';
import { AddExistingStoreModal } from '../modals/AddExistingStoreModal';
import {
  Store,
  Plus,
  Search,
  Filter,
  Speaker,
  Percent,
  Eye,
  Sliders,
  Trash2,
  MapPin,
  CheckCircle2,
  Clock,
  Layers,
  ArrowUpRight,
  CreditCard,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Building2,
  UploadCloud,
  ShieldCheck,
  FileText
} from 'lucide-react';

interface StoresViewProps {
  onOpenAddStore: () => void;
}

export const StoresView: React.FC<StoresViewProps> = ({ onOpenAddStore }) => {
  const { accessibleStores, accounts, currentUser, storeSortOrder, setStoreSortOrder, unifiedAudits } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | '营业中' | '待开业' | '暂停营业' | '店铺关闭'>('ALL');
  const [isAddStoreMenuOpen, setIsAddStoreMenuOpen] = useState(false);
  const [isAddExistingStoreOpen, setIsAddExistingStoreOpen] = useState(false);

  // Helper functions for business status & beneficiaries
  const getStoreBusinessStatus = (store: StoreMerchant): '营业中' | '待开业' | '暂停营业' | '店铺关闭' => {
    if (store.status === '营业中' || store.status === '待开业' || store.status === '暂停营业' || store.status === '店铺关闭') {
      return store.status;
    }
    if (store.status === 'pending_audit') return '待开业';
    if (store.status === 'suspended') return '暂停营业';
    if (store.status === 'pending_deletion') return '店铺关闭';
    return '营业中';
  };

  const getStoreBeneficiaries = (store: StoreMerchant): { name: string; role: string }[] => {
    if (store.splitBeneficiaries && store.splitBeneficiaries.length > 0) {
      return store.splitBeneficiaries.map(b => ({
        name: b.accountName,
        role: b.roleName,
      }));
    }
    const list: { name: string; role: string }[] = [];
    if (store.level1AgentName) list.push({ name: store.level1AgentName, role: '一级代理商' });
    if (store.level2AgentName) list.push({ name: store.level2AgentName, role: '二级代理商' });
    if (store.partnerName) list.push({ name: store.partnerName, role: '招商代理' });
    return list;
  };

  const formatBeneficiaryRoleShort = (roleStr: string): string => {
    if (!roleStr) return '';
    if (roleStr.includes('一级') || roleStr === 'LEVEL_1') return '一级';
    if (roleStr.includes('二级') || roleStr === 'LEVEL_2') return '二级';
    if (roleStr.includes('普代') || roleStr.includes('招商') || roleStr.includes('普通') || roleStr === 'INVESTMENT_AGENT') return '普代';
    if (roleStr.includes('BD') || roleStr.includes('创业') || roleStr.includes('合作') || roleStr === 'PARTNER') return 'BD';
    if (roleStr.includes('总部') || roleStr === 'HEADQUARTERS') return '总部';
    return roleStr;
  };

  // Modals
  const [selectedStoreDetail, setSelectedStoreDetail] = useState<StoreMerchant | null>(null);
  const [splitConfigStore, setSplitConfigStore] = useState<StoreMerchant | null>(null);
  const [onboardStore, setOnboardStore] = useState<StoreMerchant | null>(null);
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    store: StoreMerchant | null;
  }>({
    isOpen: false,
    store: null,
  });

  const categories = [
    'ALL',
    '奶茶饮品',
    '火锅串串',
    '家常中餐',
    '川湘菜馆',
    '粤菜潮汕',
    '特色烧烤',
    '快餐便当',
    '地方小吃',
    '咖啡甜品',
    '生鲜水果',
  ];

  const filteredStores = accessibleStores.filter(store => {
    const term = searchTerm.trim().toLowerCase();
    const rawId = store.id.toLowerCase();
    const mId = formatStoreId(store.id).toLowerCase();
    const matchSearch =
      !term ||
      store.storeName.toLowerCase().includes(term) ||
      rawId.includes(term) ||
      mId.includes(term) ||
      (store.merchantName && store.merchantName.toLowerCase().includes(term)) ||
      store.address.toLowerCase().includes(term) ||
      store.contactName.toLowerCase().includes(term) ||
      store.phone.includes(term);
    const matchCategory =
      selectedCategory === 'ALL' ||
      store.category === selectedCategory ||
      store.industry === selectedCategory;
    const matchStatus =
      selectedStatus === 'ALL' ||
      getStoreBusinessStatus(store) === selectedStatus;
    return matchSearch && matchCategory && matchStatus;
  });

  const sortedAndFilteredStores = useMemo(() => {
    const list = [...filteredStores];
    if (storeSortOrder === 'desc') {
      list.sort((a, b) => (b.monthlyGMV || 0) - (a.monthlyGMV || 0));
    } else if (storeSortOrder === 'asc') {
      list.sort((a, b) => (a.monthlyGMV || 0) - (b.monthlyGMV || 0));
    }
    return list;
  }, [filteredStores, storeSortOrder]);

  const totalDevices = filteredStores.reduce((sum, s) => sum + (s.deviceCount || 0), 0);
  const totalMonthlyGMV = filteredStores.reduce((sum, s) => sum + (s.monthlyGMV || 0), 0);

  return (
    <div className="space-y-4">
      {/* Top Header & Overview */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Store className="w-5 h-5 text-orange-600" />
              本地生活线下商户门店管理
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700">
              共 {accessibleStores.length} 家
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            参考拼就乐管理系统：包含新门店入驻签约、智能桌牌音箱下发、业务套件分账扣点与资质核验
          </p>
        </div>

        {/* 添加门店下拉菜单 (本地上传添加 / 添加未绑定的门店) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsAddStoreMenuOpen(prev => !prev)}
            className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>添加商户门店</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          {isAddStoreMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setIsAddStoreMenuOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddStoreMenuOpen(false);
                    onOpenAddStore();
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors flex items-center gap-3 cursor-pointer text-slate-800 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100 group-hover:bg-orange-100 transition-colors">
                    <UploadCloud className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                      本地上传添加
                    </div>
                    <div className="text-[11px] text-slate-400">
                      填写执照法人上传资料新开门店
                    </div>
                  </div>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={() => {
                    setIsAddStoreMenuOpen(false);
                    setIsAddExistingStoreOpen(true);
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors flex items-center gap-3 cursor-pointer text-slate-800 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 group-hover:bg-blue-100 transition-colors">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      添加未绑定的门店
                    </div>
                    <div className="text-[11px] text-slate-400">
                      通过拼就乐APP直接入驻的门店，通过这里做个绑定
                    </div>
                  </div>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-orange-800 font-semibold">签约有效门店</span>
            <div className="text-xl font-black text-orange-950 font-mono mt-0.5">
              {accessibleStores.length} <span className="text-xs font-normal">家</span>
            </div>
          </div>
          <div className="p-2.5 bg-white text-orange-600 rounded-xl shadow-2xs">
            <Store className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-blue-800 font-semibold">硬件设备</span>
            <div className="text-xl font-black text-blue-950 font-mono mt-0.5">
              {totalDevices} <span className="text-xs font-normal">套</span>
            </div>
          </div>
          <div className="p-2.5 bg-white text-blue-600 rounded-xl shadow-2xs">
            <Speaker className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs text-emerald-800 font-semibold">门店月流水总规模</span>
            <div className="text-xl font-black text-emerald-950 font-mono mt-0.5">
              ¥{totalMonthlyGMV.toLocaleString()}
            </div>
          </div>
          <div className="p-2.5 bg-white text-emerald-600 rounded-xl shadow-2xs">
            <Percent className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索门店名称、唯一门店ID（如 M36459）、地址或店长..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
          />
        </div>

        {/* Status Filter Tabs (营业中 / 待开业 / 暂停营业 / 店铺关闭) */}
        <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl text-xs shrink-0 overflow-x-auto">
          {(['ALL', '营业中', '待开业', '暂停营业', '店铺关闭'] as const).map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedStatus === st
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {st === 'ALL' ? '全部状态' : st}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat === 'ALL' ? '全部主营品类' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stores List / Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[960px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70 text-gray-500 font-semibold whitespace-nowrap">
                <th className="py-3 px-4 min-w-[200px]">门店招牌 / 唯一ID / 经营地址</th>
                <th className="py-3 px-3 whitespace-nowrap min-w-[85px]">主营品类</th>
                <th className="py-3 px-3 whitespace-nowrap min-w-[105px]">
                  <div
                    onClick={() => {
                      setStoreSortOrder(prev => (prev === 'desc' ? 'asc' : 'desc'));
                    }}
                    className="inline-flex items-center gap-1.5 cursor-pointer select-none group hover:text-orange-600 transition-colors py-0.5 rounded"
                    title={`本月流水排行：点击切换 (${storeSortOrder === 'desc' ? '当前：降序，从高到低' : storeSortOrder === 'asc' ? '当前：升序，从低到高' : '点击按流水排序'})`}
                  >
                    <span>本月流水</span>
                    <span className="inline-flex flex-col items-center justify-center -space-y-1">
                      <ChevronUp
                        className={`w-3 h-3 transition-colors ${
                          storeSortOrder === 'asc'
                            ? 'text-orange-600 stroke-[3]'
                            : 'text-gray-400 group-hover:text-gray-600'
                        }`}
                      />
                      <ChevronDown
                        className={`w-3 h-3 transition-colors ${
                          storeSortOrder === 'desc'
                            ? 'text-orange-600 stroke-[3]'
                            : 'text-gray-400 group-hover:text-gray-600'
                        }`}
                      />
                    </span>
                  </div>
                </th>
                <th className="py-3 px-3 whitespace-nowrap min-w-[160px]">代理分润方</th>
                <th className="py-3 px-3 whitespace-nowrap min-w-[130px]">代理归属链路</th>
                <th className="py-3 px-3 whitespace-nowrap min-w-[85px]">状态</th>
                <th className="py-3 px-4 text-right whitespace-nowrap min-w-[200px]">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedAndFilteredStores.map(store => {
                const isPendingDel = store.status === 'pending_deletion' || store.status === '店铺关闭';
                return (
                  <tr key={store.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <div className="font-bold text-gray-900 text-xs flex items-center gap-1.5 flex-wrap">
                          <span>{store.storeName}</span>
                          <span className="font-mono text-[10px] font-semibold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-300 tracking-wide select-all" title="门店系统唯一ID编号（大写M+5位数字）">
                            ID: {formatStoreId(store.id)}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <span className="truncate max-w-xs">{store.region} · {store.address}</span>
                        </div>
                        <div className="text-[10px] text-gray-400">
                          店长: {store.contactName} ({store.phone})
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[11px] font-normal text-gray-700 bg-gray-100 border border-gray-200 inline-block whitespace-nowrap">
                        {store.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-mono">
                      <div className="font-black text-gray-900 text-xs">
                        ¥{store.monthlyGMV.toLocaleString()}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {(() => {
                        const beneficiaries = getStoreBeneficiaries(store);
                        if (beneficiaries.length === 0) {
                          return (
                            <span className="px-2 py-0.5 rounded text-[10px] font-normal bg-gray-100 text-gray-500 border border-gray-200 inline-block whitespace-nowrap">
                              无
                            </span>
                          );
                        }
                        return (
                          <div className="space-y-1">
                            {beneficiaries.map((b, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-1.5 text-[11px] whitespace-nowrap"
                                title={`${b.role}: ${b.name}`}
                              >
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-normal bg-gray-100 text-gray-600 border border-gray-200 shrink-0 whitespace-nowrap">
                                  {formatBeneficiaryRoleShort(b.role)}
                                </span>
                                <span className="font-normal text-gray-700 truncate max-w-[170px]">
                                  {b.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </td>

                    <td className="py-3.5 px-3 text-[11px]">
                      <div className="space-y-0.5">
                        <div className="text-gray-900 font-medium">{store.level1AgentName}</div>
                        {store.level2AgentName && (
                          <div className="text-gray-500 text-[10px]">↳ {store.level2AgentName}</div>
                        )}
                        {store.partnerName && (
                          <div className="text-orange-700 text-[10px] font-semibold">↳ {store.partnerName}</div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {(() => {
                        const status = getStoreBusinessStatus(store);
                        switch (status) {
                          case '营业中':
                            return (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-normal bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                营业中
                              </span>
                            );
                          case '待开业':
                            return (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-normal bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                                待开业
                              </span>
                            );
                          case '暂停营业':
                            return (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-normal bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                暂停营业
                              </span>
                            );
                          case '店铺关闭':
                            return (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-normal bg-gray-100 text-gray-600 border border-gray-300 inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 shrink-0" />
                                店铺关闭
                              </span>
                            );
                        }
                      })()}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2 whitespace-nowrap flex-nowrap">
                        {/* Store Detail */}
                        <button
                          type="button"
                          onClick={() => setSelectedStoreDetail(store)}
                          className="px-2.5 py-1 text-xs font-normal text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          详情
                        </button>

                        {/* 银盛资质判断: 已通 vs 进件/分账申请 */}
                        {store.yinshengStatus === 'PASSED' ? (
                          <button
                            type="button"
                            onClick={() => setOnboardStore(store)}
                            className="px-2.5 py-1 text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs shrink-0 whitespace-nowrap"
                            title="查看银盛进件资质与分账申请开通凭证"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-gray-500" />
                            <span>银盛资质已开通</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setOnboardStore(store)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white hover:bg-gray-800 bg-gray-700 border border-gray-700 rounded-lg transition-colors cursor-pointer shrink-0 shadow-2xs whitespace-nowrap"
                            title="该门店银盛进件/分账未开通，点击进行进件资料提交与开通"
                          >
                            <FileText className="w-3.5 h-3.5 text-white" />
                            <span>银盛进件/分账申请</span>
                          </button>
                        )}

                        {/* Split Rate Config */}
                        {(() => {
                          const isYinshengActive = store.yinshengStatus === 'PASSED';
                          const directOwnerId = store.partnerId || store.level2AgentId || store.level1AgentId;
                          const directOwnerAcc = accounts.find(a => a.id === directOwnerId);
                          const isOwnerContractExpired =
                            isAgentContractExpired(directOwnerAcc) || isAgentContractExpired(currentUser);
                          const canOperateSplit = isYinshengActive && !isOwnerContractExpired;
                          const latestSplitAudit = unifiedAudits.find(
                            a =>
                              a.category === 'SPLIT_AUDIT' &&
                              (a.targetId === store.id ||
                                a.dataPayload?.storeId === store.id ||
                                a.targetId === formatStoreId(store.id) ||
                                a.dataPayload?.storeCode === formatStoreId(store.id))
                          );
                          const splitAuditStatus = latestSplitAudit?.status;
                          const isSplitAuditingOrRejected =
                            splitAuditStatus === 'pending' || splitAuditStatus === 'rejected';
                          return (
                            <div className="relative inline-flex items-center shrink-0">
                              <button
                                type="button"
                                disabled={!canOperateSplit}
                                onClick={() => canOperateSplit && setSplitConfigStore(store)}
                                className={
                                  !canOperateSplit
                                    ? 'px-2.5 py-1 text-xs font-semibold text-gray-400 bg-gray-100 rounded-lg border border-gray-200 cursor-not-allowed flex items-center gap-1 opacity-40 select-none whitespace-nowrap shrink-0'
                                    : isSplitAuditingOrRejected
                                    ? 'px-2.5 py-1 text-xs font-semibold text-gray-600 bg-gray-100 rounded-lg border border-gray-300 flex items-center gap-1 opacity-30 hover:opacity-50 transition-opacity cursor-pointer whitespace-nowrap shrink-0'
                                    : 'px-2.5 py-1 text-xs font-bold text-orange-600 hover:bg-orange-50 rounded-lg border border-orange-200 transition-colors flex items-center gap-1 shadow-2xs cursor-pointer whitespace-nowrap shrink-0'
                                }
                                title={
                                  isOwnerContractExpired
                                    ? '所属代理商合约已到期，分润已停止且分润设置不能操作'
                                    : !isYinshengActive
                                    ? '银盛进件/分账未开通，暂不可进行分润设置（需先完成银盛进件开通）'
                                    : splitAuditStatus === 'pending'
                                    ? '分润审核中，点击查看（暂不可操作）'
                                    : splitAuditStatus === 'rejected'
                                    ? '上次分润申请已驳回，点击可重新配置并提交分润'
                                    : '配置该商户门店的分润方与到店/外卖/收银业务分账规则'
                                }
                              >
                                <Sliders className="w-3 h-3" />
                                <span>分润设置</span>
                              </button>
                              {splitAuditStatus === 'pending' && (
                                <span className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500 text-white shadow-xs ring-1 ring-white whitespace-nowrap leading-none">
                                  审核中
                                </span>
                              )}
                              {splitAuditStatus === 'rejected' && (
                                <span className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-600 text-white shadow-xs ring-1 ring-white whitespace-nowrap leading-none">
                                  已驳回
                                </span>
                              )}
                            </div>
                          );
                        })()}

                        {/* Delete / Dissociate Store */}
                        <button
                          type="button"
                          disabled={isPendingDel}
                          onClick={() => setDeleteModalState({ isOpen: true, store })}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 rounded-lg transition-colors shrink-0"
                          title="解绑/注销门店（须提交平台总部审批）"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <StoreDetailModal
        isOpen={!!selectedStoreDetail}
        onClose={() => setSelectedStoreDetail(null)}
        store={selectedStoreDetail}
        onOpenSplitConfig={(s) => setSplitConfigStore(s)}
        onOpenDelete={(s) => setDeleteModalState({ isOpen: true, store: s })}
      />

      <CommissionSplitConfigModal
        isOpen={!!splitConfigStore}
        onClose={() => setSplitConfigStore(null)}
        store={splitConfigStore}
      />

      <YinshengOnboardModal
        isOpen={Boolean(onboardStore)}
        onClose={() => setOnboardStore(null)}
        store={onboardStore}
      />

      <AddExistingStoreModal
        isOpen={isAddExistingStoreOpen}
        onClose={() => setIsAddExistingStoreOpen(false)}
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
