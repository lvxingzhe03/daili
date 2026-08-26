import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant } from '../../types';
import { formatRoleBadge } from '../../utils/permissionUtils';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { StoreDetailModal } from '../modals/StoreDetailModal';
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
  Edit,
  Shield,
  Eye,
  Sliders,
  Sparkles,
  Clock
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
    updateAccountCommission,
    deletionRequests
  } = useApp();

  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    usr_hq_admin: true,
    usr_l1_sz: true,
    usr_l2_nanshan: true,
  });

  // Modal states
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

  // Edit commission modal / state
  const [editingAgent, setEditingAgent] = useState<UserAccount | null>(null);
  const [editRate, setEditRate] = useState<number>(0.01);
  const [editFeeShare, setEditFeeShare] = useState<number>(0.2);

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

  const handleSaveCommission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgent) return;
    updateAccountCommission(editingAgent.id, editRate, editFeeShare);
    setEditingAgent(null);
  };

  // Find stores for a given agent
  const getStoresForAgent = (agent: UserAccount): StoreMerchant[] => {
    if (agent.role === 'LEVEL_1') {
      return stores.filter(s => s.level1AgentId === agent.id && !s.level2AgentId && !s.partnerId);
    }
    if (agent.role === 'LEVEL_2') {
      return stores.filter(s => s.level2AgentId === agent.id && !s.partnerId);
    }
    if (agent.role === 'INVESTMENT_AGENT' || agent.role === 'PARTNER') {
      return stores.filter(s => s.partnerId === agent.id);
    }
    return [];
  };

  // Render a Store Node at the bottom level
  // CRITICAL REQUIREMENT 3: Remove "绑定门店" and "分润比例设置", all deletions must have confirm modal with platform audit
  const renderStoreNode = (store: StoreMerchant) => {
    const isPendingDel = store.status === 'pending_deletion';

    return (
      <div
        key={store.id}
        className="ml-6 pl-4 border-l-2 border-dashed border-orange-200 py-1.5 my-1"
      >
        <div className="bg-white p-3.5 rounded-xl border border-gray-200/90 hover:border-orange-300 shadow-2xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg flex-shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900 text-xs">{store.storeName}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  {store.category}
                </span>
                {isPendingDel && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    平台解绑审批中
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-0.5">
                <span className="flex items-center gap-1">
                  <Speaker className="w-3 h-3 text-orange-500" />
                  智能音箱: <strong className="text-gray-800 font-semibold">{store.deviceCount}套</strong>
                </span>
                <span>·</span>
                <span>日均流水: <strong className="text-gray-800 font-semibold">¥{store.dailyAverageGMV}</strong></span>
                <span>·</span>
                <span>扣点费率: <strong className="text-orange-600 font-semibold">{(store.commissionRate * 100).toFixed(1)}%</strong></span>
              </div>
            </div>
          </div>

          {/* Store Actions: ONLY detail and delete modal. NO '绑定门店', NO '分润比例设置' */}
          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setSelectedStoreDetail(store)}
              className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-gray-500" />
              <span>门店详情</span>
            </button>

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
              className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 rounded-lg text-xs font-semibold border border-red-200 flex items-center gap-1 transition-colors"
              title="解绑/注销门店（须提交拼就乐平台审批）"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isPendingDel ? '审批中' : '解绑门店'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render an Agent Node (Level 1 / Level 2 / Investment Agent / Partner)
  const renderAgentNode = (agent: UserAccount, depth = 0) => {
    const isExpanded = !!expandedNodes[agent.id];
    const badge = formatRoleBadge(agent.role);
    const subAgents = accounts.filter(a => a.parentId === agent.id);
    const boundStores = getStoresForAgent(agent);
    const hasChildren = subAgents.length > 0 || boundStores.length > 0;
    const isPendingDel = agent.status === 'pending_deletion';

    return (
      <div key={agent.id} className="space-y-1">
        <div
          className={`p-4 rounded-2xl border transition-all ${
            agent.id === currentUser.id
              ? 'bg-orange-50/40 border-orange-300 shadow-xs'
              : 'bg-white border-gray-200 hover:border-gray-300 shadow-2xs'
          }`}
          style={{ marginLeft: `${depth * 20}px` }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Left: Agent Info */}
            <div className="flex items-center gap-3">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleNode(agent.id)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              ) : (
                <div className="w-6" />
              )}

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-gray-900 text-sm">{agent.name}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg} ${badge.color}`}>
                    {agent.levelName}
                  </span>
                  {agent.id === currentUser.id && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white">
                      当前登录身份
                    </span>
                  )}
                  {isPendingDel && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      待平台注销审批
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                  <span>账号/手机: <strong className="text-gray-700 font-semibold">{agent.phone}</strong></span>
                  <span>·</span>
                  <span>负责区域: <strong className="text-gray-700 font-semibold">{agent.region}</strong></span>
                  <span>·</span>
                  <span>
                    分润费率: <strong className="text-orange-600 font-bold font-mono">{(agent.commissionRate * 100).toFixed(2)}% GMV</strong>
                    {agent.serviceFeeShareRate && (
                      <span className="text-blue-600 font-semibold ml-1">
                        ({(agent.serviceFeeShareRate * 100).toFixed(0)}% 扣点池)
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Metrics & Actions */}
            <div className="flex items-center gap-4 self-end lg:self-center">
              <div className="text-right text-xs pr-2 border-r border-gray-100 hidden sm:block">
                <div className="text-gray-400 text-[10px]">直辖门店 / 音箱</div>
                <div className="font-bold text-gray-800">
                  {agent.storeCount} 家 / <span className="text-orange-600">{agent.deviceCount} 套</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {/* Add Sub Agent (Available for HQ, L1, L2) */}
                {(agent.role === 'HEADQUARTERS' || agent.role === 'LEVEL_1' || agent.role === 'LEVEL_2') && (
                  <button
                    type="button"
                    onClick={() => onOpenAddAgent(agent)}
                    className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-xs font-semibold border border-orange-200 flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>开设下级</span>
                  </button>
                )}

                {/* Add Store */}
                <button
                  type="button"
                  onClick={() => onOpenAddStore(agent)}
                  className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 transition-colors"
                >
                  <Store className="w-3.5 h-3.5 text-gray-500" />
                  <span>添加门店</span>
                </button>

                {/* Edit Commission */}
                <button
                  type="button"
                  onClick={() => {
                    setEditingAgent(agent);
                    setEditRate(agent.commissionRate);
                    setEditFeeShare(agent.serviceFeeShareRate || 0.2);
                  }}
                  className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-200 flex items-center gap-1 transition-colors"
                  title="调整该代理的分账扣点比例"
                >
                  <Percent className="w-3.5 h-3.5 text-gray-500" />
                  <span>分润比例</span>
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
        </div>

        {/* Children Render when expanded */}
        {isExpanded && (
          <div className="space-y-1 pt-1">
            {/* Direct Stores under this node */}
            {boundStores.map(s => renderStoreNode(s))}

            {/* Sub Agents */}
            {subAgents.map(child => renderAgentNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Top level roots
  const rootAccounts = currentUser.role === 'HEADQUARTERS'
    ? accounts.filter(a => a.role === 'HEADQUARTERS' || a.role === 'LEVEL_1')
    : currentUser.role === 'LEVEL_1'
    ? accounts.filter(a => a.id === currentUser.id)
    : currentUser.role === 'LEVEL_2'
    ? accounts.filter(a => a.id === currentUser.id)
    : accounts.filter(a => a.id === currentUser.id);

  return (
    <div className="space-y-6">
      {/* Header and Explanation */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Network className="w-5 h-5 text-orange-600" />
            代理与合作伙伴架构树 (多级分润链路)
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            拼就乐规范：包含一级城市合伙人、二级服务商、招商代理、合作伙伴与实体餐饮门店
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenAddAgent()}
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>新增渠道代理</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddStore()}
            className="px-3.5 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Store className="w-4 h-4" />
            <span>添加商户门店</span>
          </button>
        </div>
      </div>

      {/* Rules Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
        <div className="font-bold flex items-center gap-1.5 text-amber-800">
          <Shield className="w-4 h-4 text-amber-600" />
          <span>拼就乐平台架构与风控管理规范：</span>
        </div>
        <p className="text-[11px] text-amber-800/90 leading-relaxed">
          1. <strong>底层商户门店</strong>：作为交易消费终端，仅展示营业流水与智能音箱配置，不设下级绑定与二次分润；<br />
          2. <strong>层级注销解绑审批</strong>：所有代理商及门店的注销均设有严格弹窗确认，并须提交至平台总部审核通过后方可执行。
        </p>
      </div>

      {/* Tree Architecture List */}
      <div className="space-y-3">
        {rootAccounts.map(root => renderAgentNode(root, 0))}
      </div>

      {/* Edit Commission Modal */}
      {editingAgent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95">
            <h3 className="font-bold text-gray-900 text-base mb-1">
              调整代理商分账扣点与分润比例
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              对象：<strong className="text-gray-900 font-semibold">{editingAgent.name}</strong> ({editingAgent.levelName})
            </p>

            <form onSubmit={handleSaveCommission} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  门店交易流水提成率 (GMV %)
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  max="0.05"
                  required
                  value={editRate}
                  onChange={e => setEditRate(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl font-bold text-orange-600 text-sm"
                />
                <span className="text-[11px] text-gray-500 block mt-1">
                  当前设定：{(editRate * 100).toFixed(2)}%
                </span>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  技术服务费池分成比 (可选)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="1.0"
                  value={editFeeShare}
                  onChange={e => setEditFeeShare(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl font-bold text-blue-600 text-sm"
                />
                <span className="text-[11px] text-gray-500 block mt-1">
                  当前设定：{(editFeeShare * 100).toFixed(0)}%
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingAgent(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs"
                >
                  保存更新
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
    </div>
  );
};
