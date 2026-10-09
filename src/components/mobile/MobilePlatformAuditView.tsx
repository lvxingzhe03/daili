import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Store,
  Search,
  Check,
  X,
  Sliders,
  Users,
  Unlink,
  Eye,
  Filter,
  Info,
  Calendar,
  User,
  ArrowRight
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
      name: '代理商审核',
      shortName: '代理商',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
      borderClass: 'border-blue-200',
      desc: '下级渠道代理开设、资质申报与银盛准入',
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
      name: '门店入驻审核',
      shortName: '门店入驻',
      icon: Store,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      borderClass: 'border-emerald-200',
      desc: '实体餐饮签约进件、执照及音箱配发',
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

  const getCategoryTotalCount = (cat: AuditCategory) =>
    unifiedAudits.filter(i => i.category === cat).length;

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
      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.targetName?.toLowerCase().includes(q);
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchApplicant = item.applicantName?.toLowerCase().includes(q);
        const matchDetail = item.targetDetail?.toLowerCase().includes(q);
        const matchId = item.id?.toLowerCase().includes(q);
        if (!matchName && !matchTitle && !matchApplicant && !matchDetail && !matchId) {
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

      {/* Category Pills Slider */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`px-2.5 py-1 rounded-lg font-bold shrink-0 text-[11px] transition-colors ${
            activeCategory === 'ALL'
              ? 'bg-gray-900 text-white'
              : 'bg-white border border-gray-200 text-gray-600'
          }`}
        >
          全部类别 ({totalCount})
        </button>
        {(['AGENT_AUDIT', 'SPLIT_AUDIT', 'STORE_ONBOARD_AUDIT', 'STORE_UNBIND_AUDIT'] as AuditCategory[]).map(catKey => {
          const meta = categoryMeta[catKey];
          const Icon = meta.icon;
          const isSelected = activeCategory === catKey;
          const pendingCnt = getCategoryPendingCount(catKey);

          return (
            <button
              key={catKey}
              type="button"
              onClick={() => setActiveCategory(catKey)}
              className={`px-2.5 py-1 rounded-lg font-bold shrink-0 text-[11px] transition-colors flex items-center gap-1 border ${
                isSelected
                  ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                  : 'bg-white border-gray-200 text-gray-600'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{meta.name}</span>
              {pendingCnt > 0 && (
                <span className={`px-1 py-0.2 rounded-full text-[9px] ${isSelected ? 'bg-white/30 text-white' : 'bg-amber-100 text-amber-800'}`}>
                  {pendingCnt}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="搜索申请对象、事项、申请人或编号..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-8 pr-7 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500 placeholder-gray-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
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

            return (
              <div
                key={item.id}
                className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2 hover:border-orange-200 transition-colors"
              >
                {/* Header: Category Badge + Status Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 ${meta.badgeClass}`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{meta.name}</span>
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

                {/* Title & Tag */}
                <div>
                  <div className="font-bold text-gray-900 text-xs leading-snug">
                    {item.title}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono mt-0.5">
                    <span>ID: {item.id}</span>
                    <span>•</span>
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
                <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] text-gray-600 space-y-1 border border-slate-100">
                  <div className="flex items-start justify-between gap-1">
                    <span className="text-gray-400 shrink-0">申请对象:</span>
                    <strong className="text-gray-900 text-right truncate">{item.targetName}</strong>
                  </div>
                  <div className="flex items-start justify-between gap-1">
                    <span className="text-gray-400 shrink-0">申请事项:</span>
                    <span className="text-gray-700 text-right line-clamp-2">{item.targetDetail}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/50 text-[10px]">
                    <span className="text-gray-400">申请人 / 机构:</span>
                    <span className="text-gray-800 font-medium">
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
                    <div className="font-bold flex items-center justify-between">
                      <span>{item.status === 'approved' ? '已核准决议' : '驳回原因'}:</span>
                      <span className="text-gray-400 font-mono text-[9px]">
                        {item.auditedAt} · {item.auditorName || '平台总监'}
                      </span>
                    </div>
                    <div className="line-clamp-2">{item.auditComment}</div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => openAuditModal(item)}
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold transition-all flex items-center gap-1 active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5 text-gray-500" />
                    <span>查看明细</span>
                  </button>

                  {isPending && (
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

      {/* Audit Detail & Approval Sheet / Modal */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-2xs animate-in fade-in p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gray-200 w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95">
            {/* Modal Header */}
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-600 flex items-center justify-center text-white shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white leading-tight">
                    风控审核办理 · {categoryMeta[selectedAudit.category].name}
                  </h4>
                  <p className="text-[10px] text-slate-300 font-mono mt-0.5">
                    单号: {selectedAudit.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-4 space-y-3 overflow-y-auto text-xs flex-1">
              {/* Target & Title Summary */}
              <div className="p-3 bg-slate-50 rounded-xl border border-gray-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-gray-900 text-xs">
                    {selectedAudit.title}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      categoryMeta[selectedAudit.category].badgeClass
                    }`}
                  >
                    {categoryMeta[selectedAudit.category].name}
                  </span>
                </div>

                <div className="text-gray-600 leading-relaxed text-[11px] bg-white p-2 rounded-lg border border-slate-100">
                  {selectedAudit.targetDetail}
                </div>

                <div className="pt-2 border-t border-gray-200/60 grid grid-cols-2 gap-1.5 text-[10px] text-gray-500">
                  <div>
                    申请人: <strong className="text-gray-800">{selectedAudit.applicantName}</strong>
                  </div>
                  <div>
                    角色: <strong className="text-gray-800">{selectedAudit.applicantRole}</strong>
                  </div>
                  <div>
                    目标对象: <strong className="text-gray-800">{selectedAudit.targetName}</strong>
                  </div>
                  <div>
                    提交时间: <span className="font-mono">{selectedAudit.createdAt}</span>
                  </div>
                </div>
              </div>

              {/* Specific Data Payload Display */}
              {selectedAudit.dataPayload && (
                <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-200 space-y-2">
                  <h5 className="font-bold text-orange-950 text-xs flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-orange-600" />
                    <span>审核申报明细与资质参数</span>
                  </h5>
                  <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                    {Object.entries(selectedAudit.dataPayload).map(([k, v]) => (
                      <div key={k} className="p-2 bg-white rounded-lg border border-orange-100 flex items-center justify-between gap-2">
                        <span className="text-gray-400 text-[10px] shrink-0">{k}:</span>
                        <strong className="text-gray-800 text-right truncate">{String(v)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Already Audited Feedback */}
              {selectedAudit.status !== 'pending' && (
                <div
                  className={`p-3 rounded-xl border ${
                    selectedAudit.status === 'approved'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold mb-1 text-xs">
                    {selectedAudit.status === 'approved' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                    <span>
                      {selectedAudit.status === 'approved' ? '审核通过决议' : '审核驳回说明'}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed mb-1">{selectedAudit.auditComment}</p>
                  <div className="text-[10px] text-gray-500 font-mono text-right">
                    {selectedAudit.auditedAt} · 审核人: {selectedAudit.auditorName || '平台总监'}
                  </div>
                </div>
              )}

              {/* Pending Approval Controls */}
              {selectedAudit.status === 'pending' && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-gray-800 text-xs">
                      风控审核意见与批复说明：
                    </label>
                    <span className="text-[10px] text-gray-400">快速填入模板</span>
                  </div>

                  {/* Preset quick buttons */}
                  <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                    <button
                      type="button"
                      onClick={() =>
                        setAuditComment(
                          '经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。'
                        )
                      }
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] whitespace-nowrap active:scale-95"
                    >
                      ✓ 资质完备准予通过
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAuditComment(
                          '申报材料缺少关键资质（食品经营许可证/营业执照清晰件），请补正后重新提交。'
                        )
                      }
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] whitespace-nowrap active:scale-95"
                    >
                      ✗ 资料缺漏驳回
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAuditComment(
                          '分润比例测算超出平台安全红线，请重新调整各业务分成费率后再报审。'
                        )
                      }
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] whitespace-nowrap active:scale-95"
                    >
                      ✗ 分润超限驳回
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={auditComment}
                    onChange={e => setAuditComment(e.target.value)}
                    placeholder="请输入审核批语或驳回原因..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                  <div className="text-[10px] text-gray-400 leading-tight">
                    审批结果将实时推送至申请人工作台，并在银盛商户分账中心同步生效。
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-3 border-t border-gray-200 bg-slate-50 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
              >
                关闭
              </button>

              {selectedAudit.status === 'pending' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAuditAction(selectedAudit.id, false)}
                    className="px-3 py-1.5 text-xs font-bold text-red-700 bg-red-100 hover:bg-red-200 rounded-xl transition-colors flex items-center gap-1 active:scale-95"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>驳回申请</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAuditAction(selectedAudit.id, true)}
                    className="px-3.5 py-1.5 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors flex items-center gap-1 active:scale-95"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>通过审核并下发</span>
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-gray-500">工单已办结归档</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
