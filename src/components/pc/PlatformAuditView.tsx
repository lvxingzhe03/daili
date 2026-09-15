import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UnifiedAuditItem, AuditCategory } from '../../types';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  User,
  Store,
  Building,
  Search,
  Check,
  X,
  Sliders,
  Users,
  Unlink,
  ExternalLink,
  ChevronRight,
  Filter,
  CreditCard,
  MessageSquare
} from 'lucide-react';

export const PlatformAuditView: React.FC = () => {
  const { currentUser, unifiedAudits, auditUnifiedItem } = useApp();

  const [activeCategory, setActiveCategory] = useState<AuditCategory | 'ALL'>('ALL');
  const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAudit, setSelectedAudit] = useState<UnifiedAuditItem | null>(null);
  const [auditComment, setAuditComment] = useState('经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。');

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
      name: '代理商审核',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
      desc: '下级渠道代理开设、代理资质申报与银盛母子账准入审查',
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
      name: '门店入驻审核',
      icon: Store,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      desc: '实体餐饮门店签约进件、营业执照、食品许可证与免押音箱配发准入',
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
    // 3. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.targetName.toLowerCase().includes(q);
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchApplicant = item.applicantName.toLowerCase().includes(q);
      const matchDetail = item.targetDetail.toLowerCase().includes(q);
      if (!matchName && !matchTitle && !matchApplicant && !matchDetail) {
        return false;
      }
    }
    return true;
  });

  // Calculate counts for badges
  const getCategoryPendingCount = (cat: AuditCategory) =>
    unifiedAudits.filter(i => i.category === cat && i.status === 'pending').length;

  const totalPending = unifiedAudits.filter(i => i.status === 'pending').length;

  const handleAuditAction = (approved: boolean) => {
    if (!selectedAudit) return;
    auditUnifiedItem(selectedAudit.id, approved, auditComment);
    setSelectedAudit(null);
  };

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
            统筹全网「代理商审核、分润审核、门店入驻审核、解绑门店审核」四大类流程，保障银盛资金清算合规与代理网络安全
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
        {/* Category 1: 代理商审核 */}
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
            <div className="text-sm font-bold text-gray-900">1. 代理商审核</div>
            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
              下级渠道代理准入与资质审核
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
            <div className="text-sm font-bold text-gray-900">3. 门店入驻审核</div>
            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
              实体商户签约资料与资质进件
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

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveCategory('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              activeCategory === 'ALL'
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            全部大类 ({unifiedAudits.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('AGENT_AUDIT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeCategory === 'AGENT_AUDIT'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>代理商审核</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('SPLIT_AUDIT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeCategory === 'SPLIT_AUDIT'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>分润审核</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('STORE_ONBOARD_AUDIT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeCategory === 'STORE_ONBOARD_AUDIT'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>门店入驻审核</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('STORE_UNBIND_AUDIT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeCategory === 'STORE_UNBIND_AUDIT'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <Unlink className="w-3.5 h-3.5" />
            <span>解绑门店审核</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索申请对象、标题或申请人..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500"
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
                  <th className="py-3 px-3">申请人 / 机构</th>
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

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Category Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1.5 ${meta.badgeClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{meta.name}</span>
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
                        <div className="font-semibold text-gray-900">{item.targetName}</div>
                        <div className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                          {item.targetDetail}
                        </div>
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

      {/* Audit Detail & Approval Modal */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl overflow-hidden my-6">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">
                    风控审核办理 · {categoryMeta[selectedAudit.category].name}
                  </h3>
                  <p className="text-[11px] text-slate-300 font-mono mt-0.5">
                    单号: {selectedAudit.id} | 提交时间: {selectedAudit.createdAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Target & Title Summary */}
              <div className="p-4 bg-slate-50 rounded-xl border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-sm">
                    {selectedAudit.title}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      categoryMeta[selectedAudit.category].badgeClass
                    }`}
                  >
                    {categoryMeta[selectedAudit.category].name}
                  </span>
                </div>
                <div className="text-gray-600 leading-relaxed">
                  {selectedAudit.targetDetail}
                </div>
                <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-[11px] text-gray-500">
                  <span>
                    申请人: <strong>{selectedAudit.applicantName}</strong> (
                    {selectedAudit.applicantRole})
                  </span>
                  <span>目标ID: {selectedAudit.targetId}</span>
                </div>
              </div>

              {/* Specific Data Payload Display */}
              {selectedAudit.dataPayload && (
                <div className="p-4 bg-orange-50/50 rounded-xl border border-orange-200 space-y-2">
                  <h5 className="font-bold text-orange-950 text-xs flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-orange-600" />
                    <span>审核申报明细与资质参数</span>
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {Object.entries(selectedAudit.dataPayload).map(([k, v]) => (
                      <div key={k} className="p-2 bg-white rounded-lg border border-orange-100">
                        <span className="text-gray-400 block text-[10px]">{k}</span>
                        <strong className="text-gray-800">{String(v)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Already Audited Feedback */}
              {selectedAudit.status !== 'pending' && (
                <div
                  className={`p-4 rounded-xl border ${
                    selectedAudit.status === 'approved'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold mb-1">
                    {selectedAudit.status === 'approved' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600" />
                    )}
                    <span>
                      {selectedAudit.status === 'approved' ? '审核通过决议' : '审核驳回说明'}
                    </span>
                    <span className="text-[10px] text-gray-500 ml-auto font-mono">
                      {selectedAudit.auditedAt} · 审核人: {selectedAudit.auditorName || '平台总监'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed">{selectedAudit.auditComment}</p>
                </div>
              )}

              {/* Approval Comment Box (When Pending) */}
              {selectedAudit.status === 'pending' && (
                <div className="space-y-2 pt-2">
                  <label className="block font-bold text-gray-800 text-xs">
                    风控审核意见与决议说明：
                  </label>
                  <div className="flex gap-1.5 mb-1 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() =>
                        setAuditComment(
                          '经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。'
                        )
                      }
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] whitespace-nowrap"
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
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] whitespace-nowrap"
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
                      className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[10px] whitespace-nowrap"
                    >
                      ✗ 分润超限驳回
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={auditComment}
                    onChange={e => setAuditComment(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                  <span className="text-[10px] text-gray-400 block">
                    审批结果将实时推送至申请人工作台，并在银盛商户分账中心同步生效。
                  </span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
              >
                关闭
              </button>

              {selectedAudit.status === 'pending' ? (
                isHQ ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAuditAction(false)}
                      className="px-4 py-2 text-xs font-bold text-red-700 bg-red-100 hover:bg-red-200 rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span>驳回申请</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAuditAction(true)}
                      className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>通过审核并下发</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-amber-700 font-bold bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                    等待拼就乐平台总部风控终审中
                  </span>
                )
              ) : (
                <span className="text-xs text-gray-500">该工单已归档</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
