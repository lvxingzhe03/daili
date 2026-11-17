import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';
import { ReEditAuditModal } from '../modals/ReEditAuditModal';
import {
  CheckCircle2,
  XCircle,
  Store,
  Search,
  X,
  Sliders,
  Users,
  Unlink,
  Clock,
  ChevronRight,
  RotateCcw
} from 'lucide-react';

export const MobileMySubmittedAuditsView: React.FC = () => {
  const { currentUser, unifiedAudits, auditUnifiedItem, accessibleSubAccounts } = useApp();

  // 1. 先分：本代理全部提交 / 仅我本人提交
  const [scopeMode, setScopeMode] = useState<'CHANNEL' | 'MINE_ONLY'>('CHANNEL');
  // 2. 状态筛选：待审 / 通过 / 驳回 / 全部
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  // 3. 中间四大板块：代理商入驻/注销审核 / 分润审核 / 门店入驻审核 / 解绑门店审核
  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  // 4. 搜索框
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);
  const [reEditAudit, setReEditAudit] = useState<UnifiedAuditItem | null>(null);

  const categoryMeta: Record<
    AuditCategory,
    {
      name: string;
      shortName: string;
      icon: React.ElementType;
      desc: string;
    }
  > = {
    AGENT_AUDIT: {
      name: '代理商入驻/注销审核',
      shortName: '1. 代理商入驻/注销审核',
      icon: Users,
      desc: '下级渠道代理准入与解绑注销',
    },
    SPLIT_AUDIT: {
      name: '分润审核',
      shortName: '2. 分润审核',
      icon: Sliders,
      desc: '到店/外卖/收银分账规则',
    },
    STORE_ONBOARD_AUDIT: {
      name: '门店入驻/绑定审核',
      shortName: '3. 门店入驻/绑定审核',
      icon: Store,
      desc: '门店入驻签约与未绑定门店归属绑定',
    },
    STORE_UNBIND_AUDIT: {
      name: '解绑门店审核',
      shortName: '4. 解绑门店审核',
      icon: Unlink,
      desc: '商户撤机解绑与硬件清退',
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

    const matched = unifiedAudits.filter(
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
    return matched.length > 0 ? matched : unifiedAudits;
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

  const getCategoryStats = (cat: AuditCategory) => {
    const list = myBaseAudits.filter(i => i.category === cat);
    return {
      total: list.length,
      pending: list.filter(i => i.status === 'pending').length,
      approved: list.filter(i => i.status === 'approved').length,
      rejected: list.filter(i => i.status === 'rejected').length,
    };
  };

  const currentStatusAllCategoriesCount = useMemo(() => {
    if (activeStatus === 'all') return myBaseAudits.length;
    return myBaseAudits.filter(i => i.status === activeStatus).length;
  }, [myBaseAudits, activeStatus]);

  const filteredAudits = useMemo(() => {
    return myBaseAudits.filter(item => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) {
        return false;
      }
      if (activeStatus !== 'all' && item.status !== activeStatus) {
        return false;
      }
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
    <div className="space-y-3 text-neutral-900">
      {/* ========================================================================= */}
      {/* 1. 顶部：先分「本代理全部提交 / 仅我本人提交」 + 「待审 / 通过 / 驳回 / 全部」 */}
      {/* ========================================================================= */}
      <div className="bg-white p-3.5 rounded-2xl border border-neutral-200/90 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-sm text-neutral-900 shrink-0">我提交的审核</h3>

          {/* 本代理全部提交 / 仅我本人提交 */}
          <div className="flex items-center bg-[#F4F4F5] p-0.5 rounded-xl text-[10px] shrink-0">
            <button
              type="button"
              onClick={() => setScopeMode('CHANNEL')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                scopeMode === 'CHANNEL'
                  ? 'bg-white text-neutral-900 shadow-2xs'
                  : 'text-neutral-500'
              }`}
            >
              本代理全部提交
            </button>
            <button
              type="button"
              onClick={() => setScopeMode('MINE_ONLY')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                scopeMode === 'MINE_ONLY'
                  ? 'bg-white text-neutral-900 shadow-2xs'
                  : 'text-neutral-500'
              }`}
            >
              仅我本人提交
            </button>
          </div>
        </div>

        {/* 待审 / 通过 / 驳回 / 全部 四个状态筛选 */}
        <div className="bg-[#F4F4F5] p-1 rounded-xl grid grid-cols-4 gap-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setActiveStatus('pending')}
            className={`py-1.5 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
              activeStatus === 'pending'
                ? 'bg-white text-neutral-900 shadow-2xs'
                : 'text-neutral-500'
            }`}
          >
            {totalPending > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-900 animate-pulse shrink-0" />
            )}
            <span className="truncate">待审({totalPending})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('approved')}
            className={`py-1.5 rounded-lg text-center transition-all truncate ${
              activeStatus === 'approved'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-neutral-500'
            }`}
          >
            通过({totalApproved})
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('rejected')}
            className={`py-1.5 rounded-lg text-center transition-all truncate ${
              activeStatus === 'rejected'
                ? 'bg-white text-red-600 shadow-2xs'
                : 'text-neutral-500'
            }`}
          >
            驳回({totalRejected})
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('all')}
            className={`py-1.5 rounded-lg text-center transition-all truncate ${
              activeStatus === 'all'
                ? 'bg-white text-neutral-900 shadow-2xs'
                : 'text-neutral-500'
            }`}
          >
            全部({totalAll})
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. 中间：四大板块卡片（代理商入驻/注销审核 / 分润审核 / 门店入驻审核 / 解绑门店审核） */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 gap-2">
        {(
          ['AGENT_AUDIT', 'SPLIT_AUDIT', 'STORE_ONBOARD_AUDIT', 'STORE_UNBIND_AUDIT'] as AuditCategory[]
        ).map(catKey => {
          const meta = categoryMeta[catKey];
          const Icon = meta.icon;
          const stats = getCategoryStats(catKey);
          const isSelected = activeCategory === catKey;

          return (
            <button
              key={catKey}
              type="button"
              onClick={() => setActiveCategory(isSelected ? 'ALL' : catKey)}
              className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#F4F4F5] border-neutral-900 ring-1 ring-neutral-900 shadow-2xs'
                  : 'bg-white border-neutral-200/90 hover:bg-[#F4F4F5]/60 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between w-full gap-1">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-neutral-900 text-white'
                      : 'bg-[#F4F4F5] text-neutral-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    activeStatus === 'pending' && stats.pending > 0
                      ? 'bg-neutral-900 text-white'
                      : activeStatus === 'rejected' && stats.rejected > 0
                      ? 'bg-red-50 text-red-600 border border-red-200'
                      : 'bg-[#F4F4F5] text-neutral-600'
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
              <div className="mt-2 w-full">
                <div className="text-xs font-bold text-neutral-900 truncate">{meta.shortName}</div>
                <p className="text-[10px] text-neutral-500 mt-0.5 truncate">{meta.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 3. 下方：「全部」按钮 + 搜索框 */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 bg-white p-2.5 rounded-2xl border border-neutral-200/90 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`px-3 py-1.5 rounded-xl font-bold shrink-0 text-xs transition-colors ${
            activeCategory === 'ALL'
              ? 'bg-neutral-900 text-white'
              : 'bg-[#F4F4F5] text-neutral-600'
          }`}
        >
          全部 ({currentStatusAllCategoriesCount})
        </button>

        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索代理商/门店名称和编号"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#F4F4F5] border border-transparent rounded-xl text-neutral-900 placeholder-neutral-400 focus:outline-hidden focus:bg-white focus:border-neutral-300"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. 列表数据（手机版适配卡片） */}
      {/* ========================================================================= */}
      <div className="space-y-2.5">
        {filteredAudits.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-neutral-200/90 text-center space-y-1.5">
            <Clock className="w-8 h-8 mx-auto text-neutral-300" />
            <div className="font-bold text-neutral-800 text-xs">暂无符合条件的审核事项</div>
            <p className="text-[11px] text-neutral-400">可切换上方状态或分类查看其他记录</p>
          </div>
        ) : (
          filteredAudits.map(item => {
            const meta = categoryMeta[item.category];
            const Icon = meta.icon;
            const isPending = item.status === 'pending';
            const categoryDisplayName =
              item.category === 'AGENT_AUDIT'
                ? item.dataPayload?.subType === 'AGENT_UNBIND'
                  ? '代理商解绑/注销审核'
                  : '代理商入驻与资质审核'
                : meta.name;
            const targetCode = String(
              item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId || ''
            );

            return (
              <div
                key={item.id}
                onClick={() => setSelectedAudit(item)}
                className="bg-white p-3.5 rounded-2xl border border-neutral-200/90 shadow-2xs space-y-2.5 hover:border-neutral-300 transition-colors cursor-pointer"
              >
                {/* Card Header: Category (single line) + Status */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#F4F4F5] text-neutral-800 border border-neutral-200/80 inline-flex items-center gap-1">
                    <Icon className="w-3 h-3 text-neutral-600" />
                    <span>{categoryDisplayName}</span>
                  </span>

                  {item.status === 'pending' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F4F5] text-neutral-800 border border-neutral-200 inline-flex items-center gap-1 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-900 animate-pulse" />
                      待审
                    </span>
                  )}
                  {item.status === 'approved' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      已通过
                    </span>
                  )}
                  {item.status === 'rejected' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 inline-flex items-center gap-1 shrink-0">
                      <XCircle className="w-3 h-3 text-red-600" />
                      驳回
                    </span>
                  )}
                </div>

                {/* Title & ID */}
                <div>
                  <div className="font-bold text-neutral-900 text-xs leading-snug break-words">
                    {item.title}
                  </div>
                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] text-neutral-400 font-mono mt-0.5">
                    <span>ID: {item.id}</span>
                    <span>·</span>
                    <span>{item.createdAt}</span>
                  </div>
                </div>

                {/* Target Info Box */}
                <div className="p-2.5 bg-[#F4F4F5]/80 rounded-xl text-[11px] text-neutral-600 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-neutral-400 shrink-0">审核对象</span>
                    <div className="flex items-center flex-wrap justify-end gap-1 min-w-0 text-right">
                      <strong className="text-neutral-900 break-words">{item.targetName}</strong>
                      {targetCode && (
                        <span className="px-1.5 py-0.2 rounded bg-white text-neutral-600 border border-neutral-200/80 font-mono text-[9px] font-bold shrink-0">
                          {targetCode}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.category !== 'SPLIT_AUDIT' && item.targetDetail && (
                    <div className="text-neutral-500 text-[10px] line-clamp-2 pt-0.5">
                      {item.targetDetail}
                    </div>
                  )}
                </div>

                {/* Audit Comment if audited */}
                {!isPending && item.auditComment && (
                  <div className="text-[11px] text-neutral-600 pt-1 border-t border-neutral-100">
                    <span className="font-semibold text-neutral-800">
                      {item.status === 'approved' ? '批复：' : '驳回：'}
                    </span>
                    <span className={item.status === 'rejected' ? 'text-red-600' : 'text-neutral-600'}>
                      {item.auditComment}
                    </span>
                  </div>
                )}

                {/* Card Footer: Applicant + View Details & Re-edit */}
                <div className="flex items-center justify-between pt-1 border-t border-neutral-100 text-[10px] text-neutral-500">
                  <span className="truncate">
                    提交代理: <strong className="text-neutral-800">{item.applicantName}</strong>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.status === 'rejected' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setReEditAudit(item);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors shadow-xs active:scale-95"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>重新提交</span>
                      </button>
                    )}
                    <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg bg-[#F4F4F5] text-neutral-800 font-bold shrink-0">
                      <span>查看详情</span>
                      <ChevronRight className="w-3 h-3 text-neutral-500" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })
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

      {/* Re-edit & Resubmit Modal for Rejected Items */}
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
