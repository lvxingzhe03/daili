import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant } from '../../types';
import { formatStoreId } from '../../utils/permissionUtils';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { YinshengOnboardModal } from '../modals/YinshengOnboardModal';
import { AddExistingStoreModal } from '../modals/AddExistingStoreModal';
import {
  Store,
  Plus,
  Search,
  Speaker,
  Percent,
  Sliders,
  Trash2,
  MapPin,
  CheckCircle2,
  Clock,
  CreditCard,
  AlertCircle,
  ChevronDown,
  Building2,
  UploadCloud,
  FileText,
  User,
  Phone,
  Layers,
  ArrowRight
} from 'lucide-react';

interface MobileStoresViewProps {
  onOpenAddStore: () => void;
}

export const MobileStoresView: React.FC<MobileStoresViewProps> = ({ onOpenAddStore }) => {
  const { accessibleStores, currentUser, storeSortOrder, setStoreSortOrder, unifiedAudits } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | '营业中' | '待开业' | '暂停营业' | '店铺关闭'>('ALL');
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

  // Modals state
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

  const filteredStores = useMemo(() => {
    return accessibleStores.filter(store => {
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
        (store.region && store.region.toLowerCase().includes(term)) ||
        store.contactName.toLowerCase().includes(term) ||
        store.phone.includes(term);

      const matchCategory =
        selectedCategory === 'ALL' ||
        store.category === selectedCategory ||
        store.industry === selectedCategory;

      const matchStatus =
        statusFilter === 'ALL' ||
        getStoreBusinessStatus(store) === statusFilter;

      return matchSearch && matchCategory && matchStatus;
    }).sort((a, b) => {
      if (storeSortOrder === 'desc') return (b.monthlyGMV || 0) - (a.monthlyGMV || 0);
      if (storeSortOrder === 'asc') return (a.monthlyGMV || 0) - (b.monthlyGMV || 0);
      return 0;
    });
  }, [accessibleStores, searchTerm, selectedCategory, statusFilter, storeSortOrder]);

  const totalDevices = accessibleStores.reduce((sum, s) => sum + (s.deviceCount || 0), 0);
  const totalMonthlyGMV = accessibleStores.reduce((sum, s) => sum + (s.monthlyGMV || 0), 0);

  return (
    <div className="space-y-3 w-full pb-6">
      {/* 顶部标题与入驻签约按钮 */}
      <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600 shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="font-bold text-gray-900 text-xs truncate">商户门店管理</h2>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 shrink-0">
                  共{accessibleStores.length}家
                </span>
              </div>
              <p className="text-[10px] text-gray-400 truncate">
                签约入驻 · 音箱下发 · 银盛直清分账
              </p>
            </div>
          </div>

          {/* 添加门店下拉菜单 */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsAddStoreMenuOpen(prev => !prev)}
              className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>入驻门店</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {isAddStoreMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsAddStoreMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddStoreMenuOpen(false);
                      setIsAddExistingStoreOpen(true);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer text-slate-800"
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">已有门店添加</div>
                      <div className="text-[10px] text-slate-400">从连锁库/公海池直接选择绑定</div>
                    </div>
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsAddStoreMenuOpen(false);
                      onOpenAddStore();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer text-slate-800"
                  >
                    <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100">
                      <UploadCloud className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">本地上传入驻</div>
                      <div className="text-[10px] text-slate-400">填写执照法人上传资料新开门店</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 3大核心指标卡片 (完全对齐PC端) */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-gray-100">
          <div className="p-2 bg-orange-50/70 border border-orange-200/80 rounded-xl">
            <span className="text-[10px] text-orange-800 font-medium block">签约门店</span>
            <div className="text-sm font-black text-orange-950 font-mono mt-0.5">
              {accessibleStores.length} <span className="text-[9px] font-normal">家</span>
            </div>
          </div>

          <div className="p-2 bg-blue-50/70 border border-blue-200/80 rounded-xl">
            <span className="text-[10px] text-blue-800 font-medium block">硬件设备</span>
            <div className="text-sm font-black text-blue-950 font-mono mt-0.5">
              {totalDevices} <span className="text-[9px] font-normal">套</span>
            </div>
          </div>

          <div className="p-2 bg-emerald-50/70 border border-emerald-200/80 rounded-xl">
            <span className="text-[10px] text-emerald-800 font-medium block">月流水总规模</span>
            <div className="text-sm font-black text-emerald-950 font-mono mt-0.5 truncate">
              ¥{(totalMonthlyGMV / 10000).toFixed(1)}万
            </div>
          </div>
        </div>
      </div>

      {/* 搜索栏与状态筛选 */}
      <div className="space-y-2">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="搜索门店名称、ID (如 M36459)、地址或店长..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
          />
        </div>

        {/* 主营品类横向滚动条 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {cat === 'ALL' ? '全部品类' : cat}
            </button>
          ))}
        </div>

        {/* 营业状态筛选胶囊 */}
        <div className="flex items-center justify-between text-xs px-0.5">
          <div className="flex items-center gap-1 bg-gray-200/70 p-0.5 rounded-lg text-[11px] overflow-x-auto">
            {(['ALL', '营业中', '待开业', '暂停营业', '店铺关闭'] as const).map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2 py-0.5 rounded-md font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-gray-900 shadow-2xs'
                    : 'text-gray-500'
                }`}
              >
                {st === 'ALL' ? `全部 (${accessibleStores.length})` : st}
              </button>
            ))}
          </div>

          <span className="text-[10px] text-gray-400 shrink-0">
            {filteredStores.length}家
          </span>
        </div>
      </div>

      {/* 门店列表 */}
      {filteredStores.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mx-auto">
            <Store className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold text-gray-800">暂无匹配的商户门店</div>
          <p className="text-[10px] text-gray-400">可调整搜索词、品类或状态筛选重新查看</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredStores.map(store => {
            const isPendingDel = store.status === 'pending_deletion' || store.status === '店铺关闭';
            const isYinshengActive = store.yinshengStatus === 'PASSED';
            const isYinshengAuditing = store.yinshengStatus === 'AUDITING';

            return (
              <div
                key={store.id}
                className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 hover:border-orange-300 shadow-2xs space-y-2.5 transition-all"
              >
                {/* 第一行：招牌、ID与品类标签 */}
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-gray-900 text-xs">
                        {store.storeName}
                      </span>
                      {/* 唯一ID编号 (大写M+5位数字) */}
                      <span
                        className="font-mono text-[10px] font-semibold text-gray-700 bg-gray-100 px-1.5 py-0.2 rounded border border-gray-300 tracking-wide select-all"
                        title="门店系统唯一ID"
                      >
                        ID: {formatStoreId(store.id)}
                      </span>
                      {/* 品类 */}
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-normal text-gray-700 bg-gray-100 border border-gray-200 shrink-0 whitespace-nowrap">
                        {store.category || store.industry || '餐饮美食'}
                      </span>
                    </div>

                    {/* 经营地址 */}
                    <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-1 truncate">
                      <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                      <span className="truncate">{store.region} · {store.address}</span>
                    </div>
                  </div>

                  {/* 营业状态 */}
                  {(() => {
                    const status = getStoreBusinessStatus(store);
                    switch (status) {
                      case '营业中':
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-normal bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            营业中
                          </span>
                        );
                      case '待开业':
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-normal bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                            待开业
                          </span>
                        );
                      case '暂停营业':
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-normal bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                            暂停营业
                          </span>
                        );
                      case '店铺关闭':
                        return (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-normal bg-gray-100 text-gray-600 border border-gray-300 inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 shrink-0" />
                            店铺关闭
                          </span>
                        );
                    }
                  })()}
                </div>

                {/* 第二行：店长、交易数据与硬件套件 */}
                <div className="grid grid-cols-3 gap-1 bg-gray-50/90 p-2 rounded-xl text-[10px]">
                  <div>
                    <span className="text-gray-400 block truncate">店长/联系</span>
                    <span className="text-gray-800 font-medium truncate block">
                      {store.contactName} ({store.phone.slice(-4)})
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block truncate">本月流水</span>
                    <strong className="text-gray-900 font-mono block">
                      ¥{store.monthlyGMV.toLocaleString()}
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block truncate">硬件设备</span>
                    <strong className="text-blue-600 font-mono block">
                      {store.deviceCount}套
                    </strong>
                  </div>
                </div>

                {/* 第三行：分账费率与代理归属链路 */}
                <div className="p-2 bg-gray-50/80 rounded-xl border border-gray-200 text-[10px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 font-medium flex items-center gap-1">
                      <Sliders className="w-3 h-3 text-gray-500" />
                      代理分润方:
                    </span>
                    {(() => {
                      const beneficiaries = getStoreBeneficiaries(store);
                      return beneficiaries.length > 0 ? (
                        <div className="flex items-center gap-1 flex-wrap justify-end max-w-[210px]">
                          {beneficiaries.map((b, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded font-normal bg-gray-100 text-gray-600 border border-gray-200 text-[9px] truncate max-w-[120px] whitespace-nowrap"
                              title={`${b.role}: ${b.name}`}
                            >
                              <span className="text-gray-500 mr-0.5">{formatBeneficiaryRoleShort(b.role)}:</span>
                              {b.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="px-1.5 py-0.2 rounded font-normal bg-gray-100 text-gray-500 border border-gray-200 whitespace-nowrap">
                          无
                        </span>
                      );
                    })()}
                  </div>

                  <div className="text-[10px] text-gray-500 flex items-center gap-1.5 flex-wrap">
                    <span className="text-gray-400">代理归属:</span>
                    <span className="text-gray-800 font-medium">{store.level1AgentName}</span>
                    {store.level2AgentName && (
                      <span className="text-gray-600">↳ {store.level2AgentName}</span>
                    )}
                    {store.partnerName && (
                      <span className="text-orange-700 font-semibold">↳ {store.partnerName}</span>
                    )}
                  </div>
                </div>

                {/* 第四行：银盛进件/分账状态条与操作按钮组 */}
                <div className="flex items-center justify-between flex-wrap pt-1 border-t border-gray-100 gap-1.5">
                  {/* 银盛状态按钮 */}
                  {isYinshengActive ? (
                    <button
                      type="button"
                      onClick={() => setOnboardStore(store)}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      title="银盛特约商户分账已开通，点击查看详情"
                    >
                      <CreditCard className="w-3 h-3 text-blue-600 shrink-0" />
                      <span className="whitespace-nowrap">银盛资质已通</span>
                    </button>
                  ) : isYinshengAuditing ? (
                    <button
                      type="button"
                      onClick={() => setOnboardStore(store)}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      title="银盛进件审核中，点击查看或催审"
                    >
                      <Clock className="w-3 h-3 text-purple-600 animate-spin shrink-0" />
                      <span className="whitespace-nowrap">银盛审核中</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOnboardStore(store)}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-300 hover:bg-amber-100 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 shadow-2xs"
                      title="银盛分账未开通，点击发起进件申请"
                    >
                      <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                      <span className="whitespace-nowrap">申请银盛分账</span>
                    </button>
                  )}

                  {/* 操作按钮组: 详情 / 分润设置 / 解绑 */}
                  <div className="flex items-center flex-wrap gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedStoreDetail(store)}
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-[11px] font-normal cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      详情
                    </button>

                    {(() => {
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
                            disabled={!isYinshengActive}
                            onClick={() => isYinshengActive && setSplitConfigStore(store)}
                            className={
                              !isYinshengActive
                                ? 'px-2 py-1 bg-gray-100 text-gray-400 rounded-lg text-[11px] font-semibold border border-gray-200 cursor-not-allowed opacity-30'
                                : isSplitAuditingOrRejected
                                ? 'px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-[11px] font-semibold border border-gray-300 opacity-30 cursor-pointer'
                                : 'px-2 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-[11px] font-bold border border-orange-200 cursor-pointer shadow-2xs'
                            }
                            title={!isYinshengActive ? '需先开通银盛进件后方可配置分润' : '配置分账规则'}
                          >
                            分润设置
                          </button>
                          {splitAuditStatus === 'pending' && (
                            <span className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-amber-500 text-white shadow-xs ring-1 ring-white whitespace-nowrap leading-none">
                              审核中
                            </span>
                          )}
                          {splitAuditStatus === 'rejected' && (
                            <span className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-red-600 text-white shadow-xs ring-1 ring-white whitespace-nowrap leading-none">
                              已驳回
                            </span>
                          )}
                        </div>
                      );
                    })()}

                    <button
                      type="button"
                      disabled={isPendingDel}
                      onClick={() => setDeleteModalState({ isOpen: true, store })}
                      className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                      title="解绑/注销门店（须提交平台审批）"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 弹窗组件 */}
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
        store={onboardStore || undefined}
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
