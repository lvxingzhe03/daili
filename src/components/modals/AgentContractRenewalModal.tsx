import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount } from '../../types';
import {
  formatAgentId,
  calculateExpiryDate,
  getTodayDateStr,
} from '../../utils/permissionUtils';
import {
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Building2,
  X,
  Send,
  FileText,
} from 'lucide-react';

interface AgentContractRenewalModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: UserAccount | null;
}

export const AgentContractRenewalModal: React.FC<AgentContractRenewalModalProps> = ({
  isOpen,
  onClose,
  agent,
}) => {
  const {
    currentUser,
    accounts,
    stores,
    unifiedAudits,
    addUnifiedAudit,
    resubmitUnifiedAudit,
    viewMode,
  } = useApp();

  const isMobile = viewMode === 'MOBILE';

  const [durationPreset, setDurationPreset] = useState<'1年' | '2年' | '3年' | '5年' | '长期' | 'CUSTOM'>('1年');
  const [customExpiryDate, setCustomExpiryDate] = useState(() => calculateExpiryDate(1));
  const [newAgencyDuration, setNewAgencyDuration] = useState(() => `1年 (至 ${calculateExpiryDate(1)})`);
  const [renewalNote, setRenewalNote] = useState(
    '该代理商合作期间下辖门店及渠道运营稳定，特申请续签代理合约期限，审批通过后恢复分润及拓店权限。'
  );
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (isOpen && agent) {
      const exp1 = calculateExpiryDate(1);
      setDurationPreset('1年');
      setCustomExpiryDate(exp1);
      setNewAgencyDuration(`1年 (至 ${exp1})`);
      setRenewalNote(
        '该代理商合作期间下辖门店及渠道运营稳定，特申请续签代理合约期限，审批通过后恢复分润及拓店权限。'
      );
      setSubmitSuccess(false);
    }
  }, [isOpen, agent?.id]);

  if (!isOpen || !agent) return null;

  const agentCode = formatAgentId(agent.id);
  const parentAcc = accounts.find(a => a.id === agent.parentId);
  const parentDisplayName = parentAcc
    ? `${parentAcc.name} (${formatAgentId(parentAcc.id)})`
    : agent.parentName || '拼就乐平台总部 (P10001)';

  const subAgentsCount = accounts.filter(
    a => a.parentId === agent.id && a.accountType !== 'SUB_OPERATOR'
  ).length;
  const boundStoresCount = stores.filter(
    s =>
      s.level1AgentId === agent.id ||
      s.level2AgentId === agent.id ||
      s.partnerId === agent.id
  ).length;

  // Check if there is an existing pending or rejected renewal audit for this agent
  const existingRenewalAudit = unifiedAudits.find(
    a =>
      a.category === 'AGENT_AUDIT' &&
      a.dataPayload?.subType === 'CONTRACT_RENEWAL' &&
      (a.targetId === agent.id ||
        a.targetId === agentCode ||
        a.dataPayload?.agentCode === agentCode)
  );

  const handleSelectDurationPreset = (
    preset: '1年' | '2年' | '3年' | '5年' | '长期' | 'CUSTOM'
  ) => {
    setDurationPreset(preset);
    if (preset === '1年') {
      const exp = calculateExpiryDate(1);
      setCustomExpiryDate(exp);
      setNewAgencyDuration(`1年 (至 ${exp})`);
    } else if (preset === '2年') {
      const exp = calculateExpiryDate(2);
      setCustomExpiryDate(exp);
      setNewAgencyDuration(`2年 (至 ${exp})`);
    } else if (preset === '3年') {
      const exp = calculateExpiryDate(3);
      setCustomExpiryDate(exp);
      setNewAgencyDuration(`3年 (至 ${exp})`);
    } else if (preset === '5年') {
      const exp = calculateExpiryDate(5);
      setCustomExpiryDate(exp);
      setNewAgencyDuration(`5年 (至 ${exp})`);
    } else if (preset === '长期') {
      setCustomExpiryDate('2099-12-31');
      setNewAgencyDuration('长期有效');
    } else if (preset === 'CUSTOM') {
      setNewAgencyDuration(`至 ${customExpiryDate}`);
    }
  };

  const handleCustomDateChange = (newDateStr: string) => {
    setCustomExpiryDate(newDateStr);
    setDurationPreset('CUSTOM');
    setNewAgencyDuration(`至 ${newDateStr}`);
  };

  const handleSubmitRenewal = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = getTodayDateStr();
    const payloadData = {
      subType: 'CONTRACT_RENEWAL',
      agentId: agent.id,
      agentCode,
      role: agent.role,
      levelName: agent.levelName,
      mercName: agent.name,
      companyName: agent.name,
      contactName: agent.contactName || '负责人',
      legalPerson: agent.contactName || '负责人',
      phone: agent.phone,
      region: agent.region,
      parentId: agent.parentId || 'usr_hq_admin',
      parentName: parentAcc ? parentAcc.name : agent.parentName || '拼就乐平台总部',
      parentCode: formatAgentId(agent.parentId || 'usr_hq_admin'),
      oldAgencyDuration: agent.agencyDuration || '1年',
      agencyDuration: newAgencyDuration,
      newAgencyDuration: newAgencyDuration,
      contractStart: todayStr,
      contractEnd: durationPreset === '长期' ? '长期有效' : customExpiryDate,
      renewalNote: renewalNote.trim(),
      username: agent.username || `pjl_${agent.phone.slice(-4)}`,
      operatorRoleName: agent.operatorRoleName || '服务商负责人',
      dataScope: agent.dataScope || '全部',
      cooperationFee: agent.agentPolicy?.cooperationFee ?? 100000,
      cooperationFeeStatus: agent.agentPolicy?.cooperationFeeStatus || 'PAID',
      depositAmount: agent.depositAmount ?? 30000,
      depositStatus: agent.agentPolicy?.depositStatus || 'PAID',
    };

    const detailStr = `原合约期限: ${agent.agencyDuration || '1年'} (已到期) ➔ 申请续约时长: ${newAgencyDuration} | 归属上级: ${
      parentAcc ? parentAcc.name : agent.parentName || '拼就乐平台总部'
    }`;

    if (existingRenewalAudit && (existingRenewalAudit.status === 'pending' || existingRenewalAudit.status === 'rejected')) {
      resubmitUnifiedAudit(existingRenewalAudit.id, {
        title: `${agent.name} 代理合约续期申请`,
        targetName: agent.name,
        targetDetail: detailStr,
        dataPayload: payloadData,
        resubmitNote: renewalNote.trim() || `申请续约时长：${newAgencyDuration}`,
      });
    } else {
      addUnifiedAudit({
        category: 'AGENT_AUDIT',
        title: `${agent.name} 代理合约续期申请`,
        targetId: agent.id,
        targetName: agent.name,
        targetDetail: detailStr,
        applicantId: currentUser.id,
        applicantName: currentUser.name,
        applicantRole: currentUser.role,
        tag: '代理合约续期 · 待平台管理员审核',
        dataPayload: payloadData,
      });
    }

    setSubmitSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 animate-in fade-in duration-200">
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-gray-200 w-full ${
          isMobile ? 'max-w-full max-h-[92vh]' : 'max-w-xl max-h-[90vh]'
        } flex flex-col overflow-hidden text-xs`}
      >
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-gray-100 bg-gradient-to-r from-red-50/80 via-orange-50/50 to-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-red-100 text-red-600 border border-red-200 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                  代理合约到期 · 申请续期
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white whitespace-nowrap">
                  代理合约到期
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                选择续约时长并提交，经平台管理员审核通过后即刻恢复分润与拓店权限
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmitRenewal} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {submitSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>已成功提交代理合约续期申请，请等待平台管理员审核！</span>
            </div>
          )}

          {existingRenewalAudit?.status === 'pending' && !submitSuccess && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-xs">
                  当前已有续期申请正在等待平台管理员审核
                </div>
                <div className="text-[11px] text-amber-800">
                  已申报续约时长：<strong>{existingRenewalAudit.dataPayload?.newAgencyDuration || existingRenewalAudit.dataPayload?.agencyDuration}</strong> · 提交人：{existingRenewalAudit.applicantName}。您也可在下方重新调整续约时长并再次提交。
                </div>
              </div>
            </div>
          )}

          {/* 代理合约到期状态与规则说明 */}
          <div className="p-3.5 rounded-xl bg-red-50/70 border border-red-200/80 space-y-1.5">
            <div className="font-bold text-red-800 flex items-center gap-1.5 text-xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>合约到期管控状态说明：</span>
            </div>
            <ul className="text-[11px] text-red-700 space-y-1 pl-5 list-disc leading-relaxed">
              <li>
                <strong>当前受限项</strong>：该代理商合约已到期，当前<strong>分润已停止、分润设置不能操作、不能开设下级及门店</strong>。
              </li>
              <li>
                <strong>下辖业务不受影响</strong>：其名下已有的 <strong>{subAgentsCount} 个下级代理商</strong> 与 <strong>{boundStoresCount} 家门店</strong> 不受影响，暂时仍归属该代理商名下正常经营。
              </li>
              <li>
                <strong>上级处置与续期</strong>：上级代理商或平台可操作删除该代理商，或在此选择续约时长并提交<strong>平台管理员审核</strong>。
              </li>
            </ul>
          </div>

          {/* 代理商基本信息卡片 */}
          <div className="bg-gray-50/90 p-3.5 rounded-xl border border-gray-200 space-y-2.5">
            <div className="flex items-center justify-between border-b border-gray-200/80 pb-2">
              <span className="font-bold text-gray-800 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-gray-600" />
                <span>待续期代理商档案</span>
              </span>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                编号: {agentCode}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="bg-white p-2.5 rounded-lg border border-gray-200/70">
                <span className="text-[10px] text-gray-400 block">代理商名称</span>
                <strong className="text-gray-900 font-bold mt-0.5 block">{agent.name}</strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-gray-200/70">
                <span className="text-[10px] text-gray-400 block">代理层级與区域</span>
                <strong className="text-gray-900 font-bold mt-0.5 block">
                  {agent.levelName} · {agent.region}
                </strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-gray-200/70">
                <span className="text-[10px] text-gray-400 block">隶属上级代理商</span>
                <strong className="text-gray-800 font-semibold mt-0.5 block truncate">
                  {parentDisplayName}
                </strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-red-200 bg-red-50/30">
                <span className="text-[10px] text-red-500 block">原签约日 / 原合约有效期</span>
                <strong className="text-red-700 font-bold font-mono mt-0.5 block">
                  {agent.joinDate || '2025-08-01'} · {agent.agencyDuration || '1年'} (已到期)
                </strong>
              </div>
            </div>
          </div>

          {/* 选择续约时长 */}
          <div className="bg-orange-50/60 p-4 rounded-xl border border-orange-200/90 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <label className="text-gray-900 font-bold text-xs flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-orange-600" />
                <span>选择续约时长 <span className="text-red-500">*</span></span>
              </label>
              <span className="text-[11px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded border border-orange-200">
                拟续约期限：{newAgencyDuration}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[
                { key: '1年', label: '续约 1 年' },
                { key: '2年', label: '续约 2 年' },
                { key: '3年', label: '续约 3 年' },
                { key: '5年', label: '续约 5 年' },
                { key: '长期', label: '长期有效' },
                { key: 'CUSTOM', label: '自定义日期' },
              ].map(opt => {
                const isSelected = durationPreset === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleSelectDurationPreset(opt.key as any)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer border text-center whitespace-nowrap ${
                      isSelected
                        ? 'bg-orange-600 text-white border-orange-600 shadow-xs ring-2 ring-orange-200'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-orange-300 hover:bg-orange-50/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="pt-2.5 border-t border-orange-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-gray-700 flex items-center gap-1 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-orange-600" />
                  <span>续期后到期日 (年月日)：</span>
                </span>
                <input
                  type="date"
                  value={customExpiryDate}
                  min={getTodayDateStr()}
                  onChange={e => handleCustomDateChange(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-orange-300 rounded-lg bg-white font-mono font-bold text-gray-800 shadow-2xs focus:ring-1 focus:ring-orange-500 focus:outline-hidden cursor-pointer"
                />
              </div>

              <div className="text-[11px] text-orange-900 font-medium bg-white px-2.5 py-1 rounded-lg border border-orange-200 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>审批通过后恢复“履约授权生效中”</span>
              </div>
            </div>
          </div>

          {/* 续期申请说明 */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-500" />
              <span>续期申请备注说明（提交平台管理员审核）</span>
            </label>
            <textarea
              rows={2}
              value={renewalNote}
              onChange={e => setRenewalNote(e.target.value)}
              placeholder="请输入续期原因或补充说明..."
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs text-gray-800 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitSuccess}
              className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>提交平台管理员审核</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
