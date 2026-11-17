import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant, UserRole } from '../../types';
import { formatRoleBadge, formatAgentId, formatStoreId, isAgentContractExpired } from '../../utils/permissionUtils';
import { CHINA_PROVINCES } from '../../data/chinaRegions';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { AccountPermissionModal } from '../modals/AccountPermissionModal';
import { YinshengOnboardModal } from '../modals/YinshengOnboardModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import { AddExistingStoreModal } from '../modals/AddExistingStoreModal';
import { EditHierarchyModal } from '../modals/EditHierarchyModal';
import { AddOperatorModal } from '../modals/AddOperatorModal';
import { AgentReferralModal } from '../modals/AgentReferralModal';
import { AgentContractRenewalModal } from '../modals/AgentContractRenewalModal';
import {
  Network,
  Plus,
  Users,
  UserPlus,
  Building2,
  Store,
  ChevronRight,
  ChevronDown,
  Trash2,
  Sliders,
  Clock,
  KeyRound,
  CreditCard,
  Lock,
  GitBranch,
  UploadCloud,
  Layers,
  Search,
  RotateCcw,
  X,
  MapPin,
  Filter,
  UserCheck,
  Eye,
  FileText,
  Calendar,
  AlertCircle
} from 'lucide-react';

// 高亮关键词组件
const HighlightText: React.FC<{
  text?: string;
  search?: string;
  className?: string;
}> = ({ text = '', search = '', className = '' }) => {
  const trimmed = search.trim();
  if (!trimmed || !text) {
    return <span className={className}>{text}</span>;
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        regex.test(part) ? (
          <mark
            key={idx}
            className="bg-amber-300 text-gray-950 font-black px-1 py-0.2 rounded shadow-2xs mx-0.5 select-all"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </span>
  );
};

interface MobileHierarchyViewProps {
  onOpenAddAgent: (parent?: UserAccount) => void;
  onOpenAddStore: (agent?: UserAccount) => void;
}

export const MobileHierarchyView: React.FC<MobileHierarchyViewProps> = ({
  onOpenAddAgent,
  onOpenAddStore,
}) => {
  const { currentUser, accounts, stores, unifiedAudits } = useApp();

  // Tab: 树状架构 vs 机构子账号
  const [subTab, setSubTab] = useState<'tree' | 'operators'>('tree');

  // Expanded nodes state
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    usr_hq_admin: true,
    usr_l1_sz: true,
    usr_l2_nanshan: true,
    P10001: true,
    P10789: true,
    P20108: true,
  });

  // Modals state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    targetType: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER' | 'STORE';
    targetId: string;
    targetName: string;
    targetDetail?: string;
  }>({
    isOpen: false,
    targetType: 'STORE',
    targetId: '',
    targetName: '',
  });

  const [selectedStoreDetail, setSelectedStoreDetail] = useState<StoreMerchant | null>(null);
  const [accountPermissionTarget, setAccountPermissionTarget] = useState<UserAccount | null>(null);
  const [editHierarchyTarget, setEditHierarchyTarget] = useState<UserAccount | null>(null);
  const [referralTargetAgent, setReferralTargetAgent] = useState<UserAccount | null>(null);
  const [renewalTargetAgent, setRenewalTargetAgent] = useState<UserAccount | null>(null);
  const [isAddOperatorOpen, setIsAddOperatorOpen] = useState(false);
  const [rejectedAgentDetail, setRejectedAgentDetail] = useState<{
    agent: UserAccount;
    audit?: any;
  } | null>(null);
  const [pendingAgentDetail, setPendingAgentDetail] = useState<{
    agent: UserAccount;
    audit?: any;
  } | null>(null);

  // Yinsheng Onboarding modal
  const [yinshengTargetAgent, setYinshengTargetAgent] = useState<UserAccount | null>(null);
  const [onboardStore, setOnboardStore] = useState<StoreMerchant | null>(null);

  // Split config modal
  const [splitConfigStore, setSplitConfigStore] = useState<StoreMerchant | null>(null);

  // Add store dropdown & modal states
  const [isTopAddStoreMenuOpen, setIsTopAddStoreMenuOpen] = useState(false);
  const [agentAddStoreDropdownId, setAgentAddStoreDropdownId] = useState<string | null>(null);
  const [isAddExistingStoreOpen, setIsAddExistingStoreOpen] = useState(false);
  const [existingStorePresetAgent, setExistingStorePresetAgent] = useState<UserAccount | undefined>(undefined);

  // Search & 4-Level Cascading Region Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [isRegionFilterOpen, setIsRegionFilterOpen] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedStreet, setSelectedStreet] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'AGENT' | 'STORE'>('ALL');

  // Cascading options derived from chinaRegions
  const currentProvinceData = CHINA_PROVINCES.find(p => p.name === selectedProvince);
  const availableCities = currentProvinceData ? currentProvinceData.cities : [];
  const currentCityData = availableCities.find(c => c.name === selectedCity);
  const availableDistricts = currentCityData ? currentCityData.districts : [];

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !(prev[nodeId] ?? true) }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    accounts.forEach(a => {
      all[a.id] = true;
    });
    setExpandedNodes(all);
  };

  const collapseAll = () => {
    setExpandedNodes({});
  };

  const hasActiveFilter = Boolean(
    searchTerm.trim() ||
    selectedProvince ||
    selectedCity ||
    selectedDistrict ||
    selectedStreet.trim() ||
    filterType !== 'ALL'
  );

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedProvince('');
    setSelectedCity('');
    setSelectedDistrict('');
    setSelectedStreet('');
    setFilterType('ALL');
  };

  const isAgentMatch = (agent: UserAccount): boolean => {
    if (filterType === 'STORE') return false;
    const term = searchTerm.trim().toLowerCase();

    if (term) {
      const matchName = agent.name?.toLowerCase().includes(term);
      const matchId = formatAgentId(agent.id).toLowerCase().includes(term) || agent.id.toLowerCase().includes(term);
      if (!matchName && !matchId) {
        return false;
      }
    }

    if (selectedProvince) {
      const pClean = selectedProvince.replace(/省|市|自治区|特别行政区/g, '');
      if (!agent.region || !agent.region.includes(pClean)) return false;
    }
    if (selectedCity && selectedCity !== '全部城市' && selectedCity !== '市辖区') {
      const cClean = selectedCity.replace(/市|地区|盟/g, '');
      if (!agent.region || !agent.region.includes(cClean)) return false;
    }
    if (selectedDistrict && selectedDistrict !== '全部区县') {
      if (!agent.region || !agent.region.includes(selectedDistrict)) return false;
    }
    if (selectedStreet.trim()) {
      if (!agent.region || !agent.region.includes(selectedStreet.trim())) return false;
    }

    return true;
  };

  const isStoreMatch = (store: StoreMerchant): boolean => {
    if (filterType === 'AGENT') return false;
    const term = searchTerm.trim().toLowerCase();

    if (term) {
      const matchStore =
        store.storeName.toLowerCase().includes(term) ||
        formatStoreId(store.id).toLowerCase().includes(term) ||
        store.id.toLowerCase().includes(term);
      if (!matchStore) return false;
    }

    const fullLoc = `${store.region || ''} ${store.address || ''}`;
    if (selectedProvince) {
      const pClean = selectedProvince.replace(/省|市|自治区|特别行政区/g, '');
      if (!fullLoc.includes(pClean)) return false;
    }
    if (selectedCity && selectedCity !== '全部城市' && selectedCity !== '市辖区') {
      const cClean = selectedCity.replace(/市|地区|盟/g, '');
      if (!fullLoc.includes(cClean)) return false;
    }
    if (selectedDistrict && selectedDistrict !== '全部区县') {
      if (!fullLoc.includes(selectedDistrict)) return false;
    }
    if (selectedStreet.trim()) {
      if (!fullLoc.includes(selectedStreet.trim())) return false;
    }

    return true;
  };

  const handleOpenDelete = (
    type: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER' | 'STORE',
    id: string,
    name: string,
    detail?: string
  ) => {
    setDeleteModalState({
      isOpen: true,
      targetType: type,
      targetId: id,
      targetName: name,
      targetDetail: detail,
    });
  };

  const getStoresForAgent = (agent: UserAccount): StoreMerchant[] => {
    if (agent.role === 'HEADQUARTERS') {
      return stores.filter(
        s =>
          (!s.level1AgentId && !s.level2AgentId && !s.partnerId) ||
          s.level1AgentId === 'usr_hq_admin' ||
          s.level1AgentId === agent.id ||
          (!accounts.some(a => a.id === s.level1AgentId) &&
            !accounts.some(a => a.id === s.level2AgentId) &&
            !accounts.some(a => a.id === s.partnerId))
      );
    }
    if (agent.role === 'LEVEL_1') {
      return stores.filter(
        s =>
          s.level1AgentId === agent.id &&
          (!s.level2AgentId || !accounts.some(a => a.id === s.level2AgentId)) &&
          (!s.partnerId || !accounts.some(a => a.id === s.partnerId))
      );
    }
    if (agent.role === 'LEVEL_2') {
      return stores.filter(
        s =>
          s.level2AgentId === agent.id &&
          (!s.partnerId || !accounts.some(a => a.id === s.partnerId))
      );
    }
    if (agent.role === 'INVESTMENT_AGENT' || agent.role === 'PARTNER') {
      return stores.filter(s => s.partnerId === agent.id);
    }
    return [];
  };

  const doesAgentBranchMatch = (agent: UserAccount): boolean => {
    if (!hasActiveFilter) return true;
    if (isAgentMatch(agent)) return true;

    const bound = getStoresForAgent(agent);
    if (bound.some(isStoreMatch)) return true;

    const subAgents = agent.role === 'HEADQUARTERS'
      ? accounts.filter(
          a =>
            a.accountType !== 'SUB_OPERATOR' &&
            (a.parentId === agent.id || (!a.parentId && a.role === 'LEVEL_1'))
        )
      : accounts.filter(a => a.parentId === agent.id && a.accountType !== 'SUB_OPERATOR');
    return subAgents.some(doesAgentBranchMatch);
  };

  const getAgentRoleTier = (role: UserRole | string): number => {
    switch (role) {
      case 'HEADQUARTERS':
        return 0;
      case 'LEVEL_1':
        return 1;
      case 'LEVEL_2':
        return 2;
      case 'INVESTMENT_AGENT':
        return 3;
      case 'PARTNER':
        return 4;
      default:
        return 1;
    }
  };

  // 渲染门店叶子节点
  const renderStoreNode = (store: StoreMerchant, parentAgent?: UserAccount) => {
    if (hasActiveFilter && !isStoreMatch(store)) return null;

    const isPendingDel = store.status === 'pending_deletion';
    const splitCount = store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? store.splitBeneficiaries.length : 3;
    const isYinshengActive = store.yinshengStatus === 'PASSED';
    const isParentContractExpired =
      isAgentContractExpired(parentAgent) || isAgentContractExpired(currentUser);
    const canOperateSplit = isYinshengActive && !isParentContractExpired;

    return (
      <div key={store.id} className="relative flex items-start group my-1">
        <div className="w-3 h-6 border-b-2 border-l-2 border-dashed border-emerald-400 rounded-bl-lg shrink-0 mt-2 -ml-1.5" />

        <div className="flex-1 min-w-0 w-full p-2.5 rounded-xl border border-gray-200 bg-white shadow-2xs space-y-1.5 ml-1">
          <div className="flex items-start justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="p-1 rounded-md shrink-0 bg-emerald-100 text-emerald-700">
                <Store className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="font-bold text-gray-900 text-xs break-all line-clamp-1">
                    {store.storeName}
                  </span>
                  <span
                    className="font-mono text-[9px] font-semibold text-gray-700 bg-gray-100 px-1 py-0.2 rounded border border-gray-300 tracking-wide select-all whitespace-nowrap shrink-0"
                    title="门店系统唯一ID"
                  >
                    ID: {formatStoreId(store.id)}
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-600 text-white whitespace-nowrap shrink-0">
                    终端门店
                  </span>
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] text-gray-600 bg-gray-100 whitespace-nowrap shrink-0">
                    {store.category}
                  </span>
                  {(() => {
                    const getStatus = (s: string) => {
                      if (s === '营业中' || s === '待开业' || s === '暂停营业' || s === '店铺关闭') return s;
                      if (s === 'pending_audit') return '待开业';
                      if (s === 'suspended') return '暂停营业';
                      if (s === 'pending_deletion') return '店铺关闭';
                      return '营业中';
                    };
                    const status = getStatus(store.status);
                    const colorMap: Record<string, string> = {
                      '营业中': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      '待开业': 'bg-blue-50 text-blue-700 border-blue-200',
                      '暂停营业': 'bg-amber-50 text-amber-700 border-amber-200',
                      '店铺关闭': 'bg-gray-100 text-gray-600 border-gray-300',
                    };
                    return (
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold border whitespace-nowrap shrink-0 ${colorMap[status]}`}>
                        {status}
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>

            {isPendingDel && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-0.5 whitespace-nowrap shrink-0">
                <Clock className="w-2.5 h-2.5 shrink-0" />
                <span>审批中</span>
              </span>
            )}
          </div>

          <div className="text-[10px] text-gray-500 flex items-center justify-between flex-wrap gap-1">
            <span className="truncate max-w-full">{store.region}</span>
            <span className="font-mono text-gray-700 font-semibold whitespace-nowrap shrink-0">
              日均: ¥{store.dailyAverageGMV} · 分账: {splitCount}方
            </span>
          </div>

          {/* 快捷操作条 */}
          <div className="flex items-center justify-between flex-wrap gap-1.5 pt-1.5 border-t border-gray-100 text-[10px]">
            {isYinshengActive ? (
              <button
                type="button"
                onClick={() => setOnboardStore(store)}
                className="px-2 py-1 rounded-lg bg-gray-50 text-gray-700 border border-gray-200 font-semibold flex items-center gap-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CreditCard className="w-3 h-3 text-gray-500 shrink-0" />
                <span>资质已通</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOnboardStore(store)}
                className="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-bold flex items-center gap-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3 h-3 text-blue-600 shrink-0" />
                <span>银盛申请</span>
              </button>
            )}

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedStoreDetail(store)}
                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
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
                      disabled={!canOperateSplit}
                      onClick={() => canOperateSplit && setSplitConfigStore(store)}
                      className={
                        !canOperateSplit
                          ? 'px-2 py-1 bg-gray-100 text-gray-400 font-semibold rounded-lg cursor-not-allowed opacity-40 whitespace-nowrap shrink-0'
                          : isSplitAuditingOrRejected
                          ? 'px-2 py-1 bg-gray-100 text-gray-600 font-semibold rounded-lg border border-gray-300 opacity-30 whitespace-nowrap shrink-0 cursor-pointer'
                          : 'px-2 py-1 bg-orange-50 text-orange-700 font-bold rounded-lg border border-orange-200 shadow-2xs whitespace-nowrap shrink-0 cursor-pointer'
                      }
                      title={
                        isParentContractExpired
                          ? '所属代理商合约已到期，分润已停止且分润设置不能操作'
                          : undefined
                      }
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
                onClick={() =>
                  handleOpenDelete(
                    'STORE',
                    store.id,
                    store.storeName,
                    `所属区域: ${store.region} | 智能音箱: ${store.deviceCount}套`
                  )
                }
                className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 rounded-lg shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 渲染代理节点
  const renderAgentNode = (agent: UserAccount, depth = 0) => {
    if (hasActiveFilter && !doesAgentBranchMatch(agent)) return null;

    const isExpanded = (expandedNodes[agent.id] ?? true) || hasActiveFilter;
    const badge = formatRoleBadge(agent.role);

    const subAgents = (agent.role === 'HEADQUARTERS'
      ? accounts
          .filter(
            a =>
              a.accountType !== 'SUB_OPERATOR' &&
              a.role !== 'HEADQUARTERS' &&
              (a.parentId === agent.id || a.parentId === 'usr_hq_admin' || !a.parentId)
          )
      : accounts.filter(
          a =>
            a.accountType !== 'SUB_OPERATOR' &&
            a.parentId === agent.id
        )
    ).sort((a, b) => getAgentRoleTier(a.role) - getAgentRoleTier(b.role));

    const boundStores = getStoresForAgent(agent);
    const hasChildren = subAgents.length > 0 || boundStores.length > 0;
    const isPendingDel = agent.status === 'pending_deletion';

    const isYinshengPassed = agent.yinshengStatus === 'PASSED';
    const isYinshengAuditing = agent.yinshengStatus === 'AUDITING';
    const isDirectMatch = Boolean(searchTerm.trim() && isAgentMatch(agent));

    const isRootNode = depth === 0;

    // 新“开设下级”代理商（待风控审核）或“开设下级”代理被系统驳回：在列表中置灰展示（排除合约续期审核与解绑注销审核）
    const latestAgentAudit = unifiedAudits.find(
      a =>
        a.category === 'AGENT_AUDIT' &&
        a.dataPayload?.subType !== 'CONTRACT_RENEWAL' &&
        a.dataPayload?.subType !== 'AGENT_UNBIND' &&
        (a.targetId === agent.id ||
          a.targetId === formatAgentId(agent.id) ||
          a.dataPayload?.agentCode === formatAgentId(agent.id))
    );
    const latestRenewalAudit = unifiedAudits.find(
      a =>
        a.category === 'AGENT_AUDIT' &&
        a.dataPayload?.subType === 'CONTRACT_RENEWAL' &&
        (a.targetId === agent.id ||
          a.targetId === formatAgentId(agent.id) ||
          a.dataPayload?.agentCode === formatAgentId(agent.id))
    );
    const isRenewalPending = latestRenewalAudit?.status === 'pending';
    const isContractExpired = isAgentContractExpired(agent);
    const isAgentNewPending =
      agent.status === 'pending_audit' || latestAgentAudit?.status === 'pending';
    const isAgentRejected =
      agent.status === 'rejected' || latestAgentAudit?.status === 'rejected';
    const isAgentGrayedOut = !isRootNode && (isAgentNewPending || isAgentRejected);

    const baseTheme = isRootNode
      ? 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-indigo-500/30 shadow-md ring-1 ring-white/5'
      : isAgentGrayedOut
      ? 'bg-white/80 border-l-4 border-l-gray-300 border-gray-200 shadow-none'
      : agent.role === 'LEVEL_1'
      ? 'bg-white border-l-4 border-l-orange-500 border-gray-200 shadow-2xs'
      : agent.role === 'LEVEL_2'
      ? 'bg-white border-l-4 border-l-blue-500 border-gray-200 shadow-2xs'
      : agent.role === 'INVESTMENT_AGENT'
      ? 'bg-white border-l-4 border-l-rose-500 border-gray-200 shadow-2xs'
      : 'bg-white border-l-4 border-l-purple-500 border-gray-200 shadow-2xs';

    const cardTheme = isDirectMatch
      ? `${baseTheme} ring-2 ring-amber-400 shadow-md`
      : baseTheme;

    return (
      <div key={agent.id} className="relative select-none my-2">
        {depth > 0 && (
          <div className="absolute -left-2.5 top-5 w-2 h-5 border-b-2 border-l-2 border-dashed border-gray-300 rounded-bl-lg pointer-events-none" />
        )}

        <div
          className={`relative p-3 ${
            !isRootNode && (isAgentRejected || isAgentNewPending) ? 'pt-8' : ''
          } rounded-2xl border transition-all ${cardTheme}`}
        >
          {/* 右上角醒目提示（严格在卡片线框内部）：新开设下级待审 或 红色“已驳回”（点击弹窗查看驳回详细说明） */}
          {!isRootNode && isAgentRejected && (
            <button
              type="button"
              onClick={() => setRejectedAgentDetail({ agent, audit: latestAgentAudit })}
              className="absolute top-2 right-2.5 z-20 flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs cursor-pointer"
            >
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>已驳回</span>
            </button>
          )}
          {!isRootNode && !isAgentRejected && isAgentNewPending && (
            <button
              type="button"
              onClick={() => setPendingAgentDetail({ agent, audit: latestAgentAudit })}
              className="absolute top-2 right-2.5 z-20 flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs cursor-pointer"
            >
              <Clock className="w-3 h-3 animate-pulse shrink-0" />
              <span>新开代理 审核中</span>
            </button>
          )}

          {/* 代理卡片主体内容：待审或被驳回时呈现 30% 透明度半透明置灰状态 */}
          <div className={isAgentGrayedOut ? 'opacity-30 transition-opacity' : ''}>
          {/* 头部信息 */}
          <div className="flex items-start justify-between gap-1.5">
            <div className="flex items-start gap-1.5 min-w-0 flex-1">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleNode(agent.id)}
                  className={`p-1 rounded-md transition-colors shrink-0 mt-0.5 ${
                    depth === 0
                      ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                  title={isExpanded ? '折叠' : '展开'}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : (
                <div className={`w-5 h-5 flex items-center justify-center shrink-0 mt-0.5 ${depth === 0 ? 'text-slate-400' : 'text-gray-300'}`}>
                  <GitBranch className="w-3.5 h-3.5" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 flex-wrap">
                  {/* 根节点标识 */}
                  {depth === 0 && (
                    <span className="text-[9px] font-bold px-1 py-0.2 rounded bg-slate-800 text-orange-400 border border-slate-700 whitespace-nowrap shrink-0">
                      【根节点】
                    </span>
                  )}

                  {/* 代理名称 */}
                  <span className={`font-bold text-xs break-all line-clamp-1 ${depth === 0 ? 'text-white' : 'text-gray-900'}`}>
                    <HighlightText text={agent.name} search={searchTerm} />
                  </span>

                  {/* 代理商编号 (大写P+5位数字) */}
                  <span
                    className={`font-mono text-[9px] font-semibold px-1 py-0.2 rounded border tracking-wide select-all whitespace-nowrap shrink-0 ${
                      depth === 0
                        ? 'bg-slate-800 text-slate-200 border-slate-700'
                        : 'bg-gray-100 text-gray-800 border-gray-300'
                    }`}
                    title="代理商编号"
                  >
                    代理商编号: {formatAgentId(agent.id)}
                  </span>

                  {/* 命中标记 */}
                  {isDirectMatch && (
                    <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-amber-400 text-gray-950 whitespace-nowrap shrink-0">
                      命中
                    </span>
                  )}

                  {/* 级别标签 */}
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold shadow-2xs whitespace-nowrap shrink-0 ${badge.bg} ${badge.color}`}>
                    {agent.levelName}
                  </span>

                  {/* 当前登录 */}
                  {agent.id === currentUser.id && (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-orange-600 text-white whitespace-nowrap shrink-0">
                      我
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 状态徽标 */}
            {!isAgentGrayedOut && (
              <div className="shrink-0 flex items-center gap-1">
                {isPendingDel ? (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-50 text-red-600 border border-red-200 whitespace-nowrap shrink-0">
                    审批中
                  </span>
                ) : isContractExpired ? (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-50 text-red-600 border border-red-200 whitespace-nowrap shrink-0">
                    分润停止
                  </span>
                ) : isYinshengPassed ? (
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold whitespace-nowrap shrink-0 ${depth === 0 ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                    正常
                  </span>
                ) : isYinshengAuditing ? (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap shrink-0">
                    银盛审
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap shrink-0">
                    未进件
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 属性详情 */}
          <div className={`mt-2 pt-2 border-t text-[10px] space-y-1 ${depth === 0 ? 'border-white/10 text-slate-300' : 'border-gray-100 text-gray-500'}`}>
            <div className="flex items-center justify-between flex-wrap gap-x-2 gap-y-1">
              <span className="whitespace-nowrap">区域: <strong className={depth === 0 ? 'text-slate-100' : 'text-gray-800'}>{agent.region || '全国'}</strong></span>
              <span className="whitespace-nowrap">电话: <strong className={depth === 0 ? 'text-slate-100' : 'text-gray-800'}>{agent.phone}</strong></span>
              {agent.role !== 'HEADQUARTERS' && (
                <span className="whitespace-nowrap">
                  合作费: ¥{((agent.agentPolicy?.cooperationFee ?? (agent.role === 'LEVEL_1' ? 600000 : agent.role === 'LEVEL_2' ? 100000 : 30000)) / 10000).toFixed(0)}万
                </span>
              )}
            </div>

            {agent.role !== 'HEADQUARTERS' && (
              <div className="flex items-center justify-between flex-wrap gap-1 text-[10px] pt-0.5">
                <span className="flex items-center gap-1 font-medium whitespace-nowrap">
                  <Calendar className="w-3 h-3 text-orange-500 shrink-0" />
                  <span>代理期限:</span>
                  <span className={`px-1.5 py-0.2 rounded font-bold whitespace-nowrap ${depth === 0 ? 'bg-slate-800 text-orange-300' : 'bg-orange-50 text-orange-700 border border-orange-200'}`}>
                    {agent.agencyDuration || '1年'}
                  </span>
                </span>
                <span className="text-[9px] text-gray-400 whitespace-nowrap">
                  签约: {agent.joinDate || '2026-01-01'}
                </span>
                {isAgentRejected ? (
                  <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap">
                    ● 已驳回
                  </span>
                ) : isAgentNewPending ? (
                  <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap">
                    ● 新开代理 审核中
                  </span>
                ) : isContractExpired ? (
                  <button
                    type="button"
                    onClick={() => setRenewalTargetAgent(agent)}
                    className="inline-flex items-center gap-1 text-[10px] text-red-600 hover:text-red-700 font-bold bg-red-50 hover:bg-red-100 px-1.5 py-0.5 rounded border border-red-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>● 代理合约到期</span>
                    <span className="underline text-[9px] font-semibold">
                      {isRenewalPending ? '(续期审)' : '(点击续期)'}
                    </span>
                  </button>
                ) : (
                  <span className="text-[10px] text-emerald-600 font-medium whitespace-nowrap">
                    ● 履约授权生效中
                  </span>
                )}
              </div>
            )}

            {hasChildren && (
              <div className="flex items-center justify-between text-[9px] pt-0.5">
                <span className="whitespace-nowrap">下辖: {subAgents.length} 个下级代理 · {boundStores.length} 家直辖门店</span>
              </div>
            )}
          </div>

          {/* 快捷操作区：如果一行显示不下，整个按钮自动换行，绝不出现按钮内文字竖排错乱 */}
          <div className={`flex items-center justify-between pt-2 mt-2 border-t gap-1.5 flex-wrap ${depth === 0 ? 'border-white/10' : 'border-gray-100'}`}>
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* 开设下级 */}
              {(currentUser.role === 'HEADQUARTERS' || agent.id === currentUser.id || agent.parentId === currentUser.id || isContractExpired) && agent.role !== 'PARTNER' && (
                <button
                  type="button"
                  disabled={isAgentGrayedOut || isContractExpired}
                  onClick={() => !isAgentGrayedOut && !isContractExpired && onOpenAddAgent(agent)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-0.5 transition-all whitespace-nowrap shrink-0 ${
                    isAgentGrayedOut || isContractExpired
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-50'
                      : depth === 0
                      ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                      : 'bg-orange-50 text-orange-700 border border-orange-200 cursor-pointer'
                  }`}
                >
                  <Plus className="w-3 h-3 shrink-0" />
                  <span>开设下级</span>
                </button>
              )}

              {/* 添加门店下拉 - 仅在非平台总部节点显示 */}
              {!(currentUser.role === 'HEADQUARTERS' && agent.role === 'HEADQUARTERS') && (
                <div className="relative shrink-0">
                  <button
                    type="button"
                    disabled={isAgentGrayedOut || isContractExpired}
                    onClick={() => !isAgentGrayedOut && !isContractExpired && setAgentAddStoreDropdownId(agentAddStoreDropdownId === agent.id ? null : agent.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold border flex items-center gap-0.5 transition-colors whitespace-nowrap shrink-0 ${
                      isAgentGrayedOut || isContractExpired
                        ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-50'
                        : depth === 0
                        ? 'bg-slate-800 text-slate-200 border-slate-700 cursor-pointer'
                        : 'bg-gray-50 text-gray-700 border-gray-200 cursor-pointer'
                    }`}
                  >
                    <Store className="w-3 h-3 text-gray-400 shrink-0" />
                    <span>加店</span>
                    <ChevronDown className="w-2.5 h-2.5 opacity-60 shrink-0" />
                  </button>

                  {agentAddStoreDropdownId === agent.id && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setAgentAddStoreDropdownId(null)}
                      />
                      <div className="absolute left-0 bottom-full mb-1.5 w-44 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                        {/* 1. 本地上传添加 (首位) */}
                        <button
                          type="button"
                          onClick={() => {
                            setAgentAddStoreDropdownId(null);
                            onOpenAddStore(agent);
                          }}
                          className="w-full px-2.5 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer text-gray-800"
                        >
                          <UploadCloud className="w-3 h-3 text-orange-600 shrink-0" />
                          <div>
                            <div className="text-[11px] font-bold text-gray-900 whitespace-nowrap">本地上传添加</div>
                            <div className="text-[9px] text-gray-400 whitespace-nowrap">上传全套资料新签</div>
                          </div>
                        </button>
                        <div className="my-0.5 border-t border-gray-100" />
                        {/* 2. 添加未绑定的门店 */}
                        <button
                          type="button"
                          onClick={() => {
                            setAgentAddStoreDropdownId(null);
                            setExistingStorePresetAgent(agent);
                            setIsAddExistingStoreOpen(true);
                          }}
                          className="w-full px-2.5 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer text-gray-800"
                        >
                          <Building2 className="w-3 h-3 text-blue-600 shrink-0" />
                          <div>
                            <div className="text-[11px] font-bold text-gray-900 whitespace-nowrap">添加未绑定的门店</div>
                            <div className="text-[9px] text-gray-400 whitespace-nowrap">通过APP入驻绑定</div>
                          </div>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {/* 银盛资质申请/查看 */}
              {agent.role !== 'HEADQUARTERS' && (
                <button
                  type="button"
                  onClick={() => setYinshengTargetAgent(agent)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold border flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    isYinshengPassed
                      ? 'bg-gray-50 text-gray-700 border-gray-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200 font-bold'
                  }`}
                >
                  <CreditCard className="w-3 h-3 shrink-0" />
                  <span>{isYinshengPassed ? '银盛资质' : '银盛进件'}</span>
                </button>
              )}

              {/* 编辑层级 (总部专有) */}
              {currentUser.role === 'HEADQUARTERS' && agent.role !== 'HEADQUARTERS' && (
                <button
                  type="button"
                  onClick={() => setEditHierarchyTarget(agent)}
                  className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="调整代理商层级与上下级关系"
                >
                  <Layers className="w-3 h-3 shrink-0" />
                  <span>层级</span>
                </button>
              )}

              {/* 推荐管理 (除平台总部节点外所有层级均具备) */}
              {!(currentUser.role === 'HEADQUARTERS' && agent.role === 'HEADQUARTERS') && (
                <button
                  type="button"
                  onClick={() => setReferralTargetAgent(agent)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold border flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    depth === 0
                      ? 'bg-slate-800 text-slate-200 border-slate-700'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  }`}
                  title="推荐管理 (转介绍)"
                >
                  <UserPlus className="w-3 h-3 shrink-0" />
                  <span>推荐管理</span>
                </button>
              )}

              {/* 账号与权限 */}
              <button
                type="button"
                onClick={() => setAccountPermissionTarget(agent)}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  depth === 0
                    ? 'bg-slate-800 text-slate-200 border-slate-700'
                    : 'bg-gray-50 text-gray-700 border-gray-200'
                }`}
                title="分配账号与权限"
              >
                <KeyRound className="w-3 h-3 shrink-0" />
                <span>权限</span>
              </button>

              {/* 解绑/注销代理 */}
              {agent.role !== 'HEADQUARTERS' && (
                <button
                  type="button"
                  disabled={isPendingDel}
                  onClick={() =>
                    handleOpenDelete(
                      agent.role as 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER',
                      agent.id,
                      agent.name,
                      `层级: ${agent.levelName} | 区域: ${agent.region} | 绑定门店: ${agent.storeCount}家`
                    )
                  }
                  className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 rounded-lg shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          </div>
        </div>

        {/* 展开的下级节点 */}
        {isExpanded && hasChildren && (
          <div className="relative pl-2.5 my-1 ml-1.5">
            <div className="absolute left-0 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300 pointer-events-none" />
            {boundStores.map(store => renderStoreNode(store, agent))}
            {subAgents.map(child => renderAgentNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const rootAccounts = currentUser.role === 'HEADQUARTERS'
    ? accounts.filter(
        a => a.role === 'HEADQUARTERS' && a.accountType !== 'SUB_OPERATOR'
      )
    : accounts.filter(a => a.id === currentUser.id && a.accountType !== 'SUB_OPERATOR');

  const matchedAgentCount = accounts.filter(
    a => a.accountType !== 'SUB_OPERATOR' && isAgentMatch(a)
  ).length;
  const matchedStoreCount = stores.filter(isStoreMatch).length;

  const currentSubOperators = accounts.filter(
    a => a.accountType === 'SUB_OPERATOR' && (isHQ(currentUser) || a.parentId === currentUser.id)
  );

  function isHQ(u: UserAccount) {
    return u.role === 'HEADQUARTERS';
  }

  return (
    <div className="space-y-3 w-full pb-6">
      {/* 顶部搜索、级联筛选工具栏 (完全移植PC端) */}
      <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
        {/* 第一行：多字段搜索框 + 快捷开设下级 + 添加门店 */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="通过代理商名称或代理商编号 (如 P10789) 搜索..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-7 py-2 bg-gray-50/90 border border-gray-200 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* 开设下级 */}
          {currentUser.role !== 'PARTNER' && (() => {
            const isCurrentExpired = isAgentContractExpired(currentUser);
            return (
              <button
                type="button"
                disabled={isCurrentExpired}
                onClick={() => !isCurrentExpired && onOpenAddAgent(currentUser.role === 'HEADQUARTERS' ? undefined : currentUser)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1 shrink-0 whitespace-nowrap ${
                  isCurrentExpired
                    ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'
                    : 'bg-orange-600 hover:bg-orange-700 active:scale-95 text-white cursor-pointer'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>开设下级</span>
              </button>
            );
          })()}

          {/* 添加商户门店下拉 - 平台总部登录下隐藏 */}
          {currentUser.role !== 'HEADQUARTERS' && (() => {
            const isCurrentExpired = isAgentContractExpired(currentUser);
            return (
              <div className="relative shrink-0">
                <button
                  type="button"
                  disabled={isCurrentExpired}
                  onClick={() => !isCurrentExpired && setIsTopAddStoreMenuOpen(prev => !prev)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 whitespace-nowrap ${
                    isCurrentExpired
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'
                      : 'bg-orange-50 hover:bg-orange-100 active:scale-95 text-orange-700 border border-orange-200 cursor-pointer'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>添加门店</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {isTopAddStoreMenuOpen && !isCurrentExpired && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsTopAddStoreMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    {/* 1. 本地上传添加 (首位) */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsTopAddStoreMenuOpen(false);
                        onOpenAddStore();
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer text-slate-800"
                    >
                      <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100">
                        <UploadCloud className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">本地上传添加</div>
                        <div className="text-[10px] text-slate-400">填写执照法人上传资料新开门店</div>
                      </div>
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    {/* 2. 添加未绑定的门店 */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsTopAddStoreMenuOpen(false);
                        setExistingStorePresetAgent(undefined);
                        setIsAddExistingStoreOpen(true);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer text-slate-800"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">添加未绑定的门店</div>
                        <div className="text-[10px] text-slate-400">通过拼就乐APP直接入驻的门店，通过这里做个绑定</div>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
            );
          })()}
        </div>

        {/* 第二行：类别筛选胶囊 + 四级级联区域展开按钮 */}
        <div className="flex items-center justify-between gap-1.5 text-xs">
          <div className="flex items-center bg-gray-100 p-0.5 rounded-lg shrink-0 text-[11px]">
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
                filterType === 'ALL' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-500'
              }`}
            >
              全部
            </button>
            <button
              type="button"
              onClick={() => setFilterType('AGENT')}
              className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
                filterType === 'AGENT' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-500'
              }`}
            >
              代理商
            </button>
            <button
              type="button"
              onClick={() => setFilterType('STORE')}
              className={`px-2 py-1 rounded-md font-bold transition-all cursor-pointer ${
                filterType === 'STORE' ? 'bg-white text-emerald-600 shadow-2xs' : 'text-gray-500'
              }`}
            >
              门店
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsRegionFilterOpen(prev => !prev)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 transition-all cursor-pointer ${
              selectedProvince || selectedCity || selectedDistrict || selectedStreet
                ? 'bg-orange-50 text-orange-700 border-orange-300'
                : 'bg-white text-gray-700 border-gray-200'
            }`}
          >
            <MapPin className="w-3 h-3 text-orange-600" />
            <span>四级区域筛选</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${isRegionFilterOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* 四级级联省市区街道下拉折叠栏 */}
        {isRegionFilterOpen && (
          <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 space-y-2 animate-in fade-in duration-150">
            <div className="grid grid-cols-2 gap-1.5">
              {/* 省份 */}
              <div className="relative">
                <select
                  value={selectedProvince}
                  onChange={e => {
                    setSelectedProvince(e.target.value);
                    setSelectedCity('');
                    setSelectedDistrict('');
                    setSelectedStreet('');
                  }}
                  className="w-full appearance-none pl-2 pr-6 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] text-gray-800 focus:outline-none focus:ring-1 focus:ring-orange-500"
                >
                  <option value="">全部省份</option>
                  {CHINA_PROVINCES.map(prov => (
                    <option key={prov.name} value={prov.name}>
                      {prov.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-gray-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* 城市 */}
              <div className="relative">
                <select
                  value={selectedCity}
                  disabled={!selectedProvince}
                  onChange={e => {
                    setSelectedCity(e.target.value);
                    setSelectedDistrict('');
                    setSelectedStreet('');
                  }}
                  className="w-full appearance-none pl-2 pr-6 py-1.5 bg-white disabled:bg-gray-100 disabled:text-gray-400 border border-gray-200 rounded-lg text-[11px] text-gray-800 focus:outline-none focus:ring-1 focus:ring-orange-500"
                >
                  <option value="">全部城市</option>
                  {availableCities.map(c => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-gray-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* 区县 */}
              <div className="relative">
                <select
                  value={selectedDistrict}
                  disabled={!selectedCity}
                  onChange={e => {
                    setSelectedDistrict(e.target.value);
                    setSelectedStreet('');
                  }}
                  className="w-full appearance-none pl-2 pr-6 py-1.5 bg-white disabled:bg-gray-100 disabled:text-gray-400 border border-gray-200 rounded-lg text-[11px] text-gray-800 focus:outline-none focus:ring-1 focus:ring-orange-500"
                >
                  <option value="">全部区县</option>
                  {availableDistricts.map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-gray-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* 街道/商圈 */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="输入街道/商圈..."
                  value={selectedStreet}
                  onChange={e => setSelectedStreet(e.target.value)}
                  className="w-full pl-2 pr-5 py-1.5 bg-white border border-gray-200 rounded-lg text-[11px] text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                {selectedStreet && (
                  <button
                    type="button"
                    onClick={() => setSelectedStreet('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>

            {hasActiveFilter && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置区域筛选</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 筛选结果统计条 */}
        {hasActiveFilter && (
          <div className="flex items-center justify-between text-[11px] bg-orange-50/70 border border-orange-200 rounded-xl px-2.5 py-1.5 text-orange-950">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold flex items-center gap-0.5 text-orange-700">
                <Filter className="w-3 h-3" />
                结果:
              </span>
              <span>代理 <strong>{matchedAgentCount}</strong></span>
              <span>·</span>
              <span>门店 <strong>{matchedStoreCount}</strong></span>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-orange-700 hover:text-orange-900 font-bold underline cursor-pointer"
            >
              清空
            </button>
          </div>
        )}
      </div>

      {/* 视图切换胶囊: 树状架构图 vs 机构子账号 */}
      <div className="w-full grid grid-cols-2 gap-1 bg-gray-200/80 p-1 rounded-xl text-xs font-semibold">
        <button
          type="button"
          onClick={() => setSubTab('tree')}
          className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
            subTab === 'tree' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
          }`}
        >
          层级树状架构 ({accounts.filter(a => a.accountType !== 'SUB_OPERATOR').length}家)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('operators')}
          className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
            subTab === 'operators' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
          }`}
        >
          机构子账号 ({currentSubOperators.length})
        </button>
      </div>

      {/* 模式 1: 树状架构视图 */}
      {subTab === 'tree' && (
        <div className="space-y-2">
          {/* 折叠/展开控制 */}
          <div className="flex items-center justify-between px-1 text-[11px] text-gray-500">
            <span>
              总计 <strong>{accounts.filter(a => a.accountType !== 'SUB_OPERATOR').length}</strong> 家代理 · <strong>{stores.length}</strong> 家直属/下辖门店
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={expandAll}
                className="text-orange-600 hover:text-orange-700 font-bold active:scale-95 whitespace-nowrap cursor-pointer"
              >
                展开全部
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={collapseAll}
                className="text-gray-500 hover:text-gray-700 active:scale-95 whitespace-nowrap cursor-pointer"
              >
                折叠全部
              </button>
            </div>
          </div>

          {/* 渲染根节点 */}
          {hasActiveFilter && matchedAgentCount === 0 && matchedStoreCount === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold text-gray-800">未找到匹配的代理商或门店</div>
              <p className="text-[10px] text-gray-400">可调整搜索词或重置区域筛选条件</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-1 px-3 py-1.5 bg-orange-600 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重置所有筛选</span>
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {rootAccounts.map(root => renderAgentNode(root, 0))}
            </div>
          )}
        </div>
      )}

      {/* 模式 2: 机构子账号管理 */}
      {subTab === 'operators' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] text-gray-500">
              当前机构专属核算员与业务子账号
            </span>
            <button
              type="button"
              onClick={() => setIsAddOperatorOpen(true)}
              className="px-2.5 py-1 bg-orange-50 border border-orange-200 text-orange-700 font-bold rounded-lg text-[11px] flex items-center gap-1 active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>新增子账号</span>
            </button>
          </div>

          {currentSubOperators.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-gray-200 text-gray-400 space-y-2">
              <UserCheck className="w-8 h-8 mx-auto text-gray-300" />
              <div className="text-xs font-bold text-gray-600">暂无开通的机构子账号</div>
              <p className="text-[10px] text-gray-400">点击上方按钮可为员工开通专属登录账号与权限</p>
            </div>
          ) : (
            currentSubOperators.map(op => (
              <div key={op.id} className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                      {op.name.slice(0, 1)}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-xs">{op.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{op.phone}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[10px] font-bold">
                    {op.operatorRoleName || '财务专员'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                  <span className="text-[10px] text-gray-500 font-mono">
                    登录账号: {op.username || op.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAccountPermissionTarget(op)}
                    className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded text-[10px] active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                  >
                    管理权限/凭据
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 弹窗组件 */}
      <YinshengOnboardModal
        isOpen={Boolean(yinshengTargetAgent || onboardStore)}
        onClose={() => {
          setYinshengTargetAgent(null);
          setOnboardStore(null);
        }}
        agent={yinshengTargetAgent || undefined}
        store={onboardStore || undefined}
      />

      <AddExistingStoreModal
        isOpen={isAddExistingStoreOpen}
        onClose={() => setIsAddExistingStoreOpen(false)}
        presetAgent={existingStorePresetAgent}
      />

      <CommissionSplitConfigModal
        isOpen={!!splitConfigStore}
        onClose={() => setSplitConfigStore(null)}
        store={splitConfigStore}
      />

      <StoreDetailModal
        isOpen={!!selectedStoreDetail}
        onClose={() => setSelectedStoreDetail(null)}
        store={selectedStoreDetail}
        onOpenDelete={(s) =>
          handleOpenDelete('STORE', s.id, s.storeName, `所属区域: ${s.region} | 智能音箱: ${s.deviceCount}套`)
        }
      />

      <DeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState(prev => ({ ...prev, isOpen: false }))}
        targetType={deleteModalState.targetType}
        targetId={deleteModalState.targetId}
        targetName={deleteModalState.targetName}
        targetDetail={deleteModalState.targetDetail}
      />

      <AccountPermissionModal
        isOpen={!!accountPermissionTarget}
        onClose={() => setAccountPermissionTarget(null)}
        targetAccount={accountPermissionTarget}
      />

      <EditHierarchyModal
        isOpen={!!editHierarchyTarget}
        agent={editHierarchyTarget}
        onClose={() => setEditHierarchyTarget(null)}
      />

      <AddOperatorModal
        isOpen={isAddOperatorOpen}
        onClose={() => setIsAddOperatorOpen(false)}
      />

      <AgentReferralModal
        isOpen={!!referralTargetAgent}
        targetAgent={referralTargetAgent}
        onClose={() => setReferralTargetAgent(null)}
      />

      <AgentContractRenewalModal
        isOpen={!!renewalTargetAgent}
        agent={renewalTargetAgent}
        onClose={() => setRenewalTargetAgent(null)}
      />

      {/* 已驳回详细说明弹窗 */}
      {rejectedAgentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between bg-red-50/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900">开设下级代理 · 驳回详细说明</h3>
                  <p className="text-[10px] text-gray-500">平台风控审批中心审核决议</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectedAgentDetail(null)}
                className="w-6 h-6 rounded-full bg-white text-gray-500 flex items-center justify-center border border-gray-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">代理商名称：</span>
                  <span className="font-bold text-gray-900">{rejectedAgentDetail.agent.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">代理商编号：</span>
                  <span className="font-mono font-bold text-gray-800">
                    {formatAgentId(rejectedAgentDetail.agent.id)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">申报层级 / 区域：</span>
                  <span className="font-semibold text-gray-800">
                    {rejectedAgentDetail.agent.levelName} · {rejectedAgentDetail.agent.region}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">审批状态：</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white">
                    已驳回
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 space-y-1">
                <div className="font-bold text-red-700 flex items-center gap-1 text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>风控驳回原因说明</span>
                </div>
                <p className="text-[11px] text-gray-800 leading-relaxed font-medium">
                  {rejectedAgentDetail.audit?.auditComment ||
                    '提交的营业执照扫描件与法人实名信息核验不一致，或合作保证金打款凭证未上传完整，请核实补充后再重新发起开设下级申请。'}
                </p>
                {rejectedAgentDetail.audit?.auditedAt && (
                  <div className="text-[10px] text-gray-500 pt-1 border-t border-red-200/60">
                    审批时间：{rejectedAgentDetail.audit.auditedAt}
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setRejectedAgentDetail(null)}
                className="px-3.5 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-bold cursor-pointer"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 新开代理 审核中详情弹窗 */}
      {pendingAgentDetail && (() => {
        const ag = pendingAgentDetail.agent;
        const aud = pendingAgentDetail.audit;
        const parentAcc = accounts.find(a => a.id === ag.parentId);
        const creatorName =
          aud?.applicantName ||
          (parentAcc ? parentAcc.name : ag.parentName || '拼就乐平台总部');
        const creatorRole =
          aud?.applicantRole ||
          (parentAcc ? parentAcc.levelName : '平台总部');
        const creatorCode = parentAcc ? formatAgentId(parentAcc.id) : 'P10001';
        const applyTime = aud?.createdAt || `${ag.joinDate || '2026-07-16'} 10:30`;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150">
              <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between bg-amber-50/70">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-900">新开代理 · 审核详情</h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingAgentDetail(null)}
                  className="w-6 h-6 rounded-full bg-white text-gray-500 flex items-center justify-center border border-gray-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-600 shrink-0">开设发起方：</span>
                    <span className="font-bold text-gray-900 text-right">
                      {creatorName} ({creatorRole} · {creatorCode})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">申请时间：</span>
                    <span className="font-mono font-bold text-gray-900">{applyTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">当前状态：</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-white">
                      新开代理 审核中
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">新开代理名称：</span>
                    <span className="font-bold text-gray-900">{ag.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">代理商编号：</span>
                    <span className="font-mono font-bold text-gray-800">
                      {formatAgentId(ag.id)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">申报代理层级：</span>
                    <span className="font-semibold text-gray-800">{ag.levelName}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPendingAgentDetail(null)}
                  className="px-3.5 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-bold cursor-pointer"
                >
                  我知道了
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
