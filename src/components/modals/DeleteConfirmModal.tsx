import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  AlertTriangle,
  X,
  ShieldAlert,
  Send,
  Building,
  CheckCircle2,
  Clock,
  Trash2
} from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER' | 'STORE';
  targetId: string;
  targetName: string;
  targetDetail?: string;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  targetDetail,
}) => {
  const { currentUser, requestDeletion, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  const [reason, setReason] = useState('业务范围调整/合同到期注销，已清点结清所有交易分润款项及硬件设备');
  const [agreeRisk, setAgreeRisk] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isDirectDelete, setIsDirectDelete] = useState(false);

  if (!isOpen) return null;

  const targetTypeName =
    targetType === 'STORE'
      ? '商户门店'
      : targetType === 'LEVEL_1'
      ? '一级代理商 (城市合伙人)'
      : targetType === 'LEVEL_2'
      ? '二级代理商 (区域服务商)'
      : targetType === 'INVESTMENT_AGENT'
      ? '招商代理 (拓店专员)'
      : '合作伙伴 (渠道BD)';

  const isHQ = currentUser.role === 'HEADQUARTERS';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || !agreeRisk) return;

    const result = requestDeletion(targetType, targetId, targetName, targetDetail || '', reason);
    setIsDirectDelete(result.directDeleted);
    setSubmitted(true);

    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 ${
        isMobile ? 'max-w-[390px] w-[calc(100%-16px)] p-4 text-xs' : 'max-w-lg w-full p-6'
      }`}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              {isDirectDelete ? <Trash2 className="w-7 h-7 text-red-600" /> : <Clock className="w-7 h-7 text-amber-600" />}
            </div>
            <h3 className="text-base font-bold text-gray-900">
              {isDirectDelete ? '已由拼就乐总部管理员直接删除注销' : '解绑/注销审批申请已提交'}
            </h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              {isDirectDelete
                ? '该节点数据已正式解除绑定并从分润网络移除。'
                : '申请已流转至拼就乐平台总部运营中心风控审批流，审核通过后将正式生效。'}
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start gap-3 border-b border-gray-100 pb-4 mb-4">
              <div className="p-2.5 bg-red-100 text-red-600 rounded-xl flex-shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">
                  确认申请解绑 / 注销【{targetTypeName}】
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  目标对象：<strong className="text-gray-900 font-semibold">{targetName}</strong>
                </p>
              </div>
            </div>

            {/* Platform Security Notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-2 mb-4">
              <div className="flex items-center gap-1.5 font-bold text-amber-800">
                <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>拼就乐平台资金与风控安全审核规范：</span>
              </div>
              <ul className="list-disc list-inside text-[11px] text-amber-800 space-y-1 pl-1 leading-relaxed">
                <li>解绑或注销节点将切断上下游分润关系与智能播报桌牌硬件绑定。</li>
                <li>
                  <strong className="text-orange-700 font-semibold">层级继承保护：</strong>
                  当删除代理商层级中某一级时，该级别名下所有门店将<strong>自动归上级代理商所有</strong>；若上级所有级别均已删除，门店将<strong>自动归拼就乐平台总部接管</strong>。
                </li>
                <li>
                  <strong className="text-red-700">关键提示：</strong>
                  为防范恶意或误操作导致账目混乱，<strong>所有层级的删除/解绑均须提交至拼就乐平台总部审批</strong>，审核通过后方可执行。
                </li>
                {targetDetail && <li className="text-gray-600">{targetDetail}</li>}
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1.5">
                  解绑 / 注销审批原因说明 <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="请详细说明解绑/注销原因（如：商户已闭店、已收回智能音箱、双方协议解约等）"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-xs"
                />
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-[11px] text-gray-600 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-gray-800">申请发起人：</span>
                  <span>{currentUser.name} ({currentUser.levelName})</span>
                </div>
                <span className="text-orange-600 font-semibold">流向：总部风控审核</span>
              </div>

              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  required
                  checked={agreeRisk}
                  onChange={e => setAgreeRisk(e.target.checked)}
                  className="mt-0.5 rounded text-red-600 focus:ring-red-500"
                />
                <span className="text-[11px] text-gray-600 leading-tight">
                  我已核实该节点无未结清的交易在途纠纷及押金款项，确认提交平台总部进行解绑审批。
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  取消返回
                </button>
                <button
                  type="submit"
                  disabled={!agreeRisk || !reason.trim()}
                  className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isHQ ? '平台总部确认执行解绑' : '提交平台总部审核'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
