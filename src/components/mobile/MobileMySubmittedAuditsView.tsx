import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';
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

  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('all');
  const [scopeMode, setScopeMode] = useState<'CHANNEL' | 'MINE_ONLY'>('CHANNEL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);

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
      shortName: '代理商审核',
      icon: Users,
      desc: '下级渠道代理开设与资质申报',
    },
    SPLIT_AUDIT: {
      name: '分润审核',
      shortName: '分润审核',
      icon: Sliders,
      desc: '到店/外卖/收银分账规则变更',
    },
    STORE_ONBOARD_AUDIT: {
      name: '门店入驻审核',
      shortName: '门店入驻审核',
      icon: Store,
      desc: '实体商户门店签约入驻申报',
    },
    STORE_UNBIND_AUDIT: {
      name: '解绑门店审核',
      shortName: '解绑门店审核',
      icon: Unlink,
      desc: '商户撤机解绑与硬件回收申请',
    },
  };

  const statusLabels: Record<'pending' | 'approved' | 'rejected' | 'all', string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回',
    all: '全部状态',
  };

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

  const getCategoryStats = (cat: AuditCategory) => {
    const list = myBaseAudits.filter(i => i.category === cat);
    return {
      total: list.length,
      pending: list.filter(i => i.status === 'pending').length,
      approved: list.filter(i => i.status === 'approved').length,
      rejected: list.filter(i => i.status === 'rejected').length,
    };
  };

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
        const matchDetail = item.targetDetail?.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchTitle && !matchDetail) {
          return false;
        }
      }
      return true;
    });
  }, [myBaseAudits, activeCategory, activeStatus, searchQuery]);

  const isFiltered = activeCategory !== 'ALL' || activeStatus !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="bg-white rounded-3xl p-3.5 space-y-3.5 border border-neutral-200/80 text-neutral-900">
      {/* Minimalist Header & Scope Switch */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-100">
        <div>
          <h3 className="font-bold text-sm text-neutral-900">我提交的审核</h3>
          <p className="text-[10px] text-neutral-500 mt-0.5">点选板块及状态筛选工单</p>
        </div>

        <div className="flex items-center bg-[#EFEFEF] p-0.5 rounded-full text-[10px]">
          <button
            type="button"
            onClick={() => setScopeMode('CHANNEL')}
            className={`px-2.5 py-1 rounded-full font-medium transition-all ${
              scopeMode === 'CHANNEL'
                ? 'bg-white text-neutral-900 font-semibold shadow-2xs'
                : 'text-neutral-500'
            }`}
          >
            本机构及下属
          </button>
          <button
            type="button"
            onClick={() => setScopeMode('MINE_ONLY')}
            className={`px-2.5 py-1 rounded-full font-medium transition-all ${
              scopeMode === 'MINE_ONLY'
                ? 'bg-white text-neutral-900 font-semibold shadow-2xs'
                : 'text-neutral-500'
            }`}
          >
            仅我本人
          </button>
        </div>
      </div>

      {/* 4 Category Cards with Built-in Status Buttons (待审 / 通过 / 驳回 / 全部) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-neutral-500">四大审核板块</span>
          {activeCategory !== 'ALL' && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('ALL');
                setActiveStatus('all');
              }}
              className="text-neutral-500 hover:text-neutral-900 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>显示全部 ({myBaseAudits.length})</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2">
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
                className={`p-3 rounded-2xl transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#F4F4F5] ring-1.5 ring-neutral-900'
                    : 'bg-[#F4F4F5]/80 hover:bg-[#EFEFEF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-neutral-900 truncate">{meta.name}</div>
                      <div className="text-[10px] text-neutral-500 truncate">{meta.desc}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                    共 {stats.total} 单
                  </span>
                </div>

                {/* Built-in 4 Status Buttons */}
                <div
                  className="grid grid-cols-4 gap-1 mt-2.5 pt-2 border-t border-neutral-200/70 text-[10px]"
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
                        className={`py-1 rounded-lg text-center font-medium transition-all ${
                          isBtnActive
                            ? 'bg-neutral-900 text-white font-semibold'
                            : 'bg-white/90 text-neutral-600'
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

      {/* Streamlined Filter Status & Search Box (No Duplicate Status/Category Buttons) */}
      <div className="space-y-2 pt-0.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="px-2.5 py-0.5 rounded-full bg-[#F4F4F5] text-neutral-700 font-medium">
            {activeCategory === 'ALL' ? '全部四大板块' : categoryMeta[activeCategory].name} ·{' '}
            {statusLabels[activeStatus]} ({filteredAudits.length})
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('ALL');
                setActiveStatus('all');
                setSearchQuery('');
              }}
              className="text-neutral-500 hover:text-neutral-900"
            >
              清除筛选
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索代理商/门店名称、编号或事项..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-2 text-xs bg-[#F4F4F5] rounded-2xl text-neutral-900 placeholder-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-300"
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

      {/* Audits List */}
      <div className="space-y-2">
        {filteredAudits.length === 0 ? (
          <div className="bg-[#F4F4F5]/70 p-8 rounded-2xl text-center space-y-1.5">
            <Clock className="w-7 h-7 mx-auto text-neutral-400" />
            <div className="font-semibold text-neutral-800 text-xs">当前筛选下暂无提交记录</div>
            <p className="text-[11px] text-neutral-500">可点击上方板块或状态切换查看</p>
          </div>
        ) : (
          filteredAudits.map(item => {
            const meta = categoryMeta[item.category];
            const Icon = meta.icon;
            const isPending = item.status === 'pending';
            const targetCode = String(
              item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId || ''
            );

            return (
              <div
                key={item.id}
                onClick={() => setSelectedAudit(item)}
                className="bg-[#F4F4F5]/80 hover:bg-[#EFEFEF] p-3.5 rounded-2xl space-y-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-medium bg-white text-neutral-700 inline-flex items-center gap-1">
                    <Icon className="w-3 h-3 text-neutral-500" />
                    <span>{meta.name}</span>
                  </span>

                  {item.status === 'pending' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white text-neutral-800 inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      待审核
                    </span>
                  )}
                  {item.status === 'approved' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white text-neutral-600 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-neutral-500" />
                      已通过
                    </span>
                  )}
                  {item.status === 'rejected' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white text-red-600 inline-flex items-center gap-1">
                      <XCircle className="w-3 h-3 text-red-500" />
                      已驳回
                    </span>
                  )}
                </div>

                <div>
                  <div className="font-bold text-neutral-900 text-xs leading-snug break-words">
                    {item.title}
                  </div>
                  <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                    提交于 {item.createdAt}
                  </div>
                </div>

                <div className="p-2.5 bg-white/80 rounded-xl text-[11px] text-neutral-600 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-neutral-400 shrink-0">审核对象</span>
                    <div className="flex items-center flex-wrap justify-end gap-1 min-w-0 text-right">
                      <strong className="text-neutral-900 break-words">{item.targetName}</strong>
                      {targetCode && (
                        <span className="px-1.5 py-0.2 rounded bg-[#F4F4F5] text-neutral-500 font-mono text-[9px]">
                          {targetCode}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.category !== 'SPLIT_AUDIT' && item.targetDetail && (
                    <div className="text-neutral-500 text-[10px] line-clamp-2">
                      {item.targetDetail}
                    </div>
                  )}
                </div>

                {!isPending && item.auditComment && (
                  <div className="text-[11px] text-neutral-600 pt-1 border-t border-neutral-200/70">
                    <span className="font-semibold text-neutral-800">
                      {item.status === 'approved' ? '批复：' : '驳回：'}
                    </span>
                    <span className={item.status === 'rejected' ? 'text-red-600' : 'text-neutral-600'}>
                      {item.auditComment}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-[10px] text-neutral-500">
                  <span>提交人: {item.applicantName}</span>
                  <span className="inline-flex items-center gap-0.5 text-neutral-700 font-medium">
                    <span>查看详情</span>
                    <ChevronRight className="w-3 h-3 text-neutral-400" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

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
