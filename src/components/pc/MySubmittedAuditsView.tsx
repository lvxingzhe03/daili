import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';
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
  ChevronRight,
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

  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('all');
  const [scopeMode, setScopeMode] = useState<'CHANNEL' | 'MINE_ONLY'>('CHANNEL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);

  // Minimalist monochrome category metadata (GPT Settings aesthetic)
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
      name: '代理商审核',
      shortName: '代理商',
      icon: Users,
      desc: '下级渠道代理开设、资质申报与准入审核',
    },
    SPLIT_AUDIT: {
      name: '分润审核',
      shortName: '分润规则',
      icon: Sliders,
      desc: '门店到店、外卖、收银业务分账规则变更审核',
    },
    STORE_ONBOARD_AUDIT: {
      name: '门店入驻审核',
      shortName: '门店入驻',
      icon: Store,
      desc: '实体商户门店签约进件、营业执照及账号审核',
    },
    STORE_UNBIND_AUDIT: {
      name: '解绑门店审核',
      shortName: '门店解绑',
      icon: Unlink,
      desc: '商户撤机解绑、未结资金清算与硬件回收审核',
    },
  };

  const statusLabels: Record<'pending' | 'approved' | 'rejected' | 'all', string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回',
    all: '全部状态',
  };

  // Base list of audits belonging to current user / their channel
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

  const getCategoryStats = (cat: AuditCategory) => {
    const list = myBaseAudits.filter(i => i.category === cat);
    return {
      total: list.length,
      pending: list.filter(i => i.status === 'pending').length,
      approved: list.filter(i => i.status === 'approved').length,
      rejected: list.filter(i => i.status === 'rejected').length,
    };
  };

  // Filtered audit items driven directly by the 4 category cards & their status buttons + search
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

  const isFiltered = activeCategory !== 'ALL' || activeStatus !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 space-y-6 text-neutral-900 shadow-2xs">
      {/* Minimalist Top Title Row (GPT Settings style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">我提交的审核</h2>
          <p className="text-xs text-neutral-500 mt-1">
            点选上方四大审核板块及其状态（待审 / 通过 / 驳回 / 全部）筛选工单记录
          </p>
        </div>

        {/* Scope Mode Segmented Pill (Minimalist Gray/White) */}
        <div className="flex items-center bg-[#EFEFEF] p-1 rounded-full self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setScopeMode('CHANNEL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              scopeMode === 'CHANNEL'
                ? 'bg-white text-neutral-900 font-semibold shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            本机构及下属提交
          </button>
          <button
            type="button"
            onClick={() => setScopeMode('MINE_ONLY')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              scopeMode === 'MINE_ONLY'
                ? 'bg-white text-neutral-900 font-semibold shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            仅我本人提交
          </button>
        </div>
      </div>

      {/* Section 1: 4 Major Audit Category Cards with Integrated Status Selectors */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-neutral-500">审核分类与状态</span>
          {activeCategory !== 'ALL' && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('ALL');
                setActiveStatus('all');
              }}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>显示全部板块 ({myBaseAudits.length})</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
                onClick={() => {
                  if (isSelected && activeStatus === 'all') {
                    setActiveCategory('ALL');
                  } else {
                    setActiveCategory(catKey);
                    setActiveStatus('all');
                  }
                }}
                className={`p-4 rounded-2xl transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#F4F4F5] ring-1.5 ring-neutral-900 shadow-2xs'
                    : 'bg-[#F4F4F5]/80 hover:bg-[#EFEFEF]/90 border border-transparent'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'bg-white text-neutral-700 shadow-2xs'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {stats.pending > 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white text-neutral-900 border border-neutral-200/80 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          {stats.pending} 待审
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/80 text-neutral-500">
                          共 {stats.total} 单
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <h3 className="font-bold text-neutral-900 text-sm">{meta.name}</h3>
                    <span className="text-xs font-mono text-neutral-500">共 {stats.total} 单</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1 line-clamp-1">{meta.desc}</p>
                </div>

                {/* 4 Status Filter Pills inside each Category Card */}
                <div
                  className="grid grid-cols-4 gap-1.5 mt-3.5 pt-3 border-t border-neutral-200/70 text-[11px]"
                  onClick={e => e.stopPropagation()}
                >
                  {(
                    [
                      { key: 'pending', label: '待审', count: stats.pending },
                      { key: 'approved', label: '通过', count: stats.approved },
                      { key: 'rejected', label: '驳回', count: stats.rejected },
                      { key: 'all', label: '全部', count: stats.total },
                    ] as const
                  ).map(st => {
                    const isBtnActive = isSelected && activeStatus === st.key;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => {
                          if (isSelected && activeStatus === st.key && st.key !== 'all') {
                            setActiveStatus('all');
                          } else {
                            setActiveCategory(catKey);
                            setActiveStatus(st.key);
                          }
                        }}
                        className={`py-1.5 rounded-xl text-center font-medium transition-all cursor-pointer ${
                          isBtnActive
                            ? 'bg-neutral-900 text-white font-semibold shadow-2xs'
                            : 'bg-white/90 text-neutral-600 hover:bg-white hover:text-neutral-900'
                        }`}
                      >
                        {st.label} {st.count}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Streamlined Search Bar & Current Filter Summary (No Duplicate Category/Status Tabs) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-neutral-500">工单列表</span>
          <span className="px-2.5 py-1 rounded-full bg-[#F4F4F5] text-neutral-800 text-xs font-medium">
            {activeCategory === 'ALL' ? '全部四大板块' : categoryMeta[activeCategory].name}
            {' · '}
            {statusLabels[activeStatus]}
            {' '}
            <span className="font-mono text-neutral-500">({filteredAudits.length})</span>
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('ALL');
                setActiveStatus('all');
                setSearchQuery('');
              }}
              className="px-2.5 py-1 rounded-full text-xs text-neutral-500 hover:text-neutral-900 hover:bg-[#F4F4F5] transition-colors cursor-pointer"
            >
              清除筛选
            </button>
          )}
        </div>

        {/* Minimalist Gray Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索代理商/门店名称、编号或事项..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs bg-[#F4F4F5] hover:bg-[#EFEFEF] focus:bg-white border border-transparent focus:border-neutral-300 rounded-2xl text-neutral-900 placeholder-neutral-400 focus:outline-none transition-all"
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

      {/* Section 3: Minimalist GPT-style Gray Cards List */}
      <div className="space-y-2.5">
        {filteredAudits.length === 0 ? (
          <div className="bg-[#F4F4F5]/70 p-12 rounded-2xl text-center space-y-2">
            <Clock className="w-8 h-8 mx-auto text-neutral-400" />
            <div className="font-semibold text-neutral-800 text-sm">当前筛选条件下暂无审核记录</div>
            <p className="text-xs text-neutral-500">
              您可以点击上方其它审核板块或状态按钮切换查看
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('ALL');
                  setActiveStatus('all');
                  setSearchQuery('');
                }}
                className="mt-2 px-4 py-1.5 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-medium rounded-full border border-neutral-200/80 transition-colors cursor-pointer shadow-2xs"
              >
                查看全部记录
              </button>
            )}
          </div>
        ) : (
          filteredAudits.map(item => {
            const meta = categoryMeta[item.category];
            const Icon = meta.icon;
            const isPending = item.status === 'pending';
            const targetCode =
              item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId;

            return (
              <div
                key={item.id}
                onClick={() => setSelectedAudit(item)}
                className="bg-[#F4F4F5]/80 hover:bg-[#EFEFEF] rounded-2xl p-4 transition-colors cursor-pointer"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Content */}
                  <div className="space-y-2.5 flex-1 min-w-0">
                    {/* Top Row: Category, Title, Status */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-white text-neutral-700 flex items-center gap-1.5 shadow-2xs">
                        <Icon className="w-3.5 h-3.5 text-neutral-500" />
                        {meta.name}
                      </span>

                      <span className="font-bold text-neutral-900 text-sm">{item.title}</span>

                      {item.tag && (
                        <span className="px-2 py-0.5 rounded-md bg-neutral-200/70 text-neutral-600 font-medium text-[11px]">
                          {item.tag}
                        </span>
                      )}

                      {/* Restrained Status Pill */}
                      {item.status === 'pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white text-neutral-800 flex items-center gap-1.5 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          待审核
                        </span>
                      )}
                      {item.status === 'approved' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white text-neutral-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-neutral-500" />
                          已通过
                        </span>
                      )}
                      {item.status === 'rejected' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white text-red-600 flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-red-500" />
                          已驳回
                        </span>
                      )}
                    </div>

                    {/* Middle Metadata Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 pt-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-neutral-400">审核对象</span>
                        <span className="font-semibold text-neutral-900">{item.targetName}</span>
                        {targetCode && (
                          <span className="px-2 py-0.2 rounded-md bg-white text-neutral-500 font-mono text-[11px]">
                            {targetCode}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                        <span>提交人: {item.applicantName}</span>
                        <span>·</span>
                        <span className="font-mono">{item.createdAt}</span>
                      </div>
                    </div>

                    {item.category !== 'SPLIT_AUDIT' && item.targetDetail && (
                      <div className="text-xs text-neutral-500 leading-relaxed">
                        {item.targetDetail}
                      </div>
                    )}

                    {item.category === 'STORE_ONBOARD_AUDIT' && item.dataPayload?.loginUsername && (
                      <div className="text-[11px] text-neutral-600">
                        门店后台登录名：<span className="font-mono font-semibold text-neutral-800">{item.dataPayload.loginUsername}</span>
                      </div>
                    )}

                    {/* Audit Feedback if already audited */}
                    {!isPending && item.auditComment && (
                      <div className="pt-2 border-t border-neutral-200/80 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-neutral-600">
                        <div>
                          <span className="font-semibold text-neutral-800">
                            {item.status === 'approved' ? '审批批复：' : '驳回说明：'}
                          </span>
                          <span className={item.status === 'rejected' ? 'text-red-600' : 'text-neutral-600'}>
                            {item.auditComment}
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-400 font-mono shrink-0">
                          {item.auditorName || '平台风控中心'} · {item.auditedAt}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right Minimalist Action */}
                  <div className="flex items-center justify-end shrink-0">
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-neutral-700 hover:text-neutral-900 text-xs font-medium shadow-2xs transition-colors">
                      <span>查看详情</span>
                      <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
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
        />
      )}
    </div>
  );
};
