import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DeletionAuditRequest } from '../../types';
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
  X
} from 'lucide-react';

export const PlatformAuditView: React.FC = () => {
  const { currentUser, deletionRequests, auditDeletionRequest } = useApp();

  const [activeStatus, setActiveStatus] = useState<'pending' | 'all'>('pending');
  const [auditModalReq, setAuditModalReq] = useState<DeletionAuditRequest | null>(null);
  const [auditComment, setAuditComment] = useState('经拼就乐平台风控中心核验，该节点已结清所有分账款项与硬件，准予注销解绑');

  const filteredRequests = deletionRequests.filter(req => {
    if (activeStatus === 'pending') {
      return req.status === 'pending_platform_approval';
    }
    return true;
  });

  const handleAudit = (approved: boolean) => {
    if (!auditModalReq) return;
    auditDeletionRequest(auditModalReq.id, approved, auditComment);
    setAuditModalReq(null);
  };

  const isHQ = currentUser.role === 'HEADQUARTERS';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-orange-600" />
              拼就乐平台 · 节点解绑与注销审批中心
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              风控安全防线
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            根据平台规范：所有代理商、招商合伙人及商户门店的删除/解绑均须提交至平台总部审核通过后方可执行
          </p>
        </div>

        {/* Tab filters */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveStatus('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeStatus === 'pending'
                ? 'bg-white text-gray-900 shadow-2xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            待总部审批 (
            {
              deletionRequests.filter(
                r => r.status === 'pending_platform_approval'
              ).length
            }
            )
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
            全部历史记录 ({deletionRequests.length})
          </button>
        </div>
      </div>

      {/* Security Guidance */}
      <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 text-xs text-orange-950 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold text-orange-900">平台审批管理机制说明</h4>
          <p className="text-[11px] text-orange-800/90 leading-relaxed">
            各级代理在架构树或门店列表中发起的解绑注销操作，将统一流转至此审批流。审批通过后，系统将正式解绑上下游分润链条并释放对应智能桌牌音箱SN号。
            {!isHQ && (
              <span className="text-red-700 font-semibold block mt-1">
                (当前您处于代理商视角，可在此查看您的申请审批进度；切换至【拼就乐总部运营中心】可进行审批操作)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-16 text-gray-400 space-y-2">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
            <h4 className="font-bold text-gray-700 text-sm">暂无待审核的解绑申请</h4>
            <p className="text-xs text-gray-400">所有代理与门店关系均处于正常健康运行状态</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 text-gray-500 font-semibold">
                  <th className="py-3 px-4">申请单号 / 时间</th>
                  <th className="py-3 px-3">解绑对象类型</th>
                  <th className="py-3 px-3">目标名称及详情</th>
                  <th className="py-3 px-3">申请人 / 角色</th>
                  <th className="py-3 px-3">解绑原因说明</th>
                  <th className="py-3 px-3">审批状态</th>
                  <th className="py-3 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRequests.map(req => {
                  const isPending = req.status === 'pending_platform_approval';
                  return (
                    <tr key={req.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-gray-900 block">{req.id}</span>
                        <span className="text-[10px] text-gray-400">{req.createdAt}</span>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          req.targetType === 'STORE'
                            ? 'bg-orange-50 text-orange-700 border border-orange-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {req.targetType === 'STORE' ? '商户门店' : '渠道代理'}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5">
                          <span className="font-bold text-gray-900">{req.targetName}</span>
                          {req.targetDetail && (
                            <span className="text-[10px] text-gray-400 block">{req.targetDetail}</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-gray-800">{req.applicantName}</span>
                          <span className="text-[10px] text-gray-400 block">{req.applicantRole}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 max-w-xs">
                        <p className="text-gray-600 line-clamp-2 text-[11px] leading-relaxed">
                          {req.reason}
                        </p>
                      </td>

                      <td className="py-3.5 px-3">
                        {isPending ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 w-fit">
                            <Clock className="w-2.5 h-2.5" />
                            待总部审批
                          </span>
                        ) : req.status === 'approved' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            已审批通过
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 flex items-center gap-1 w-fit">
                            <XCircle className="w-2.5 h-2.5" />
                            已驳回申请
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {isPending ? (
                          isHQ ? (
                            <button
                              type="button"
                              onClick={() => setAuditModalReq(req)}
                              className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold text-xs shadow-2xs transition-colors"
                            >
                              审核审批
                            </button>
                          ) : (
                            <span className="text-[11px] text-gray-400 italic">流转中</span>
                          )
                        ) : (
                          <span className="text-[11px] text-gray-400">已完结</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* HQ Audit Modal */}
      {auditModalReq && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95">
            <h3 className="font-bold text-gray-900 text-base mb-1">
              拼就乐平台总部 · 风控注销审批
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              审核解绑对象：<strong className="text-gray-900">{auditModalReq.targetName}</strong> ({auditModalReq.targetType})
            </p>

            <div className="space-y-3 text-xs mb-4">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <span className="text-gray-500 block">申请人提交的解绑说明:</span>
                <p className="font-medium text-gray-800">{auditModalReq.reason}</p>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  平台总部审批意见 / 备注
                </label>
                <textarea
                  rows={2}
                  value={auditComment}
                  onChange={e => setAuditComment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setAuditModalReq(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => handleAudit(false)}
                className="px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 rounded-xl"
              >
                驳回申请
              </button>
              <button
                type="button"
                onClick={() => handleAudit(true)}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
              >
                批准并正式注销解绑
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
