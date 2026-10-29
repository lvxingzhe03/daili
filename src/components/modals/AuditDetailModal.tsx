import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  AlertTriangle,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  GitBranch,
  Building2,
  Store,
  Percent,
  Sparkles,
  FileText,
  CreditCard,
  Image as ImageIcon,
  ZoomIn,
  Cpu,
  ShieldCheck,
  Calculator,
  HelpCircle,
  Lock,
  MapPin,
  Calendar,
  Check,
  MessageSquareText
} from 'lucide-react';
import { UnifiedAuditItem, StoreMerchant, UserAccount, UserRole } from '../../types';
import { useApp } from '../../context/AppContext';
import { ALL_PERMISSIONS, ROLE_DEFAULT_PERMISSIONS } from '../../utils/permissionUtils';
import { CITY_TIER_POLICIES, ROLE_DEFAULT_POLICIES } from '../../data/agentPolicyData';

interface AuditDetailModalProps {
  audit: UnifiedAuditItem | null;
  onClose: () => void;
  onApprove: (auditId: string, note: string) => void;
  onReject: (auditId: string, note: string) => void;
}

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  HEADQUARTERS: '拼就乐平台总部 (超级管理员)',
  LEVEL_1: '一级代理商 (城市总代)',
  LEVEL_2: '二级代理商 (区域代理)',
  INVESTMENT_AGENT: '普通代理 (专业拓店合伙人)',
  PARTNER: '个人创业者 (BD)'
};

const AUDIT_CATEGORY_CONFIG = {
  AGENT_AUDIT: {
    label: '代理商审核'
  },
  SPLIT_AUDIT: {
    label: '分润审核'
  },
  STORE_ONBOARD_AUDIT: {
    label: '门店入驻审核'
  },
  STORE_UNBIND_AUDIT: {
    label: '解绑门店审核'
  }
};

export const AuditDetailModal: React.FC<AuditDetailModalProps> = ({
  audit,
  onClose,
  onApprove,
  onReject
}) => {
  const { accounts, stores, currentUser } = useApp();
  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Review note state
  const [auditNote, setAuditNote] = useState(
    audit?.auditComment ||
      '经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。'
  );

  // Progressive disclosure ("该隐藏的隐藏") states
  const [showSensitivePassword, setShowSensitivePassword] = useState(false);
  const [showSensitiveIdCard, setShowSensitiveIdCard] = useState(false);
  const [showSensitiveBankNo, setShowSensitiveBankNo] = useState(false);
  const [showSensitivePhone, setShowSensitivePhone] = useState(false);

  const [expandAgentPolicy, setExpandAgentPolicy] = useState(false);
  const [expandRbacPermissions, setExpandRbacPermissions] = useState(false);
  const [expandUnbindTechRules, setExpandUnbindTechRules] = useState(false);

  // Sub-tabs for multi-step views
  const [agentStepTab, setAgentStepTab] = useState<'STEP1' | 'STEP2'>('STEP1');
  const [storeOnboardTab, setStoreOnboardTab] = useState<1 | 2 | 3>(1);
  const [selectedSplitPartyId, setSelectedSplitPartyId] = useState<string>('ALL');

  // Secondary modals ("该二次弹窗的弹窗") states
  const [confirmActionModal, setConfirmActionModal] = useState<{
    type: 'APPROVE' | 'REJECT';
  } | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    title: string;
    subtitle: string;
    url: string;
    badge?: string;
  } | null>(null);
  const [showPolicyStandardModal, setShowPolicyStandardModal] = useState(false);
  const [showSplitRulesModal, setShowSplitRulesModal] = useState(false);
  const [previewStoreArchive, setPreviewStoreArchive] = useState<any | null>(null);
  const [simulationOrderCount, setSimulationOrderCount] = useState<number>(100);

  if (!audit) return null;

  const payload = audit.dataPayload || {};
  const matchedStore: StoreMerchant | undefined = stores.find(
    s =>
      s.id === audit.targetId ||
      s.id === payload.storeId ||
      s.id === payload.storeCode ||
      s.storeName === audit.targetName
  );
  const matchedAgent: UserAccount | undefined = accounts.find(
    a =>
      a.id === audit.targetId ||
      a.id === payload.agentCode ||
      a.name === audit.targetName
  );

  const isPending = audit.status === 'pending';

  const maskValue = (val: string, visibleStart = 3, visibleEnd = 4) => {
    if (!val) return '-';
    if (val.includes('*')) return val;
    if (val.length <= visibleStart + visibleEnd) return '******';
    return (
      val.slice(0, visibleStart) +
      '*'.repeat(Math.max(4, val.length - visibleStart - visibleEnd)) +
      val.slice(-visibleEnd)
    );
  };

  const revealMaskedDemo = (val: string, fallbackFull: string) => {
    if (!val) return fallbackFull;
    if (val.includes('*')) return fallbackFull;
    return val;
  };

  // ==========================================
  // 1. 代理商审核 (AGENT_AUDIT) 渲染内容 (黑白灰极简风格)
  // ==========================================
  const renderAgentAuditContent = () => {
    const roleKey: UserRole = (payload.role || matchedAgent?.role || 'LEVEL_1') as UserRole;
    const roleLabel =
      payload.roleLabel ||
      payload.levelName ||
      matchedAgent?.levelName ||
      ROLE_DISPLAY_NAMES[roleKey] ||
      '一级代理商 (城市总代)';
    const agentCode = payload.agentCode || matchedAgent?.id || audit.targetId || 'P10899';
    const companyName = payload.companyName || payload.mercName || audit.targetName;
    const region = payload.region || matchedAgent?.region || '广东省深圳市宝安区';
    const contractStart = payload.contractStart || matchedAgent?.joinDate || '2026-09-14';
    const contractEnd = payload.contractEnd || payload.expiryDate || '2027-09-14';
    const agencyDuration = payload.agencyDuration || matchedAgent?.agencyDuration || '1年';
    const contactName = payload.contactName || payload.legalPerson || '郑志强';
    const contactPhone = payload.contactPhone || payload.phone || matchedAgent?.phone || '13823998811';
    const loginAccount = payload.loginAccount || payload.username || matchedAgent?.username || contactPhone;
    const initialPassword = payload.initialPassword || matchedAgent?.password || 'Pjl#888999';
    const positionTitle =
      payload.positionTitle || payload.operatorRoleName || matchedAgent?.operatorRoleName || `${roleLabel.split(' ')[0]}主账号`;
    const dataScope =
      payload.dataScope ||
      matchedAgent?.dataScope ||
      '本代理及下级 (可查看本级代理商及所辖所有下级代理、门店数据)';

    const parentName =
      payload.parentAgentName || payload.parentName || matchedAgent?.parentName || audit.applicantName || '拼就乐总平台 (总部)';
    const parentCode = payload.parentAgentCode || payload.parentCode || matchedAgent?.parentId || 'P10001';
    const parentRoleLabel = payload.parentAgentRoleLabel || payload.parentLevelName || '上级授权管理机构';

    const policyRights = payload.policyConfig || {
      depositAmount: payload.depositAmount
        ? payload.depositAmount / 10000
        : matchedAgent?.depositAmount
        ? matchedAgent.depositAmount / 10000
        : 3,
      cooperationFee: payload.cooperationFee
        ? payload.cooperationFee / 10000
        : matchedAgent?.agentPolicy?.cooperationFee
        ? matchedAgent.agentPolicy.cooperationFee / 10000
        : 10,
      commissionRateText: '到店/外卖固定分润 (0.3~1.5元/单) + 收银抽佣',
      subAgentCommissionShareText: '享有下级代理分润级差与20%推荐奖励',
      deviceRewardText: payload.productAllocationDesc || '智能桌牌音箱 200套 (0元免押配发)',
      renewalShareText: '商家次年续费分润 50%',
      peerReferralRewardText: '推荐同级代理享合作费 20% 现金奖励',
      equityIncentiveText: payload.annualTargetBenefit || '年度达标享平台期权池认购资格'
    };

    const permissionKeys =
      matchedAgent?.permissions ||
      ROLE_DEFAULT_PERMISSIONS[roleKey] ||
      ROLE_DEFAULT_PERMISSIONS.LEVEL_1 ||
      [];

    const rawAssociatedStores =
      payload.associatedStores ||
      stores
        .filter(
          s =>
            s.level1AgentId === matchedAgent?.id ||
            s.level2AgentId === matchedAgent?.id ||
            s.partnerId === matchedAgent?.id
        );

    const associatedStores = rawAssociatedStores.map((s: any, idx: number) => ({
      id: s.id || `M2090${idx + 1}`,
      code: s.code || s.id || `M2090${idx + 1}`,
      name: s.name || s.storeName || '关联实体门店',
      industry: s.industry || '餐饮美食',
      district: s.district || s.address || s.region || '深圳市核心商圈',
      status: s.status || '已签约拟划入',
      splitRate: s.splitRate ?? Math.round((s.commissionRate || 0.06) * 100)
    }));

    return (
      <div className="space-y-4">
        {/* GPT风格切换栏 */}
        <div className="flex items-center gap-1.5 bg-[#f4f4f5] p-1.5 rounded-2xl border border-neutral-200/80">
          <button
            type="button"
            onClick={() => setAgentStepTab('STEP1')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              agentStepTab === 'STEP1'
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                agentStepTab === 'STEP1'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              1
            </span>
            第一步：代理主体、组织架构、政策权益与关联门店
          </button>
          <button
            type="button"
            onClick={() => setAgentStepTab('STEP2')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              agentStepTab === 'STEP2'
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                agentStepTab === 'STEP2'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              2
            </span>
            第二步：系统登录账号、管理岗位与 RBAC 权限核验
          </button>
        </div>

        {agentStepTab === 'STEP1' ? (
          <div className="space-y-4">
            {/* 1. 代理主体与基本资料 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-neutral-200/70">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <Building2 size={15} className="text-neutral-700" />
                  1. 代理主体层级与基本资料 (对应开设代理商配置)
                </h5>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-neutral-800 border border-neutral-200">
                  代理商编号：{agentCode}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    代理商主体全称
                  </span>
                  <span className="font-bold text-neutral-900 text-sm">{companyName}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    开设代理商层级
                  </span>
                  <span className="font-bold text-neutral-900 text-sm">{roleLabel}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    授权代理区域范围
                  </span>
                  <span className="font-bold text-neutral-900 flex items-center gap-1">
                    <MapPin size={13} className="text-neutral-500 shrink-0" />
                    {region}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    负责人姓名
                  </span>
                  <span className="font-bold text-neutral-900">{contactName}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      负责人联系电话
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitivePhone(!showSensitivePhone)}
                      className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline flex items-center gap-0.5"
                    >
                      {showSensitivePhone ? <EyeOff size={11} /> : <Eye size={11} />}
                      {showSensitivePhone ? '隐藏' : '明文'}
                    </button>
                  </div>
                  <span className="font-mono font-bold text-neutral-900">
                    {showSensitivePhone ? contactPhone : maskValue(contactPhone, 3, 4)}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    代理合同授权期限 ({agencyDuration})
                  </span>
                  <span className="font-mono font-bold text-neutral-900 flex items-center gap-1">
                    <Calendar size={13} className="text-neutral-500" />
                    {contractStart} 至 {contractEnd}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. 开设后组织架构效果预览 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <div className="flex items-center justify-between mb-2.5">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <GitBranch size={15} className="text-neutral-700" />
                  2. 开设后组织架构树形挂载预览
                </h5>
                <span className="text-[11px] font-medium text-neutral-500">
                  审核通过后自动挂载至下属渠道树
                </span>
              </div>
              <div className="bg-white rounded-xl p-3.5 border border-neutral-200/70 space-y-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-neutral-800 font-bold flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-neutral-900 text-white text-[10px] font-sans">
                    归属上级代理
                  </span>
                  <span>{parentName}</span>
                  <span className="text-neutral-400">({parentCode})</span>
                  <span className="text-[11px] text-neutral-500 font-sans">
                    · {parentRoleLabel}
                  </span>
                </div>
                <div className="pl-6 flex items-center gap-2 text-neutral-900 font-bold flex-wrap">
                  <span className="text-neutral-400">└──</span>
                  <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-900 text-[10px] font-sans">
                    本次申报代理
                  </span>
                  <span>{companyName}</span>
                  <span className="text-neutral-600">({agentCode})</span>
                  <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 text-[10px] font-sans">
                    {roleLabel} · {region}
                  </span>
                </div>
                <div className="pl-14 flex items-center gap-2 text-neutral-600 font-medium font-sans text-[11px]">
                  <span className="text-neutral-300 font-mono">└──</span>
                  <span>关联/拟挂靠实体门店：</span>
                  <span className="font-bold text-neutral-900">
                    共 {associatedStores.length} 家实体门店
                  </span>
                </div>
              </div>
            </div>

            {/* 3. 关联门店与首批拟挂靠门店清单 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <Store size={15} className="text-neutral-700" />
                  3. 代理商关联/拟挂靠门店清单 ({associatedStores.length} 家)
                </h5>
                <span className="text-[11px] text-neutral-500">
                  点击“核验门店档案”可二次弹窗查看门店详情
                </span>
              </div>

              {associatedStores.length > 0 ? (
                <div className="overflow-x-auto bg-white border border-neutral-200/70 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-100/80 text-neutral-500 text-[11px] font-bold border-b border-neutral-200/70">
                        <th className="py-2.5 px-3">门店编号</th>
                        <th className="py-2.5 px-3">门店名称</th>
                        <th className="py-2.5 px-3">所属行业</th>
                        <th className="py-2.5 px-3">所在区域</th>
                        <th className="py-2.5 px-3">综合服务扣点</th>
                        <th className="py-2.5 px-3">关联状态</th>
                        <th className="py-2.5 px-3 text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {associatedStores.map((st: any, idx: number) => (
                        <tr key={st.id || idx} className="hover:bg-neutral-50">
                          <td className="py-2.5 px-3 font-mono font-bold text-neutral-800">
                            {st.code || `M10${idx + 1}88`}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-neutral-900">{st.name}</td>
                          <td className="py-2.5 px-3 text-neutral-600">{st.industry}</td>
                          <td className="py-2.5 px-3 text-neutral-600">{st.district}</td>
                          <td className="py-2.5 px-3 font-bold text-neutral-900">
                            {st.splitRate}%
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-700 border border-neutral-200">
                              {st.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => setPreviewStoreArchive(st)}
                              className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-bold text-[11px] transition-colors"
                            >
                              核验门店档案
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-xs text-neutral-400 py-4 text-center bg-white rounded-xl border border-neutral-200/60">
                  当前为新开设代理商，暂未预挂靠存量门店
                </div>
              )}
            </div>

            {/* 4. 可折叠：代理商政策与权益配置 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 overflow-hidden">
              <div
                onClick={() => setExpandAgentPolicy(!expandAgentPolicy)}
                className="p-4 hover:bg-neutral-200/40 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-neutral-700" />
                  <div>
                    <h5 className="text-xs font-bold text-neutral-900">
                      4. 代理政策与分润权益配置明细 (保证金 {policyRights.depositAmount ?? 3} 万 / 合作费{' '}
                      {policyRights.cooperationFee ?? 10} 万)
                    </h5>
                    <p className="text-[11px] text-neutral-500">
                      默认折叠以保持版面精简，点击展开核对全量招商政策与分润权益指标
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      setShowPolicyStandardModal(true);
                    }}
                    className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-[11px] font-bold flex items-center gap-1"
                  >
                    <FileText size={12} />
                    对照官方招商政策一览表
                  </button>
                  <span className="p-1 rounded-lg bg-white border border-neutral-200 text-neutral-600">
                    {expandAgentPolicy ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </span>
                </div>
              </div>

              {expandAgentPolicy && (
                <div className="p-4 border-t border-neutral-200/70 bg-white">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-400 font-medium block">
                        平台合作保证金
                      </span>
                      <span className="text-sm font-bold text-neutral-900">
                        {policyRights.depositAmount ?? 3} 万元
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-400 font-medium block">
                        平台品牌合作费
                      </span>
                      <span className="text-sm font-bold text-neutral-900">
                        {policyRights.cooperationFee ?? 10} 万元
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-500 font-medium block">
                        商家营业额分润模式
                      </span>
                      <span className="text-xs font-bold text-neutral-900">
                        {policyRights.commissionRateText}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-500 font-medium block">
                        下级代理抽佣收益权
                      </span>
                      <span className="text-xs font-bold text-neutral-900">
                        {policyRights.subAgentCommissionShareText}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-400 font-medium block">
                        智能音箱/收银设备配额
                      </span>
                      <span className="font-bold text-neutral-800">
                        {policyRights.deviceRewardText}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-400 font-medium block">
                        商家续费分润比例
                      </span>
                      <span className="font-bold text-neutral-800">
                        {policyRights.renewalShareText}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-400 font-medium block">
                        发展同级/下级代理奖励
                      </span>
                      <span className="font-bold text-neutral-800">
                        {policyRights.peerReferralRewardText}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <span className="text-[11px] text-neutral-400 font-medium block">
                        年度达标福利与期权
                      </span>
                      <span className="font-bold text-neutral-800">
                        {policyRights.equityIncentiveText}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* 第二步：系统登录账号、负责人管理岗位与 RBAC 权限核验 */
          <div className="space-y-4">
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
                <Lock size={15} className="text-neutral-700" />
                1. 代理商管理后台登录账号与负责人岗位设置
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-1">
                    系统登录账号 (手机号/专属账号)
                  </span>
                  <span className="font-mono text-sm font-bold text-neutral-900">
                    {loginAccount}
                  </span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      初始登录密码 (敏感字段默认隐藏)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitivePassword(!showSensitivePassword)}
                      className="text-[11px] font-bold text-neutral-700 hover:text-neutral-900 underline flex items-center gap-1"
                    >
                      {showSensitivePassword ? <EyeOff size={12} /> : <Eye size={12} />}
                      {showSensitivePassword ? '隐藏密码' : '查看明文'}
                    </button>
                  </div>
                  <span className="font-mono text-sm font-bold text-neutral-900">
                    {showSensitivePassword
                      ? revealMaskedDemo(initialPassword, 'Pjl@2026#888')
                      : '••••••••••••'}
                  </span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-1">
                    负责人管理岗位名称
                  </span>
                  <span className="text-sm font-bold text-neutral-900">{positionTitle}</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-1">
                    数据隔离与管辖范围
                  </span>
                  <span className="text-xs font-bold text-neutral-800">{dataScope}</span>
                </div>
              </div>
            </div>

            {/* 可折叠 RBAC 权限列表 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 overflow-hidden">
              <div
                onClick={() => setExpandRbacPermissions(!expandRbacPermissions)}
                className="p-4 hover:bg-neutral-200/40 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-neutral-700" />
                  <div>
                    <h5 className="text-xs font-bold text-neutral-900">
                      2. 角色默认 RBAC 功能权限清单 (已开启 {permissionKeys.length} 项核心功能权限)
                    </h5>
                    <p className="text-[11px] text-neutral-500">
                      点击展开核查该代理商账号开通的具体菜单与操作权限
                    </p>
                  </div>
                </div>
                <span className="p-1 rounded-lg bg-white border border-neutral-200 text-neutral-600">
                  {expandRbacPermissions ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </span>
              </div>

              {expandRbacPermissions && (
                <div className="p-4 border-t border-neutral-200/70 grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-white">
                  {ALL_PERMISSIONS.map(perm => {
                    const isGranted = permissionKeys.includes(perm.key);
                    return (
                      <div
                        key={perm.key}
                        className={`p-2.5 rounded-xl border flex items-start gap-2.5 text-xs ${
                          isGranted
                            ? 'bg-[#f7f7f8] border-neutral-300 text-neutral-900'
                            : 'bg-neutral-50 border-neutral-200/60 text-neutral-400 opacity-60'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                            isGranted
                              ? 'bg-neutral-900 text-white'
                              : 'bg-neutral-200 text-neutral-400'
                          }`}
                        >
                          {isGranted ? <Check size={11} /> : <X size={11} />}
                        </div>
                        <div>
                          <div className="font-bold text-xs">{perm.name}</div>
                          <div className="text-[11px] text-neutral-500">{perm.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================
  // 2. 分润审核 (SPLIT_AUDIT) 渲染内容
  // (到店业务分润和外卖业务分润均改为固定金额：0.3 - 1.5元不等，黑白灰极简风格)
  // ==========================================
  const renderSplitAuditContent = () => {
    const storeName = payload.storeName || matchedStore?.storeName || audit.targetName;
    const storeCode = payload.storeCode || matchedStore?.id || audit.targetId || 'M10088';
    const storeDistrict =
      payload.storeDistrict ||
      matchedStore?.region ||
      (matchedStore ? `${matchedStore.city || '深圳市'}${matchedStore.district || ''}` : '深圳市南山区');

    const defaultAfterBeneficiaries = [
      {
        roleType: 'PLATFORM',
        roleLabel: '顶层平台 (总部)',
        accountId: 'usr_hq_admin',
        accountCode: 'P10001',
        accountName: '拼就乐总平台 (官方总部)',
        inStoreAmount: 0.4,
        deliveryAmount: 0.3,
        posOrderRate: 1.0
      },
      {
        roleType: 'LEVEL_1',
        roleLabel: '一级代理商 (城市总代)',
        accountId: 'usr_l1_sz',
        accountCode: 'P10789',
        accountName: '深圳福田总代 (华盛运营中心)',
        inStoreAmount: 1.2,
        deliveryAmount: 1.3,
        posOrderRate: 1.5
      },
      {
        roleType: 'LEVEL_2',
        roleLabel: '二级代理商 (区域代理)',
        accountId: 'usr_l2_nanshan',
        accountCode: 'P20881',
        accountName: '南山智联餐饮服务商',
        inStoreAmount: 0.8,
        deliveryAmount: 0.9,
        posOrderRate: 1.0
      },
      {
        roleType: 'INVESTMENT_AGENT',
        roleLabel: '普通代理 (拓店合伙人)',
        accountId: 'usr_inv_agent_01',
        accountCode: 'P30901',
        accountName: '陈拓客 (金牌招商代理)',
        inStoreAmount: 0.5,
        deliveryAmount: 0.5,
        posOrderRate: 0.5
      }
    ];

    const rawAfterBeneficiaries =
      payload.afterSettings?.beneficiaries && payload.afterSettings.beneficiaries.length > 0
        ? payload.afterSettings.beneficiaries
        : defaultAfterBeneficiaries;

    // 规范化各方到店与外卖分成在 0.3 - 1.5 元固定金额范围
    const beneficiaries = rawAfterBeneficiaries.map((b: any, idx: number) => {
      const fallbackAmounts = [0.4, 1.2, 0.8, 0.5];
      const inStoreFixed = Number(
        (b.inStoreAmount ?? fallbackAmounts[idx % fallbackAmounts.length]).toFixed(2)
      );
      const deliveryFixed = Number(
        (b.deliveryAmount ?? fallbackAmounts[(idx + 1) % fallbackAmounts.length]).toFixed(2)
      );
      return {
        ...b,
        inStoreAmount: inStoreFixed,
        deliveryAmount: deliveryFixed,
        posOrderRate: Number(b.posOrderRate ?? 1.0)
      };
    });

    const rawBeforeBeneficiaries =
      payload.beforeSettings?.beneficiaries && payload.beforeSettings.beneficiaries.length > 0
        ? payload.beforeSettings.beneficiaries
        : beneficiaries.map((b: any) => ({
            ...b,
            inStoreAmount: Math.min(1.5, Number((b.inStoreAmount + 0.2).toFixed(2))),
            deliveryAmount: Math.min(1.5, Number((b.deliveryAmount + 0.2).toFixed(2))),
            posOrderRate: Number((b.posOrderRate + 0.5).toFixed(1))
          }));

    const beforeBeneficiaries = rawBeforeBeneficiaries.map((b: any, idx: number) => ({
      ...b,
      inStoreAmount: Number((b.inStoreAmount ?? beneficiaries[idx]?.inStoreAmount ?? 0.8).toFixed(2)),
      deliveryAmount: Number((b.deliveryAmount ?? beneficiaries[idx]?.deliveryAmount ?? 0.9).toFixed(2)),
      posOrderRate: Number(b.posOrderRate ?? 1.0)
    }));

    const filteredBeneficiaries =
      selectedSplitPartyId === 'ALL'
        ? beneficiaries
        : beneficiaries.filter((b: any) => b.accountId === selectedSplitPartyId);

    const sumInStoreFixed = Number(
      beneficiaries.reduce((acc: number, b: any) => acc + (Number(b.inStoreAmount) || 0), 0).toFixed(2)
    );
    const sumDeliveryFixed = Number(
      beneficiaries.reduce((acc: number, b: any) => acc + (Number(b.deliveryAmount) || 0), 0).toFixed(2)
    );
    const sumBeforeInStoreFixed = Number(
      beforeBeneficiaries.reduce((acc: number, b: any) => acc + (Number(b.inStoreAmount) || 0), 0).toFixed(2)
    );
    const sumBeforeDeliveryFixed = Number(
      beforeBeneficiaries.reduce((acc: number, b: any) => acc + (Number(b.deliveryAmount) || 0), 0).toFixed(2)
    );
    const sumPosRate = Number(
      beneficiaries.reduce((acc: number, b: any) => acc + (Number(b.posOrderRate) || 0), 0).toFixed(2)
    );
    const beforePosRate = Number(
      payload.beforeSettings?.posOrderTotalRate ??
        beforeBeneficiaries.reduce((acc: number, b: any) => acc + (Number(b.posOrderRate) || 0), 0).toFixed(2)
    );

    return (
      <div className="space-y-4">
        {/* 顶部分润主体与规则栏 (黑白灰 GPT 风格) */}
        <div className="bg-[#f7f7f8] rounded-2xl p-4 border border-neutral-200/80">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
                <Percent size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-bold text-neutral-900">
                    {storeName} · 门店多方分润设置审核
                  </h4>
                  <span className="px-2 py-0.5 rounded-md bg-white text-neutral-700 font-mono text-[11px] font-bold border border-neutral-200">
                    门店编号：{storeCode}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  所属区域：{storeDistrict} · 变更说明：{payload.changeReason || payload.reason || audit.targetDetail}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-white border border-neutral-200 text-xs font-bold text-neutral-700">
                共 {beneficiaries.length} 方分润主体
              </span>
              <button
                type="button"
                onClick={() => setShowSplitRulesModal(true)}
                className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Calculator size={13} />
                分润规则 & 固定分账测算
              </button>
            </div>
          </div>

          {/* 顶部分润方切换栏 */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-2.5 border-t border-neutral-200/70">
            <button
              type="button"
              onClick={() => setSelectedSplitPartyId('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedSplitPartyId === 'ALL'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-600 border border-neutral-200/70 hover:bg-neutral-100'
              }`}
            >
              全部总览 ({beneficiaries.length}方)
            </button>
            {beneficiaries.map((b: any) => (
              <button
                key={b.accountId}
                type="button"
                onClick={() => setSelectedSplitPartyId(b.accountId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedSplitPartyId === b.accountId
                    ? 'bg-neutral-900 text-white'
                    : 'bg-white text-neutral-600 border border-neutral-200/70 hover:bg-neutral-100'
                }`}
              >
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded ${
                    selectedSplitPartyId === b.accountId
                      ? 'bg-white/20 text-white'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {b.roleLabel.split(' ')[0]}
                </span>
                <span>{b.accountName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 多层级分润配置总览表 (到店与外卖为固定金额 0.3~1.5元，收银机为比例) */}
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-neutral-900">
              多级分润主体明细表 (调整前 vs 申请调整后)
            </span>
            <span className="text-[11px] font-medium text-neutral-500">
              到店业务与外卖业务均按单笔固定金额 (¥0.30 ~ ¥1.50) 实时清分
            </span>
          </div>
          <div className="overflow-x-auto bg-white rounded-xl border border-neutral-200/70">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-100/80 text-neutral-600 text-[11px] font-bold border-b border-neutral-200/70">
                  <th className="py-2.5 px-3">分润层级角色</th>
                  <th className="py-2.5 px-3">编号 / 分润主体名称</th>
                  <th className="py-2.5 px-3 text-center">
                    到店业务分润 · 固定金额 (前 ➔ 后)
                  </th>
                  <th className="py-2.5 px-3 text-center">
                    外卖业务分润 · 固定金额 (前 ➔ 后)
                  </th>
                  <th className="py-2.5 px-3 text-center">
                    收银机点单业务 (前 ➔ 后)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredBeneficiaries.map((b: any, index: number) => {
                  const prev =
                    beforeBeneficiaries.find((x: any) => x.accountId === b.accountId) ||
                    beforeBeneficiaries[index] ||
                    b;
                  return (
                    <tr key={b.accountId || index} className="hover:bg-neutral-50">
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
                          {b.roleLabel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-mono font-bold text-neutral-400 mr-1.5">
                          {b.accountCode}
                        </span>
                        <span className="font-bold text-neutral-900">{b.accountName}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <span className="text-neutral-400 line-through mr-1.5">
                          ¥{Number(prev.inStoreAmount).toFixed(2)}/单
                        </span>
                        <ArrowRight size={11} className="inline text-neutral-400 mr-1" />
                        <span className="font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                          ¥{Number(b.inStoreAmount).toFixed(2)}/单
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <span className="text-neutral-400 line-through mr-1.5">
                          ¥{Number(prev.deliveryAmount).toFixed(2)}/份
                        </span>
                        <ArrowRight size={11} className="inline text-neutral-400 mr-1" />
                        <span className="font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                          ¥{Number(b.deliveryAmount).toFixed(2)}/份
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <span className="text-neutral-400 line-through mr-1.5">
                          {prev.posOrderRate}%
                        </span>
                        <ArrowRight size={11} className="inline text-neutral-400 mr-1" />
                        <span className="font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                          {b.posOrderRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 三大业务模块分润卡片 (黑白灰极简风格，到店与外卖为固定金额 0.3~1.5元) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* 1. 到店业务分润 (固定金额) */}
          <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-xs font-bold">
                  到店业务分润
                </span>
                <span className="text-[11px] font-medium text-neutral-500">
                  按单固定金额 (0.3~1.5元)
                </span>
              </div>
              <div className="bg-white rounded-xl p-3 border border-neutral-200/70 mb-3">
                <div className="text-[11px] text-neutral-500 font-medium mb-1">
                  单笔固定分润总计 (原 ¥{sumBeforeInStoreFixed.toFixed(2)} ➔ 现 ¥{sumInStoreFixed.toFixed(2)})
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-neutral-900">
                    ¥{sumInStoreFixed.toFixed(2)}
                    <span className="text-xs font-normal text-neutral-500 ml-1">/单</span>
                  </span>
                  <span className="text-[11px] font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                    定额直清
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                {beneficiaries.map((b: any) => (
                  <div
                    key={b.accountId}
                    className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-neutral-200/60"
                  >
                    <span className="text-neutral-700 font-medium truncate max-w-[155px]">
                      {b.roleLabel.split(' ')[0]} · {b.accountName}
                    </span>
                    <span className="font-mono font-bold text-neutral-900">
                      ¥{Number(b.inStoreAmount).toFixed(2)}/单
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-neutral-200/80 flex items-center justify-between text-xs">
              <span className="font-medium text-neutral-500">各方固定分润合计：</span>
              <span className="font-mono font-bold text-neutral-900">
                ¥{sumInStoreFixed.toFixed(2)} / 单
              </span>
            </div>
          </div>

          {/* 2. 外卖业务分润 (固定金额) */}
          <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-xs font-bold">
                  外卖业务分润
                </span>
                <span className="text-[11px] font-medium text-neutral-500">
                  按份固定金额 (0.3~1.5元)
                </span>
              </div>
              <div className="bg-white rounded-xl p-3 border border-neutral-200/70 mb-3">
                <div className="text-[11px] text-neutral-500 font-medium mb-1">
                  单份固定分润总计 (原 ¥{sumBeforeDeliveryFixed.toFixed(2)} ➔ 现 ¥{sumDeliveryFixed.toFixed(2)})
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-neutral-900">
                    ¥{sumDeliveryFixed.toFixed(2)}
                    <span className="text-xs font-normal text-neutral-500 ml-1">/份</span>
                  </span>
                  <span className="text-[11px] font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                    定额直清
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                {beneficiaries.map((b: any) => (
                  <div
                    key={b.accountId}
                    className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-neutral-200/60"
                  >
                    <span className="text-neutral-700 font-medium truncate max-w-[155px]">
                      {b.roleLabel.split(' ')[0]} · {b.accountName}
                    </span>
                    <span className="font-mono font-bold text-neutral-900">
                      ¥{Number(b.deliveryAmount).toFixed(2)}/份
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-neutral-200/80 flex items-center justify-between text-xs">
              <span className="font-medium text-neutral-500">各方固定分润合计：</span>
              <span className="font-mono font-bold text-neutral-900">
                ¥{sumDeliveryFixed.toFixed(2)} / 份
              </span>
            </div>
          </div>

          {/* 3. 收银机点单业务 */}
          <div className="rounded-2xl border border-neutral-200/80 bg-[#f7f7f8] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-xs font-bold">
                  收银机点单业务
                </span>
                <span className="text-[11px] font-medium text-neutral-500">聚合收银扣点</span>
              </div>
              <div className="bg-white rounded-xl p-3 border border-neutral-200/70 mb-3">
                <div className="text-[11px] text-neutral-500 font-medium mb-1">
                  平台总抽成比例 (原 {beforePosRate}% ➔ 现 {sumPosRate}%)
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-neutral-900">
                    {sumPosRate}%
                  </span>
                  <span className="text-[11px] font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                    商户到账 {(100 - sumPosRate).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                {beneficiaries.map((b: any) => (
                  <div
                    key={b.accountId}
                    className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-neutral-200/60"
                  >
                    <span className="text-neutral-700 font-medium truncate max-w-[155px]">
                      {b.roleLabel.split(' ')[0]} · {b.accountName}
                    </span>
                    <span className="font-mono font-bold text-neutral-900">{b.posOrderRate}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-neutral-200/80 flex items-center justify-between text-xs">
              <span className="font-medium text-neutral-500">各方比例合计：</span>
              <span className="font-mono font-bold text-neutral-900">
                {sumPosRate}%
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================
  // 3. 门店入驻审核 (STORE_ONBOARD_AUDIT) 渲染内容 (黑白灰极简风格)
  // ==========================================
  const renderStoreOnboardAuditContent = () => {
    const storeCode = payload.storeCode || matchedStore?.id || audit.targetId || 'M10508';
    const storeName = payload.storeName || matchedStore?.storeName || audit.targetName;
    const industryLabel = payload.industryLabel || payload.industry || matchedStore?.industry || '餐饮美食';
    const isChain = payload.isChain ?? matchedStore?.isChain ?? true;
    const merchantTypeLabel =
      payload.merchantTypeLabel || payload.merchantType || matchedStore?.merchantType || '企业商户';
    const businessLicenseNo =
      payload.businessLicenseNo || payload.licenseNumber || matchedStore?.licenseNumber || '91440300MA5K88991X';
    const establishedDate =
      payload.establishedDate || matchedStore?.establishedDate || '2023-05-18';
    const businessHours =
      payload.businessHours || matchedStore?.businessHours || '09:30 - 22:30 (周一至周日)';
    const province = payload.province || matchedStore?.province || '广东省';
    const city = payload.city || matchedStore?.city || '深圳市';
    const district = payload.district || matchedStore?.district || '南山区';
    const address =
      payload.address || matchedStore?.address || '粤海街道海德三道海岸城购物中心西区3楼302室';
    const legalPersonName =
      payload.legalPersonName || payload.operatorLegalPerson || matchedStore?.legalPerson || '林建国';
    const legalPersonIdCard = payload.legalPersonIdCard || payload.idCardNo || '440301198608192817';
    const legalPersonPhone =
      payload.legalPersonPhone || payload.legalPhone || matchedStore?.legalPhone || matchedStore?.phone || '13823196688';
    const storePhone = payload.storePhone || payload.merchantPhone || matchedStore?.merchantPhone || '0755-86996688';
    const tags =
      payload.tags ||
      payload.merchantTags ||
      matchedStore?.merchantTags || ['品质连锁餐饮', '银盛直清特约店', '支持扫码点单'];
    const description =
      payload.description ||
      payload.merchantIntro ||
      matchedStore?.merchantIntro ||
      '主营精品粤式茶点与融合粤菜，门店面积480平，设12个包厢与大厅卡座，日均接待300+桌。';
    const bankName =
      payload.settlementBankName || payload.bankBranch || matchedStore?.bankBranch || '招商银行股份有限公司深圳南山支行';
    const bankAccountName = payload.settlementAccountName || payload.merchantName || storeName;
    const bankAccountNo =
      payload.settlementAccountNo || payload.settlementAccount || matchedStore?.settlementAccount || '6225887551089980834';

    const certs = payload.certificates || [
      {
        title: '营业执照正本扫描件',
        subtitle: `统一社会信用代码：${businessLicenseNo}`,
        badge: '工商核验',
        url:
          payload.licenseImageUrl ||
          matchedStore?.licenseImageUrl ||
          'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=80'
      },
      {
        title: '食品经营许可证 / 行业经营许可',
        subtitle: '许可证编号：JY24403050199281',
        badge: '资质文件',
        url:
          payload.hygienePermitUrl ||
          matchedStore?.hygienePermitUrl ||
          'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop&q=80'
      },
      {
        title: '法人身份证人像面',
        subtitle: `法人姓名：${legalPersonName}`,
        badge: '实名核验',
        url:
          payload.idCardFrontUrl ||
          matchedStore?.idCardFrontUrl ||
          'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80'
      },
      {
        title: '法人身份证国徽面',
        subtitle: '签发机关：深圳市公安局南山分局',
        badge: '证件背面',
        url:
          payload.idCardBackUrl ||
          matchedStore?.idCardBackUrl ||
          'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&auto=format&fit=crop&q=80'
      }
    ];

    const storePhotos = payload.storePhotos || [
      {
        title: '门店门头招牌实景照',
        subtitle: '门头清晰完整，含街道门牌号',
        badge: '门头实景',
        url:
          payload.storeFrontImageUrl ||
          matchedStore?.storeFrontImageUrl ||
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80'
      },
      {
        title: '店内大堂环境全景照',
        subtitle: '堂食就餐区与包厢走廊实拍',
        badge: '堂食环境',
        url:
          payload.indoorImageUrl ||
          matchedStore?.indoorImageUrl ||
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80'
      },
      {
        title: '收银台及智能播报设备照',
        subtitle: '已张贴拼就乐聚合码牌并部署云音箱',
        badge: '收银硬件',
        url:
          payload.cashierImageUrl ||
          matchedStore?.cashierImageUrl ||
          'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&auto=format&fit=crop&q=80'
      }
    ];

    const hardwareList = payload.hardwareDevices || [
      {
        sn: payload.speakerSn || matchedStore?.speakerSn || 'SN-PJL-2026071588',
        name: `拼就乐4G智能桌牌音箱 (${payload.deviceCount || matchedStore?.deviceCount || 20}套免押配发)`,
        status: '已绑定待激活',
        reward: '0元免押金配发'
      },
      {
        sn: 'QRC-PJL-2026071589',
        name: `亚克力扫码点餐立牌 (${payload.qrCodeStands || matchedStore?.qrCodeStands || 30}张) + 云打印机 (${payload.printerCount || matchedStore?.printerCount || 2}台)`,
        status: '已配发门店',
        reward: '标准开店物料包'
      }
    ];

    return (
      <div className="space-y-4">
        {/* 对应 AddStoreModal 的 3 步标签栏 (黑白灰 GPT 风格) */}
        <div className="flex items-center gap-1.5 bg-[#f4f4f5] p-1.5 rounded-2xl border border-neutral-200/80">
          <button
            type="button"
            onClick={() => setStoreOnboardTab(1)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              storeOnboardTab === 1
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                storeOnboardTab === 1
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              1
            </span>
            1. 门店基础信息 (全量14项字段)
          </button>
          <button
            type="button"
            onClick={() => setStoreOnboardTab(2)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              storeOnboardTab === 2
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                storeOnboardTab === 2
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              2
            </span>
            2. 法人、营业执照资质与结算账户
          </button>
          <button
            type="button"
            onClick={() => setStoreOnboardTab(3)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              storeOnboardTab === 3
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                storeOnboardTab === 3
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              3
            </span>
            3. 门店现场照片、智能硬件与归属链路
          </button>
        </div>

        {storeOnboardTab === 1 && (
          <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4 space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-neutral-200/70">
              <div className="flex items-center gap-3">
                <img
                  src={
                    payload.logoUrl ||
                    payload.storeLogo ||
                    matchedStore?.storeLogo ||
                    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&auto=format&fit=crop&q=80'
                  }
                  alt={storeName}
                  className="w-14 h-14 rounded-xl object-cover border border-neutral-200 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-neutral-900">{storeName}</h4>
                    <span className="px-2 py-0.5 rounded-md bg-white text-neutral-800 border border-neutral-200 font-mono text-xs font-bold">
                      {storeCode}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-700 text-[11px] font-bold">
                      {isChain ? '连锁品牌门店' : '独立单店'}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">{description}</p>
                </div>
              </div>
            </div>

            {/* 14 项基础入驻信息网格 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">1. 门店编号</span>
                <span className="font-mono font-bold text-neutral-900">{storeCode}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">2. 所属行业分类</span>
                <span className="font-bold text-neutral-900">{industryLabel}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">3. 是否连锁门店</span>
                <span className="font-bold text-neutral-900">
                  {isChain ? '是 (连锁门店)' : '否 (精品单店)'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">4. 商户主体类型</span>
                <span className="font-bold text-neutral-900">{merchantTypeLabel}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">
                  5. 营业执照注册号
                </span>
                <span className="font-mono font-bold text-neutral-900">{businessLicenseNo}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">6. 成立日期</span>
                <span className="font-mono font-bold text-neutral-900">{establishedDate}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">7. 门店营业时间</span>
                <span className="font-bold text-neutral-900">{businessHours}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">8. 法人代表姓名</span>
                <span className="font-bold text-neutral-900">{legalPersonName}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 font-medium">9. 法人联系手机</span>
                  <button
                    type="button"
                    onClick={() => setShowSensitivePhone(!showSensitivePhone)}
                    className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline"
                  >
                    {showSensitivePhone ? '隐藏' : '明文'}
                  </button>
                </div>
                <span className="font-mono font-bold text-neutral-900">
                  {showSensitivePhone ? legalPersonPhone : maskValue(legalPersonPhone, 3, 4)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">10. 门店客服座机</span>
                <span className="font-mono font-bold text-neutral-900">{storePhone}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60 col-span-2">
                <span className="text-[11px] text-neutral-400 font-medium block">
                  11. 所在省市区及详细经营地址
                </span>
                <span className="font-bold text-neutral-900">
                  {province} · {city} · {district} · {address}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-neutral-200/70 text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-neutral-500 font-medium">12. 门店特色标签：</span>
                {tags.map((t: string, i: number) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-full bg-white border border-neutral-200 text-neutral-700 font-medium text-[11px]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              <div className="text-neutral-600 font-medium">
                13. 签约技术服务费率：
                <span className="text-neutral-900 font-bold ml-1">
                  {payload.platformServiceFeeRate ??
                    Math.round((matchedStore?.commissionRate || 0.06) * 100)}
                  %
                </span>
              </div>
            </div>
          </div>
        )}

        {storeOnboardTab === 2 && (
          <div className="space-y-4">
            {/* 法人身份与结算银行卡信息 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
                <CreditCard size={15} className="text-neutral-700" />
                法人实名证件与第三方支付存管结算卡信息
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      法人身份证号 (敏感信息默认加密掩码)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitiveIdCard(!showSensitiveIdCard)}
                      className="text-[11px] font-bold text-neutral-700 hover:text-neutral-900 underline flex items-center gap-1"
                    >
                      {showSensitiveIdCard ? <EyeOff size={12} /> : <Eye size={12} />}
                      {showSensitiveIdCard ? '隐藏号码' : '查看完整证件号'}
                    </button>
                  </div>
                  <span className="font-mono text-sm font-bold text-neutral-900">
                    {showSensitiveIdCard
                      ? revealMaskedDemo(legalPersonIdCard, '440301198608192817')
                      : maskValue(legalPersonIdCard, 6, 4)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      结算银行账号 (银盛支付通道进件卡号)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitiveBankNo(!showSensitiveBankNo)}
                      className="text-[11px] font-bold text-neutral-700 hover:text-neutral-900 underline flex items-center gap-1"
                    >
                      {showSensitiveBankNo ? <EyeOff size={12} /> : <Eye size={12} />}
                      {showSensitiveBankNo ? '隐藏卡号' : '查看完整卡号'}
                    </button>
                  </div>
                  <span className="font-mono text-sm font-bold text-neutral-900">
                    {showSensitiveBankNo
                      ? revealMaskedDemo(bankAccountNo, '6225887551089980834')
                      : maskValue(bankAccountNo, 4, 4)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    开户银行支行名称
                  </span>
                  <span className="font-bold text-neutral-900">{bankName}</span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    结算账户开户名
                  </span>
                  <span className="font-bold text-neutral-900">{bankAccountName}</span>
                </div>
              </div>
            </div>

            {/* 4 张核心资质证照核验 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <ImageIcon size={15} className="text-neutral-700" />
                  营业执照、经营许可证与法人双面身份证影印件 (点击图片放大二次核验)
                </h5>
                <span className="text-[11px] text-neutral-500 font-medium">OCR 证照影像存证</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {certs.map((c: any, i: number) => (
                  <div
                    key={i}
                    onClick={() => setLightboxImage(c)}
                    className="group cursor-pointer rounded-xl border border-neutral-200/80 overflow-hidden bg-white hover:border-neutral-400 transition-all"
                  >
                    <div className="relative h-28 overflow-hidden bg-neutral-900">
                      <img
                        src={c.url}
                        alt={c.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-neutral-900/80 text-white text-[10px] font-bold">
                        {c.badge}
                      </span>
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-2.5 py-1 rounded-lg bg-white text-neutral-900 text-[11px] font-bold flex items-center gap-1 shadow-md">
                          <ZoomIn size={12} /> 高清核验
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold text-neutral-900 truncate">{c.title}</div>
                      <div className="text-[10px] text-neutral-500 truncate mt-0.5">{c.subtitle}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {storeOnboardTab === 3 && (
          <div className="space-y-4">
            {/* 门店现场三张实景照 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <Store size={15} className="text-neutral-700" />
                  门店门头照、堂食环境照与收银台实景照片 (点击图片放大二次核验)
                </h5>
                <span className="text-[11px] text-neutral-500 font-medium">共 3 张必传现场照片</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {storePhotos.map((p: any, i: number) => (
                  <div
                    key={i}
                    onClick={() => setLightboxImage(p)}
                    className="group cursor-pointer rounded-xl border border-neutral-200/80 overflow-hidden bg-white hover:border-neutral-400 transition-all"
                  >
                    <div className="relative h-32 overflow-hidden bg-neutral-900">
                      <img
                        src={p.url}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-neutral-900/80 text-white text-[10px] font-bold">
                        {p.badge}
                      </span>
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-2.5 py-1 rounded-lg bg-white text-neutral-900 text-[11px] font-bold flex items-center gap-1 shadow-md">
                          <ZoomIn size={12} /> 放大核验现场照
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold text-neutral-900">{p.title}</div>
                      <div className="text-[11px] text-neutral-500 mt-0.5">{p.subtitle}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 智能硬件配发与上级代理归属链 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-2.5">
                  <Cpu size={15} className="text-neutral-700" />
                  门店智能收银/语音播报硬件设备绑定清单
                </h5>
                <div className="space-y-2">
                  {hardwareList.map((hw: any, i: number) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-white border border-neutral-200/60 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-neutral-900">{hw.name}</div>
                        <div className="font-mono text-[11px] text-neutral-500">SN: {hw.sn}</div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 border border-neutral-200 text-[10px] font-bold block">
                          {hw.status}
                        </span>
                        <span className="text-[10px] text-neutral-500 font-medium">{hw.reward}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-2.5">
                  <GitBranch size={15} className="text-neutral-700" />
                  门店入驻归属代理商与推荐拓店关系
                </h5>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-neutral-200/60 flex items-center justify-between">
                    <span className="text-neutral-500 font-medium">上上级代理 (城市总代)：</span>
                    <span className="font-bold text-neutral-900">
                      {payload.upperUpperAgentName ||
                        payload.level1AgentName ||
                        matchedStore?.level1AgentName ||
                        '深圳福田总代 (P10789)'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-neutral-200/60 flex items-center justify-between">
                    <span className="text-neutral-500 font-medium">直属上级代理 (区域代理)：</span>
                    <span className="font-bold text-neutral-900">
                      {payload.boundAgentName ||
                        payload.level2AgentName ||
                        matchedStore?.level2AgentName ||
                        audit.applicantName}{' '}
                      ({payload.boundAgentCode || payload.level2AgentCode || 'P20881'})
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-neutral-200/60 flex items-center justify-between">
                    <span className="text-neutral-500 font-medium">入驻后默认分润方案：</span>
                    <span className="font-bold text-neutral-900">
                      到店 ¥1.00/单 · 外卖 ¥1.00/份 · 收银 5%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================
  // 4. 解绑门店审核 (STORE_UNBIND_AUDIT) 渲染内容 (黑白灰极简风格)
  // ==========================================
  const renderStoreUnbindAuditContent = () => {
    const storeName = payload.storeName || matchedStore?.storeName || audit.targetName;
    const storeCode = payload.storeCode || matchedStore?.id || audit.targetId || 'M10089';
    const storeAddress =
      payload.storeAddress ||
      payload.address ||
      (matchedStore
        ? `${matchedStore.region || ''}${matchedStore.address || ''}`
        : '广东省深圳市福田区深南大道1008号');

    const chain = payload.hierarchyChain || {
      hq: {
        name: '拼就乐总平台 (官方总部)',
        code: 'P10001',
        roleLabel: '顶层平台总控',
        splitRate: 1.5,
        impactAfterUnbind: '维持平台基础技术服务费清算，接管无主分润路由'
      },
      upperUpperAgent: {
        name: matchedStore?.level1AgentName || '深圳福田总代 (华盛代理运营中心)',
        code: 'P10789',
        roleLabel: '上上级代理商 · 一级代理 (城市总代)',
        region: '广东省深圳市全市',
        phone: '13800138001',
        splitRate: 2.5,
        impactAfterUnbind: '解绑后将保留/或按挂靠规则重新划归城市总代直管池'
      },
      upperAgent: {
        name: matchedStore?.level2AgentName || audit.applicantName || '华强北运营部 (张伟)',
        code: 'P20108',
        roleLabel: '直属上级代理商 · 二级代理 (区域代理)',
        region: '深圳市福田区/南山区',
        phone: '13900139002',
        splitRate: 2.0,
        impactAfterUnbind: '解除直属挂靠绑定，停止该门店后续订单流水抽佣分账'
      },
      directPartner: {
        name: matchedStore?.partnerName || '陈拓客 (金牌拓店合伙人)',
        code: 'P30501',
        roleLabel: '直属拓店推荐人 · 普通代理 (拓店合伙人/BD)',
        region: '福田核心商圈',
        phone: '13757123344',
        splitRate: 1.0,
        impactAfterUnbind: '同步解除拓店推荐挂靠与管道佣金提成'
      }
    };

    const unbindCheck = payload.unbindVerification || {
      unsettledAmount: payload.unsettledBalance || '¥ 0.00 (T+1 综合账户/拼就乐账户账单已全部结清)',
      activeOrdersCount: '0 笔在途未核销订单',
      hardwareRecoveryStatus:
        payload.hardwareStatus ||
        `已收回智能桌牌音箱 ${payload.deviceCount || matchedStore?.deviceCount || 15} 套 (主控SN: ${
          payload.speakerSn || matchedStore?.speakerSn || 'SN-PJL-99201'
        })`,
      depositDeductStatus: '0元免押设备完好入库，双方签署《解绑确认函》',
      unbindReason:
        payload.reason ||
        audit.targetDetail ||
        '商户经营主体变更及商圈搬迁，经直属上级代理与上上级城市总代共同核实同意申请解绑。'
    };

    return (
      <div className="space-y-4">
        {/* 申请解绑门店与上级、上上级代理商完整关系链路图 (黑白灰风格) */}
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-neutral-200/70">
            <div>
              <h5 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                <GitBranch size={16} className="text-neutral-700" />
                申请解绑门店与【直属上级代理】及【上上级代理】组织归属与分润切断链路
              </h5>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                完整展示：顶层平台总部 ➔ 上上级代理 (一级城市总代) ➔ 直属上级代理 (二级区域代理) ➔ 直属拓店方 ➔ 申请解绑门店
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white text-neutral-700 border border-neutral-200 text-xs font-bold">
              涉及 4 级上下游分润链路
            </span>
          </div>

          <div className="space-y-2.5">
            {/* Level 0: 顶层平台总部 */}
            <div className="p-3 rounded-xl bg-white border border-neutral-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white font-bold text-[11px]">
                  顶层平台总部
                </span>
                <div>
                  <span className="font-bold text-neutral-900">{chain.hq.name}</span>
                  <span className="font-mono text-neutral-400 ml-1.5">({chain.hq.code})</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-neutral-500">
                  当前分润：<strong className="text-neutral-900">{chain.hq.splitRate ?? 1.0}%</strong>
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 text-[11px] font-medium">
                  {chain.hq.impactAfterUnbind || chain.hq.unbindImpact}
                </span>
              </div>
            </div>

            <div className="flex justify-center text-neutral-400 text-xs font-bold">
              ↓ 下辖一级城市总代 (门店的上上级代理关系)
            </div>

            {/* Level 1: 上上级代理商 (一级城市总代) */}
            <div className="p-3.5 rounded-xl bg-white border border-neutral-300 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-800 text-white font-bold text-[11px] shrink-0">
                  上上级代理 (一级总代)
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-neutral-900">
                      {chain.upperUpperAgent.name}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 font-mono font-bold text-[11px]">
                      编号：{chain.upperUpperAgent.code}
                    </span>
                    <span className="text-[11px] text-neutral-500 font-medium">
                      {chain.upperUpperAgent.roleLabel || chain.upperUpperAgent.roleName}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    管辖区域：{chain.upperUpperAgent.region} · 负责人电话：
                    {showSensitivePhone
                      ? chain.upperUpperAgent.phone || chain.upperUpperAgent.contact
                      : maskValue(chain.upperUpperAgent.phone || '13800138001', 3, 4)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-neutral-900 text-xs">
                  原享跨级分润：{chain.upperUpperAgent.splitRate ?? 2.0}%
                </div>
                <div className="text-[11px] font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 mt-1">
                  解绑影响：{chain.upperUpperAgent.impactAfterUnbind || chain.upperUpperAgent.unbindImpact}
                </div>
              </div>
            </div>

            <div className="flex justify-center text-neutral-400 text-xs font-bold">
              ↓ 下辖二级区域代理 (门店的直属上级代理关系)
            </div>

            {/* Level 2: 直属上级代理商 (二级区县代理) */}
            <div className="p-3.5 rounded-xl bg-white border border-neutral-300 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-700 text-white font-bold text-[11px] shrink-0">
                  直属上级代理 (二级代理)
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-neutral-900">
                      {chain.upperAgent.name}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 font-mono font-bold text-[11px]">
                      编号：{chain.upperAgent.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-800 font-bold text-[10px]">
                      归属代理发起方
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    管辖区域：{chain.upperAgent.region} · 负责人电话：
                    {showSensitivePhone
                      ? chain.upperAgent.phone || chain.upperAgent.contact
                      : maskValue(chain.upperAgent.phone || '13900139002', 3, 4)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-neutral-900 text-xs">
                  原享门店直属分润：{chain.upperAgent.splitRate ?? 2.0}% ➔ 解绑后归 0%
                </div>
                <div className="text-[11px] font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 mt-1">
                  解绑影响：{chain.upperAgent.impactAfterUnbind || chain.upperAgent.unbindImpact}
                </div>
              </div>
            </div>

            {/* Level 3: 直属拓店推荐人 */}
            {chain.directPartner && (
              <>
                <div className="flex justify-center text-neutral-400 text-xs font-bold">
                  ↓ 下辖直属拓店合伙人 / BD
                </div>
                <div className="p-3 rounded-xl bg-white border border-neutral-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-1 rounded-lg bg-neutral-200 text-neutral-800 font-bold text-[11px]">
                      直属拓店方
                    </span>
                    <div>
                      <span className="font-bold text-neutral-900">{chain.directPartner.name}</span>
                      <span className="font-mono text-neutral-400 ml-1.5">
                        ({chain.directPartner.code})
                      </span>
                      <span className="text-[11px] text-neutral-500 ml-2">
                        {chain.directPartner.region}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-neutral-900 mr-2">
                      原享推荐分润 {chain.directPartner.splitRate ?? 1.0}% ➔ 0%
                    </span>
                    <span className="text-[11px] text-neutral-500 font-medium">
                      {chain.directPartner.impactAfterUnbind || chain.directPartner.unbindImpact}
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-center text-neutral-500 text-xs font-bold">
              ✂ 申请解除挂靠与分润绑定关系 ✂
            </div>

            {/* Target Store: 申请解绑门店 */}
            <div className="p-4 rounded-xl bg-white border-2 border-neutral-900 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
                  <Store size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-neutral-900 text-white font-bold text-[10px]">
                      申请解绑目标门店
                    </span>
                    <span className="text-base font-bold text-neutral-900">{storeName}</span>
                    <span className="font-mono font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                      编号：{storeCode}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1">
                    经营地址：{storeAddress}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPreviewStoreArchive({
                    code: storeCode,
                    name: storeName,
                    industry: payload.industry || matchedStore?.industry || '餐饮美食',
                    district: storeAddress,
                    splitRate: Math.round((matchedStore?.commissionRate || 0.06) * 100),
                    status: '申请解绑核验中'
                  })
                }
                className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 border border-neutral-200 font-bold text-xs transition-colors"
              >
                查看门店完整档案
              </button>
            </div>
          </div>
        </div>

        {/* 解绑前置财务清算与硬件回收核查项 */}
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-4">
          <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
            <ShieldAlert size={15} className="text-neutral-700" />
            解绑前置财务结清、在途订单与硬件设备回收核验
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
              <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                1. 未结清分账账单核查
              </span>
              <span className="font-bold text-neutral-900">{unbindCheck.unsettledAmount}</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
              <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                2. 在途未核销团购/外卖订单
              </span>
              <span className="font-bold text-neutral-900">{unbindCheck.activeOrdersCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
              <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                3. 拼就乐智能云音箱/收银硬件回收状态
              </span>
              <span className="font-bold text-neutral-900">
                {unbindCheck.hardwareRecoveryStatus}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
              <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                4. 协议解约与违约金核定
              </span>
              <span className="font-bold text-neutral-900">{unbindCheck.depositDeductStatus}</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-neutral-200/60 md:col-span-2">
              <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                5. 解绑申请详细说明与上下级会签意见
              </span>
              <span className="font-bold text-neutral-900">{unbindCheck.unbindReason}</span>
            </div>
          </div>
        </div>

        {/* 可折叠：解绑后底层支付分账路由变更技术细则 */}
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 overflow-hidden">
          <div
            onClick={() => setExpandUnbindTechRules(!expandUnbindTechRules)}
            className="p-3.5 hover:bg-neutral-200/40 transition-colors cursor-pointer flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-800">
              <HelpCircle size={15} className="text-neutral-500" />
              <span>展开查看《解绑门店后第三方支付分账路由与历史账单归属细则》</span>
            </div>
            {expandUnbindTechRules ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </div>
          {expandUnbindTechRules && (
            <div className="p-4 border-t border-neutral-200/70 text-xs text-neutral-600 space-y-1.5 bg-white">
              <p>
                • <strong>实时分账切断：</strong>审批通过瞬间，系统自动向综合账户（银盛）及拼就乐账户下发分账接收方解绑指令，直属上级（{chain.upperAgent.code}）与拓店方不再参与该门店新产生订单的分润。
              </p>
              <p>
                • <strong>上上级（一级城市总代）关系处理：</strong>若门店属于仅脱离二级区域代理，则自动上浮归入上上级代理（{chain.upperUpperAgent.name} · {chain.upperUpperAgent.code}）公海池直管；若为彻底关店退网，则同步终止上上级管道抽佣。
              </p>
              <p>
                • <strong>历史订单退款追溯：</strong>解绑生效前已产生的历史交易若发生售后退款，仍按原分账链路等比例回退各分润主体资金。
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const catConfig = AUDIT_CATEGORY_CONFIG[audit.category];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-200">
      {/* GPT风格主弹窗：纯白背景、极简黑灰边框与圆角 */}
      <div className="bg-white rounded-3xl shadow-2xl border border-neutral-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* 顶栏 (参考 GPT 风格：干净白底、黑色标题、右上角浅灰圆形关闭按钮，仅状态胶囊使用绿/红/黄) */}
        <div className="px-6 py-4 bg-white border-b border-neutral-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#f4f4f5] text-neutral-800 border border-neutral-200/80">
              {catConfig.label}
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base md:text-lg font-bold text-neutral-900">{audit.title}</h3>
                <span className="text-xs font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-md border border-neutral-200">
                  工单号：{audit.id}
                </span>
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                归属代理：{audit.applicantName} ({audit.applicantRole}) · 提交时间：{audit.createdAt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* 仅状态使用语义色：待风控审核用黄色，通过用绿色，驳回用红色 */}
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
                audit.status === 'pending'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : audit.status === 'approved'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-red-50 text-red-600 border-red-200'
              }`}
            >
              {audit.status === 'pending' && <Clock size={13} />}
              {audit.status === 'approved' && <CheckCircle2 size={13} />}
              {audit.status === 'rejected' && <XCircle size={13} />}
              {audit.status === 'pending'
                ? '待风控审核'
                : audit.status === 'approved'
                ? '已审批通过'
                : '已审批驳回'}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center transition-colors"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* =========================================================
            区域一：审核区 (Audit Details Inspection Region)
            独立滚动区域，专注于业务资料、分润明细与上下级链路核验
        ========================================================= */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              审核信息核验区
            </span>
            <span className="text-[11px] text-neutral-400">
              归属代理：{audit.applicantName}
            </span>
          </div>

          {/* 申请摘要横幅 */}
          <div className="bg-[#f7f7f8] rounded-2xl p-4 border border-neutral-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md bg-neutral-900 text-white font-bold text-[11px]">
                审核目标对象
              </span>
              <span className="font-bold text-neutral-900 text-sm">{audit.targetName}</span>
              <span className="font-mono text-neutral-600 font-bold">
                (编号：{payload.agentCode || payload.storeCode || audit.targetId})
              </span>
            </div>
            <div className="text-neutral-600 font-medium">{audit.targetDetail}</div>
          </div>

          {/* 四大类专属精细化内容 */}
          {audit.category === 'AGENT_AUDIT' && renderAgentAuditContent()}
          {audit.category === 'SPLIT_AUDIT' && renderSplitAuditContent()}
          {audit.category === 'STORE_ONBOARD_AUDIT' && renderStoreOnboardAuditContent()}
          {audit.category === 'STORE_UNBIND_AUDIT' && renderStoreUnbindAuditContent()}
        </div>

        {/* =========================================================
            区域二：审核意见区 (Separated Audit Opinion & Action Region)
            与上方“审核区”物理分隔成独立区域
        ========================================================= */}
        <div className="px-6 py-4 bg-[#f4f4f5] border-t-2 border-neutral-200 shrink-0 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareText size={15} className="text-neutral-800" />
              <span className="text-xs font-bold text-neutral-900">
                审核意见与审批决议区 (独立区域)
              </span>
            </div>

            {isPending && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  '资质与分润核验无误，准予通过',
                  '证照与银盛进件信息一致，同意开通',
                  '上下级关系与账单核清，同意解绑',
                  '资料缺漏或分润金额超限，予以驳回'
                ].map((quickText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAuditNote(quickText)}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-neutral-200/80 text-neutral-700 border border-neutral-200/80 text-[11px] font-medium transition-colors"
                  >
                    +{quickText}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isPending ? (
            <textarea
              value={auditNote}
              onChange={e => setAuditNote(e.target.value)}
              rows={2}
              placeholder="在此输入平台风控审批意见或驳回整改原因..."
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 font-medium focus:outline-none focus:border-neutral-400 transition-all resize-none"
            />
          ) : (
            <div
              className={`rounded-xl p-3.5 border flex flex-wrap items-center justify-between gap-3 text-xs ${
                audit.status === 'approved'
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-red-50/70 border-red-200 text-red-900'
              }`}
            >
              <div className="space-y-0.5 flex-1">
                <span className="text-[11px] font-bold block">
                  {audit.status === 'approved' ? '已通过审核意见：' : '已驳回审核意见：'}
                </span>
                <span className="font-bold">
                  {audit.auditComment || '系统风控自动归档'}
                </span>
              </div>
              <div className="text-right text-[11px] opacity-80 shrink-0">
                <div>审批人：{audit.auditorName || '总平台风控中心'}</div>
                <div className="font-mono">{audit.auditedAt}</div>
              </div>
            </div>
          )}

          {/* 底部按钮行：仅通过用绿色，驳回用红色，其余黑白灰 */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-neutral-500">
              提示：敏感证件与密码已默认脱敏保护；点击“通过审核”或“驳回申请”将进入二次确认弹窗。
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-bold transition-colors"
              >
                关闭窗口
              </button>
              {isPending && isHQ && (
                <>
                  <button
                    type="button"
                    onClick={() => setConfirmActionModal({ type: 'REJECT' })}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <XCircle size={14} />
                    驳回申请
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmActionModal({ type: 'APPROVE' })}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 size={14} />
                    通过审核并下发
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          二次弹窗 1：审批通过 / 驳回申请 二次风控确认弹窗
      ========================================================= */}
      {confirmActionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-5 bg-white border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    confirmActionModal.type === 'APPROVE'
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      : 'bg-red-50 text-red-600 border border-red-200'
                  }`}
                >
                  {confirmActionModal.type === 'APPROVE' ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <AlertTriangle size={20} />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">
                    {confirmActionModal.type === 'APPROVE'
                      ? `二次确认：准予通过【${catConfig.label}】`
                      : `二次确认：驳回【${catConfig.label}】申请`}
                  </h4>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    目标对象：{audit.targetName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmActionModal(null)}
                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-[#f7f7f8] border border-neutral-200/80 space-y-1.5">
                <div className="font-bold text-neutral-900">本次审批生效后系统将自动执行：</div>
                {confirmActionModal.type === 'APPROVE' ? (
                  <ul className="text-neutral-600 space-y-1 list-disc pl-4">
                    {audit.category === 'AGENT_AUDIT' && (
                      <>
                        <li>正式激活代理商账号 ({payload.agentCode || audit.targetId}) 并挂载至上级渠道树；</li>
                        <li>同步生效代理商分润权益与 RBAC 后台角色权限。</li>
                      </>
                    )}
                    {audit.category === 'SPLIT_AUDIT' && (
                      <>
                        <li>立即更新门店到店/外卖固定金额分润与收银比例；</li>
                        <li>新产生订单将按更新后的分润标准通过综合账户（银盛）/拼就乐账户实时拆账。</li>
                      </>
                    )}
                    {audit.category === 'STORE_ONBOARD_AUDIT' && (
                      <>
                        <li>门店状态变更为“营业中”，生成聚合收款码与分账档案；</li>
                        <li>激活绑定的智能桌牌音箱硬件并关联至归属代理分润链。</li>
                      </>
                    )}
                    {audit.category === 'STORE_UNBIND_AUDIT' && (
                      <>
                        <li>立即解除该门店与直属上级代理及拓店方的分润绑定关系；</li>
                        <li>按上上级代理（一级城市总代）管辖规则完成归属移交与路由切换。</li>
                      </>
                    )}
                  </ul>
                ) : (
                  <p className="text-red-600 font-bold">
                    驳回后该工单将退回归属代理 ({audit.applicantName})，原业务参数与组织绑定关系保持不变。
                  </p>
                )}
              </div>

              <div>
                <label className="font-bold text-neutral-800 block mb-1.5">
                  最终核定审核意见 {confirmActionModal.type === 'REJECT' && '(驳回必填原因)'}：
                </label>
                <textarea
                  value={auditNote}
                  onChange={e => setAuditNote(e.target.value)}
                  rows={3}
                  placeholder={
                    confirmActionModal.type === 'APPROVE'
                      ? '默认：平台风控核验通过，准予生效'
                      : '请填写具体驳回原因以便归属代理修改后重新提交...'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-neutral-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmActionModal(null)}
                  className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold"
                >
                  返回再核对一下
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const finalNote =
                      auditNote.trim() ||
                      (confirmActionModal.type === 'APPROVE'
                        ? '平台风控终审通过，各项资质与分润链路核验无误。'
                        : '资料或分润配置不符合风控规范，予以驳回。');
                    if (confirmActionModal.type === 'APPROVE') {
                      onApprove(audit.id, finalNote);
                    } else {
                      onReject(audit.id, finalNote);
                    }
                    setConfirmActionModal(null);
                  }}
                  className={`px-5 py-2 rounded-xl text-white font-bold ${
                    confirmActionModal.type === 'APPROVE'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {confirmActionModal.type === 'APPROVE' ? '确认通过并下发' : '确认驳回申请'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          二次弹窗 2：高清证照与门店现场照片放大核验弹窗
      ========================================================= */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur-xs z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-neutral-900 rounded-2xl border border-neutral-700 max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-neutral-800 flex items-center justify-between text-white">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{lightboxImage.title}</span>
                  {lightboxImage.badge && (
                    <span className="px-2 py-0.5 rounded bg-neutral-700 text-neutral-200 text-[10px] font-bold">
                      {lightboxImage.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">{lightboxImage.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-4 bg-black flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                className="max-h-[65vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="px-5 py-3 bg-neutral-900 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
              <span>防伪水印校验：已通过平台影像哈希核验与工商/实名比对</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="px-4 py-1.5 rounded-xl bg-white text-neutral-900 font-bold"
              >
                完成核验关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          二次弹窗 3：拼就乐代理招商政策标准对照一览表弹窗
      ========================================================= */}
      {showPolicyStandardModal && (
        <div
          onClick={() => setShowPolicyStandardModal(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl border border-neutral-200 max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 bg-white border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-neutral-900">
                  拼就乐官方代理商招商政策标准对照表
                </h4>
                <p className="text-xs text-neutral-500 mt-0.5">
                  用于风控审核时核验新开设代理商的保证金、合作费用、配货方案与级别权益是否合规
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyStandardModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <h5 className="font-bold text-neutral-900 mb-2">
                  一、一级代理商（城市总代）四类城市标准政策对照
                </h5>
                <table className="w-full text-left border-collapse border border-neutral-200">
                  <thead>
                    <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
                      <th className="p-2.5 border-r border-neutral-200">城市级别</th>
                      <th className="p-2.5 border-r border-neutral-200">合作费用</th>
                      <th className="p-2.5 border-r border-neutral-200">平台保证金</th>
                      <th className="p-2.5 border-r border-neutral-200">产品配货方案</th>
                      <th className="p-2.5">年度达标福利</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {Object.values(CITY_TIER_POLICIES).map(tier => (
                      <tr key={tier.tier} className="hover:bg-neutral-50">
                        <td className="p-2.5 font-bold text-neutral-900 border-r border-neutral-200">
                          {tier.name}
                        </td>
                        <td className="p-2.5 font-bold border-r border-neutral-200">
                          {tier.cooperationFeeWan} 万元
                        </td>
                        <td className="p-2.5 font-bold border-r border-neutral-200">
                          {tier.depositWan} 万元
                        </td>
                        <td className="p-2.5 text-neutral-600 border-r border-neutral-200">
                          {tier.productOptions.map(o => o.label).join(' 或 ')}
                        </td>
                        <td className="p-2.5 text-neutral-800 font-medium">
                          {tier.annualTargetBenefit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h5 className="font-bold text-neutral-900 mb-2">
                  二、二级代理商 / 普通代理 / 个人创业者(BD) 标准政策对照
                </h5>
                <table className="w-full text-left border-collapse border border-neutral-200">
                  <thead>
                    <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
                      <th className="p-2.5 border-r border-neutral-200">代理层级</th>
                      <th className="p-2.5 border-r border-neutral-200">合作费用</th>
                      <th className="p-2.5 border-r border-neutral-200">保证金</th>
                      <th className="p-2.5 border-r border-neutral-200">硬件设备配额</th>
                      <th className="p-2.5">核心合作权益</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {(['LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'] as const).map(rk => {
                      const cfg = ROLE_DEFAULT_POLICIES[rk];
                      return (
                        <tr key={rk} className="hover:bg-neutral-50">
                          <td className="p-2.5 font-bold text-neutral-900 border-r border-neutral-200">
                            {ROLE_DISPLAY_NAMES[rk]}
                          </td>
                          <td className="p-2.5 font-bold border-r border-neutral-200">
                            {(cfg.cooperationFee / 10000).toFixed(1)} 万元
                          </td>
                          <td className="p-2.5 font-bold border-r border-neutral-200">
                            {(cfg.depositAmount / 10000).toFixed(1)} 万元
                          </td>
                          <td className="p-2.5 text-neutral-600 border-r border-neutral-200">
                            {cfg.productAllocationDesc}
                          </td>
                          <td className="p-2.5 text-neutral-700">
                            {(cfg.cooperationRights || []).slice(0, 2).join('；')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="px-6 py-3 bg-[#f7f7f8] border-t border-neutral-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPolicyStandardModal(false)}
                className="px-5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold"
              >
                已知悉并关闭对照表
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          二次弹窗 4：分润规则 (优先分上级) 与固定金额实时模拟测算弹窗
      ========================================================= */}
      {showSplitRulesModal && (
        <div
          onClick={() => setShowSplitRulesModal(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl border border-neutral-200 max-w-2xl w-full overflow-hidden"
          >
            <div className="px-6 py-4 bg-white border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Calculator size={18} className="text-neutral-800" />
                <div>
                  <h4 className="text-base font-bold text-neutral-900">
                    分润兜底规则说明 (优先分上级) & 固定金额分账测算
                  </h4>
                  <p className="text-xs text-neutral-500">
                    对应门店到店/外卖固定金额分润（0.3~1.5元/单）清分逻辑核验
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSplitRulesModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#f7f7f8] border border-neutral-200 space-y-1.5 text-neutral-800">
                <div className="font-bold text-sm flex items-center gap-1.5 text-neutral-900">
                  <ShieldAlert size={16} className="text-neutral-700" />
                  核心分润原则：定额分润优先保障上级，单方分成限定 0.3~1.5 元区间
                </div>
                <p className="leading-relaxed text-neutral-600">
                  1. 到店业务与外卖业务均采用<strong>单笔固定金额拆账（各方 0.3 ~ 1.5 元不等）</strong>，系统严格按照<strong>【顶层平台总部 ➔ 一级代理(城市总代) ➔ 二级代理(区域代理) ➔ 普通代理/BD】</strong>优先级依次划拨。
                </p>
                <p className="leading-relaxed text-neutral-600">
                  2. 每产生一笔有效核销订单，银盛分账网关实时按核定固定金额拆分至各方存管子账户。
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f7f8] border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-neutral-800">
                    输入模拟日均到店/外卖有效订单数 (单)：
                  </span>
                  <input
                    type="number"
                    value={simulationOrderCount}
                    onChange={e => setSimulationOrderCount(Math.max(1, Number(e.target.value)))}
                    className="w-32 px-3 py-1.5 rounded-xl border border-neutral-300 font-mono font-bold text-right text-sm bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-neutral-200">
                    <div className="text-neutral-400 font-medium mb-1">
                      到店业务日均分润池 ({simulationOrderCount}单)
                    </div>
                    <div className="text-sm font-bold text-neutral-900">
                      各方分润合计：¥{' '}
                      {(
                        simulationOrderCount *
                        (payload.afterSettings?.inStoreTotalFixed ?? 2.9)
                      ).toFixed(2)}
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      单笔定额合计：¥{(payload.afterSettings?.inStoreTotalFixed ?? 2.9).toFixed(2)}/单
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-neutral-200">
                    <div className="text-neutral-400 font-medium mb-1">
                      外卖业务日均分润池 ({simulationOrderCount}份)
                    </div>
                    <div className="text-sm font-bold text-neutral-900">
                      各方分润合计：¥{' '}
                      {(
                        simulationOrderCount *
                        (payload.afterSettings?.deliveryTotalFixed ?? 3.0)
                      ).toFixed(2)}
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      单份定额合计：¥{(payload.afterSettings?.deliveryTotalFixed ?? 3.0).toFixed(2)}/份
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSplitRulesModal(false)}
                  className="px-5 py-2 rounded-xl bg-neutral-900 text-white font-bold"
                >
                  关闭分账测算窗口
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          二次弹窗 5：关联门店完整档案预览弹窗
      ========================================================= */}
      {previewStoreArchive && (
        <div
          onClick={() => setPreviewStoreArchive(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl border border-neutral-200 max-w-lg w-full overflow-hidden"
          >
            <div className="px-5 py-4 bg-white border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store size={18} className="text-neutral-800" />
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">
                    门店完整档案核验 · {previewStoreArchive.name}
                  </h4>
                  <span className="text-[11px] font-mono text-neutral-500">
                    门店编号：{previewStoreArchive.code}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewStoreArchive(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/70">
                  <span className="text-neutral-400 font-medium block">门店名称</span>
                  <span className="font-bold text-neutral-900">{previewStoreArchive.name}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/70">
                  <span className="text-neutral-400 font-medium block">所属行业</span>
                  <span className="font-bold text-neutral-900">
                    {previewStoreArchive.industry || '餐饮美食'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/70">
                  <span className="text-neutral-400 font-medium block">所在地区</span>
                  <span className="font-bold text-neutral-900">{previewStoreArchive.district}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/70">
                  <span className="text-neutral-400 font-medium block">签约服务费率</span>
                  <span className="font-bold text-neutral-900">
                    {previewStoreArchive.splitRate}%
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/70 text-neutral-700 font-medium">
                综合账户（银盛）进件状态：已完成三证合一核验并开通 T+1 自动分账存管账户。
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewStoreArchive(null)}
                  className="px-4 py-2 rounded-xl bg-neutral-900 text-white font-bold"
                >
                  关闭档案预览
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
