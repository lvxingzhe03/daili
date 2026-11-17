import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Store,
  Search,
  Sliders,
  Users,
  Unlink
} from 'lucide-react';

export const PlatformAuditView: React.FC = () => {
  const { currentUser, unifiedAudits, auditUnifiedItem } = useApp();

  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);

  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Category metadata definitions
  const categoryMeta: Record<
    AuditCategory,
    {
      name: string;
      icon: React.ElementType;
      color: string;
      bg: string;
      badgeClass: string;
      desc: string;
    }
  > = {
    AGENT_AUDIT: {
      name: '代理商入驻/注销审核',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
      desc: '下级渠道代理入驻准入与代理商解绑注销',
    },
    SPLIT_AUDIT: {
      name: '分润审核',
      icon: Sliders,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      desc: '商户门店各分润方配置、三大业务（到店/外卖/收银机）分账规则变更审核',
    },
    STORE_ONBOARD_AUDIT: {
      name: '门店入驻/绑定审核',
      icon: Store,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      desc: '实体门店签约入驻进件、APP未绑定门店归属绑定、营业执照与资质准入审核',
    },
    STORE_UNBIND_AUDIT: {
      name: '解绑门店审核',
      icon: Unlink,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
      desc: '商户解绑撤机、分账协议终止、未结资金清算核验与音箱SN硬件解绑',
    },
  };

  const isAgentUnbindAudit = (item: UnifiedAuditItem) =>
    item.category === 'AGENT_AUDIT' && item.dataPayload?.subType === 'AGENT_UNBIND';

  // Filter items
  const filteredAudits = unifiedAudits.filter(item => {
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
      const matchName = item.targetName.toLowerCase().includes(q);
      const matchCode = agentOrStoreCode.includes(q) || item.id.toLowerCase().includes(q);
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchApplicant = item.applicantName.toLowerCase().includes(q);
      const matchDetail = item.targetDetail.toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchTitle && !matchApplicant && !matchDetail) {
        return false;
      }
    }
    return true;
  });

  // Calculate counts for badges
  const getCategoryPendingCount = (cat: AuditCategory) =>
    unifiedAudits.filter(i => i.category === cat && i.status === 'pending').length;

  const totalPending = unifiedAudits.filter(i => i.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-600" />
            <h2 className="text-lg font-bold text-gray-900">
              平台风控审核中心
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200">
              四大核心风控业务线
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            统筹全网「代理商入驻/注销审核、分润审核、门店入驻/绑定审核、解绑门店审核」四大类流程，保障银盛资金清算合规与代理网络安全
          </p>
        </div>

        {/* Status switch */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl self-start lg:self-center">
          <button
            type="button"
            onClick={() => setActiveStatus('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeStatus === 'pending'
                ? 'bg-white text-gray-900 shadow-2xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>待风控审批 ({totalPending})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('approved')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStatus === 'approved'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            已通过
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('rejected')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStatus === 'rejected'
                ? 'bg-white text-red-700 shadow-2xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            已驳回
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStatus === 'all'
                ? 'bg-white text-gray-900 shadow-2xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            全部 ({unifiedAudits.length})
          </button>
        </div>
      </div>

      {/* 4 Category Summary Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category 1: 代理商入驻/注销审核 */}
        <div
          onClick={() => setActiveCategory(activeCategory === 'AGENT_AUDIT' ? 'ALL' : 'AGENT_AUDIT')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeCategory === 'AGENT_AUDIT'
              ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-500/20 shadow-xs'
              : 'bg-white border-gray-200 hover:border-blue-200 hover:shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
              <Users className="w-4 h-4" />
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                getCategoryPendingCount('AGENT_AUDIT') > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {getCategoryPendingCount('AGENT_AUDIT')} 待审
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-gray-900">1. 代理商入驻/注销审核</div>
            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
              下级渠道代理入驻准入与代理商解绑注销
            </p>
          </div>
        </div>

        {/* Category 2: 分润审核 */}
        <div
          onClick={() => setActiveCategory(activeCategory === 'SPLIT_AUDIT' ? 'ALL' : 'SPLIT_AUDIT')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeCategory === 'SPLIT_AUDIT'
              ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-500/20 shadow-xs'
              : 'bg-white border-gray-200 hover:border-amber-200 hover:shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
              <Sliders className="w-4 h-4" />
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                getCategoryPendingCount('SPLIT_AUDIT') > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {getCategoryPendingCount('SPLIT_AUDIT')} 待审
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-gray-900">2. 分润审核</div>
            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
              商户分润方及到店/外卖/收银规则
            </p>
          </div>
        </div>

        {/* Category 3: 门店入驻审核 */}
        <div
          onClick={() => setActiveCategory(activeCategory === 'STORE_ONBOARD_AUDIT' ? 'ALL' : 'STORE_ONBOARD_AUDIT')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeCategory === 'STORE_ONBOARD_AUDIT'
              ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-500/20 shadow-xs'
              : 'bg-white border-gray-200 hover:border-emerald-200 hover:shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
              <Store className="w-4 h-4" />
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                getCategoryPendingCount('STORE_ONBOARD_AUDIT') > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {getCategoryPendingCount('STORE_ONBOARD_AUDIT')} 待审
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-gray-900">3. 门店入驻/绑定审核</div>
            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
              门店入驻签约与未绑定门店归属绑定
            </p>
          </div>
        </div>

        {/* Category 4: 解绑门店审核 */}
        <div
          onClick={() => setActiveCategory(activeCategory === 'STORE_UNBIND_AUDIT' ? 'ALL' : 'STORE_UNBIND_AUDIT')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activeCategory === 'STORE_UNBIND_AUDIT'
              ? 'bg-rose-50/80 border-rose-400 ring-2 ring-rose-500/20 shadow-xs'
              : 'bg-white border-gray-200 hover:border-rose-200 hover:shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
              <Unlink className="w-4 h-4" />
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                getCategoryPendingCount('STORE_UNBIND_AUDIT') > 0
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {getCategoryPendingCount('STORE_UNBIND_AUDIT')} 待审
            </span>
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-gray-900">4. 解绑门店审核</div>
            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
              商户解绑/注销与硬件清退核验
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar: 保留全部大类，搜索框移至右侧并加长 */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-4 rounded-2xl border border-gray-200">
        <button
          type="button"
          onClick={() => setActiveCategory('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
            activeCategory === 'ALL'
              ? 'bg-gray-900 text-white shadow-xs'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部大类 ({unifiedAudits.length})
        </button>

        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索代理商/门店名称和编号"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        {filteredAudits.length === 0 ? (
          <div className="text-center py-16 text-gray-400 space-y-2">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
            <h4 className="font-bold text-gray-700 text-sm">暂无符合条件的审核事项</h4>
            <p className="text-xs text-gray-400">所有审核申请已办结或当前分类暂无记录</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-slate-50/70 text-gray-600 font-semibold">
                  <th className="py-3 px-4">审核类别</th>
                  <th className="py-3 px-4">申请事项 / 编号</th>
                  <th className="py-3 px-4">审核目标对象</th>
                  <th className="py-3 px-3">归属代理</th>
                  <th className="py-3 px-3">状态</th>
                  <th className="py-3 px-3">提交时间</th>
                  <th className="py-3 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAudits.map(item => {
                  const meta = categoryMeta[item.category];
                  const Icon = meta.icon;
                  const isPending = item.status === 'pending';
                  const categoryDisplayName =
                    item.category === 'AGENT_AUDIT'
                      ? isAgentUnbindAudit(item)
                        ? '代理商解绑/注销审核'
                        : '代理商入驻与资质审核'
                      : meta.name;
                  const categoryBadgeClass =
                    item.category === 'AGENT_AUDIT' && isAgentUnbindAudit(item)
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : meta.badgeClass;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Category Badge (single line) */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1.5 ${categoryBadgeClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{categoryDisplayName}</span>
                        </span>
                      </td>

                      {/* Title & Info */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900 text-xs">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                          ID: {item.id}
                        </div>
                        {item.tag && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px]">
                            {item.tag}
                          </span>
                        )}
                      </td>

                      {/* Target Info */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-gray-900">{item.targetName}</span>
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono text-[10px] font-bold">
                            {item.dataPayload?.agentCode || item.dataPayload?.storeCode || item.targetId}
                          </span>
                        </div>
                        {item.category !== 'SPLIT_AUDIT' && item.targetDetail && (
                          <div className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                            {item.targetDetail}
                          </div>
                        )}
                      </td>

                      {/* Applicant */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{item.applicantName}</div>
                        <div className="text-[10px] text-gray-400">
                          {item.applicantRole}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {item.status === 'pending' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            待风控审核
                          </span>
                        )}
                        {item.status === 'approved' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            审核已通过
                          </span>
                        )}
                        {item.status === 'rejected' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 w-fit">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            已驳回退回
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-3 text-[11px] text-gray-500 whitespace-nowrap font-mono">
                        {item.createdAt}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedAudit(item)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs ${
                            isPending && isHQ
                              ? 'bg-orange-600 hover:bg-orange-700 text-white'
                              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {isPending && isHQ ? '审核审批' : '查看详情'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upgraded 4-Category Audit Detail & Secondary Confirmation Modal */}
      {selectedAudit && (
        <AuditDetailModal
          audit={selectedAudit}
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
