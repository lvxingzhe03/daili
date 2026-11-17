import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Store,
  Search,
  X,
  Sliders,
  Users,
  Unlink,
  Eye
} from 'lucide-react';

export const MobilePlatformAuditView: React.FC = () => {
  const { currentUser, unifiedAudits, auditUnifiedItem } = useApp();

  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);
  const [auditComment, setAuditComment] = useState('经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。');
  const [actionSuccessToast, setActionSuccessToast] = useState<string | null>(null);

  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Category metadata definitions
  const categoryMeta: Record<
    AuditCategory,
    {
      name: string;
      shortName: string;
      icon: React.ElementType;
      color: string;
      bg: string;
      badgeClass: string;
      borderClass: string;
      desc: string;
    }
  > = {
    AGENT_AUDIT: {
      name: '代理商入驻/注销审核',
      shortName: '代理商入驻/注销审核',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
      borderClass: 'border-blue-200',
      desc: '下级渠道代理入驻准入与代理商解绑注销',
    },
    SPLIT_AUDIT: {
      name: '分润审核',
      shortName: '分润规则',
      icon: Sliders,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      borderClass: 'border-amber-200',
      desc: '到店/外卖/收银三大业务分账规则变更',
    },
    STORE_ONBOARD_AUDIT: {
      name: '门店入驻/绑定审核',
      shortName: '门店入驻/绑定',
      icon: Store,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      borderClass: 'border-emerald-200',
      desc: '门店入驻签约与未绑定门店归属绑定',
    },
    STORE_UNBIND_AUDIT: {
      name: '解绑门店审核',
      shortName: '门店解绑',
      icon: Unlink,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
      borderClass: 'border-rose-200',
      desc: '商户撤机解绑、未结资金清算与硬件解绑',
    },
  };

  // Counts
  const totalCount = unifiedAudits.length;
  const totalPending = unifiedAudits.filter(i => i.status === 'pending').length;
  const totalApproved = unifiedAudits.filter(i => i.status === 'approved').length;
  const totalRejected = unifiedAudits.filter(i => i.status === 'rejected').length;

  const getCategoryPendingCount = (cat: AuditCategory) =>
    unifiedAudits.filter(i => i.category === cat && i.status === 'pending').length;

  // Filter items
  const filteredAudits = useMemo(() => {
    return unifiedAudits.filter(item => {
      // 1. Category filter
      if (activeCategory !== 'ALL' && item.category !== activeCategory) {
        return false;
      }
      // 2. Status filter
      if (activeStatus !== 'all' && item.status !== activeStatus) {
        return false;
      }
      // 3. Search query (搜索代理商/门店名称和编号)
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
  }, [unifiedAudits, activeCategory, activeStatus, searchQuery]);

  const handleAuditAction = (itemId: string, approved: boolean, comment?: string) => {
    const finalComment = comment || auditComment;
    auditUnifiedItem(itemId, approved, finalComment);
    setSelectedAudit(null);
    setActionSuccessToast(approved ? '✅ 审核已通过并下发生效！' : '🛑 审核已驳回并通知申请人');
    setTimeout(() => {
      setActionSuccessToast(null);
    }, 2600);
  };

  const openAuditModal = (item: UnifiedAuditItem) => {
    setSelectedAudit(item);
    if (item.status === 'pending') {
      setAuditComment('经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。');
    }
  };

  return (
    <div className="space-y-3">
      {/* Toast notification */}
      {actionSuccessToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white px-4 py-2 rounded-xl text-xs shadow-lg backdrop-blur-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <span>{actionSuccessToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white p-3.5 rounded-2xl shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">平台风控审核中心</h3>
              <p className="text-[10px] text-orange-100 mt-0.5">四大业务线合规审批与银盛清算准入</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white backdrop-blur-xs">
            待审: {totalPending} 单
          </span>
        </div>

        {/* 4 Category Quick Summary Grid */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {(['AGENT_AUDIT', 'SPLIT_AUDIT', 'STORE_ONBOARD_AUDIT', 'STORE_UNBIND_AUDIT'] as AuditCategory[]).map(catKey => {
            const meta = categoryMeta[catKey];
            const Icon = meta.icon;
            const pendingCnt = getCategoryPendingCount(catKey);
            const isSelected = activeCategory === catKey;

            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveCategory(isSelected ? 'ALL' : catKey)}
                className={`p-2 rounded-xl text-left transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-white text-orange-600 shadow-xs'
                    : 'bg-white/10 hover:bg-white/15 text-white'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-orange-600' : 'text-orange-200'}`} />
                  <span className="text-[11px] font-bold truncate">{meta.shortName}</span>
                </div>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                    isSelected
                      ? pendingCnt > 0 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'
                      : pendingCnt > 0 ? 'bg-white/25 text-white' : 'bg-black/10 text-white/70'
                  }`}
                >
                  {pendingCnt > 0 ? `${pendingCnt}待审` : '已结'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Filter Segmented Bar (全部 / 待风控审批 / 已通过 / 已驳回) */}
      <div className="bg-gray-100 p-1 rounded-xl grid grid-cols-4 gap-1 text-[11px] font-bold">
        <button
          type="button"
          onClick={() => setActiveStatus('all')}
          className={`py-1.5 rounded-lg text-center transition-all ${
            activeStatus === 'all'
              ? 'bg-white text-gray-900 shadow-2xs'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          全部 ({totalCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveStatus('pending')}
          className={`py-1.5 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
            activeStatus === 'pending'
              ? 'bg-white text-orange-600 shadow-2xs font-extrabold'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          {totalPending > 0 && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
          <span>待审批({totalPending})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveStatus('approved')}
          className={`py-1.5 rounded-lg text-center transition-all ${
            activeStatus === 'approved'
              ? 'bg-white text-emerald-700 shadow-2xs font-extrabold'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          已通过({totalApproved})
        </button>
        <button
          type="button"
          onClick={() => setActiveStatus('rejected')}
          className={`py-1.5 rounded-lg text-center transition-all ${
            activeStatus === 'rejected'
              ? 'bg-white text-red-700 shadow-2xs font-extrabold'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          已驳回({totalRejected})
        </button>
      </div>

      {/* 全部大类 + 右侧加长搜索框 */}
      <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-gray-200">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`px-3 py-1.5 rounded-lg font-bold shrink-0 text-xs transition-colors ${
            activeCategory === 'ALL'
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          全部大类 ({totalCount})
        </button>

        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索代理商/门店名称和编号"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-orange-500 placeholder-gray-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Audits List */}
      <div className="space-y-2.5">
        {filteredAudits.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400" />
            <div className="font-bold text-gray-800 text-xs">暂无符合条件的审核事项</div>
            <p className="text-[11px] text-gray-400">
              当前状态与类别下没有待办工单，所有风控审核均已完成
            </p>
            {(activeCategory !== 'ALL' || activeStatus !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('ALL');
                  setActiveStatus('all');
                  setSearchQuery('');
                }}
                className="mt-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold rounded-lg transition-colors inline-block"
              >
                重置筛选条件
              </button>
            )}
          </div>
        ) : (
          filteredAudits.map(item => {
            const meta = categoryMeta[item.category];
            const Icon = meta.icon;
            const isPending = item.status === 'pending';
            const isUnbind = item.category === 'AGENT_AUDIT' && item.dataPayload?.subType === 'AGENT_UNBIND';
            const categoryDisplayName =
              item.category === 'AGENT_AUDIT'
                ? isUnbind
                  ? '代理商解绑/注销审核'
                  : '代理商入驻与资质审核'
                : meta.name;
            const categoryBadgeClass = isUnbind
              ? 'bg-rose-100 text-rose-800 border-rose-200'
              : meta.badgeClass;
            const targetCode = String(
              item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId || ''
            );
            const auditorDisplay = item.auditorName
              ? `${item.auditorName} (${currentUser.username || 'admin_hq'})`
              : `${currentUser.name} (${currentUser.username || 'admin_hq'})`;

            return (
              <div
                key={item.id}
                onClick={() => openAuditModal(item)}
                className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2 hover:border-orange-200 transition-colors cursor-pointer"
              >
                {/* Header: Category Badge (single line) + Status Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 ${categoryBadgeClass}`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{categoryDisplayName}</span>
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 whitespace-nowrap flex items-center gap-1 ${
                      item.status === 'pending'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : item.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-600 border border-rose-200'
                    }`}
                  >
                    {item.status === 'pending' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                    {item.status === 'pending' ? '待风控审批' : item.status === 'approved' ? '审核通过' : '已驳回'}
                  </span>
                </div>

                {/* Title & Tag (Removed 工单 ID) */}
                <div>
                  <div className="font-bold text-gray-900 text-xs leading-snug break-words">
                    {item.title}
                  </div>
                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] text-gray-400 font-mono mt-0.5">
                    <span>{item.createdAt}</span>
                    {item.tag && (
                      <>
                        <span>•</span>
                        <span className="text-orange-600 font-bold font-sans">{item.tag}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Target & Applicant Card */}
                <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] text-gray-600 space-y-1.5 border border-slate-100">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-gray-400 shrink-0">申请对象:</span>
                    <div className="flex items-center flex-wrap justify-end gap-1 min-w-0 text-right">
                      <strong className="text-gray-900 break-words">{item.targetName}</strong>
                      {targetCode && (
                        <span className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200/70 font-mono text-[9px] font-bold shrink-0">
                          {targetCode}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.category !== 'SPLIT_AUDIT' && item.targetDetail && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-gray-400 shrink-0">申请事项:</span>
                      <span className="text-gray-700 text-right break-words line-clamp-2">{item.targetDetail}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/50 text-[10px]">
                    <span className="text-gray-400 shrink-0">归属代理:</span>
                    <span className="text-gray-800 font-medium text-right break-words">
                      {item.applicantName} ({item.applicantRole})
                    </span>
                  </div>
                </div>

                {/* Already Audited Feedback Snippet */}
                {!isPending && item.auditComment && (
                  <div
                    className={`p-2 rounded-xl text-[10px] space-y-0.5 ${
                      item.status === 'approved' ? 'bg-emerald-50/70 text-emerald-800' : 'bg-rose-50/70 text-rose-800'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between gap-1 flex-wrap">
                      <span>{item.status === 'approved' ? '已核准决议' : '驳回原因'}:</span>
                      <span className="text-gray-500 font-mono text-[9px]">
                        审核人：{auditorDisplay} · {item.auditedAt}
                      </span>
                    </div>
                    <div className="line-clamp-2 break-words">{item.auditComment}</div>
                  </div>
                )}

                {/* Action Buttons */}
                <div
                  className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openAuditModal(item)}
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold transition-all flex items-center gap-1 active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5 text-gray-500" />
                    <span>查看明细</span>
                  </button>

                  {isPending && isHQ && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAudit(item);
                          setAuditComment('经审核不符合平台资质准则，材料缺漏或分润比例超限，予以驳回。');
                        }}
                        className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg text-xs active:scale-95 transition-all whitespace-nowrap"
                      >
                        驳回
                      </button>
                      <button
                        type="button"
                        onClick={() => openAuditModal(item)}
                        className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg text-xs active:scale-95 transition-all whitespace-nowrap shadow-2xs flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>审核审批</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upgraded 4-Category Audit Detail Modal */}
      {selectedAudit && (
        <AuditDetailModal
          audit={selectedAudit}
          onClose={() => setSelectedAudit(null)}
          onApprove={(auditId, note) => handleAuditAction(auditId, true, note)}
          onReject={(auditId, note) => handleAuditAction(auditId, false, note)}
        />
      )}
    </div>
  );
};
