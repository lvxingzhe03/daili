import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant } from '../../types';
import { formatRoleBadge } from '../../utils/permissionUtils';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { AccountPermissionModal } from '../modals/AccountPermissionModal';
import { YinshengOnboardModal } from '../modals/YinshengOnboardModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import { AddExistingStoreModal } from '../modals/AddExistingStoreModal';
import {
  Network,
  Plus,
  Users,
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
  UploadCloud
} from 'lucide-react';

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
    deletionRequests
  } = useApp();

  // Expanded nodes state
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    usr_hq_admin: true,
    usr_l1_sz: true,
    usr_l2_nanshan: true,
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
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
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

  // Render a Store Leaf Node under its owning agent
  const renderStoreNode = (store: StoreMerchant, depth: number) => {
    const isPendingDel = store.status === 'pending_deletion';
    const splitCount = store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? store.splitBeneficiaries.length : 3;

    return (
      <div key={store.id} className="relative flex items-start group my-1">
        {/* Tree Branch Connector for Store */}
        <div className="w-6 sm:w-8 h-7 border-b-2 border-l-2 border-dashed border-emerald-300 rounded-bl-xl shrink-0 mt-2 -ml-2 sm:-ml-3" />

        <div className="flex-1 bg-white/95 hover:bg-emerald-50/20 p-3 rounded-xl border border-gray-200 hover:border-emerald-300 shadow-2xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-gray-900 text-xs">{store.storeName}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                  终端门店
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] text-gray-600 bg-gray-100">
                  {store.category}
                </span>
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
              <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>银盛资质已通</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setOnboardStore(store)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer shrink-0 shadow-2xs"
                title="该门店银盛进件/分账未开通，点击进行进件资料提交与开通"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>银盛进件/分账申请</span>
              </button>
            )}

            {(() => {
              const isYinshengActive = store.yinshengStatus === 'PASSED';
              return (
                <button
                  type="button"
                  disabled={!isYinshengActive}
                  onClick={() => isYinshengActive && setSplitConfigStore(store)}
                  className={
                    !isYinshengActive
                      ? 'px-2.5 py-1.5 bg-gray-100 text-gray-400 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 cursor-not-allowed opacity-60 select-none'
                      : 'px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-xs font-semibold border border-orange-200 flex items-center gap-1 transition-colors shadow-2xs cursor-pointer'
                  }
                  title={
                    !isYinshengActive
                      ? '银盛进件/分账未开通，暂不可进行分润设置（需先完成银盛进件开通）'
                      : '设置该商户门店的分润方与三大业务分账规则（到店/外卖/收银机）'
                  }
                >
                  <Sliders className="w-3.5 h-3.5 text-orange-600" />
                  <span>分润设置</span>
                </button>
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

  // Render an Agent Node with distinct tree depth indentation & branch connector
  // STRICT REQUIREMENT 1: Only display agent entity name, NO sub-accounts. Staggered tree hierarchy!
  // STRICT REQUIREMENT 4: Gate split rules by Yinsheng onboarding status!
  const renderAgentNode = (agent: UserAccount, depth = 0) => {
    const isExpanded = !!expandedNodes[agent.id];
    const badge = formatRoleBadge(agent.role);

    // CRITICAL: Filter out sub-accounts so we only render agent entities in hierarchy tree!
    const subAgents = accounts.filter(
      a => a.parentId === agent.id && a.accountType !== 'SUB_OPERATOR'
    );
    const boundStores = getStoresForAgent(agent);
    const hasChildren = subAgents.length > 0 || boundStores.length > 0;
    const isPendingDel = agent.status === 'pending_deletion';

    // Yinsheng Status presentation
    const isYinshengPassed = agent.yinshengStatus === 'PASSED';
    const isYinshengAuditing = agent.yinshengStatus === 'AUDITING';

    const cardTheme = depth === 0
      ? 'bg-slate-900 text-white border-slate-700 shadow-sm'
      : depth === 1
      ? 'bg-white border-l-4 border-l-orange-500 border-gray-200 hover:border-gray-300 shadow-2xs'
      : depth === 2
      ? 'bg-white border-l-4 border-l-blue-500 border-gray-200 hover:border-gray-300 shadow-2xs'
      : 'bg-white border-l-4 border-l-purple-500 border-gray-200 hover:border-gray-300 shadow-2xs';

    return (
      <div key={agent.id} className="relative select-none">
        {/* Branch connector for nodes with depth > 0 */}
        {depth > 0 && (
          <div className="absolute -left-4 sm:-left-6 top-6 w-4 sm:w-6 h-6 border-b-2 border-l-2 border-dashed border-gray-300 rounded-bl-xl pointer-events-none" />
        )}

        <div className={`p-4 rounded-2xl border transition-all ${cardTheme} my-1.5`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                  {/* Staggered level indicator label - only show for HQ */}
                  {depth === 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-orange-400 border border-slate-700">
                      【平台总部 · 根节点】
                    </span>
                  )}

                  {/* Prominent Agent Name */}
                  <span
                    className={`font-bold text-sm ${
                      depth === 0 ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {agent.name}
                  </span>

                  {/* Level Badge */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg} ${badge.color}`}
                  >
                    {agent.levelName}
                  </span>

                  {/* Current user identifier */}
                  {agent.id === currentUser.id && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white">
                      当前登录身份
                    </span>
                  )}

                  {/* Yinsheng Onboarding Status Badge */}
                  {isYinshengPassed ? null : isYinshengAuditing ? (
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
                    depth === 0 ? 'text-slate-400' : 'text-gray-500'
                  }`}
                >
                  <span>负责区域: <strong className={depth === 0 ? 'text-slate-200' : 'text-gray-700'}>{agent.region}</strong></span>
                  <span>·</span>
                  <span>负责人电话: <strong className={depth === 0 ? 'text-slate-200' : 'text-gray-700'}>{agent.phone}</strong></span>
                  <span>·</span>
                  <span>
                    服务商状态:{' '}
                    {agent.yinshengStatus === 'PASSED' ? (
                      <span className="text-emerald-600 font-medium">正常运行</span>
                    ) : (
                      <span className="text-red-500 font-normal">不可分账</span>
                    )}
                  </span>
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
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1.5 flex-wrap self-end lg:self-center shrink-0">
              {/* Add Sub Agent (Available for HQ, L1, L2) */}
              {(agent.role === 'HEADQUARTERS' || agent.role === 'LEVEL_1' || agent.role === 'LEVEL_2') && (
                <button
                  type="button"
                  onClick={() => onOpenAddAgent(agent)}
                  className="px-2.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1 transition-colors"
                  title="为该代理开设直接下级代理商或招商合伙人"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>开设下级</span>
                </button>
              )}

              {/* Add Store Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAgentAddStoreDropdownId(agentAddStoreDropdownId === agent.id ? null : agent.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors cursor-pointer ${
                    depth === 0
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-gray-500" />
                  <span>添加门店</span>
                  <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
                </button>

                {agentAddStoreDropdownId === agent.id && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setAgentAddStoreDropdownId(null)}
                    />
                    <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-30 animate-in fade-in zoom-in-95 duration-150">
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
                          <div className="text-xs font-bold text-slate-900">已有门店添加</div>
                          <div className="text-[10px] text-slate-400">从系统已有公海/连锁库选择绑定</div>
                        </div>
                      </button>
                      <div className="my-1 border-t border-slate-100" />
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
                          <div className="text-[10px] text-slate-400">本地上传执照法人等全套资料</div>
                        </div>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Yinsheng Onboard Button */}
              <button
                type="button"
                onClick={() => setYinshengTargetAgent(agent)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors ${
                  isYinshengPassed
                    ? depth === 0
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                    : depth === 0
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                }`}
                title="管理银盛支付进件、特约商户号与资金分账协议"
              >
                <CreditCard className={`w-3.5 h-3.5 ${isYinshengPassed ? 'text-gray-500' : 'text-purple-600'}`} />
                <span>{isYinshengPassed ? '银盛资质已通' : '银盛进件/分账申请'}</span>
              </button>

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
                <KeyRound className="w-3.5 h-3.5 text-purple-600" />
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
            {boundStores.map(store => renderStoreNode(store, depth + 1))}

            {/* Render Sub Agents recursively */}
            {subAgents.map(child => renderAgentNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Top level roots (Exclude sub-operator accounts)
  const rootAccounts = currentUser.role === 'HEADQUARTERS'
    ? accounts.filter(
        a => a.role === 'HEADQUARTERS' && a.accountType !== 'SUB_OPERATOR'
      )
    : accounts.filter(a => a.id === currentUser.id && a.accountType !== 'SUB_OPERATOR');

  return (
    <div className="space-y-4">
      {/* Header and Explanation */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Network className="w-5 h-5 text-orange-600" />
            代理商与层级架构树 (多级业务分润链路)
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            错落树状展示每一级代理商上下级隶属关系；各级代理商必须通过<strong>银盛进件/分账审核</strong>后方可设置业务套件分润
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenAddAgent()}
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>开设下级代理/招商合伙人</span>
          </button>
          {/* Top Add Store Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsTopAddStoreMenuOpen(prev => !prev)}
              className="px-3.5 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>添加商户门店</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            {isTopAddStoreMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsTopAddStoreMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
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
                      <div className="text-xs font-bold text-slate-900">已有门店添加</div>
                      <div className="text-[10px] text-slate-400">从连锁库/公海池直接选择绑定</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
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
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Rules Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
        <div className="font-bold flex items-center gap-1.5 text-amber-800">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>拼就乐架构分级与银盛资金清算合规准则：</span>
        </div>
        <p className="text-[11px] text-amber-800/90 leading-relaxed">
          1. <strong>树状错落直观展示</strong>：每一级代理商错落缩进展示，清晰区分上下级隶属；仅展示代理商主体机构名称与经营指标，子操作员账户在“账号与权限”中统一管理；<br />
          2. <strong>银盛进件通过前置</strong>：新代理商添加入系统后，须完成银盛特约商户进件认证，审核通过并获取银盛商户号后，方可配置与生效到店、外卖、收银三大业务套件分润规则；<br />
          3. <strong>解绑注销平台审批</strong>：所有代理商与底层终端商户的解绑与注销操作，须通过平台总部风控终审。
        </p>
      </div>

      {/* Tree Architecture List */}
      <div className="space-y-3">
        {rootAccounts.map(root => renderAgentNode(root, 0))}
      </div>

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
    </div>
  );
};
