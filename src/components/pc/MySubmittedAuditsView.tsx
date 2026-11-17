import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';
import { ReEditAuditModal } from '../modals/ReEditAuditModal';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Store,
  Search,
  Sliders,
  Users,
  Unlink,
  X,
  RotateCcw
} from 'lucide-react';

interface MySubmittedAuditsViewProps {
  onOpenAddAgent?: () => void;
  onOpenAddStore?: () => void;
}

export const MySubmittedAuditsView: React.FC<MySubmittedAuditsViewProps> = () => {
  const {
    currentUser,
    unifiedAudits,
    auditUnifiedItem,
    accessibleSubAccounts,
  } = useApp();

  // 1. 先分：本代理全部提交 / 仅我本人提交
  const [scopeMode, setScopeMode] = useState<'CHANNEL' | 'MINE_ONLY'>('CHANNEL');
  // 2. 右上角筛选：待审 / 通过 / 驳回 / 全部
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  // 3. 中间四大板块：代理商入驻/注销审核 / 分润审核 / 门店入驻审核 / 解绑门店审核 (或 ALL)
  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  // 4. 下方搜索框
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);
  const [reEditAudit, setReEditAudit] = useState<UnifiedAuditItem | null>(null);

  const isAgentUnbindAudit = (item: UnifiedAuditItem) =>
    item.category === 'AGENT_AUDIT' && item.dataPayload?.subType === 'AGENT_UNBIND';

  const categoryMeta: Record<
    AuditCategory,
    {
      name: string;
      indexLabel: string;
      icon: React.ElementType;
      desc: string;
    }
  > = {
    AGENT_AUDIT: {
      name: '代理商入驻/注销审核',
      indexLabel: '1. 代理商入驻/注销审核',
      icon: Users,
      desc: '下级渠道代理入驻准入与代理商解绑注销',
    },
    SPLIT_AUDIT: {
      name: '分润审核',
      indexLabel: '2. 分润审核',
      icon: Sliders,
      desc: '商户分润方及到店/外卖/收银规则',
    },
    STORE_ONBOARD_AUDIT: {
      name: '门店入驻/绑定审核',
      indexLabel: '3. 门店入驻/绑定审核',
      icon: Store,
      desc: '门店入驻签约与未绑定门店归属绑定',
    },
    STORE_UNBIND_AUDIT: {
      name: '解绑门店审核',
      indexLabel: '4. 解绑门店审核',
      icon: Unlink,
      desc: '商户解绑/注销与硬件清退核验',
    },
  };

  // Step 1: Filter by Scope ("本代理全部提交" vs "仅我本人提交")
  const myBaseAudits = useMemo(() => {
    const subIds = new Set(accessibleSubAccounts.map(a => a.id));
    const effectiveMyId =
      currentUser.accountType === 'SUB_OPERATOR' && currentUser.parentId
        ? currentUser.parentId
        : currentUser.id;

    const strictMine = unifiedAudits.filter(
      item =>
        item.applicantId === currentUser.id ||
        item.applicantId === effectiveMyId ||
        item.applicantName?.includes(currentUser.name)
    );

    if (scopeMode === 'MINE_ONLY') {
      if (strictMine.length === 0 && currentUser.role === 'HEADQUARTERS') {
        return unifiedAudits;
      }
      return strictMine;
    }

    if (currentUser.role === 'HEADQUARTERS') {
      return unifiedAudits;
    }

    const channelMatched = unifiedAudits.filter(
      item =>
        item.applicantId === currentUser.id ||
        item.applicantId === effectiveMyId ||
        subIds.has(item.applicantId) ||
        item.dataPayload?.parentId === effectiveMyId ||
        item.dataPayload?.level1AgentCode === effectiveMyId ||
        item.dataPayload?.level2AgentCode === effectiveMyId ||
        item.dataPayload?.partnerCode === effectiveMyId ||
        item.applicantName?.includes(currentUser.name)
    );

    return channelMatched.length > 0 ? channelMatched : unifiedAudits;
  }, [unifiedAudits, currentUser, accessibleSubAccounts, scopeMode]);

  // Status counts (scoped to current category if selected, or all categories)
  const statusScopedList = useMemo(() => {
    if (activeCategory === 'ALL') return myBaseAudits;
    return myBaseAudits.filter(i => i.category === activeCategory);
  }, [myBaseAudits, activeCategory]);

  const totalPending = statusScopedList.filter(i => i.status === 'pending').length;
  const totalApproved = statusScopedList.filter(i => i.status === 'approved').length;
  const totalRejected = statusScopedList.filter(i => i.status === 'rejected').length;
  const totalAll = statusScopedList.length;

  // Category counts (reflecting the top-right status filter, plus pending count)
  const getCategoryStats = (cat: AuditCategory) => {
    const list = myBaseAudits.filter(i => i.category === cat);
    const pending = list.filter(i => i.status === 'pending').length;
    const approved = list.filter(i => i.status === 'approved').length;
    const rejected = list.filter(i => i.status === 'rejected').length;
    const matchedStatusCount =
      activeStatus === 'all'
        ? list.length
        : activeStatus === 'pending'
        ? pending
        : activeStatus === 'approved'
        ? approved
        : rejected;
    return {
      total: list.length,
      pending,
      approved,
      rejected,
      matchedStatusCount,
    };
  };

  // Count for the "全部" button next to search bar under current status
  const currentStatusAllCategoriesCount = useMemo(() => {
    if (activeStatus === 'all') return myBaseAudits.length;
    return myBaseAudits.filter(i => i.status === activeStatus).length;
  }, [myBaseAudits, activeStatus]);

  // Final filtered list
  const filteredAudits = useMemo(() => {
    return myBaseAudits.filter(item => {
      // 1. Category filter
      if (activeCategory !== 'ALL' && item.category !== activeCategory) {
        return false;
      }
      // 2. Status filter
      if (activeStatus !== 'all' && item.status !== activeStatus) {
        return false;
      }
      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const agentOrStoreCode = String(
          item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId || ''
        ).toLowerCase();
        const matchName = item.targetName?.toLowerCase().includes(q);
        const matchCode = agentOrStoreCode.includes(q) || item.id?.toLowerCase().includes(q);
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchApplicant = item.applicantName?.toLowerCase().includes(q);
        const matchDetail = item.targetDetail?.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchTitle && !matchApplicant && !matchDetail) {
          return false;
        }
      }
      return true;
    });
  }, [myBaseAudits, activeCategory, activeStatus, searchQuery]);

  return (
    <div className="space-y-5 text-neutral-900">
      {/* ========================================================================= */}
      {/* 1. 顶部栏：左侧先分「本代理全部提交 / 仅我本人提交」，右上角筛选「待审 / 通过 / 驳回 / 全部」 */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200/90 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
              我提交的审核
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              统筹追踪「代理商入驻/注销审核、分润审核、门店入驻/绑定审核、解绑门店审核」四大类提审进度
            </p>
          </div>

          {/* 左侧：本代理全部提交 / 仅我本人提交 */}
          <div className="flex items-center bg-[#F4F4F5] p-1 rounded-xl self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => setScopeMode('CHANNEL')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                scopeMode === 'CHANNEL'
                  ? 'bg-white text-neutral-900 shadow-2xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              本代理全部提交
            </button>
            <button
              type="button"
              onClick={() => setScopeMode('MINE_ONLY')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                scopeMode === 'MINE_ONLY'
                  ? 'bg-white text-neutral-900 shadow-2xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              仅我本人提交
            </button>
          </div>
        </div>

        {/* 右上角：待审 / 通过 / 驳回 / 全部 */}
        <div className="flex items-center bg-[#F4F4F5] p-1 rounded-xl self-start lg:self-center shrink-0">
          <button
            type="button"
            onClick={() => setActiveStatus('pending')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeStatus === 'pending'
                ? 'bg-white text-neutral-900 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-neutral-700" />
            <span>待审 ({totalPending})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('approved')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeStatus === 'approved'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            通过 ({totalApproved})
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('rejected')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeStatus === 'rejected'
                ? 'bg-white text-red-600 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            驳回 ({totalRejected})
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeStatus === 'all'
                ? 'bg-white text-neutral-900 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            全部 ({totalAll})
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. 中间：四大板块卡片（代理商入驻/注销审核 / 分润审核 / 门店入驻审核 / 解绑门店审核） */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(
          ['AGENT_AUDIT', 'SPLIT_AUDIT', 'STORE_ONBOARD_AUDIT', 'STORE_UNBIND_AUDIT'] as AuditCategory[]
        ).map(catKey => {
          const meta = categoryMeta[catKey];
          const Icon = meta.icon;
          const stats = getCategoryStats(catKey);
          const isSelected = activeCategory === catKey;

          return (
            <div
              key={catKey}
              onClick={() => setActiveCategory(isSelected ? 'ALL' : catKey)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#F4F4F5] border-neutral-900 ring-1 ring-neutral-900 shadow-xs'
                  : 'bg-white border-neutral-200/90 hover:bg-[#F4F4F5]/60 hover:border-neutral-300 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-neutral-900 text-white'
                      : 'bg-[#F4F4F5] text-neutral-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    activeStatus === 'pending'
                      ? stats.pending > 0
                        ? 'bg-neutral-900 text-white'
                        : 'bg-[#F4F4F5] text-neutral-500'
                      : activeStatus === 'rejected'
                      ? stats.rejected > 0
                        ? 'bg-red-50 text-red-600 border border-red-200'
                        : 'bg-[#F4F4F5] text-neutral-500'
                      : activeStatus === 'approved'
                      ? 'bg-[#F4F4F5] text-neutral-700'
                      : 'bg-[#F4F4F5] text-neutral-700'
                  }`}
                >
                  {activeStatus === 'pending'
                    ? `${stats.pending} 待审`
                    : activeStatus === 'approved'
                    ? `${stats.approved} 通过`
                    : activeStatus === 'rejected'
                    ? `${stats.rejected} 驳回`
                    : `共 ${stats.total} 单`}
                </span>
              </div>
              <div className="mt-3">
                <div className="text-sm font-bold text-neutral-900">{meta.indexLabel}</div>
                <p className="text-[11px] text-neutral-500 mt-0.5 line-clamp-1">
                  {meta.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 3. 下方：「全部」按钮 + 搜索框 */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
            activeCategory === 'ALL'
              ? 'bg-neutral-900 text-white shadow-xs'
              : 'bg-[#F4F4F5] text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-900'
          }`}
        >
          全部 ({currentStatusAllCategoriesCount})
        </button>

        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索代理商/门店名称和编号"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2 text-xs bg-[#F4F4F5] border border-transparent rounded-xl text-neutral-900 placeholder-neutral-400 focus:outline-hidden focus:bg-white focus:border-neutral-300 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-0.5 rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. 列表数据（与平台风控审批中心一致的表结构，极简黑白灰样式） */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs overflow-hidden">
        {filteredAudits.length === 0 ? (
          <div className="text-center py-16 text-neutral-400 space-y-2">
            <CheckCircle2 className="w-10 h-10 mx-auto text-neutral-300" />
            <h4 className="font-bold text-neutral-700 text-sm">暂无符合条件的审核事项</h4>
            <p className="text-xs text-neutral-400">可切换上方状态或分类查看其他记录</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-[#F4F4F5]/70 text-neutral-600 font-semibold">
                  <th className="py-3 px-4">审核类别</th>
                  <th className="py-3 px-4">申请事项 / 编号</th>
                  <th className="py-3 px-4">审核目标对象</th>
                  <th className="py-3 px-3">提交代理</th>
                  <th className="py-3 px-3">状态</th>
                  <th className="py-3 px-3">提交时间</th>
                  <th className="py-3 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredAudits.map(item => {
                  const meta = categoryMeta[item.category];
                  const Icon = meta.icon;
                  const categoryDisplayName =
                    item.category === 'AGENT_AUDIT'
                      ? isAgentUnbindAudit(item)
                        ? '代理商解绑/注销审核'
                        : '代理商入驻与资质审核'
                      : meta.name;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedAudit(item)}
                      className="hover:bg-[#F4F4F5]/60 transition-colors cursor-pointer"
                    >
                      {/* Category Badge (single line) */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#F4F4F5] text-neutral-800 border border-neutral-200/80 inline-flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-neutral-600" />
                          <span>{categoryDisplayName}</span>
                        </span>
                      </td>

                      {/* Title & Info */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-neutral-900 text-xs">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-neutral-400 font-mono mt-0.5">
                          ID: {item.id}
                        </div>
                        {item.tag && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 bg-[#F4F4F5] text-neutral-600 rounded text-[10px]">
                            {item.tag}
                          </span>
                        )}
                      </td>

                      {/* Target Info */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-neutral-900">{item.targetName}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#F4F4F5] text-neutral-600 border border-neutral-200/80 font-mono text-[10px] font-bold">
                            {item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId}
                          </span>
                        </div>
                        {item.category !== 'SPLIT_AUDIT' && item.targetDetail && (
                          <div className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                            {item.targetDetail}
                          </div>
                        )}
                      </td>

                      {/* Applicant */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-medium text-neutral-900">{item.applicantName}</div>
                        <div className="text-[10px] text-neutral-400">
                          {item.applicantRole}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {item.status === 'pending' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F4F4F5] text-neutral-800 border border-neutral-200 flex items-center gap-1.5 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-neutral-900 animate-pulse" />
                            待审
                          </span>
                        )}
                        {item.status === 'approved' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            已通过
                          </span>
                        )}
                        {item.status === 'rejected' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 flex items-center gap-1 w-fit">
                            <XCircle className="w-3 h-3 text-red-600" />
                            驳回
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-3 text-[11px] text-neutral-500 whitespace-nowrap font-mono">
                        {item.createdAt}
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {item.status === 'rejected' && (
                            <button
                              type="button"
                              onClick={() => setReEditAudit(item)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs bg-orange-600 hover:bg-orange-700 text-white flex items-center gap-1 cursor-pointer"
                              title="被平台风控驳回，点击可修改申报信息后重新提交审核"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>重新编辑提交</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedAudit(item)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs bg-white border border-neutral-300 text-neutral-800 hover:bg-[#F4F4F5] cursor-pointer"
                          >
                            查看详情
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit Detail Modal (Read-only Submitter Mode) */}
      {selectedAudit && (
        <AuditDetailModal
          audit={selectedAudit}
          readOnly={true}
          onClose={() => setSelectedAudit(null)}
          onApprove={(auditId, note) => {
            auditUnifiedItem(auditId, true, note);
            setSelectedAudit(null);
          }}
          onReject={(auditId, note) => {
            auditUnifiedItem(auditId, false, note);
            setSelectedAudit(null);
          }}
          onReEdit={(item) => {
            setSelectedAudit(null);
            setReEditAudit(item);
          }}
        />
      )}

      {/* Re-Edit & Resubmit Modal */}
      {reEditAudit && (
        <ReEditAuditModal
          isOpen={!!reEditAudit}
          onClose={() => setReEditAudit(null)}
          audit={reEditAudit}
        />
      )}
    </div>
  );
};
