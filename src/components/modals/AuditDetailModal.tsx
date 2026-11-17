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
  MessageSquareText,
  RotateCcw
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
  readOnly?: boolean;
  onReEdit?: (audit: UnifiedAuditItem) => void;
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
    label: '代理商入驻/注销审核'
  },
  SPLIT_AUDIT: {
    label: '分润审核'
  },
  STORE_ONBOARD_AUDIT: {
    label: '门店入驻/绑定审核'
  },
  STORE_UNBIND_AUDIT: {
    label: '解绑门店审核'
  }
};

export const AuditDetailModal: React.FC<AuditDetailModalProps> = ({
  audit,
  onClose,
  onApprove,
  onReject,
  readOnly = false,
  onReEdit
}) => {
  const { accounts, stores, currentUser, viewMode } = useApp();
  const isHQ = currentUser.role === 'HEADQUARTERS' && !readOnly;
  const isMobile = viewMode === 'MOBILE';
  const auditNoteInputRef = React.useRef<HTMLTextAreaElement>(null);

  // Review note state
  const [auditNote, setAuditNote] = useState(
    audit?.auditComment ||
      '经拼就乐平台风控中心核验，资质完备真实，资金清算与分账链路合规，准予通过。'
  );

  // Progressive disclosure ("该隐藏的隐藏") states
  const [showSensitiveIdCard, setShowSensitiveIdCard] = useState(false);
  const [showSensitiveBankNo, setShowSensitiveBankNo] = useState(false);
  const [showSensitivePhone, setShowSensitivePhone] = useState(false);

  const [expandAgentPolicy, setExpandAgentPolicy] = useState(false);

  // Sub-tabs for multi-step views
  const [agentStepTab, setAgentStepTab] = useState<'STEP1' | 'STEP2'>('STEP1');
  const [storeOnboardTab, setStoreOnboardTab] = useState<1 | 2 | 3>(1);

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
  const auditorDisplay = currentUser.username
    ? `${currentUser.name} (${currentUser.username})`
    : currentUser.phone
    ? `${currentUser.name} (${currentUser.phone})`
    : currentUser.name;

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

    if (payload.subType === 'AGENT_UNBIND') {
      const unbindReason =
        payload.unbindReason ||
        audit.targetDetail?.replace(/^.*解绑\/注销原因：/, '') ||
        '业务范围调整/合同到期注销，已清点结清所有交易分润款项及硬件设备';
      const subAgentsCount =
        payload.subAgentsCount ??
        accounts.filter(a => a.parentId === agentCode && a.accountType !== 'SUB_OPERATOR').length;
      const boundStoresCount =
        payload.boundStoresCount ??
        stores.filter(
          s =>
            s.partnerId === agentCode ||
            s.level2AgentId === agentCode ||
            s.level1AgentId === agentCode
        ).length;

      const matchedApplicant = accounts.find(a => a.id === audit.applicantId);
      const applicantLevelText =
        matchedApplicant?.levelName ||
        (audit.applicantRole === 'HEADQUARTERS'
          ? '拼就乐平台总部'
          : ROLE_DISPLAY_NAMES[audit.applicantRole] || audit.applicantRole);

      return (
        <div className="space-y-3.5">
          {/* 1. 拟解绑/注销代理商主体档案 */}
          <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
            <div
              className={`flex ${
                isMobile ? 'flex-col items-start' : 'items-center justify-between'
              } gap-2 mb-3 pb-2.5 border-b border-neutral-200/70`}
            >
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                <Building2 size={15} className="text-neutral-700 shrink-0" />
                <span>1. 申请解绑/注销代理商主体信息</span>
              </h5>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap shrink-0">
                代理商解绑/注销审核 · 编号：{agentCode}
              </span>
            </div>

            <div
              className={`grid ${
                isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
              } gap-2.5 text-xs`}
            >
              <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                  拟解绑/注销代理商全称
                </span>
                <span className="font-bold text-neutral-900 text-sm break-words">{companyName}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                  当前代理商层级
                </span>
                <span className="font-bold text-neutral-900 text-sm break-words">{roleLabel}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                  原授权代理区域
                </span>
                <span className="font-bold text-neutral-900 flex items-center gap-1 break-words">
                  <MapPin size={13} className="text-neutral-500 shrink-0" />
                  <span>{region}</span>
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                  负责人姓名
                </span>
                <span className="font-bold text-neutral-900">{contactName}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                <div className="flex items-center justify-between mb-0.5 gap-2">
                  <span className="text-[11px] text-neutral-400 font-medium">
                    负责人联系电话
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSensitivePhone(!showSensitivePhone)}
                    className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline flex items-center gap-0.5 whitespace-nowrap shrink-0"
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
                  原合同授权周期 ({agencyDuration})
                </span>
                <span className="font-mono font-bold text-neutral-900 flex items-center gap-1 flex-wrap">
                  <Calendar size={13} className="text-neutral-500 shrink-0" />
                  <span>{contractStart} 至 {contractEnd}</span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. 解绑/注销后下级代理与门店归属上移承接方案 */}
          <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
            <div
              className={`flex ${
                isMobile ? 'flex-col items-start' : 'items-center justify-between'
              } gap-1 mb-2.5`}
            >
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                <GitBranch size={15} className="text-neutral-700 shrink-0" />
                <span>2. 解绑/注销后下级渠道与门店自动上移承接预览</span>
              </h5>
              <span className="text-[11px] font-medium text-neutral-500">
                审核通过后名下资产平滑移交至直属上级代理
              </span>
            </div>
            <div className="bg-white rounded-xl p-3.5 border border-neutral-200/70 flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-1.5 font-bold text-neutral-900 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-neutral-900 text-white text-[10px] whitespace-nowrap">
                  承接上级代理
                </span>
                <span>{parentName}</span>
                <span className="font-mono text-neutral-400">({parentCode})</span>
              </div>
              <span className="text-[11px] text-neutral-500">
                直属下级代理 <strong>{subAgentsCount}</strong> 家 · 关联门店 <strong>{boundStoresCount}</strong> 家
              </span>
            </div>
          </div>

          {/* 3. 解绑 / 注销审批原因说明 & 申请发起人 (完全对齐参考截图) */}
          <div className="bg-white rounded-2xl border border-neutral-200/90 p-4 space-y-3 text-xs">
            <div>
              <label className="block font-bold text-gray-800 mb-1.5 text-xs">
                解绑 / 注销审批原因说明 <span className="text-red-500">*</span>
              </label>
              <div className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-800 min-h-[68px] leading-relaxed whitespace-pre-wrap">
                {unbindReason}
              </div>
            </div>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="font-bold text-gray-800">申请发起人：</span>
                <span>
                  {audit.applicantName} ({applicantLevelText})
                </span>
              </div>
              <span className="text-orange-600 font-bold">流向：总部风控审核</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3.5">
        {/* 步骤切换栏：移动端纵向分行堆叠，PC端双列横排 */}
        <div
          className={`flex ${
            isMobile ? 'flex-col' : 'flex-col sm:flex-row'
          } items-stretch gap-1.5 bg-[#f4f4f5] p-1.5 rounded-2xl border border-neutral-200/80`}
        >
          <button
            type="button"
            onClick={() => setAgentStepTab('STEP1')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 ${
              agentStepTab === 'STEP1'
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                agentStepTab === 'STEP1'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              1
            </span>
            <span className="leading-snug">第一步：代理主体、组织架构与政策权益</span>
          </button>
          <button
            type="button"
            onClick={() => setAgentStepTab('STEP2')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 ${
              agentStepTab === 'STEP2'
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                agentStepTab === 'STEP2'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              2
            </span>
            <span className="leading-snug">第二步：系统登录账号与管理岗位核验</span>
          </button>
        </div>

        {agentStepTab === 'STEP1' ? (
          <div className="space-y-3.5">
            {/* 1. 代理主体与基本资料 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-2 mb-3 pb-2.5 border-b border-neutral-200/70`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <Building2 size={15} className="text-neutral-700 shrink-0" />
                  <span>1. 代理主体层级与基本资料</span>
                </h5>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-neutral-800 border border-neutral-200 whitespace-nowrap shrink-0">
                  代理商编号：{agentCode}
                </span>
              </div>

              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                } gap-2.5 text-xs`}
              >
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    代理商主体全称
                  </span>
                  <span className="font-bold text-neutral-900 text-sm break-words">{companyName}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    开设代理商层级
                  </span>
                  <span className="font-bold text-neutral-900 text-sm break-words">{roleLabel}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    授权代理区域范围
                  </span>
                  <span className="font-bold text-neutral-900 flex items-center gap-1 break-words">
                    <MapPin size={13} className="text-neutral-500 shrink-0" />
                    <span>{region}</span>
                  </span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    负责人姓名
                  </span>
                  <span className="font-bold text-neutral-900">{contactName}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-0.5 gap-2">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      负责人联系电话
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitivePhone(!showSensitivePhone)}
                      className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline flex items-center gap-0.5 whitespace-nowrap shrink-0"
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
                  <span className="font-mono font-bold text-neutral-900 flex items-center gap-1 flex-wrap">
                    <Calendar size={13} className="text-neutral-500 shrink-0" />
                    <span>{contractStart} 至 {contractEnd}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* 2. 开设后组织架构效果预览 (已移除关联/拟挂靠实体门店) */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1 mb-2.5`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <GitBranch size={15} className="text-neutral-700 shrink-0" />
                  <span>2. 开设后组织架构树形挂载预览</span>
                </h5>
                <span className="text-[11px] font-medium text-neutral-500">
                  审核通过后自动挂载至下属渠道树
                </span>
              </div>
              <div className="bg-white rounded-xl p-3 border border-neutral-200/70 space-y-2.5 text-xs font-mono">
                <div className="flex items-center gap-1.5 text-neutral-800 font-bold flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-neutral-900 text-white text-[10px] font-sans whitespace-nowrap shrink-0">
                    归属上级代理
                  </span>
                  <span className="break-words">{parentName}</span>
                  <span className="text-neutral-400 whitespace-nowrap">({parentCode})</span>
                  <span className="text-[11px] text-neutral-500 font-sans">
                    · {parentRoleLabel}
                  </span>
                </div>
                <div className={`${isMobile ? 'pl-2' : 'pl-6'} flex items-center gap-1.5 text-neutral-900 font-bold flex-wrap`}>
                  <span className="text-neutral-400 shrink-0">└──</span>
                  <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-900 text-[10px] font-sans whitespace-nowrap shrink-0">
                    本次申报代理
                  </span>
                  <span className="break-words">{companyName}</span>
                  <span className="text-neutral-600 whitespace-nowrap">({agentCode})</span>
                  <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 text-[10px] font-sans break-words">
                    {roleLabel} · {region}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. 可折叠：代理商政策与权益配置 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 overflow-hidden">
              <div
                onClick={() => setExpandAgentPolicy(!expandAgentPolicy)}
                className={`p-3.5 hover:bg-neutral-200/40 transition-colors cursor-pointer flex ${
                  isMobile ? 'flex-col items-stretch' : 'items-center justify-between'
                } gap-2.5`}
              >
                <div className="flex items-start gap-2">
                  <Sparkles size={16} className="text-neutral-700 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-bold text-neutral-900 leading-snug">
                      3. 代理政策与分润权益配置明细 (保证金 {policyRights.depositAmount ?? 3} 万 / 合作费{' '}
                      {policyRights.cooperationFee ?? 10} 万)
                    </h5>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      点击展开核对全量招商政策与分润权益指标
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      setShowPolicyStandardModal(true);
                    }}
                    className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <FileText size={12} className="shrink-0" />
                    <span>对照官方招商政策一览表</span>
                  </button>
                  <span className="p-1 rounded-lg bg-white border border-neutral-200 text-neutral-600 shrink-0">
                    {expandAgentPolicy ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </span>
                </div>
              </div>

              {expandAgentPolicy && (
                <div className="p-3.5 border-t border-neutral-200/70 bg-white">
                  <div
                    className={`grid ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-4'
                    } gap-2.5 text-xs`}
                  >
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
          /* 第二步：系统登录账号与负责人管理岗位设置 (已同步PC去掉查看明文与RBAC权限清单) */
          <div className="space-y-3.5">
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
                <Lock size={15} className="text-neutral-700 shrink-0" />
                <span>1. 代理商管理后台登录账号与负责人岗位设置</span>
              </h5>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                } gap-2.5 text-xs`}
              >
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-1">
                    系统登录账号 (手机号/专属账号)
                  </span>
                  <span className="font-mono text-sm font-bold text-neutral-900 break-all">
                    {loginAccount}
                  </span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      初始登录密码 (敏感字段默认隐藏)
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-neutral-900">
                    ••••••••••••
                  </span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-1">
                    负责人管理岗位名称
                  </span>
                  <span className="text-sm font-bold text-neutral-900 break-words">{positionTitle}</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-1">
                    数据隔离与管辖范围
                  </span>
                  <span className="text-xs font-bold text-neutral-800 break-words">{dataScope}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const isPlatformBeneficiary = (b: any) =>
    b?.roleType === 'PLATFORM' ||
    b?.roleType === 'HEADQUARTERS' ||
    b?.role === 'HEADQUARTERS' ||
    b?.accountId === 'usr_hq_admin' ||
    b?.accountCode === 'P10001' ||
    (typeof b?.roleLabel === 'string' && b.roleLabel.includes('顶层平台'));

  const defaultAfterSplitBeneficiaries = [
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

  const filteredSplitAfterBeneficiaries = (
    payload.afterSettings?.beneficiaries && payload.afterSettings.beneficiaries.length > 0
      ? payload.afterSettings.beneficiaries
      : defaultAfterSplitBeneficiaries
  ).filter((b: any) => !isPlatformBeneficiary(b));

  // ==========================================
  // 2. 分润审核 (SPLIT_AUDIT) 渲染内容
  // (已同步PC与移动端：删除“顶层平台 (总部)”、删除明细表上方的“共几方分润主体”区域并移至上方编号右侧)
  // ==========================================
  const renderSplitAuditContent = () => {
    const beneficiaries = filteredSplitAfterBeneficiaries.map((b: any, idx: number) => {
      const fallbackAmounts = [1.2, 0.8, 0.5];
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

    const rawBeforeBeneficiaries = (
      payload.beforeSettings?.beneficiaries && payload.beforeSettings.beneficiaries.length > 0
        ? payload.beforeSettings.beneficiaries
        : beneficiaries.map((b: any) => ({
            ...b,
            inStoreAmount: Math.min(1.5, Number((b.inStoreAmount + 0.2).toFixed(2))),
            deliveryAmount: Math.min(1.5, Number((b.deliveryAmount + 0.2).toFixed(2))),
            posOrderRate: Number((b.posOrderRate + 0.5).toFixed(1))
          }))
    ).filter((b: any) => !isPlatformBeneficiary(b));

    const beforeBeneficiaries = rawBeforeBeneficiaries.map((b: any, idx: number) => ({
      ...b,
      inStoreAmount: Number((b.inStoreAmount ?? beneficiaries[idx]?.inStoreAmount ?? 0.8).toFixed(2)),
      deliveryAmount: Number((b.deliveryAmount ?? beneficiaries[idx]?.deliveryAmount ?? 0.9).toFixed(2)),
      posOrderRate: Number(b.posOrderRate ?? 1.0)
    }));

    return (
      <div className="space-y-3.5">
        {/* 多级分润主体明细表 (调整前 vs 申请调整后) */}
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
          <div
            className={`flex ${
              isMobile ? 'flex-col items-start' : 'items-center justify-between'
            } gap-1 mb-3`}
          >
            <span className="text-xs font-bold text-neutral-900">
              多级分润主体明细表 (调整前 vs 申请调整后)
            </span>
            <span className="text-[11px] font-medium text-neutral-500">
              到店业务与外卖业务均按单笔固定金额 (¥0.30 ~ ¥1.50) 实时清分
            </span>
          </div>

          {isMobile ? (
            /* 移动端专属分行卡片式明细表，无需左右拖拽即可完整查阅四方前后对比 */
            <div className="space-y-2.5">
              {beneficiaries.map((b: any, index: number) => {
                const prev =
                  beforeBeneficiaries.find((x: any) => x.accountId === b.accountId) ||
                  beforeBeneficiaries[index] ||
                  b;
                return (
                  <div
                    key={b.accountId || index}
                    className="bg-white rounded-xl border border-neutral-200/80 p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-neutral-100">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200 whitespace-nowrap">
                        {b.roleLabel}
                      </span>
                      <span className="font-mono font-bold text-neutral-500 text-[11px] whitespace-nowrap">
                        编号：{b.accountCode}
                      </span>
                    </div>
                    <div className="font-bold text-neutral-900 break-words">
                      {b.accountName}
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 pt-1 text-[11px]">
                      <div className="flex items-center justify-between bg-[#f7f7f8] px-2.5 py-1.5 rounded-lg">
                        <span className="text-neutral-500">到店分润(固定)</span>
                        <div className="font-mono flex items-center gap-1">
                          <span className="text-neutral-400 line-through">
                            ¥{Number(prev.inStoreAmount).toFixed(2)}/单
                          </span>
                          <ArrowRight size={11} className="text-neutral-400" />
                          <span className="font-bold text-neutral-900 bg-white px-1.5 py-0.5 rounded border border-neutral-300">
                            ¥{Number(b.inStoreAmount).toFixed(2)}/单
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between bg-[#f7f7f8] px-2.5 py-1.5 rounded-lg">
                        <span className="text-neutral-500">外卖分润(固定)</span>
                        <div className="font-mono flex items-center gap-1">
                          <span className="text-neutral-400 line-through">
                            ¥{Number(prev.deliveryAmount).toFixed(2)}/份
                          </span>
                          <ArrowRight size={11} className="text-neutral-400" />
                          <span className="font-bold text-neutral-900 bg-white px-1.5 py-0.5 rounded border border-neutral-300">
                            ¥{Number(b.deliveryAmount).toFixed(2)}/份
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between bg-[#f7f7f8] px-2.5 py-1.5 rounded-lg">
                        <span className="text-neutral-500">收银机点单业务</span>
                        <div className="font-mono flex items-center gap-1">
                          <span className="text-neutral-400 line-through">
                            {prev.posOrderRate}%
                          </span>
                          <ArrowRight size={11} className="text-neutral-400" />
                          <span className="font-bold text-neutral-900 bg-white px-1.5 py-0.5 rounded border border-neutral-300">
                            {b.posOrderRate}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-xl border border-neutral-200/70">
              <table className="w-full min-w-[600px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-100/80 text-neutral-600 text-[11px] font-bold border-b border-neutral-200/70 whitespace-nowrap">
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
                  {beneficiaries.map((b: any, index: number) => {
                    const prev =
                      beforeBeneficiaries.find((x: any) => x.accountId === b.accountId) ||
                      beforeBeneficiaries[index] ||
                      b;
                    return (
                      <tr key={b.accountId || index} className="hover:bg-neutral-50 whitespace-nowrap">
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200 whitespace-nowrap">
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
          )}
        </div>
      </div>
    );
  };

  // ==========================================
  // 3. 门店入驻审核 (STORE_ONBOARD_AUDIT) 渲染内容
  // (已同步PC：第3步去掉硬件设备绑定清单与默认分润方案)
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
    const storeLoginUsername =
      payload.loginUsername || matchedStore?.loginUsername || legalPersonPhone;
    const storeLoginPassword =
      payload.loginPassword || matchedStore?.loginPassword || '123456';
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

    return (
      <div className="space-y-3.5">
        {/* 3 步标签栏：移动端纵向分行堆叠，PC端横排 */}
        <div
          className={`flex ${
            isMobile ? 'flex-col' : 'flex-col sm:flex-row'
          } items-stretch gap-1.5 bg-[#f4f4f5] p-1.5 rounded-2xl border border-neutral-200/80`}
        >
          <button
            type="button"
            onClick={() => setStoreOnboardTab(1)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 ${
              storeOnboardTab === 1
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                storeOnboardTab === 1
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              1
            </span>
            <span className="leading-snug">门店基础信息</span>
          </button>
          <button
            type="button"
            onClick={() => setStoreOnboardTab(2)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 ${
              storeOnboardTab === 2
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                storeOnboardTab === 2
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              2
            </span>
            <span className="leading-snug">法人、营业执照资质与结算账户</span>
          </button>
          <button
            type="button"
            onClick={() => setStoreOnboardTab(3)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 ${
              storeOnboardTab === 3
                ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                storeOnboardTab === 3
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              3
            </span>
            <span className="leading-snug">门店现场照片与归属链路</span>
          </button>
        </div>

        {storeOnboardTab === 1 && (
          <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5 space-y-3.5">
            <div className="pb-3 border-b border-neutral-200/70 space-y-2">
              <div className="flex items-start gap-3">
                <img
                  src={
                    payload.logoUrl ||
                    payload.storeLogo ||
                    matchedStore?.storeLogo ||
                    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&auto=format&fit=crop&q=80'
                  }
                  alt={storeName}
                  className="w-12 h-12 rounded-xl object-cover border border-neutral-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-neutral-900 break-words leading-snug">
                    {storeName}
                  </h4>
                  <div className="flex items-center gap-1.5 flex-wrap mt-1">
                    <span className="px-2 py-0.5 rounded-md bg-white text-neutral-800 border border-neutral-200 font-mono text-[11px] font-bold whitespace-nowrap">
                      编号：{storeCode}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-700 text-[11px] font-bold whitespace-nowrap">
                      {isChain ? '连锁品牌门店' : '独立单店'}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed break-words">{description}</p>
            </div>

            {/* 基础入驻信息网格 */}
            <div
              className={`grid ${
                isMobile ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-4'
              } gap-2.5 text-xs`}
            >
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
                <span className="font-mono font-bold text-neutral-900 break-all">{businessLicenseNo}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">6. 成立日期</span>
                <span className="font-mono font-bold text-neutral-900">{establishedDate}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">7. 门店营业时间</span>
                <span className="font-bold text-neutral-900 break-words">{businessHours}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <span className="text-[11px] text-neutral-400 font-medium block">8. 法人代表姓名</span>
                <span className="font-bold text-neutral-900">{legalPersonName}</span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-neutral-400 font-medium">9. 法人联系手机</span>
                  <button
                    type="button"
                    onClick={() => setShowSensitivePhone(!showSensitivePhone)}
                    className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline whitespace-nowrap shrink-0"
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
              <div
                className={`p-3 rounded-xl bg-white border border-neutral-200/60 ${
                  isMobile ? '' : 'md:col-span-2'
                }`}
              >
                <span className="text-[11px] text-neutral-400 font-medium block">
                  11. 所在省市区及详细经营地址
                </span>
                <span className="font-bold text-neutral-900 break-words">
                  {province} · {city} · {district} · {address}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap pt-2.5 border-t border-neutral-200/70 text-xs">
              <span className="text-neutral-500 font-medium">12. 门店特色标签：</span>
              {tags.map((t: string, i: number) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-neutral-200 text-neutral-700 font-medium text-[11px] whitespace-nowrap"
                >
                  #{t}
                </span>
              ))}
            </div>

            {/* 门店后台登录名与密码配置展示 */}
            <div
              className={`grid ${
                isMobile ? 'grid-cols-1' : 'grid-cols-2'
              } gap-2.5 pt-2.5 border-t border-neutral-200/70 text-xs`}
            >
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-neutral-400 font-medium block">
                    13. 门店后台登录名（可用手机号）
                  </span>
                  <span className="font-mono font-bold text-neutral-900">
                    {storeLoginUsername}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[10px] font-bold">
                  门店主账号
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-neutral-400 font-medium block">
                    14. 门店后台登录密码
                  </span>
                  <span className="font-mono font-bold text-neutral-900">
                    {showSensitivePhone ? storeLoginPassword : '******'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSensitivePhone(!showSensitivePhone)}
                  className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline whitespace-nowrap shrink-0"
                >
                  {showSensitivePhone ? '隐藏密码' : '查看密码'}
                </button>
              </div>
            </div>
          </div>
        )}

        {storeOnboardTab === 2 && (
          <div className="space-y-3.5">
            {/* 法人身份与结算银行卡信息 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
                <CreditCard size={15} className="text-neutral-700 shrink-0" />
                <span>法人实名证件与第三方支付存管结算卡信息</span>
              </h5>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                } gap-2.5 text-xs`}
              >
                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      法人身份证号 (默认掩码)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitiveIdCard(!showSensitiveIdCard)}
                      className="text-[11px] font-bold text-neutral-700 hover:text-neutral-900 underline flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      {showSensitiveIdCard ? <EyeOff size={12} /> : <Eye size={12} />}
                      {showSensitiveIdCard ? '隐藏号码' : '查看完整证件号'}
                    </button>
                  </div>
                  <span className="font-mono text-sm font-bold text-neutral-900 break-all">
                    {showSensitiveIdCard
                      ? revealMaskedDemo(legalPersonIdCard, '440301198608192817')
                      : maskValue(legalPersonIdCard, 6, 4)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] text-neutral-400 font-medium">
                      结算银行账号 (银盛通道卡号)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSensitiveBankNo(!showSensitiveBankNo)}
                      className="text-[11px] font-bold text-neutral-700 hover:text-neutral-900 underline flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      {showSensitiveBankNo ? <EyeOff size={12} /> : <Eye size={12} />}
                      {showSensitiveBankNo ? '隐藏卡号' : '查看完整卡号'}
                    </button>
                  </div>
                  <span className="font-mono text-sm font-bold text-neutral-900 break-all">
                    {showSensitiveBankNo
                      ? revealMaskedDemo(bankAccountNo, '6225887551089980834')
                      : maskValue(bankAccountNo, 4, 4)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    开户银行支行名称
                  </span>
                  <span className="font-bold text-neutral-900 break-words">{bankName}</span>
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <span className="text-[11px] text-neutral-400 font-medium block mb-0.5">
                    结算账户开户名
                  </span>
                  <span className="font-bold text-neutral-900 break-words">{bankAccountName}</span>
                </div>
              </div>
            </div>

            {/* 4 张核心资质证照核验 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1 mb-3`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <ImageIcon size={15} className="text-neutral-700 shrink-0" />
                  <span>营业执照、经营许可证与法人双面身份证影印件 (点击图片放大)</span>
                </h5>
                <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">OCR 证照影像存证</span>
              </div>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'
                } gap-2.5`}
              >
                {certs.map((c: any, i: number) => (
                  <div
                    key={i}
                    onClick={() => setLightboxImage(c)}
                    className="group cursor-pointer rounded-xl border border-neutral-200/80 overflow-hidden bg-white hover:border-neutral-400 transition-all"
                  >
                    <div className="relative h-24 overflow-hidden bg-neutral-900">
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
          <div className="space-y-3.5">
            {/* 门店现场三张实景照 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1 mb-3`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <Store size={15} className="text-neutral-700 shrink-0" />
                  <span>门店门头照、堂食环境照与收银台实景照片 (点击图片放大)</span>
                </h5>
                <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">共 3 张必传现场照片</span>
              </div>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                } gap-3`}
              >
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

            {/* 上级代理归属链 (已同步PC：无硬件绑定清单、无默认分润方案) */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-2.5">
                <GitBranch size={15} className="text-neutral-700 shrink-0" />
                <span>门店入驻归属代理商与推荐拓店关系</span>
              </h5>
              <div className="space-y-2 text-xs">
                <div
                  className={`p-2.5 rounded-xl bg-white border border-neutral-200/60 flex ${
                    isMobile ? 'flex-col items-start' : 'items-center justify-between'
                  } gap-1`}
                >
                  <span className="text-neutral-500 font-medium">上上级代理 (城市总代)：</span>
                  <span className="font-bold text-neutral-900 break-words">
                    {payload.upperUpperAgentName ||
                      payload.level1AgentName ||
                      matchedStore?.level1AgentName ||
                      '深圳福田总代 (P10789)'}
                  </span>
                </div>
                <div
                  className={`p-2.5 rounded-xl bg-white border border-neutral-200/60 flex ${
                    isMobile ? 'flex-col items-start' : 'items-center justify-between'
                  } gap-1`}
                >
                  <span className="text-neutral-500 font-medium">直属上级代理 (区域代理)：</span>
                  <span className="font-bold text-neutral-900 break-words">
                    {payload.boundAgentName ||
                      payload.level2AgentName ||
                      matchedStore?.level2AgentName ||
                      audit.applicantName}{' '}
                    ({payload.boundAgentCode || payload.level2AgentCode || 'P20881'})
                  </span>
                </div>
                <div
                  className={`p-2.5 rounded-xl bg-white border border-neutral-200/60 flex ${
                    isMobile ? 'flex-col items-start' : 'items-center justify-between'
                  } gap-1`}
                >
                  <span className="text-neutral-500 font-medium">推荐拓店关系 (普通代理 / BD)：</span>
                  <span className="font-bold text-neutral-900 break-words">
                    {payload.partnerAgentName ||
                      payload.partnerName ||
                      matchedStore?.partnerName ||
                      '无 (直属上级代理直接拓店)'}
                    {payload.partnerAgentCode ? ` (${payload.partnerAgentCode})` : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================
  // 4. 解绑门店审核 (STORE_UNBIND_AUDIT) 渲染内容
  // (已同步PC：删除财务结清/在途订单/硬件回收区域，仅保留层级关系且删除层级关系中的分润数据)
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
        roleLabel: '顶层平台总控'
      },
      upperUpperAgent: {
        name: matchedStore?.level1AgentName || '深圳福田总代 (华盛代理运营中心)',
        code: 'P10789',
        roleLabel: '上上级代理商 · 一级代理 (城市总代)',
        region: '广东省深圳市全市',
        phone: '13800138001'
      },
      upperAgent: {
        name: matchedStore?.level2AgentName || audit.applicantName || '华强北运营部 (张伟)',
        code: 'P20108',
        roleLabel: '直属上级代理商 · 二级代理 (区域代理)',
        region: '深圳市福田区/南山区',
        phone: '13900139002'
      },
      directPartner: {
        name: matchedStore?.partnerName || '陈拓客 (金牌拓店合伙人)',
        code: 'P30501',
        roleLabel: '直属拓店推荐人 · 普通代理 (拓店合伙人/BD)',
        region: '福田核心商圈',
        phone: '13757123344'
      }
    };

    return (
      <div className="space-y-3.5">
        {/* 申请解绑门店与上级、上上级代理商完整组织层级关系链路图 (不含分润数据与硬件财务核验区) */}
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/80 p-3.5">
          <div
            className={`flex ${
              isMobile ? 'flex-col items-start' : 'items-center justify-between'
            } gap-2 mb-3 pb-2.5 border-b border-neutral-200/70`}
          >
            <div>
              <h5 className="text-xs sm:text-sm font-bold text-neutral-900 flex items-center gap-2 leading-snug">
                <GitBranch size={16} className="text-neutral-700 shrink-0" />
                <span>申请解绑门店与【直属上级代理】及【上上级代理】组织归属关系链路</span>
              </h5>
              <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
                完整展示：顶层平台总部 ➔ 上上级代理 (城市总代) ➔ 直属上级代理 (区域代理) ➔ 直属拓店方 ➔ 申请解绑门店
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white text-neutral-700 border border-neutral-200 text-xs font-bold whitespace-nowrap shrink-0">
              涉及 4 级上下游组织层级
            </span>
          </div>

          <div className="space-y-2.5">
            {/* Level 0: 顶层平台总部 */}
            <div className="p-3 rounded-xl bg-white border border-neutral-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white font-bold text-[11px] whitespace-nowrap shrink-0">
                  顶层平台总部
                </span>
                <div>
                  <span className="font-bold text-neutral-900">{chain.hq.name}</span>
                  <span className="font-mono text-neutral-400 ml-1.5">({chain.hq.code})</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[11px] font-medium">
                {chain.hq.roleLabel || '顶层平台总控'}
              </span>
            </div>

            <div className="flex justify-center text-neutral-400 text-xs font-bold">
              ↓ 下辖一级城市总代 (门店的上上级代理关系)
            </div>

            {/* Level 1: 上上级代理商 (一级城市总代) */}
            <div className="p-3.5 rounded-xl bg-white border border-neutral-300 text-xs space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-neutral-800 text-white font-bold text-[11px] whitespace-nowrap shrink-0">
                  上上级代理 (一级总代)
                </span>
                <span className="text-sm font-bold text-neutral-900 break-words">
                  {chain.upperUpperAgent.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 font-mono font-bold text-[11px] whitespace-nowrap">
                  编号：{chain.upperUpperAgent.code}
                </span>
              </div>
              <div className="text-[11px] text-neutral-500 break-words">
                {chain.upperUpperAgent.roleLabel || chain.upperUpperAgent.roleName} · 管辖区域：{chain.upperUpperAgent.region} · 负责人电话：
                {showSensitivePhone
                  ? chain.upperUpperAgent.phone || chain.upperUpperAgent.contact
                  : maskValue(chain.upperUpperAgent.phone || '13800138001', 3, 4)}
              </div>
            </div>

            <div className="flex justify-center text-neutral-400 text-xs font-bold">
              ↓ 下辖二级区域代理 (门店的直属上级代理关系)
            </div>

            {/* Level 2: 直属上级代理商 (二级区县代理) */}
            <div className="p-3.5 rounded-xl bg-white border border-neutral-300 text-xs space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-neutral-700 text-white font-bold text-[11px] whitespace-nowrap shrink-0">
                  直属上级代理 (二级代理)
                </span>
                <span className="text-sm font-bold text-neutral-900 break-words">
                  {chain.upperAgent.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 font-mono font-bold text-[11px] whitespace-nowrap">
                  编号：{chain.upperAgent.code}
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-800 font-bold text-[10px] whitespace-nowrap">
                  归属代理发起方
                </span>
              </div>
              <div className="text-[11px] text-neutral-500 break-words">
                {chain.upperAgent.roleLabel || chain.upperAgent.roleName} · 管辖区域：{chain.upperAgent.region} · 负责人电话：
                {showSensitivePhone
                  ? chain.upperAgent.phone || chain.upperAgent.contact
                  : maskValue(chain.upperAgent.phone || '13900139002', 3, 4)}
              </div>
            </div>

            {/* Level 3: 直属拓店推荐人 */}
            {chain.directPartner && (
              <>
                <div className="flex justify-center text-neutral-400 text-xs font-bold">
                  ↓ 下辖直属拓店合伙人 / BD
                </div>
                <div className="p-3 rounded-xl bg-white border border-neutral-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg bg-neutral-200 text-neutral-800 font-bold text-[11px] whitespace-nowrap shrink-0">
                      直属拓店方
                    </span>
                    <span className="font-bold text-neutral-900">{chain.directPartner.name}</span>
                    <span className="font-mono text-neutral-400">
                      ({chain.directPartner.code})
                    </span>
                  </div>
                  <span className="text-[11px] text-neutral-500">
                    {chain.directPartner.region}
                  </span>
                </div>
              </>
            )}

            <div className="flex justify-center text-neutral-500 text-xs font-bold">
              ✂ 申请解除门店组织挂靠关系 ✂
            </div>

            {/* Target Store: 申请解绑门店 */}
            <div
              className={`p-3.5 rounded-xl bg-white border-2 border-neutral-900 flex ${
                isMobile ? 'flex-col items-stretch' : 'items-center justify-between'
              } gap-3 text-xs`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0">
                  <Store size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-neutral-900 text-white font-bold text-[10px] whitespace-nowrap">
                      申请解绑目标门店
                    </span>
                    <span className="text-sm font-bold text-neutral-900 break-words">
                      {storeName}
                    </span>
                    <span className="font-mono font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 whitespace-nowrap">
                      编号：{storeCode}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-1 break-words">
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
                    status: '申请解绑核验中'
                  })
                }
                className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 border border-neutral-200 font-bold text-xs transition-colors whitespace-nowrap shrink-0 text-center"
              >
                查看门店完整档案
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const catConfig = AUDIT_CATEGORY_CONFIG[audit.category];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-2.5 md:p-6 animate-in fade-in duration-200">
      {/* GPT风格主弹窗：纯白背景、极简黑灰边框与圆角 */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-neutral-200 w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* 顶栏：已删除顶部“工单”标签，代理商/门店标题与归属信息分行清晰展示 */}
        <div className="px-4 py-3 md:px-6 md:py-3.5 bg-white border-b border-neutral-200 shrink-0 space-y-1.5">
          {/* 第一行：分类标签 + 右侧审批状态与关闭按钮 */}
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-[#f4f4f5] text-neutral-800 border border-neutral-200/80 whitespace-nowrap shrink-0">
              {audit.category === 'AGENT_AUDIT'
                ? payload.subType === 'AGENT_UNBIND'
                  ? '代理商解绑/注销审核'
                  : '代理商入驻与资质审核'
                : catConfig.label}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              {/* 仅状态使用语义色：待风控审核用黄色，通过用绿色，驳回用红色 */}
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 border whitespace-nowrap shrink-0 ${
                  audit.status === 'pending'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : audit.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-red-50 text-red-600 border-red-200'
                }`}
              >
                {audit.status === 'pending' && <Clock size={12} className="shrink-0" />}
                {audit.status === 'approved' && <CheckCircle2 size={12} className="shrink-0" />}
                {audit.status === 'rejected' && <XCircle size={12} className="shrink-0" />}
                <span>
                  {audit.status === 'pending'
                    ? '待风控审核'
                    : audit.status === 'approved'
                    ? '已审批通过'
                    : '已审批驳回'}
                </span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* 第二行：代理商或门店主标题 + 归属代理与提交时间分行展示 */}
          <div className="space-y-0.5">
            <h3 className="text-sm md:text-base font-bold text-neutral-900 break-words leading-snug">
              {audit.title}
            </h3>
            <div
              className={`flex ${
                isMobile ? 'flex-col gap-0.5' : 'flex-wrap items-center gap-x-3 gap-y-0.5'
              } text-[11px] text-neutral-500`}
            >
              <span className="break-words">
                归属代理：<strong className="font-semibold text-neutral-700">{audit.applicantName}</strong> ({audit.applicantRole})
              </span>
              <span className="font-mono text-neutral-400">
                提交时间：{audit.createdAt}
              </span>
            </div>
          </div>
        </div>

        {/* =========================================================
            区域一：审核区 (Audit Details Inspection Region)
            独立滚动区域，专注于业务资料、分润明细与上下级链路核验
        ========================================================= */}
        <div className="p-3.5 md:p-5 overflow-y-auto space-y-3.5 flex-1 bg-white">
          {/* 申请摘要横幅：分行清晰展示代理商/门店名称与编号 */}
          <div
            className={`bg-[#f7f7f8] rounded-2xl p-3 border border-neutral-200/80 flex ${
              isMobile ? 'flex-col items-start' : 'flex-wrap items-center justify-between'
            } gap-2 text-xs`}
          >
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-neutral-900 text-white font-bold text-[11px] whitespace-nowrap shrink-0">
                审核目标对象
              </span>
              <span className="font-bold text-neutral-900 text-sm break-words">
                {audit.targetName}
              </span>
              <span className="font-mono text-neutral-600 font-bold text-xs whitespace-nowrap">
                (编号：{payload.agentCode || payload.storeCode || audit.targetId})
              </span>
              {audit.category === 'SPLIT_AUDIT' && (
                <span className="px-2.5 py-0.5 rounded-lg bg-white border border-neutral-200 text-xs font-bold text-neutral-700 whitespace-nowrap shrink-0">
                  共 {filteredSplitAfterBeneficiaries.length} 方分润主体
                </span>
              )}
            </div>
          </div>

          {/* 四大类专属精细化内容 */}
          {audit.category === 'AGENT_AUDIT' && renderAgentAuditContent()}
          {audit.category === 'SPLIT_AUDIT' && renderSplitAuditContent()}
          {audit.category === 'STORE_ONBOARD_AUDIT' && renderStoreOnboardAuditContent()}
          {audit.category === 'STORE_UNBIND_AUDIT' && renderStoreUnbindAuditContent()}
        </div>

        {/* =========================================================
            区域二：紧凑型审核意见与审批决议区
            文本框右上角带一键清除图标；已审状态右侧显示审核人（登录账号）
        ========================================================= */}
        <div className="px-3.5 py-2.5 md:px-6 md:py-3 bg-[#f4f4f5] border-t border-neutral-200 shrink-0 space-y-2">
          {/* 顶部栏：左侧“审核意见与审批决议区”，右侧待审快捷短语或已审“审核人” */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <MessageSquareText size={14} className="text-neutral-800 shrink-0" />
              <span className="text-xs font-bold text-neutral-900 whitespace-nowrap">
                {isMobile ? '审核意见' : '审核意见与审批决议区'}
              </span>
            </div>

            {isPending ? (
              isHQ ? (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
                  {[
                    { label: '资质分润无误，准予通过', full: '资质与分润核验无误，准予通过' },
                    { label: '证照进件一致，同意开通', full: '证照与银盛进件信息一致，同意开通' },
                    { label: '关系核清，同意解绑', full: '上下级关系核验无误，同意解绑' },
                    { label: '资料缺漏或超限，驳回', full: '资料缺漏或分润金额超限，予以驳回' }
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAuditNote(item.full)}
                      className="px-2 py-0.5 rounded-lg bg-white hover:bg-neutral-200/80 text-neutral-700 border border-neutral-200/80 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      +{item.label}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold">
                  待平台风控审批中
                </span>
              )
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-600 font-medium min-w-0">
                <span className="px-2.5 py-0.5 rounded-lg bg-white border border-neutral-200/80 text-neutral-700 truncate">
                  审核人：<strong className="text-neutral-900 font-bold">{auditorDisplay}</strong>
                </span>
              </div>
            )}
          </div>

          {isPending ? (
            isHQ ? (
              <div className="space-y-2">
                {/* 可填写的审核意见文本框：右上角带有一键清除图标 */}
                <div className="relative">
                  <textarea
                    ref={auditNoteInputRef}
                    value={auditNote}
                    onChange={e => setAuditNote(e.target.value)}
                    rows={isMobile ? 2 : 2}
                    placeholder="在此输入平台风控审批意见或驳回整改原因..."
                    className="w-full pl-3 pr-8 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 font-medium focus:outline-none focus:border-neutral-400 transition-all resize-none leading-relaxed"
                  />
                  {auditNote.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuditNote('');
                        auditNoteInputRef.current?.focus();
                      }}
                      title="一键清除当前审核意见"
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-400 hover:text-neutral-700 flex items-center justify-center transition-colors"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* 底部操作按钮行 */}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-1.5 bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    关闭窗口
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmActionModal({ type: 'REJECT' })}
                    className="flex-1 sm:flex-initial justify-center px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    <XCircle size={13} className="shrink-0" />
                    <span>驳回申请</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmActionModal({ type: 'APPROVE' })}
                    className="flex-1 sm:flex-initial justify-center px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap"
                  >
                    <CheckCircle2 size={13} className="shrink-0" />
                    <span>通过审核并下发</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-stretch' : 'items-center justify-between'
                } gap-2`}
              >
                <div className="rounded-xl px-3 py-2 border bg-amber-50/70 border-amber-200 text-amber-900 text-xs flex-1 min-w-0 flex items-center gap-2">
                  <Clock size={14} className="text-amber-600 shrink-0" />
                  <span className="font-medium">
                    该申请已提交至拼就乐平台总部风控中心，正在排队审核中，审核结果将实时同步更新。
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-bold transition-colors whitespace-nowrap self-end shrink-0"
                >
                  关闭窗口
                </button>
              </div>
            )
          ) : (
            <div
              className={`flex ${
                isMobile ? 'flex-col items-stretch' : 'items-center justify-between'
              } gap-2`}
            >
              <div
                className={`rounded-xl px-3 py-2 border flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1.5 text-xs flex-1 min-w-0 ${
                  audit.status === 'approved'
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-red-50/70 border-red-200 text-red-900'
                }`}
              >
                <div className="min-w-0 flex-1 break-words">
                  <span className="text-[11px] font-bold mr-1">
                    {audit.status === 'approved' ? '已通过审核意见：' : '已驳回审核意见：'}
                  </span>
                  <span className="font-bold">
                    {audit.auditComment || '系统风控自动归档'}
                  </span>
                </div>
                <div className="text-[11px] opacity-80 whitespace-nowrap shrink-0">
                  <span>审核人：{auditorDisplay}</span>
                  {audit.auditedAt && <span className="font-mono ml-2">{audit.auditedAt}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 self-end shrink-0">
                {audit.status === 'rejected' && onReEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReEdit(audit);
                    }}
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors whitespace-nowrap shadow-xs flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重新编辑提交</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                >
                  关闭窗口
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================
          二次弹窗 1：审批通过 / 驳回申请 二次风控确认弹窗
      ========================================================= */}
      {confirmActionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[60] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 bg-white border-b border-neutral-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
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
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-neutral-900 break-words">
                    {confirmActionModal.type === 'APPROVE'
                      ? `二次确认：准予通过【${catConfig.label}】`
                      : `二次确认：驳回【${catConfig.label}】申请`}
                  </h4>
                  <p className="text-xs text-neutral-500 mt-0.5 break-words">
                    目标对象：{audit.targetName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmActionModal(null)}
                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center shrink-0"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-[#f7f7f8] border border-neutral-200/80 space-y-1.5">
                <div className="font-bold text-neutral-900">本次审批生效后系统将自动执行：</div>
                {confirmActionModal.type === 'APPROVE' ? (
                  <ul className="text-neutral-600 space-y-1 list-disc pl-4">
                    {audit.category === 'AGENT_AUDIT' && (
                      <>
                        <li>正式激活代理商账号 ({payload.agentCode || audit.targetId}) 并挂载至上级渠道树；</li>
                        <li>同步生效代理商政策权益与管理后台账号。</li>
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
                        <li>门店状态变更为“营业中”，生成聚合收款码与商户档案；</li>
                        <li>正式挂载至归属代理商渠道链路。</li>
                      </>
                    )}
                    {audit.category === 'STORE_UNBIND_AUDIT' && (
                      <>
                        <li>立即解除该门店与直属上级代理及拓店方的组织挂靠绑定；</li>
                        <li>按上上级代理（一级城市总代）管辖规则完成归属移交。</li>
                      </>
                    )}
                  </ul>
                ) : (
                  <p className="text-red-600 font-bold">
                    驳回后该申请将退回归属代理 ({audit.applicantName})，原业务参数与组织绑定关系保持不变。
                  </p>
                )}
              </div>

              <div>
                <label className="font-bold text-neutral-800 block mb-1.5">
                  最终核定审核意见 {confirmActionModal.type === 'REJECT' && '(驳回必填原因)'}：
                </label>
                <div className="relative">
                  <textarea
                    value={auditNote}
                    onChange={e => setAuditNote(e.target.value)}
                    rows={3}
                    placeholder={
                      confirmActionModal.type === 'APPROVE'
                        ? '默认：平台风控核验通过，准予生效'
                        : '请填写具体驳回原因以便归属代理修改后重新提交...'
                    }
                    className="w-full pl-3 pr-8 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-neutral-500 resize-none"
                  />
                  {auditNote.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAuditNote('')}
                      title="一键清除当前审核意见"
                      className="absolute top-2 right-2 w-5 h-5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-400 hover:text-neutral-700 flex items-center justify-center transition-colors"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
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
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-neutral-800 flex items-center justify-between gap-2 text-white">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold">{lightboxImage.title}</span>
                  {lightboxImage.badge && (
                    <span className="px-2 py-0.5 rounded bg-neutral-700 text-neutral-200 text-[10px] font-bold whitespace-nowrap">
                      {lightboxImage.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-400 mt-0.5 break-words">{lightboxImage.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 flex items-center justify-center shrink-0"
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
            <div className="px-4 py-3 sm:px-5 bg-neutral-900 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-400">
              <span>防伪水印校验：已通过平台影像哈希核验与工商/实名比对</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="px-4 py-1.5 rounded-xl bg-white text-neutral-900 font-bold whitespace-nowrap self-end sm:self-auto"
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
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[60] flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl border border-neutral-200 max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white border-b border-neutral-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-bold text-neutral-900">
                  拼就乐官方代理商招商政策标准对照表
                </h4>
                <p className="text-xs text-neutral-500 mt-0.5">
                  用于风控审核时核验新开设代理商的保证金、合作费用、配货方案与级别权益是否合规
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyStandardModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center shrink-0"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <h5 className="font-bold text-neutral-900 mb-2">
                  一、一级代理商（城市总代）四类城市标准政策对照
                </h5>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left border-collapse border border-neutral-200">
                    <thead>
                      <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200 whitespace-nowrap">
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
                          <td className="p-2.5 font-bold text-neutral-900 border-r border-neutral-200 whitespace-nowrap">
                            {tier.name}
                          </td>
                          <td className="p-2.5 font-bold border-r border-neutral-200 whitespace-nowrap">
                            {tier.cooperationFeeWan} 万元
                          </td>
                          <td className="p-2.5 font-bold border-r border-neutral-200 whitespace-nowrap">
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
              </div>

              <div>
                <h5 className="font-bold text-neutral-900 mb-2">
                  二、二级代理商 / 普通代理 / 个人创业者(BD) 标准政策对照
                </h5>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left border-collapse border border-neutral-200">
                    <thead>
                      <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200 whitespace-nowrap">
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
                            <td className="p-2.5 font-bold text-neutral-900 border-r border-neutral-200 whitespace-nowrap">
                              {ROLE_DISPLAY_NAMES[rk]}
                            </td>
                            <td className="p-2.5 font-bold border-r border-neutral-200 whitespace-nowrap">
                              {(cfg.cooperationFee / 10000).toFixed(1)} 万元
                            </td>
                            <td className="p-2.5 font-bold border-r border-neutral-200 whitespace-nowrap">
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
            </div>
            <div className="px-4 py-3 sm:px-6 bg-[#f7f7f8] border-t border-neutral-200 flex justify-end">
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
                  <span className="text-neutral-400 font-medium block">门店编号</span>
                  <span className="font-bold font-mono text-neutral-900">
                    {previewStoreArchive.code}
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
