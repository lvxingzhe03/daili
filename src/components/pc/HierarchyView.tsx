import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant, UserRole } from '../../types';
import { formatRoleBadge, formatEntityId, formatAgentId, formatStoreId, isAgentContractExpired } from '../../utils/permissionUtils';
import { CHINA_PROVINCES } from '../../data/chinaRegions';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { AccountPermissionModal } from '../modals/AccountPermissionModal';
import { YinshengOnboardModal } from '../modals/YinshengOnboardModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import { AddExistingStoreModal } from '../modals/AddExistingStoreModal';
import { EditHierarchyModal } from '../modals/EditHierarchyModal';
import { AgentReferralModal } from '../modals/AgentReferralModal';
import { AgentContractRenewalModal } from '../modals/AgentContractRenewalModal';
import {
  Network,
  Plus,
  Users,
  UserPlus,
  Building2,
  Store,
  Speaker,
  ChevronRight,
  ChevronDown,
  Percent,
  Trash2,
  Shield,
  Eye,
  Sliders,
  Sparkles,
  Clock,
  KeyRound,
  ShieldCheck,
  CreditCard,
  Lock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  CornerDownRight,
  GitBranch,
  Utensils,
  Bike,
  Monitor,
  FileText,
  UploadCloud,
  Layers,
  Search,
  RotateCcw,
  X,
  MapPin,
  Filter,
  Hash,
  Calendar
} from 'lucide-react';

// High-visibility Text Highlighting Component for search matching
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
            className="bg-amber-300 text-gray-950 font-black px-1 py-0.5 rounded shadow-2xs mx-0.5 ring-1 ring-amber-400 select-all"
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

interface HierarchyViewProps {
  onOpenAddAgent: (parent?: UserAccount) => void;
  onOpenAddStore: (agent?: UserAccount) => void;
}

export const HierarchyView: React.FC<HierarchyViewProps> = ({
  onOpenAddAgent,
  onOpenAddStore,
}) => {
  const {
    currentUser,
    accounts,
    stores,
    deletionRequests,
    agentReferrals,
    unifiedAudits,
  } = useApp();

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

  // Store Multi-Beneficiary Split Config modal (Only final stores have profit sharing settings)
  const [splitConfigStore, setSplitConfigStore] = useState<StoreMerchant | null>(null);

  // Add store dropdown & modal states
  const [isTopAddStoreMenuOpen, setIsTopAddStoreMenuOpen] = useState(false);
  const [agentAddStoreDropdownId, setAgentAddStoreDropdownId] = useState<string | null>(null);
  const [isAddExistingStoreOpen, setIsAddExistingStoreOpen] = useState(false);
  const [existingStorePresetAgent, setExistingStorePresetAgent] = useState<UserAccount | undefined>(undefined);

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !(prev[nodeId] ?? true) }));
  };

  // Search & Cascading Regional Filter States
  const [searchTerm, setSearchTerm] = useState('');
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

    // 1. 关键字搜索仅对代理商名称有效 (Strict User Directive)
    if (term) {
      const matchName = agent.name?.toLowerCase().includes(term);
      if (!matchName) {
        return false;
      }
    }

    // 2. Cascading Province/City/District/Street matching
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

    // 关键字搜索仅对代理商名称有效，若输入了关键词则不匹配门店
    if (term) {
      return false;
    }

    // 2. Cascading Province/City/District/Street matching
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

  // Find stores for a given agent
  const getStoresForAgent = (agent: UserAccount): StoreMerchant[] => {
    if (agent.role === 'HEADQUARTERS') {
      // Platform headquarters directly owns stores if:
      // - level1AgentId is HQ or empty, or
      // - The agent levels originally bound have all been deleted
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

  // Check whether an agent or any of its descendants match the active filter
  const doesAgentBranchMatch = (agent: UserAccount): boolean => {
    if (!hasActiveFilter) return true;
    if (isAgentMatch(agent)) return true;

    // Check directly bound stores
    const bound = getStoresForAgent(agent);
    if (bound.some(isStoreMatch)) return true;

    // Check sub agents recursively
    const subAgents = agent.role === 'HEADQUARTERS'
      ? accounts.filter(
          a =>
            a.accountType !== 'SUB_OPERATOR' &&
            (a.parentId === agent.id || (!a.parentId && a.role === 'LEVEL_1'))
        )
      : accounts.filter(a => a.parentId === agent.id && a.accountType !== 'SUB_OPERATOR');
    return subAgents.some(doesAgentBranchMatch);
  };

  // Render a Store Leaf Node under its owning agent
  const renderStoreNode = (store: StoreMerchant, depth: number, parentAgent?: UserAccount) => {
    if (hasActiveFilter && !isStoreMatch(store)) return null;

    const isPendingDel = store.status === 'pending_deletion';
    const splitCount = store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? store.splitBeneficiaries.length : 3;
    const isDirectStoreMatch = hasActiveFilter && isStoreMatch(store);

    return (
      <div key={store.id} className="relative flex items-start group my-1">
        {/* Tree Branch Connector for Store */}
        <div className="w-6 sm:w-8 h-7 border-b-2 border-l-2 border-dashed border-emerald-300 rounded-bl-xl shrink-0 mt-2 -ml-2 sm:-ml-3" />

        <div className="flex-1 w-full p-3 rounded-xl border border-gray-200 hover:border-2 hover:border-emerald-500 hover:ring-2 hover:ring-emerald-300/60 bg-white/95 hover:bg-emerald-50/20 shadow-2xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg shrink-0 bg-emerald-100 text-emerald-700">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-gray-900 text-xs">
                  {store.storeName}
                </span>
                {/* Store Unique ID: Capital M + 5 digits (e.g. M36459) */}
                <span
                  className="font-mono text-[11px] font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded border border-gray-300 tracking-wide select-all"
                  title="门店系统唯一ID编号 (大写M+5位数字，如 M36459)"
                >
                  ID: {formatStoreId(store.id)}
                </span>
                {/* Store Tier Tag - Standardized as 终端门店 with color background block and white text */}
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold shadow-2xs bg-emerald-600 border border-emerald-600 text-white">
                  终端门店
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] text-gray-600 bg-gray-100">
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
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${colorMap[status]}`}>
                      {status}
                    </span>
                  );
                })()}
                {isPendingDel && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    平台解绑审批中
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-0.5 flex-wrap">
                <span>日均流水: <strong className="text-gray-800 font-semibold">¥{store.dailyAverageGMV}</strong></span>
                <span>·</span>
                <span>代理分账: <strong className="text-orange-600 font-semibold">{splitCount}家</strong></span>
                <span>·</span>
                <span>所在区域: {store.region}</span>
              </div>
            </div>
          </div>

          {/* Store Actions: Detail, Yinsheng Status / Application, Split Config, Delete */}
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedStoreDetail(store)}
              className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-gray-500" />
              <span>门店详情</span>
            </button>

            {/* 银盛资质判断: 已通 vs 进件/分账申请 */}
            {store.yinshengStatus === 'PASSED' ? (
              <button
                type="button"
                onClick={() => setOnboardStore(store)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 cursor-pointer shadow-2xs shrink-0"
                title="查看银盛进件资质与分账申请开通凭证"
              >
                <CreditCard className="w-3.5 h-3.5 text-gray-500" />
                <span>银盛资质已开通</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setOnboardStore(store)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-gray-800 bg-gray-700 border border-gray-700 rounded-lg transition-colors cursor-pointer shrink-0 shadow-2xs"
                title="该门店银盛进件/分账未开通，点击进行进件资料提交与开通"
              >
                <FileText className="w-3.5 h-3.5 text-white" />
                <span>银盛进件/分账申请</span>
              </button>
            )}

            {(() => {
              const isYinshengActive = store.yinshengStatus === 'PASSED';
              const isParentContractExpired =
                isAgentContractExpired(parentAgent) || isAgentContractExpired(currentUser);
              const canOperateSplit = isYinshengActive && !isParentContractExpired;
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
                        ? 'px-2.5 py-1.5 bg-gray-100 text-gray-400 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 cursor-not-allowed opacity-40 select-none'
                        : isSplitAuditingOrRejected
                        ? 'px-2.5 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold border border-gray-300 flex items-center gap-1 opacity-30 hover:opacity-50 transition-opacity cursor-pointer'
                        : 'px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-xs font-semibold border border-orange-200 flex items-center gap-1 transition-colors shadow-2xs cursor-pointer'
                    }
                    title={
                      isParentContractExpired
                        ? '所属代理商合约已到期，分润已停止且分润设置不能操作（上级代理商可点击“代理合约到期”为其续期）'
                        : !isYinshengActive
                        ? '银盛进件/分账未开通，暂不可进行分润设置（需先完成银盛进件开通）'
                        : splitAuditStatus === 'pending'
                        ? '分润审核中，点击查看（暂不可操作）'
                        : splitAuditStatus === 'rejected'
                        ? '上次分润申请已驳回，点击可重新配置并提交分润'
                        : '设置该商户门店的分润方与三大业务分账规则（到店/外卖/收银机）'
                    }
                  >
                    <Sliders
                      className={`w-3.5 h-3.5 ${
                        !canOperateSplit || isSplitAuditingOrRejected
                          ? 'text-gray-500'
                          : 'text-orange-600'
                      }`}
                    />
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
              className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 disabled:opacity-50 text-gray-700 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 transition-colors"
              title="解绑/注销门店（须提交拼就乐平台审批）"
            >
              <Trash2 className="w-3.5 h-3.5 text-gray-500" />
              <span>{isPendingDel ? '审批中' : '解绑门店'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Role tier ranking for spatial tree hierarchy alignment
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

  // Render an Agent Node with distinct tree depth indentation & branch connector
  // STRICT REQUIREMENT 1: Only display agent entity name, NO sub-accounts. Staggered tree hierarchy!
  // STRICT REQUIREMENT 4: Gate split rules by Yinsheng onboarding status!
  const renderAgentNode = (agent: UserAccount, depth = 0) => {
    // If search/region filter is active and this node branch has no matches, do not render
    if (hasActiveFilter && !doesAgentBranchMatch(agent)) return null;

    // Auto-expand node when filter is active or default open so matched children and newly added stores are immediately visible
    const isExpanded = (expandedNodes[agent.id] ?? true) || hasActiveFilter;
    const badge = formatRoleBadge(agent.role);

    // Direct sub-agents belonging to this node (Strict hierarchy: child nodes belong directly to parentId)
    // 平台总部下：直接隶属总部的所有下级（一级代理商、直属二级代理商、直属招商合伙人、直属合作伙伴）均能完整显示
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

    // Yinsheng Status presentation
    const isYinshengPassed = agent.yinshengStatus === 'PASSED';
    const isYinshengAuditing = agent.yinshengStatus === 'AUDITING';

    // Highlight evaluation: Is this agent directly matched by the search term?
    const isDirectMatch = Boolean(searchTerm.trim() && isAgentMatch(agent));

    // Whether this node is the top root node of the current view (HQ or the agent currently switched to)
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

    // 用户需求 2：平台总部的账号下，新加入的层级或者编辑层级后的，要和默认的树形结构里面的层级结构在空间隶属上保持一致
    // 比如：加入一个“龙岗某二级代理商”属于“拼就乐平台总部”，显示界面中，“龙岗某二级代理商”和现有的“南山智联餐饮服务商二级”在树状结构上保持一样的宽度和维度（右对齐，左侧梯次缩进与同级完全一致）
    const viewRootRole = currentUser.role === 'HEADQUARTERS' ? 'HEADQUARTERS' : currentUser.role;
    const viewRootTier = getAgentRoleTier(viewRootRole);
    const targetTierDepth = isRootNode ? 0 : Math.max(1, getAgentRoleTier(agent.role) - viewRootTier);
    // extraIndentSteps 仅在当前节点为跳级直属平台总部的特设节点时（例如直属总部的二级代理）才进行补齐梯次；
    // 若当前节点直属其真实的上一级（如普通代理/个人创业者隶属二级代理，或二级代理隶属一级代理），则遵循真实树形层级，无需多余空缩进！
    const isDirectChildOfHQSkippingLevel = (agent.parentId === 'usr_hq_admin' || !agent.parentId) && agent.role !== 'HEADQUARTERS' && agent.role !== 'LEVEL_1';
    const extraIndentSteps = isRootNode ? 0 : (isDirectChildOfHQSkippingLevel ? Math.max(0, targetTierDepth - depth) : 0);
    const effectiveDepth = depth + extraIndentSteps;

    // Requirement 1: Restore dark executive background when switching to any agent level (depth === 0)
    // Requirement 4: When mouse hovers over a tier, border is thickened and highlighted
    // 新开设下级待审或被系统驳回：置灰展示
    const baseTheme = isRootNode
      ? 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-indigo-500/30 shadow-md ring-1 ring-white/5 hover:border-2 hover:border-indigo-400 hover:ring-2 hover:ring-indigo-400/50 hover:shadow-lg'
      : isAgentGrayedOut
      ? 'bg-white/80 border-l-4 border-l-gray-300 border-gray-200 shadow-none'
      : agent.role === 'LEVEL_1'
      ? 'bg-white border-l-4 border-l-orange-500 border-gray-200 hover:border-2 hover:border-orange-500 hover:border-l-8 hover:border-l-orange-600 hover:ring-2 hover:ring-orange-300/60 hover:shadow-md shadow-2xs'
      : agent.role === 'LEVEL_2'
      ? 'bg-white border-l-4 border-l-blue-500 border-gray-200 hover:border-2 hover:border-blue-500 hover:border-l-8 hover:border-l-blue-600 hover:ring-2 hover:ring-blue-300/60 hover:shadow-md shadow-2xs'
      : agent.role === 'INVESTMENT_AGENT'
      ? 'bg-white border-l-4 border-l-rose-500 border-gray-200 hover:border-2 hover:border-rose-500 hover:border-l-8 hover:border-l-rose-600 hover:ring-2 hover:ring-rose-300/60 hover:shadow-md shadow-2xs'
      : 'bg-white border-l-4 border-l-purple-500 border-gray-200 hover:border-2 hover:border-purple-500 hover:border-l-8 hover:border-l-purple-600 hover:ring-2 hover:ring-purple-300/60 hover:shadow-md shadow-2xs';

    // Highlight without changing original colors and structure: add an outer focus ring
    const cardTheme = isDirectMatch
      ? `${baseTheme} ring-2 ring-amber-400 shadow-md`
      : baseTheme;

    // In tree layout: left side is staggered by level depth (左侧不对齐), right side is fully aligned (右侧对齐)
    const widthClass = 'w-full';

    const nodeCard = (
      <div key={agent.id} className="relative select-none">
        {/* Branch connector for nodes with depth > 0 */}
        {depth > 0 && (
          <div className="absolute -left-4 sm:-left-6 top-6 w-4 sm:w-6 h-6 border-b-2 border-l-2 border-dashed border-gray-300 rounded-bl-xl pointer-events-none" />
        )}

        <div
          className={`relative p-4 ${
            !isRootNode && (isAgentRejected || isAgentNewPending) ? 'pt-10' : ''
          } rounded-2xl border transition-all ${cardTheme} ${widthClass} my-1.5`}
        >
          {/* 右上角醒目提示（严格在卡片线框内部）：新开设下级待审 或 红色“已驳回”（点击弹窗查看驳回详细说明） */}
          {!isRootNode && isAgentRejected && (
            <button
              type="button"
              onClick={() => setRejectedAgentDetail({ agent, audit: latestAgentAudit })}
              className="absolute top-2.5 right-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs transition-colors cursor-pointer"
              title="点击查看驳回详细说明"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>已驳回</span>
            </button>
          )}
          {!isRootNode && !isAgentRejected && isAgentNewPending && (
            <button
              type="button"
              onClick={() => setPendingAgentDetail({ agent, audit: latestAgentAudit })}
              className="absolute top-2.5 right-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors cursor-pointer"
              title="点击查看新开代理申请详情（开设发起方、申请时间等）"
            >
              <Clock className="w-3.5 h-3.5 animate-pulse shrink-0" />
              <span>新开代理 审核中</span>
            </button>
          )}

          {/* 代理卡片主体内容：待审或被驳回时呈现 30% 透明度半透明置灰状态 */}
          <div
            className={`flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
              isAgentGrayedOut ? 'opacity-30 transition-opacity' : ''
            }`}
          >
            {/* Left: Agent Info ONLY (NO sub-accounts, NO internal login username labels) */}
            <div className="flex items-center gap-3">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleNode(agent.id)}
                  className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                    depth === 0
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                      : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title={isExpanded ? '折叠下属分支' : '展开下属分支'}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              ) : (
                <div className="w-7 h-7 flex items-center justify-center text-gray-300 shrink-0">
                  <GitBranch className="w-4 h-4" />
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Staggered level indicator label */}
                  {depth === 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-orange-400 border border-slate-700">
                      {agent.role === 'HEADQUARTERS' ? '【平台总部 · 根节点】' : `【${agent.levelName} · 根节点】`}
                    </span>
                  )}

                  {/* Prominent Agent Name with search keyword highlighting */}
                  <span
                    className={`font-bold text-sm ${
                      depth === 0 ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    <HighlightText text={agent.name} search={searchTerm} />
                  </span>

                  {/* Agent Unique Code: Capital P + 5 digits (Neutral monochrome, NO color!) */}
                  <span
                    className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border tracking-wide select-all ${
                      depth === 0
                        ? 'bg-slate-800 text-slate-200 border-slate-700'
                        : 'bg-gray-100 text-gray-800 border-gray-300'
                    }`}
                    title="代理商编号 (大写P+5位数字，如 P10789)"
                  >
                    代理商编号: {formatAgentId(agent.id)}
                  </span>

                  {/* Highlight match badge for search keyword target */}
                  {isDirectMatch && (
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-400 text-gray-950 flex items-center gap-1 shadow-xs shrink-0">
                      <Search className="w-3 h-3" />
                      <span>搜索命中</span>
                    </span>
                  )}

                  {/* Upper branch context indicator when filtering */}
                  {hasActiveFilter && !isDirectMatch && (
                    <span className="text-[10px] text-gray-400 bg-gray-100/90 px-1.5 py-0.5 rounded border border-gray-200">
                      上级链路
                    </span>
                  )}

                  {/* Level Badge: Background is color + text is white to prominently highlight agent identity */}
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold shadow-2xs ${badge.bg} ${badge.color}`}
                  >
                    {agent.levelName}
                  </span>

                  {/* HQ Direct Subordinate Badge */}
                  {agent.role !== 'HEADQUARTERS' && (agent.parentId === 'usr_hq_admin' || !agent.parentId) && agent.role !== 'LEVEL_1' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      总部直管
                    </span>
                  )}

                  {/* Current user identifier */}
                  {agent.id === currentUser.id && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white">
                      当前登录身份
                    </span>
                  )}

                  {/* Yinsheng Onboarding & Contract Expiry Status Badge */}
                  {isAgentGrayedOut ? null : isContractExpired ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-red-600" />
                      分润已停止 · 禁开下级与门店
                    </span>
                  ) : isYinshengPassed ? null : isYinshengAuditing ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-blue-600" />
                      银盛审核中 · 分润待生效
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-amber-600" />
                      未申请银盛进件 · 分润锁定
                    </span>
                  )}

                  {isPendingDel && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      待平台注销审批
                    </span>
                  )}
                </div>

                {/* Subtitle: Region & Metrics (NO sub-accounts!) */}
                <div
                  className={`flex items-center gap-3 text-xs flex-wrap ${
                    depth === 0 ? 'text-slate-400' : isAgentGrayedOut ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  {agent.role !== 'HEADQUARTERS' && (
                    <>
                      <span>
                        隶属上级:{' '}
                        <strong className={depth === 0 ? 'text-slate-200' : isAgentGrayedOut ? 'text-gray-500' : 'text-gray-700'}>
                          {(() => {
                            const parentAcc = accounts.find(a => a.id === agent.parentId);
                            if (parentAcc) {
                              return `[${parentAcc.levelName}] ${parentAcc.name}`;
                            }
                            if (agent.parentId === 'usr_hq_admin' || !agent.parentId) {
                              return '[平台总部] 拼就乐平台总部';
                            }
                            return agent.parentName || '拼就乐平台总部';
                          })()}
                        </strong>
                      </span>
                      <span>·</span>
                    </>
                  )}
                  <span>负责区域: <strong className={depth === 0 ? 'text-slate-200' : isAgentGrayedOut ? 'text-gray-500' : 'text-gray-700'}>{agent.region}</strong></span>
                  <span>·</span>
                  <span>负责人电话: <strong className={depth === 0 ? 'text-slate-200' : isAgentGrayedOut ? 'text-gray-500' : 'text-gray-700'}>{agent.phone}</strong></span>
                  <span>·</span>
                  <span>
                    服务商状态:{' '}
                    {isAgentRejected ? (
                      <span className="text-gray-500 font-medium">已驳回 (未生效)</span>
                    ) : isAgentNewPending ? (
                      <span className="text-gray-500 font-medium">待平台审核</span>
                    ) : isContractExpired ? (
                      <span className="text-red-600 font-bold">代理合约到期 (分润停止)</span>
                    ) : agent.yinshengStatus === 'PASSED' ? (
                      <span className="text-emerald-600 font-medium">正常运行</span>
                    ) : (
                      <span className="text-red-500 font-normal">不可分账</span>
                    )}
                  </span>
                  {agent.role !== 'HEADQUARTERS' && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        合作费:{' '}
                        <strong className={depth === 0 ? 'text-slate-200' : isAgentGrayedOut ? 'text-gray-500' : 'text-gray-700'}>
                          ¥{((agent.agentPolicy?.cooperationFee ?? (agent.role === 'LEVEL_1' ? 600000 : agent.role === 'LEVEL_2' ? 100000 : 30000)) / 10000).toFixed(0)}万
                        </strong>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-medium ${
                            (agent.agentPolicy?.cooperationFeeStatus || 'PAID') === 'PAID'
                              ? depth === 0
                                ? 'bg-slate-800 text-slate-200 border border-slate-700'
                                : 'bg-gray-100 text-gray-700 border border-gray-300'
                              : depth === 0
                                ? 'bg-slate-800/60 text-slate-400 border border-dashed border-slate-700'
                                : 'bg-gray-50 text-gray-500 border border-dashed border-gray-300'
                          }`}
                        >
                          {(agent.agentPolicy?.cooperationFeeStatus || 'PAID') === 'PAID' ? '已交' : '未交'}
                        </span>
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        保证金:{' '}
                        <strong className={depth === 0 ? 'text-slate-200' : isAgentGrayedOut ? 'text-gray-500' : 'text-gray-700'}>
                          ¥{((agent.depositAmount ?? (agent.role === 'LEVEL_1' ? 50000 : agent.role === 'LEVEL_2' ? 30000 : 10000)) / 10000).toFixed(0)}万
                        </strong>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-medium ${
                            (agent.agentPolicy?.depositStatus || 'PAID') === 'PAID'
                              ? depth === 0
                                ? 'bg-slate-800 text-slate-200 border border-slate-700'
                                : 'bg-gray-100 text-gray-700 border border-gray-300'
                              : depth === 0
                                ? 'bg-slate-800/60 text-slate-400 border border-dashed border-slate-700'
                                : 'bg-gray-50 text-gray-500 border border-dashed border-gray-300'
                          }`}
                        >
                          {(agent.agentPolicy?.depositStatus || 'PAID') === 'PAID' ? '已交' : '未交'}
                        </span>
                      </span>
                    </>
                  )}
                  {hasChildren && (
                    <span
                      className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                        depth === 0 ? 'bg-slate-800 text-slate-300' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {subAgents.length} 个下级代理商 · {boundStores.length} 家直辖门店
                    </span>
                  )}
                </div>

                {/* Row 3: 代理期限时长 (用户需求：在列表中第三行上加上代理期限的时长) */}
                {agent.role !== 'HEADQUARTERS' && (
                  <div
                    className={`flex items-center gap-2.5 text-xs flex-wrap pt-0.5 ${
                      depth === 0 ? 'text-slate-400' : isAgentGrayedOut ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Calendar className={`w-3.5 h-3.5 shrink-0 ${isAgentGrayedOut ? 'text-gray-400' : 'text-orange-500'}`} />
                      <span>代理期限:</span>
                      <strong
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border tracking-wide ${
                          depth === 0
                            ? 'bg-slate-800 text-orange-400 border-slate-700'
                            : isAgentGrayedOut
                            ? 'bg-gray-200 text-gray-600 border-gray-300'
                            : 'bg-orange-50 text-orange-700 border-orange-200'
                        }`}
                      >
                        {agent.agencyDuration || '1年'}
                      </strong>
                    </span>
                    <span>·</span>
                    <span className="text-[11px] text-gray-400">
                      签约入驻日: <strong className={depth === 0 ? 'text-slate-300' : isAgentGrayedOut ? 'text-gray-500' : 'text-gray-600'}>{agent.joinDate || '2026-01-01'}</strong>
                    </span>
                    <span>·</span>
                    {isAgentRejected ? (
                      <span className="text-[11px] text-gray-500 font-medium">
                        ● 已驳回
                      </span>
                    ) : isAgentNewPending ? (
                      <span className="text-[11px] text-gray-500 font-medium">
                        ● 新开代理 审核中
                      </span>
                    ) : isContractExpired ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRenewalTargetAgent(agent)}
                          className="inline-flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700 font-bold bg-red-50 hover:bg-red-100 px-2 py-0.5 rounded-md border border-red-200 transition-colors cursor-pointer shadow-2xs"
                          title="代理合约已到期（分润停止/分润设置不能操作/不能开设下级及门店），点击此处申请续约时长（提交后需平台管理员审核）"
                        >
                          <span>● 代理合约到期</span>
                          <span className="underline text-[10px] font-semibold ml-0.5">
                            {isRenewalPending ? '(续期审核中)' : '(点击续期)'}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-emerald-600 font-medium">
                        ● 履约授权生效中
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1.5 flex-wrap self-end lg:self-center shrink-0">
              {/* Add Sub Agent (Available for HQ on any node, parent agent, or current agent on their own node) */}
              {(currentUser.role === 'HEADQUARTERS' || agent.id === currentUser.id || agent.parentId === currentUser.id || isContractExpired) && agent.role !== 'PARTNER' && (
                <button
                  type="button"
                  disabled={isAgentGrayedOut || isContractExpired}
                  onClick={() => !isAgentGrayedOut && !isContractExpired && onOpenAddAgent(agent)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                    isAgentGrayedOut || isContractExpired
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-50 select-none'
                      : depth === 0
                      ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-xs cursor-pointer'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 cursor-pointer'
                  }`}
                  title={
                    isContractExpired
                      ? '该代理商代理合约已到期，不能开设下级（上级可点击“代理合约到期”为其申请续期）'
                      : isAgentGrayedOut
                      ? '该代理商处于待审或已驳回状态，暂不可开设下级'
                      : currentUser.role === 'HEADQUARTERS'
                      ? `为【${agent.name}】开设直接下级层级`
                      : '开设直接下级代理商'
                  }
                >
                  <Plus className={`w-3.5 h-3.5 ${isAgentGrayedOut || isContractExpired ? 'text-gray-400' : depth === 0 ? 'text-white' : 'text-gray-500'}`} />
                  <span>开设下级</span>
                </button>
              )}

              {/* Add Store Dropdown - Hidden for HEADQUARTERS root node */}
              {!(currentUser.role === 'HEADQUARTERS' && agent.role === 'HEADQUARTERS') && (
                <div className="relative">
                  <button
                    type="button"
                    disabled={isAgentGrayedOut || isContractExpired}
                    onClick={() => !isAgentGrayedOut && !isContractExpired && setAgentAddStoreDropdownId(agentAddStoreDropdownId === agent.id ? null : agent.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors ${
                      isAgentGrayedOut || isContractExpired
                        ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-50 select-none'
                        : depth === 0
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 cursor-pointer'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200 cursor-pointer'
                    }`}
                    title={
                      isContractExpired
                        ? '该代理商代理合约已到期，不能添加门店（上级可点击“代理合约到期”为其申请续期）'
                        : isAgentGrayedOut
                        ? '该代理商处于待审或已驳回状态，暂不可添加门店'
                        : '为该代理商添加门店'
                    }
                  >
                    <Store className={`w-3.5 h-3.5 ${isAgentGrayedOut || isContractExpired ? 'text-gray-400' : 'text-gray-500'}`} />
                    <span>添加门店</span>
                    <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
                  </button>

                  {agentAddStoreDropdownId === agent.id && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setAgentAddStoreDropdownId(null)}
                      />
                      <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-30 animate-in fade-in zoom-in-95 duration-150">
                        {/* 1. 本地上传添加 (首位) */}
                        <button
                          type="button"
                          onClick={() => {
                            setAgentAddStoreDropdownId(null);
                            onOpenAddStore(agent);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-slate-50 transition-colors flex items-center gap-2 cursor-pointer text-slate-800"
                        >
                          <UploadCloud className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-slate-900">本地上传添加</div>
                            <div className="text-[10px] text-slate-400">本地上传执照法人等全套资料新签</div>
                          </div>
                        </button>
                        <div className="my-1 border-t border-slate-100" />
                        {/* 2. 添加未绑定的门店 (原 已有门店添加) */}
                        <button
                          type="button"
                          onClick={() => {
                            setAgentAddStoreDropdownId(null);
                            setExistingStorePresetAgent(agent);
                            setIsAddExistingStoreOpen(true);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-slate-50 transition-colors flex items-center gap-2 cursor-pointer text-slate-800"
                        >
                          <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-slate-900">添加未绑定的门店</div>
                            <div className="text-[10px] text-slate-400">通过拼就乐APP直接入驻的门店，通过这里做个绑定</div>
                          </div>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Yinsheng Onboard Button: Platform Headquarters does NOT need Yinsheng qualification */}
              {agent.role !== 'HEADQUARTERS' && (
                <button
                  type="button"
                  onClick={() => setYinshengTargetAgent(agent)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors cursor-pointer shrink-0 shadow-2xs ${
                    isYinshengPassed
                      ? 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                      : 'bg-gray-700 hover:bg-gray-800 text-white border-gray-700'
                  }`}
                  title="管理银盛支付进件、特约商户号与资金分账协议"
                >
                  <CreditCard className={`w-3.5 h-3.5 ${isYinshengPassed ? 'text-gray-500' : 'text-white'}`} />
                  <span>{isYinshengPassed ? '银盛资质已通' : '银盛进件/分账申请'}</span>
                </button>
              )}

              {/* Edit Hierarchy Button: ONLY for Headquarters on all subordinate levels except stores */}
              {currentUser.role === 'HEADQUARTERS' && agent.role !== 'HEADQUARTERS' && (
                <button
                  type="button"
                  onClick={() => setEditHierarchyTarget(agent)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 transition-colors bg-gray-50 hover:bg-gray-100 text-gray-700 cursor-pointer"
                  title="调整该代理商层级（可升为一级/二级、普通升二级、降级等，总部特有权限）"
                >
                  <Layers className="w-3.5 h-3.5 text-gray-500" />
                  <span>编辑层级</span>
                </button>
              )}

              {/* Referral Management Button - Hidden for HEADQUARTERS root node */}
              {!(currentUser.role === 'HEADQUARTERS' && agent.role === 'HEADQUARTERS') && (() => {
                const agentPCode = formatAgentId(agent.id);
                const refCount = agentReferrals.filter(
                  r =>
                    r.receiverAgentId === agent.id ||
                    r.receiverAgentCode === agentPCode
                ).length;

                return (
                  <button
                    type="button"
                    onClick={() => setReferralTargetAgent(agent)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors cursor-pointer ${
                      depth === 0
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                    }`}
                    title="管理该代理商的转介绍推荐记录（接收方为本层代理，不做分账处理）"
                  >
                    <UserPlus className={`w-3.5 h-3.5 ${depth === 0 ? 'text-slate-400' : 'text-gray-500'}`} />
                    <span>推荐管理</span>
                    {refCount > 0 && (
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                          depth === 0
                            ? 'bg-slate-700 text-slate-300'
                            : 'bg-gray-200/90 text-gray-700'
                        }`}
                      >
                        {refCount}
                      </span>
                    )}
                  </button>
                );
              })()}

              {/* Account & Permission Assignment */}
              <button
                type="button"
                onClick={() => setAccountPermissionTarget(agent)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors ${
                  depth === 0
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                }`}
                title="为该代理分配/修改PC登录账号、密码与细分业务权限"
              >
                <KeyRound className={`w-3.5 h-3.5 ${depth === 0 ? 'text-purple-400' : 'text-gray-500'}`} />
                <span>账号与权限</span>
              </button>

              {/* Delete / Dissociate with Platform Approval */}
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
                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 rounded-lg transition-colors"
                  title="解绑/注销代理（需提交平台总部审批）"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Staggered Children Tree Container (Noticeable Left Margins and Vertical Guide Rails) */}
        {isExpanded && hasChildren && (
          <div className="relative pl-6 sm:pl-10 my-1">
            {/* Vertical dashed guide line running down the left side */}
            <div className="absolute left-2 sm:left-4 top-0 bottom-4 w-0.5 border-l-2 border-dashed border-gray-300 pointer-events-none" />

            {/* Render Direct Stores first */}
            {boundStores.map(store => renderStoreNode(store, effectiveDepth + 1, agent))}

            {/* Render Sub Agents recursively */}
            {subAgents.map(child => renderAgentNode(child, effectiveDepth + 1))}
          </div>
        )}
      </div>
    );

    // 用户需求 2：平台总部权限下，开设或编辑的层级在树形结构中，要和预设/默认的同级架构在左右尺寸、维度与宽度完全一致（右对齐，左侧梯次缩进完全一致）
    // 若当前节点直属更高级别（例如平台总部直辖的二级代理商，跳过了普通一级父级），通过外层包装同等梯次缩进与树形导向虚线，
    // 使其左侧边距及卡片宽度与现存的同级代理商（如南山智联餐饮服务商二级）完全平齐一致！
    if (extraIndentSteps > 0) {
      let wrapped = nodeCard;
      for (let i = 0; i < extraIndentSteps; i++) {
        wrapped = (
          <div key={`extra-step-${agent.id}-${i}`} className="relative pl-6 sm:pl-10 my-0.5">
            <div className="absolute left-2 sm:left-4 top-0 bottom-4 w-0.5 border-l-2 border-dashed border-gray-300 pointer-events-none" />
            <div className="absolute -left-4 sm:-left-6 top-6 w-4 sm:w-6 h-6 border-b-2 border-l-2 border-dashed border-gray-300 rounded-bl-xl pointer-events-none" />
            {wrapped}
          </div>
        );
      }
      return wrapped;
    }

    return nodeCard;
  };

  // Top level roots (Exclude sub-operator accounts)
  const rootAccounts = currentUser.role === 'HEADQUARTERS'
    ? accounts.filter(
        a => a.role === 'HEADQUARTERS' && a.accountType !== 'SUB_OPERATOR'
      )
    : accounts.filter(a => a.id === currentUser.id && a.accountType !== 'SUB_OPERATOR');

  const matchedAgentCount = accounts.filter(
    a => a.accountType !== 'SUB_OPERATOR' && isAgentMatch(a)
  ).length;
  const matchedStoreCount = stores.filter(isStoreMatch).length;

  return (
    <div className="space-y-4">
      {/* 顶部综合搜索与四级区域筛选工具栏 (全面替代原说明与合规准则卡片) */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3.5">
        {/* 第一行：多字段智能搜索框 + 类别筛选 + 快捷操作 */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* 搜索输入框 */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="通过代理商名称或代理商编号搜索"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-gray-50/90 hover:bg-white focus:bg-white border border-gray-200 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                title="清空搜索"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 类型筛选胶囊 */}
          <div className="flex items-center bg-gray-100 p-1 rounded-xl shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'ALL'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              全部类型
            </button>
            <button
              type="button"
              onClick={() => setFilterType('AGENT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'AGENT'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              仅看代理商
            </button>
            <button
              type="button"
              onClick={() => setFilterType('STORE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'STORE'
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              仅看门店
            </button>
          </div>

          {/* 快捷操作：开设下级 + 添加商户门店 */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            {currentUser.role !== 'PARTNER' && (() => {
              const isCurrentExpired = isAgentContractExpired(currentUser);
              return (
                <button
                  type="button"
                  disabled={isCurrentExpired}
                  onClick={() => !isCurrentExpired && onOpenAddAgent(currentUser.role === 'HEADQUARTERS' ? undefined : currentUser)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 ${
                    isCurrentExpired
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'
                      : 'bg-orange-600 hover:bg-orange-700 text-white cursor-pointer'
                  }`}
                  title={isCurrentExpired ? '当前代理商合约已到期，不能开设下级' : '开设下级代理商'}
                >
                  <Plus className="w-4 h-4" />
                  <span>开设下级</span>
                </button>
              );
            })()}

            {/* Top Add Store Dropdown - Hidden for HEADQUARTERS */}
            {currentUser.role !== 'HEADQUARTERS' && (() => {
              const isCurrentExpired = isAgentContractExpired(currentUser);
              return (
                <div className="relative">
                  <button
                    type="button"
                    disabled={isCurrentExpired}
                    onClick={() => !isCurrentExpired && setIsTopAddStoreMenuOpen(prev => !prev)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                      isCurrentExpired
                        ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'
                        : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 cursor-pointer'
                    }`}
                    title={isCurrentExpired ? '当前代理商合约已到期，不能添加门店' : '添加商户门店'}
                  >
                    <Store className="w-4 h-4" />
                    <span>添加商户门店</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  {isTopAddStoreMenuOpen && !isCurrentExpired && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setIsTopAddStoreMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
                      {/* 1. 本地上传添加 (首位) */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsTopAddStoreMenuOpen(false);
                          onOpenAddStore();
                        }}
                        className="w-full px-3.5 py-2 text-left hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer text-slate-800"
                      >
                        <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100">
                          <UploadCloud className="w-4 h-4" />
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
                        className="w-full px-3.5 py-2 text-left hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer text-slate-800"
                      >
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                          <Building2 className="w-4 h-4" />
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
        </div>

        {/* 第二行：省 / 市 / 区 / 街道 四级级联筛选 */}
        <div className="pt-2.5 border-t border-gray-100 flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 shrink-0">
            <MapPin className="w-4 h-4 text-orange-600" />
            <span>四级区域筛选:</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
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
                className="w-full appearance-none pl-3 pr-7 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white cursor-pointer"
              >
                <option value="">全部省份/直辖市</option>
                {CHINA_PROVINCES.map(prov => (
                  <option key={prov.name} value={prov.name}>
                    {prov.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                className="w-full appearance-none pl-3 pr-7 py-2 bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white cursor-pointer"
              >
                <option value="">全部城市</option>
                {availableCities.map(c => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                className="w-full appearance-none pl-3 pr-7 py-2 bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white cursor-pointer"
              >
                <option value="">全部区县</option>
                {availableDistricts.map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* 街道/商圈检索 */}
            <div className="relative">
              <input
                type="text"
                placeholder="输入街道/商圈..."
                value={selectedStreet}
                onChange={e => setSelectedStreet(e.target.value)}
                className="w-full pl-3 pr-6 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
              {selectedStreet && (
                <button
                  type="button"
                  onClick={() => setSelectedStreet('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* 重置筛选 */}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-orange-600 bg-gray-100 hover:bg-orange-50 rounded-xl transition-colors flex items-center gap-1 shrink-0 cursor-pointer self-end md:self-auto"
              title="清空当前所有搜索与区域筛选"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>
          )}
        </div>

        {/* 筛选激活状态统计条 */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between text-xs bg-orange-50/70 border border-orange-200/80 rounded-xl px-3.5 py-2 text-orange-950">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold flex items-center gap-1 text-orange-700">
                <Filter className="w-3.5 h-3.5" />
                当前筛选结果:
              </span>
              <span>
                匹配代理商: <strong className="text-orange-600 font-bold">{matchedAgentCount}</strong> 家
              </span>
              <span>·</span>
              <span>
                匹配门店: <strong className="text-emerald-700 font-bold">{matchedStoreCount}</strong> 家
              </span>
              {searchTerm && (
                <span className="bg-white/90 px-2 py-0.5 rounded border border-orange-200 text-orange-800 text-[11px] font-medium">
                  关键词/代理商编号: "{searchTerm}"
                </span>
              )}
              {selectedProvince && (
                <span className="bg-white/90 px-2 py-0.5 rounded border border-orange-200 text-orange-800 text-[11px] font-medium">
                  区域: {[selectedProvince, selectedCity, selectedDistrict, selectedStreet].filter(Boolean).join(' / ')}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-orange-700 hover:text-orange-900 font-bold text-xs underline cursor-pointer"
            >
              清空筛选条件
            </button>
          </div>
        )}
      </div>

      {/* Tree Architecture List or Empty State */}
      {hasActiveFilter && matchedAgentCount === 0 && matchedStoreCount === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-gray-200 text-center space-y-2.5 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-200">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-gray-800">未找到匹配的代理商或商户门店</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            未检索到与 "{searchTerm || [selectedProvince, selectedCity, selectedDistrict, selectedStreet].filter(Boolean).join('/')}" 相关的任何代理商或门店记录。您可以检查代理商编号、更换关键词或重置区域筛选条件。
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>清空所有筛选条件</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {rootAccounts.map(root => renderAgentNode(root, 0))}
        </div>
      )}

      {/* Yinsheng Onboarding Modal */}
      <YinshengOnboardModal
        isOpen={Boolean(yinshengTargetAgent || onboardStore)}
        onClose={() => {
          setYinshengTargetAgent(null);
          setOnboardStore(null);
        }}
        agent={yinshengTargetAgent || undefined}
        store={onboardStore || undefined}
      />

      {/* Add Existing Store Modal */}
      <AddExistingStoreModal
        isOpen={isAddExistingStoreOpen}
        onClose={() => setIsAddExistingStoreOpen(false)}
        presetAgent={existingStorePresetAgent}
      />

      {/* Store Multi-Beneficiary Split Rules Modal */}
      <CommissionSplitConfigModal
        isOpen={!!splitConfigStore}
        onClose={() => setSplitConfigStore(null)}
        store={splitConfigStore}
      />

      {/* Store Detail Modal */}
      <StoreDetailModal
        isOpen={!!selectedStoreDetail}
        onClose={() => setSelectedStoreDetail(null)}
        store={selectedStoreDetail}
        onOpenDelete={(s) =>
          handleOpenDelete('STORE', s.id, s.storeName, `所属区域: ${s.region} | 智能音箱: ${s.deviceCount}套`)
        }
      />

      {/* Universal Delete & Platform Approval Confirm Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState(prev => ({ ...prev, isOpen: false }))}
        targetType={deleteModalState.targetType}
        targetId={deleteModalState.targetId}
        targetName={deleteModalState.targetName}
        targetDetail={deleteModalState.targetDetail}
      />

      {/* Account & Permission Management Modal */}
      <AccountPermissionModal
        isOpen={!!accountPermissionTarget}
        onClose={() => setAccountPermissionTarget(null)}
        targetAccount={accountPermissionTarget}
      />

      {/* Edit Hierarchy Modal (Exclusive to Headquarters) */}
      <EditHierarchyModal
        isOpen={!!editHierarchyTarget}
        agent={editHierarchyTarget}
        onClose={() => setEditHierarchyTarget(null)}
      />

      {/* Agent Referral / Introduction Management Modal */}
      <AgentReferralModal
        isOpen={!!referralTargetAgent}
        targetAgent={referralTargetAgent}
        onClose={() => setReferralTargetAgent(null)}
      />

      {/* Agent Contract Renewal Modal (Triggered by clicking red '代理合约到期') */}
      <AgentContractRenewalModal
        isOpen={!!renewalTargetAgent}
        agent={renewalTargetAgent}
        onClose={() => setRenewalTargetAgent(null)}
      />

      {/* 已驳回详细说明弹窗 */}
      {rejectedAgentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-2xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-red-50/60">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">开设下级代理 · 驳回详细说明</h3>
                  <p className="text-[11px] text-gray-500">平台风控审批中心审核决议</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectedAgentDetail(null)}
                className="w-7 h-7 rounded-full bg-white hover:bg-gray-100 text-gray-500 flex items-center justify-center border border-gray-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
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
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-600 text-white">
                    已驳回
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200 space-y-1.5">
                <div className="font-bold text-red-700 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>风控驳回原因说明</span>
                </div>
                <p className="text-gray-800 leading-relaxed font-medium">
                  {rejectedAgentDetail.audit?.auditComment ||
                    '提交的营业执照扫描件与法人实名信息核验不一致，或合作保证金打款凭证未上传完整，请核实补充后再重新发起开设下级申请。'}
                </p>
                {rejectedAgentDetail.audit?.auditedAt && (
                  <div className="text-[11px] text-gray-500 pt-1 border-t border-red-200/60">
                    审批时间：{rejectedAgentDetail.audit.auditedAt}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setRejectedAgentDetail(null)}
                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-colors cursor-pointer"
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
            <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-amber-50/70">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">新开代理 · 审核详情</h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingAgentDetail(null)}
                  className="w-7 h-7 rounded-full bg-white hover:bg-gray-100 text-gray-500 flex items-center justify-center border border-gray-200 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-3.5 text-xs">
                {/* 发起人与申请时间信息 */}
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 font-medium">开设发起方 (谁开设的代理)：</span>
                    <span className="font-bold text-gray-900">
                      {creatorName}{' '}
                      <span className="text-[11px] font-normal text-gray-500">
                        ({creatorRole} · {creatorCode})
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 font-medium">申请提交时间：</span>
                    <span className="font-mono font-bold text-gray-900">{applyTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 font-medium">当前审批状态：</span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500 text-white">
                      新开代理 审核中
                    </span>
                  </div>
                </div>

                {/* 新开代理主体档案 */}
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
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

              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPendingAgentDetail(null)}
                  className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-colors cursor-pointer"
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
