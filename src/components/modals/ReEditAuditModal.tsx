import React, { useState, useEffect, useRef } from 'react';
import { UnifiedAuditItem, StoreMerchant, UserAccount, UserRole } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatAgentId } from '../../utils/permissionUtils';
import {
  X,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  GitBranch,
  Building2,
  Store,
  Sparkles,
  CreditCard,
  Image as ImageIcon,
  ZoomIn,
  Lock,
  MapPin,
  Calendar,
  Upload,
  MessageSquareText
} from 'lucide-react';

interface ReEditAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  audit: UnifiedAuditItem | null;
  onSuccess?: () => void;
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
    label: '门店入驻/绑定审核'
  },
  STORE_UNBIND_AUDIT: {
    label: '解绑门店审核'
  }
};

export const ReEditAuditModal: React.FC<ReEditAuditModalProps> = ({
  isOpen,
  onClose,
  audit,
  onSuccess,
}) => {
  const { currentUser, accounts, stores, resubmitUnifiedAudit, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';
  const resubmitNoteRef = useRef<HTMLTextAreaElement>(null);

  // Navigation sub-tabs (identical to AuditDetailModal)
  const [agentStepTab, setAgentStepTab] = useState<'STEP1' | 'STEP2'>('STEP1');
  const [storeOnboardTab, setStoreOnboardTab] = useState<1 | 2 | 3>(1);
  const [expandAgentPolicy, setExpandAgentPolicy] = useState(true);
  const [showPassword, setShowPassword] = useState(true);
  const [lightboxImage, setLightboxImage] = useState<{
    title: string;
    subtitle: string;
    url: string;
    badge?: string;
  } | null>(null);

  // Common state
  const [editableTitle, setEditableTitle] = useState('');
  const [resubmitNote, setResubmitNote] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // =========================================================================
  // 1. AGENT_AUDIT Editable States (matching AuditDetailModal STEP1 & STEP2)
  // =========================================================================
  const [agentCode, setAgentCode] = useState('');
  const [agentCompanyName, setAgentCompanyName] = useState('');
  const [agentRoleLabel, setAgentRoleLabel] = useState('');
  const [agentRegion, setAgentRegion] = useState('');
  const [agentContactName, setAgentContactName] = useState('');
  const [agentContactPhone, setAgentContactPhone] = useState('');
  const [agencyDuration, setAgencyDuration] = useState('1年');
  const [contractStart, setContractStart] = useState('2026-09-14');
  const [contractEnd, setContractEnd] = useState('2027-09-14');
  const [parentName, setParentName] = useState('');
  const [parentCode, setParentCode] = useState('');
  const [parentRoleLabel, setParentRoleLabel] = useState('');
  // Policy 8 fields
  const [depositWan, setDepositWan] = useState<number>(3);
  const [cooperationFeeWan, setCooperationFeeWan] = useState<number>(10);
  const [commissionRateText, setCommissionRateText] = useState('');
  const [subAgentCommissionShareText, setSubAgentCommissionShareText] = useState('');
  const [deviceRewardText, setDeviceRewardText] = useState('');
  const [renewalShareText, setRenewalShareText] = useState('');
  const [peerReferralRewardText, setPeerReferralRewardText] = useState('');
  const [equityIncentiveText, setEquityIncentiveText] = useState('');
  // Step 2 credentials
  const [agentLoginAccount, setAgentLoginAccount] = useState('');
  const [agentLoginPassword, setAgentLoginPassword] = useState('Pjl#888888');
  const [agentPositionTitle, setAgentPositionTitle] = useState('');
  const [agentDataScope, setAgentDataScope] = useState('');

  // =========================================================================
  // 2. SPLIT_AUDIT Editable States (matching AuditDetailModal)
  // =========================================================================
  const [splitBeneficiaries, setSplitBeneficiaries] = useState<
    Array<{
      roleType: string;
      roleLabel: string;
      accountId: string;
      accountCode: string;
      accountName: string;
      prevInStoreAmount: number;
      prevDeliveryAmount: number;
      prevPosOrderRate: number;
      inStoreAmount: number;
      deliveryAmount: number;
      posOrderRate: number;
    }>
  >([]);
  const [splitChangeReason, setSplitChangeReason] = useState('');

  // =========================================================================
  // 3. STORE_ONBOARD_AUDIT Editable States (matching AuditDetailModal Tabs 1, 2, 3)
  // =========================================================================
  const [storeCode, setStoreCode] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeLogo, setStoreLogo] = useState('');
  const [industryLabel, setIndustryLabel] = useState('');
  const [isChain, setIsChain] = useState<boolean>(false);
  const [merchantTypeLabel, setMerchantTypeLabel] = useState('企业商户');
  const [businessLicenseNo, setBusinessLicenseNo] = useState('');
  const [establishedDate, setEstablishedDate] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [legalPersonName, setLegalPersonName] = useState('');
  const [legalPersonPhone, setLegalPersonPhone] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [province, setProvince] = useState('广东省');
  const [city, setCity] = useState('深圳市');
  const [district, setDistrict] = useState('南山区');
  const [address, setAddress] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');
  const [storeLoginUsername, setStoreLoginUsername] = useState('');
  const [storeLoginPassword, setStoreLoginPassword] = useState('');
  // Tab 2: Legal & Bank & 4 Certificates
  const [legalPersonIdCard, setLegalPersonIdCard] = useState('');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [licenseImageUrl, setLicenseImageUrl] = useState('');
  const [hygienePermitUrl, setHygienePermitUrl] = useState('');
  const [idCardFrontUrl, setIdCardFrontUrl] = useState('');
  const [idCardBackUrl, setIdCardBackUrl] = useState('');
  // Tab 3: 3 Store Photos & Binding Hierarchy
  const [storeFrontImageUrl, setStoreFrontImageUrl] = useState('');
  const [indoorImageUrl, setIndoorImageUrl] = useState('');
  const [cashierImageUrl, setCashierImageUrl] = useState('');
  const [upperUpperAgentId, setUpperUpperAgentId] = useState('');
  const [upperUpperAgentName, setUpperUpperAgentName] = useState('');
  const [upperUpperAgentCode, setUpperUpperAgentCode] = useState('');
  const [boundAgentId, setBoundAgentId] = useState('');
  const [boundAgentName, setBoundAgentName] = useState('');
  const [boundAgentCode, setBoundAgentCode] = useState('');
  const [partnerAgentId, setPartnerAgentId] = useState('');
  const [partnerAgentName, setPartnerAgentName] = useState('');
  const [partnerAgentCode, setPartnerAgentCode] = useState('');

  // =========================================================================
  // 4. STORE_UNBIND_AUDIT Editable States (matching AuditDetailModal)
  // =========================================================================
  const [unbindStoreName, setUnbindStoreName] = useState('');
  const [unbindStoreCode, setUnbindStoreCode] = useState('');
  const [unbindStoreAddress, setUnbindStoreAddress] = useState('');
  const [unbindReason, setUnbindReason] = useState('');
  const [unbindHardwareStatus, setUnbindHardwareStatus] = useState('');
  const [unbindChain, setUnbindChain] = useState<{
    hq: { name: string; code: string; roleLabel: string };
    upperUpperAgent: { name: string; code: string; roleLabel: string; region: string; phone: string };
    upperAgent: { name: string; code: string; roleLabel: string; region: string; phone: string };
    directPartner?: { name: string; code: string; roleLabel: string; region: string; phone?: string };
  }>({
    hq: { name: '拼就乐总平台 (官方总部)', code: 'P10001', roleLabel: '顶层平台总控' },
    upperUpperAgent: {
      name: '深圳福田总代 (华盛代理运营中心)',
      code: 'P10789',
      roleLabel: '上上级代理商 · 一级代理 (城市总代)',
      region: '广东省深圳市全市',
      phone: '13800138001'
    },
    upperAgent: {
      name: '华强北运营部 (张伟)',
      code: 'P20108',
      roleLabel: '直属上级代理商 · 二级代理 (区域代理)',
      region: '深圳市福田区/南山区',
      phone: '13900139002'
    },
    directPartner: {
      name: '陈拓客 (金牌拓店合伙人)',
      code: 'P30501',
      roleLabel: '直属拓店推荐人 · 普通代理 (拓店合伙人/BD)',
      region: '福田核心商圈',
      phone: '13757123344'
    }
  });

  const isPlatformBeneficiary = (b: any) =>
    b?.roleType === 'PLATFORM' ||
    b?.roleType === 'HEADQUARTERS' ||
    b?.role === 'HEADQUARTERS' ||
    b?.accountId === 'usr_hq_admin' ||
    b?.accountCode === 'P10001' ||
    (typeof b?.roleLabel === 'string' && b.roleLabel.includes('顶层平台'));

  // Populate state from audit item when modal opens
  useEffect(() => {
    if (!audit || !isOpen) return;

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

    setEditableTitle(audit.title);
    setResubmitNote('');
    setAgentStepTab('STEP1');
    setStoreOnboardTab(1);

    // 1. AGENT_AUDIT init
    if (audit.category === 'AGENT_AUDIT') {
      const roleKey: UserRole = (payload.role || matchedAgent?.role || 'LEVEL_1') as UserRole;
      const rLabel =
        payload.roleLabel ||
        payload.levelName ||
        matchedAgent?.levelName ||
        ROLE_DISPLAY_NAMES[roleKey] ||
        '一级代理商 (城市总代)';
      const cPhone = payload.contactPhone || payload.phone || matchedAgent?.phone || '13823998811';

      setAgentCode(payload.agentCode || matchedAgent?.id || audit.targetId || 'P10899');
      setAgentCompanyName(payload.companyName || payload.mercName || audit.targetName);
      setAgentRoleLabel(rLabel);
      setAgentRegion(payload.region || matchedAgent?.region || '广东省深圳市宝安区');
      setAgentContactName(payload.contactName || payload.legalPerson || '郑志强');
      setAgentContactPhone(cPhone);
      setAgencyDuration(payload.agencyDuration || matchedAgent?.agencyDuration || '1年');
      setContractStart(payload.contractStart || matchedAgent?.joinDate || '2026-09-14');
      setContractEnd(payload.contractEnd || payload.expiryDate || '2027-09-14');
      setParentName(
        payload.parentAgentName || payload.parentName || matchedAgent?.parentName || audit.applicantName || '拼就乐总平台 (总部)'
      );
      setParentCode(payload.parentAgentCode || payload.parentCode || matchedAgent?.parentId || 'P10001');
      setParentRoleLabel(payload.parentAgentRoleLabel || payload.parentLevelName || '上级授权管理机构');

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
      setDepositWan(Number(policyRights.depositAmount ?? 3));
      setCooperationFeeWan(Number(policyRights.cooperationFee ?? 10));
      setCommissionRateText(policyRights.commissionRateText || '到店/外卖固定分润 (0.3~1.5元/单) + 收银抽佣');
      setSubAgentCommissionShareText(policyRights.subAgentCommissionShareText || '享有下级代理分润级差与20%推荐奖励');
      setDeviceRewardText(policyRights.deviceRewardText || '智能桌牌音箱 200套 (0元免押配发)');
      setRenewalShareText(policyRights.renewalShareText || '商家次年续费分润 50%');
      setPeerReferralRewardText(policyRights.peerReferralRewardText || '推荐同级代理享合作费 20% 现金奖励');
      setEquityIncentiveText(policyRights.equityIncentiveText || '年度达标享平台期权池认购资格');

      setAgentLoginAccount(payload.loginAccount || payload.username || matchedAgent?.username || cPhone);
      setAgentLoginPassword(payload.password || matchedAgent?.password || 'Pjl#888888');
      setAgentPositionTitle(
        payload.positionTitle || payload.operatorRoleName || matchedAgent?.operatorRoleName || `${rLabel.split(' ')[0]}主账号`
      );
      setAgentDataScope(
        payload.dataScope ||
          matchedAgent?.dataScope ||
          '本代理及下级 (可查看本级代理商及所辖所有下级代理、门店数据)'
      );
    }

    // 2. SPLIT_AUDIT init
    if (audit.category === 'SPLIT_AUDIT') {
      const defaultAfter = [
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

      const rawAfter = (
        payload.afterSettings?.beneficiaries && payload.afterSettings.beneficiaries.length > 0
          ? payload.afterSettings.beneficiaries
          : defaultAfter
      ).filter((b: any) => !isPlatformBeneficiary(b));

      const rawBefore = (
        payload.beforeSettings?.beneficiaries && payload.beforeSettings.beneficiaries.length > 0
          ? payload.beforeSettings.beneficiaries
          : rawAfter
      ).filter((b: any) => !isPlatformBeneficiary(b));

      const merged = rawAfter.map((b: any, idx: number) => {
        const prev = rawBefore.find((x: any) => x.accountId === b.accountId) || rawBefore[idx] || b;
        return {
          roleType: b.roleType || 'LEVEL_2',
          roleLabel: b.roleLabel || '代理分润方',
          accountId: b.accountId || `acc_${idx}`,
          accountCode: b.accountCode || 'P20881',
          accountName: b.accountName || '分润代理商',
          prevInStoreAmount: Number((prev.inStoreAmount ?? 0.8).toFixed(2)),
          prevDeliveryAmount: Number((prev.deliveryAmount ?? 0.9).toFixed(2)),
          prevPosOrderRate: Number(prev.posOrderRate ?? 1.0),
          inStoreAmount: Number((b.inStoreAmount ?? 1.0).toFixed(2)),
          deliveryAmount: Number((b.deliveryAmount ?? 1.0).toFixed(2)),
          posOrderRate: Number(b.posOrderRate ?? 1.2)
        };
      });
      setSplitBeneficiaries(merged);
      setSplitChangeReason(payload.changeReason || payload.reason || '按平台风控要求优化各层级分润金额与比例。');
    }

    // 3. STORE_ONBOARD_AUDIT init
    if (audit.category === 'STORE_ONBOARD_AUDIT') {
      const sCode = payload.storeCode || matchedStore?.id || audit.targetId || 'M10508';
      const sName = payload.storeName || matchedStore?.storeName || audit.targetName;
      const lPhone =
        payload.legalPersonPhone || payload.legalPhone || matchedStore?.legalPhone || matchedStore?.phone || '13823196688';
      const bLic =
        payload.businessLicenseNo || payload.licenseNumber || matchedStore?.licenseNumber || '91440300MA5K88991X';
      const lName =
        payload.legalPersonName || payload.operatorLegalPerson || matchedStore?.legalPerson || '林建国';
      const rawTags: string[] =
        payload.tags ||
        payload.merchantTags ||
        matchedStore?.merchantTags || ['品质连锁餐饮', '银盛直清特约店', '支持扫码点单'];

      setStoreCode(sCode);
      setStoreName(sName);
      setStoreLogo(
        payload.logoUrl ||
          payload.storeLogo ||
          matchedStore?.storeLogo ||
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&auto=format&fit=crop&q=80'
      );
      setIndustryLabel(payload.industryLabel || payload.industry || matchedStore?.industry || '餐饮美食');
      setIsChain(payload.isChain ?? matchedStore?.isChain ?? true);
      setMerchantTypeLabel(payload.merchantTypeLabel || payload.merchantType || matchedStore?.merchantType || '企业商户');
      setBusinessLicenseNo(bLic);
      setEstablishedDate(payload.establishedDate || matchedStore?.establishedDate || '2023-05-18');
      setBusinessHours(payload.businessHours || matchedStore?.businessHours || '09:30 - 22:30 (周一至周日)');
      setLegalPersonName(lName);
      setLegalPersonPhone(lPhone);
      setStorePhone(payload.storePhone || payload.merchantPhone || matchedStore?.merchantPhone || '0755-86996688');
      setProvince(payload.province || matchedStore?.province || '广东省');
      setCity(payload.city || matchedStore?.city || '深圳市');
      setDistrict(payload.district || matchedStore?.district || '南山区');
      setAddress(payload.address || matchedStore?.address || '粤海街道海德三道海岸城购物中心西区3楼302室');
      setTagsInput(Array.isArray(rawTags) ? rawTags.join('，') : String(rawTags));
      setDescription(
        payload.description ||
          payload.merchantIntro ||
          matchedStore?.merchantIntro ||
          '主营精品粤式茶点与融合粤菜，门店面积480平，设12个包厢与大厅卡座，日均接待300+桌。'
      );
      setStoreLoginUsername(payload.loginUsername || matchedStore?.loginUsername || lPhone);
      setStoreLoginPassword(payload.loginPassword || matchedStore?.loginPassword || '123456');

      // Tab 2
      setLegalPersonIdCard(payload.legalPersonIdCard || payload.idCardNo || '440301198608192817');
      setBankAccountNo(
        payload.settlementAccountNo || payload.settlementAccount || matchedStore?.settlementAccount || '6225887551089980834'
      );
      setBankName(
        payload.settlementBankName || payload.bankBranch || matchedStore?.bankBranch || '招商银行股份有限公司深圳南山支行'
      );
      setBankAccountName(payload.settlementAccountName || payload.merchantName || sName);

      const certs = payload.certificates || [];
      setLicenseImageUrl(
        certs[0]?.url ||
          payload.licenseImageUrl ||
          matchedStore?.licenseImageUrl ||
          'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=80'
      );
      setHygienePermitUrl(
        certs[1]?.url ||
          payload.hygienePermitUrl ||
          matchedStore?.hygienePermitUrl ||
          'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop&q=80'
      );
      setIdCardFrontUrl(
        certs[2]?.url ||
          payload.idCardFrontUrl ||
          matchedStore?.idCardFrontUrl ||
          'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80'
      );
      setIdCardBackUrl(
        certs[3]?.url ||
          payload.idCardBackUrl ||
          matchedStore?.idCardBackUrl ||
          'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&auto=format&fit=crop&q=80'
      );

      // Tab 3
      const storePhotos = payload.storePhotos || [];
      setStoreFrontImageUrl(
        storePhotos[0]?.url ||
          payload.storeFrontImageUrl ||
          matchedStore?.storeFrontImageUrl ||
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80'
      );
      setIndoorImageUrl(
        storePhotos[1]?.url ||
          payload.indoorImageUrl ||
          matchedStore?.indoorImageUrl ||
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80'
      );
      setCashierImageUrl(
        storePhotos[2]?.url ||
          payload.cashierImageUrl ||
          matchedStore?.cashierImageUrl ||
          'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&auto=format&fit=crop&q=80'
      );
      // Resolve current agent's hierarchy scope for Step 3 defaults
      const accountMap = new Map<string, UserAccount>(accounts.map(a => [a.id, a]));
      const baseOperator =
        currentUser.accountType === 'SUB_OPERATOR' && currentUser.parentId
          ? accountMap.get(currentUser.parentId) || currentUser
          : currentUser.role === 'HEADQUARTERS'
          ? accounts.find(a => a.id === audit.applicantId || a.name === audit.applicantName) ||
            accountMap.get(matchedStore?.level1AgentId || 'usr_l1_sz') ||
            currentUser
          : currentUser;

      // Climb up to find LEVEL_1 ancestor of baseOperator
      let rootL1: UserAccount | undefined =
        baseOperator.role === 'LEVEL_1' ? baseOperator : undefined;
      if (!rootL1) {
        let curr: UserAccount | undefined = baseOperator;
        const visited = new Set<string>();
        while (curr && curr.parentId && !visited.has(curr.id)) {
          visited.add(curr.id);
          const parent = accountMap.get(curr.parentId);
          if (parent?.role === 'LEVEL_1') {
            rootL1 = parent;
            break;
          }
          curr = parent;
        }
      }
      if (!rootL1) {
        rootL1 =
          accountMap.get(matchedStore?.level1AgentId || '') ||
          accounts.find(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR');
      }

      const defaultL1Id = payload.level1AgentId || matchedStore?.level1AgentId || rootL1?.id || 'usr_l1_sz';
      const resolvedL1 = accountMap.get(defaultL1Id) || rootL1;
      const resolvedL1Code =
        payload.level1AgentCode ||
        (resolvedL1 ? formatAgentId(resolvedL1.id) : 'P10789');
      const resolvedL1Display =
        resolvedL1
          ? `${resolvedL1.name} (${resolvedL1Code})`
          : payload.upperUpperAgentName ||
            payload.level1AgentName ||
            matchedStore?.level1AgentName ||
            '深圳福田总代 (P10789)';

      setUpperUpperAgentId(resolvedL1?.id || defaultL1Id);
      setUpperUpperAgentName(resolvedL1Display);
      setUpperUpperAgentCode(resolvedL1Code);

      // Resolve default Direct Upper Agent (boundAgent / LEVEL_2) within hierarchy
      const rawBoundId = payload.boundAgentId || payload.level2AgentId || matchedStore?.level2AgentId || '';
      const rawBoundName =
        payload.boundAgentName ||
        payload.level2AgentName ||
        matchedStore?.level2AgentName ||
        audit.applicantName;
      const matchedBoundAcc =
        accountMap.get(rawBoundId) ||
        accounts.find(
          a =>
            a.accountType !== 'SUB_OPERATOR' &&
            (a.name === rawBoundName || rawBoundName?.includes(a.name))
        ) ||
        (baseOperator.role === 'LEVEL_2' ? baseOperator : undefined) ||
        accounts.find(
          a =>
            a.parentId === (resolvedL1?.id || 'usr_l1_sz') &&
            a.role === 'LEVEL_2' &&
            a.accountType !== 'SUB_OPERATOR'
        );

      const resolvedBoundId = matchedBoundAcc?.id || rawBoundId || 'usr_l2_hqb';
      const resolvedBoundName = matchedBoundAcc?.name || rawBoundName || '华强北运营部 (张伟)';
      const resolvedBoundCode =
        matchedBoundAcc
          ? formatAgentId(matchedBoundAcc.id)
          : payload.boundAgentCode || payload.level2AgentCode || 'P20881';

      setBoundAgentId(resolvedBoundId);
      setBoundAgentName(resolvedBoundName);
      setBoundAgentCode(resolvedBoundCode);

      // Resolve default Recommender / Partner (普通代理 / 个人创业者 BD) within hierarchy
      const rawPartnerId = payload.partnerAgentId || payload.partnerId || matchedStore?.partnerId || '';
      const rawPartnerName = payload.partnerAgentName || payload.partnerName || matchedStore?.partnerName || '';
      const matchedPartnerAcc =
        (rawPartnerId && accountMap.get(rawPartnerId)) ||
        (rawPartnerName
          ? accounts.find(
              a =>
                a.accountType !== 'SUB_OPERATOR' &&
                (a.role === 'INVESTMENT_AGENT' || a.role === 'PARTNER') &&
                (a.name === rawPartnerName || rawPartnerName.includes(a.name))
            )
          : undefined) ||
        (baseOperator.role === 'INVESTMENT_AGENT' || baseOperator.role === 'PARTNER'
          ? baseOperator
          : undefined);

      if (matchedPartnerAcc) {
        setPartnerAgentId(matchedPartnerAcc.id);
        setPartnerAgentName(matchedPartnerAcc.name);
        setPartnerAgentCode(formatAgentId(matchedPartnerAcc.id));
      } else {
        setPartnerAgentId('NONE');
        setPartnerAgentName('无 (直属上级代理直接拓店)');
        setPartnerAgentCode('');
      }
    }

    // 4. STORE_UNBIND_AUDIT init
    if (audit.category === 'STORE_UNBIND_AUDIT') {
      setUnbindStoreName(payload.storeName || matchedStore?.storeName || audit.targetName);
      setUnbindStoreCode(payload.storeCode || matchedStore?.id || audit.targetId || 'M10089');
      setUnbindStoreAddress(
        payload.storeAddress ||
          payload.address ||
          (matchedStore
            ? `${matchedStore.region || ''}${matchedStore.address || ''}`
            : '广东省深圳市福田区深南大道1008号')
      );
      setUnbindReason(
        payload.reason ||
          payload.unbindVerification?.unbindReason ||
          '门店已完成所有在途订单清算，全部免押智能桌牌音箱及云打印机已清点退回上级代理仓库，申请解绑。'
      );
      setUnbindHardwareStatus(
        payload.hardwareStatus ||
          payload.unbindVerification?.hardwareRecoveryStatus ||
          '全部智能桌牌音箱及云打印机已完成退库清点并签字交接'
      );

      const rawChain = payload.hierarchyChain || {};
      setUnbindChain({
        hq: {
          name: rawChain.hq?.name || '拼就乐总平台 (官方总部)',
          code: rawChain.hq?.code || 'P10001',
          roleLabel: rawChain.hq?.roleLabel || '顶层平台总控'
        },
        upperUpperAgent: {
          name: rawChain.upperUpperAgent?.name || matchedStore?.level1AgentName || '深圳福田总代 (华盛代理运营中心)',
          code: rawChain.upperUpperAgent?.code || 'P10789',
          roleLabel: rawChain.upperUpperAgent?.roleLabel || '上上级代理商 · 一级代理 (城市总代)',
          region: rawChain.upperUpperAgent?.region || '广东省深圳市全市',
          phone: rawChain.upperUpperAgent?.phone || '13800138001'
        },
        upperAgent: {
          name: rawChain.upperAgent?.name || matchedStore?.level2AgentName || audit.applicantName || '华强北运营部 (张伟)',
          code: rawChain.upperAgent?.code || 'P20108',
          roleLabel: rawChain.upperAgent?.roleLabel || '直属上级代理商 · 二级代理 (区域代理)',
          region: rawChain.upperAgent?.region || '深圳市福田区/南山区',
          phone: rawChain.upperAgent?.phone || '13900139002'
        },
        directPartner: rawChain.directPartner
          ? {
              name: rawChain.directPartner.name || '陈拓客 (金牌拓店合伙人)',
              code: rawChain.directPartner.code || 'P30501',
              roleLabel: rawChain.directPartner.roleLabel || '直属拓店推荐人 · 普通代理 (拓店合伙人/BD)',
              region: rawChain.directPartner.region || '福田核心商圈',
              phone: rawChain.directPartner.phone || '13757123344'
            }
          : {
              name: matchedStore?.partnerName || '陈拓客 (金牌拓店合伙人)',
              code: 'P30501',
              roleLabel: '直属拓店推荐人 · 普通代理 (拓店合伙人/BD)',
              region: '福田核心商圈',
              phone: '13757123344'
            }
      });
    }
  }, [audit, isOpen, accounts, stores]);

  if (!isOpen || !audit) return null;

  const payload = audit.dataPayload || {};
  const catConfig = AUDIT_CATEGORY_CONFIG[audit.category];

  // Helper to handle local file upload for any image field
  const handleImageFileUpload = (setter: (url: string) => void) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target?.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setter(reader.result);
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  // Save & Resubmit handler
  const handleSaveAndResubmit = () => {
    let updatedPayload: any = { ...audit.dataPayload };
    let newTargetName = audit.targetName;
    let newTargetDetail = audit.targetDetail;

    if (audit.category === 'AGENT_AUDIT') {
      newTargetName = agentCompanyName.trim() || audit.targetName;
      updatedPayload = {
        ...updatedPayload,
        agentCode,
        companyName: newTargetName,
        name: newTargetName,
        roleLabel: agentRoleLabel,
        levelName: agentRoleLabel,
        region: agentRegion,
        contactName: agentContactName,
        legalPerson: agentContactName,
        contactPhone: agentContactPhone,
        phone: agentContactPhone,
        agencyDuration,
        contractStart,
        contractEnd,
        parentAgentName: parentName,
        parentAgentCode: parentCode,
        parentAgentRoleLabel: parentRoleLabel,
        depositAmount: depositWan * 10000,
        cooperationFee: cooperationFeeWan * 10000,
        policyConfig: {
          depositAmount: depositWan,
          cooperationFee: cooperationFeeWan,
          commissionRateText,
          subAgentCommissionShareText,
          deviceRewardText,
          renewalShareText,
          peerReferralRewardText,
          equityIncentiveText
        },
        loginAccount: agentLoginAccount,
        username: agentLoginAccount,
        password: agentLoginPassword,
        positionTitle: agentPositionTitle,
        operatorRoleName: agentPositionTitle,
        dataScope: agentDataScope
      };
      newTargetDetail = `代理编号: ${agentCode} | 层级: ${agentRoleLabel} | 区域: ${agentRegion} | 负责人: ${agentContactName} (${agentContactPhone}) | 保证金: ${depositWan}万`;
    } else if (audit.category === 'SPLIT_AUDIT') {
      const totalInStore = Number(
        splitBeneficiaries.reduce((s, b) => s + Number(b.inStoreAmount || 0), 0).toFixed(2)
      );
      const totalDelivery = Number(
        splitBeneficiaries.reduce((s, b) => s + Number(b.deliveryAmount || 0), 0).toFixed(2)
      );
      const totalPosRate = Number(
        splitBeneficiaries.reduce((s, b) => s + Number(b.posOrderRate || 0), 0).toFixed(1)
      );

      updatedPayload = {
        ...updatedPayload,
        changeReason: splitChangeReason,
        reason: splitChangeReason,
        afterSettings: {
          ...(updatedPayload.afterSettings || {}),
          inStoreTotalFixed: totalInStore,
          deliveryTotalFixed: totalDelivery,
          posOrderTotalRate: totalPosRate,
          beneficiaries: splitBeneficiaries.map(b => ({
            roleType: b.roleType,
            roleLabel: b.roleLabel,
            accountId: b.accountId,
            accountCode: b.accountCode,
            accountName: b.accountName,
            inStoreAmount: Number(b.inStoreAmount),
            deliveryAmount: Number(b.deliveryAmount),
            posOrderRate: Number(b.posOrderRate)
          }))
        }
      };
      newTargetDetail = `分润主体: ${splitBeneficiaries.length}方 | 到店合计: ¥${totalInStore}/单 | 外卖合计: ¥${totalDelivery}/份 | 收银合计: ${totalPosRate}%`;
    } else if (audit.category === 'STORE_ONBOARD_AUDIT') {
      newTargetName = storeName.trim() || audit.targetName;
      const parsedTags = tagsInput
        .split(/[,，、\s]+/)
        .map(t => t.trim())
        .filter(Boolean);

      updatedPayload = {
        ...updatedPayload,
        storeCode,
        storeName: newTargetName,
        storeLogo,
        logoUrl: storeLogo,
        industry: industryLabel,
        industryLabel,
        category: industryLabel,
        isChain,
        merchantType: merchantTypeLabel,
        merchantTypeLabel,
        businessLicenseNo,
        licenseNumber: businessLicenseNo,
        establishedDate,
        businessHours,
        legalPersonName,
        operatorLegalPerson: legalPersonName,
        legalPerson: legalPersonName,
        legalPersonPhone,
        legalPhone: legalPersonPhone,
        contactPhone: legalPersonPhone,
        storePhone,
        merchantPhone: storePhone,
        province,
        city,
        district,
        region: `${province} ${city} ${district}`,
        address,
        tags: parsedTags,
        merchantTags: parsedTags,
        description,
        merchantIntro: description,
        loginUsername: storeLoginUsername,
        loginPassword: storeLoginPassword,
        legalPersonIdCard,
        idCardNo: legalPersonIdCard,
        settlementAccountNo: bankAccountNo,
        settlementAccount: bankAccountNo,
        settlementBankName: bankName,
        bankBranch: bankName,
        settlementAccountName: bankAccountName,
        licenseImageUrl,
        hygienePermitUrl,
        idCardFrontUrl,
        idCardBackUrl,
        storeFrontImageUrl,
        indoorImageUrl,
        cashierImageUrl,
        upperUpperAgentId,
        upperUpperAgentName,
        upperUpperAgentCode,
        level1AgentId: upperUpperAgentId,
        level1AgentName: upperUpperAgentName,
        level1AgentCode: upperUpperAgentCode,
        boundAgentId,
        boundAgentName,
        boundAgentCode,
        level2AgentId: boundAgentId,
        level2AgentName: boundAgentName,
        level2AgentCode: boundAgentCode,
        partnerAgentId: partnerAgentId === 'NONE' ? '' : partnerAgentId,
        partnerId: partnerAgentId === 'NONE' ? '' : partnerAgentId,
        partnerAgentName: partnerAgentId === 'NONE' ? '无 (直属上级代理直接拓店)' : partnerAgentName,
        partnerName: partnerAgentId === 'NONE' ? '' : partnerAgentName,
        partnerAgentCode: partnerAgentId === 'NONE' ? '' : partnerAgentCode,
        certificates: [
          {
            title: '营业执照正本扫描件',
            subtitle: `统一社会信用代码：${businessLicenseNo}`,
            badge: '工商核验',
            url: licenseImageUrl
          },
          {
            title: '食品经营许可证 / 行业经营许可',
            subtitle: '许可证编号：JY24403050199281',
            badge: '资质文件',
            url: hygienePermitUrl
          },
          {
            title: '法人身份证人像面',
            subtitle: `法人姓名：${legalPersonName}`,
            badge: '实名核验',
            url: idCardFrontUrl
          },
          {
            title: '法人身份证国徽面',
            subtitle: '签发机关：深圳市公安局南山分局',
            badge: '证件背面',
            url: idCardBackUrl
          }
        ],
        storePhotos: [
          {
            title: '门店门头招牌实景照',
            subtitle: '门头清晰完整，含街道门牌号',
            badge: '门头实景',
            url: storeFrontImageUrl
          },
          {
            title: '店内大堂环境全景照',
            subtitle: '堂食就餐区与包厢走廊实拍',
            badge: '堂食环境',
            url: indoorImageUrl
          },
          {
            title: '收银台及智能播报设备照',
            subtitle: '已张贴拼就乐聚合码牌并部署云音箱',
            badge: '收银硬件',
            url: cashierImageUrl
          }
        ]
      };
      newTargetDetail = `门店编号: ${storeCode} | 行业: ${industryLabel} | 法人: ${legalPersonName} (${legalPersonPhone}) | 区域: ${province}·${city}·${district}`;
    } else if (audit.category === 'STORE_UNBIND_AUDIT') {
      newTargetName = unbindStoreName.trim() || audit.targetName;
      updatedPayload = {
        ...updatedPayload,
        storeCode: unbindStoreCode,
        storeName: newTargetName,
        storeAddress: unbindStoreAddress,
        address: unbindStoreAddress,
        reason: unbindReason,
        hardwareStatus: unbindHardwareStatus,
        hierarchyChain: unbindChain
      };
      newTargetDetail = `门店编号: ${unbindStoreCode} | 直属上级: ${unbindChain.upperAgent.name} | 上上级: ${unbindChain.upperUpperAgent.name} | 硬件状态: ${unbindHardwareStatus}`;
    }

    resubmitUnifiedAudit(audit.id, {
      title: editableTitle.trim() || audit.title,
      targetName: newTargetName,
      targetDetail: newTargetDetail,
      dataPayload: updatedPayload,
      resubmitNote: resubmitNote.trim() || '已按平台风控驳回意见完成资料核对与修改，重新提交审核。'
    });

    setToastMessage('修改已保存并重新提交！单据已恢复为“待审”状态');
    setTimeout(() => {
      setToastMessage(null);
      if (onSuccess) onSuccess();
      onClose();
    }, 1100);
  };

  // =========================================================================
  // 1. 代理商审核 (AGENT_AUDIT) 可编辑视图 (与查看详情结构 1:1 对齐)
  // =========================================================================
  const renderEditableAgentAuditContent = () => {
    return (
      <div className="space-y-3.5">
        {/* 步骤切换栏：与查看详情一致 */}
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
            } gap-2 cursor-pointer ${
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
            <span className="leading-snug">第一步：代理主体、组织架构与政策权益 (可编辑)</span>
          </button>
          <button
            type="button"
            onClick={() => setAgentStepTab('STEP2')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 cursor-pointer ${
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
            <span className="leading-snug">第二步：系统登录账号与管理岗位核验 (可编辑)</span>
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
                <div className="bg-white p-3 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    代理商主体全称 *
                  </label>
                  <input
                    type="text"
                    value={agentCompanyName}
                    onChange={e => setAgentCompanyName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>

                <div className="bg-white p-3 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    开设代理商层级 *
                  </label>
                  <select
                    value={agentRoleLabel}
                    onChange={e => setAgentRoleLabel(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  >
                    <option value="一级代理商 (城市总代)">一级代理商 (城市总代)</option>
                    <option value="二级代理商 (区域代理)">二级代理商 (区域代理)</option>
                    <option value="普通代理 (专业拓店合伙人)">普通代理 (专业拓店合伙人)</option>
                    <option value="个人创业者 (BD)">个人创业者 (BD)</option>
                    {!['一级代理商 (城市总代)', '二级代理商 (区域代理)', '普通代理 (专业拓店合伙人)', '个人创业者 (BD)'].includes(agentRoleLabel) && (
                      <option value={agentRoleLabel}>{agentRoleLabel}</option>
                    )}
                  </select>
                </div>

                <div className="bg-white p-3 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    授权代理区域范围 *
                  </label>
                  <div className="relative">
                    <MapPin size={13} className="text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={agentRegion}
                      onChange={e => setAgentRegion(e.target.value)}
                      className="w-full pl-7 pr-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                    />
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    负责人姓名 *
                  </label>
                  <input
                    type="text"
                    value={agentContactName}
                    onChange={e => setAgentContactName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>

                <div className="bg-white p-3 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    负责人联系电话 *
                  </label>
                  <input
                    type="text"
                    value={agentContactPhone}
                    onChange={e => setAgentContactPhone(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>

                <div className="bg-white p-3 rounded-xl border border-neutral-200/80">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] text-neutral-400 font-medium">
                      代理合同授权期限
                    </label>
                    <select
                      value={agencyDuration}
                      onChange={e => setAgencyDuration(e.target.value)}
                      className="text-[10px] font-bold text-neutral-800 bg-neutral-100 px-1.5 py-0.5 rounded border border-neutral-300"
                    >
                      <option value="1年">1年</option>
                      <option value="2年">2年</option>
                      <option value="3年">3年</option>
                      <option value="长期有效">长期有效</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[11px]">
                    <input
                      type="text"
                      value={contractStart}
                      onChange={e => setContractStart(e.target.value)}
                      className="w-full px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-center"
                    />
                    <span className="text-neutral-400 shrink-0">至</span>
                    <input
                      type="text"
                      value={contractEnd}
                      onChange={e => setContractEnd(e.target.value)}
                      className="w-full px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-center"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. 开设后组织架构树形挂载预览 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1 mb-2.5`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <GitBranch size={15} className="text-neutral-700 shrink-0" />
                  <span>2. 开设后组织架构树形挂载预览 (随上方修改实时同步)</span>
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
                  <span className="break-words">{agentCompanyName}</span>
                  <span className="text-neutral-600 whitespace-nowrap">({agentCode})</span>
                  <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 text-[10px] font-sans break-words">
                    {agentRoleLabel} · {agentRegion}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. 代理政策与分润权益配置明细 (可编辑) */}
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
                      3. 代理政策与分润权益配置明细 (保证金 {depositWan} 万 / 合作费 {cooperationFeeWan} 万)
                    </h5>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      可直接修改保证金、合作费及各项招商权益说明
                    </p>
                  </div>
                </div>
                <span className="p-1 rounded-lg bg-white border border-neutral-200 text-neutral-600 self-end sm:self-center shrink-0">
                  {expandAgentPolicy ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </span>
              </div>

              {expandAgentPolicy && (
                <div className="p-3.5 border-t border-neutral-200/70 bg-white">
                  <div
                    className={`grid ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-4'
                    } gap-2.5 text-xs`}
                  >
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                        平台合作保证金 (万元)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={depositWan}
                        onChange={e => setDepositWan(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                        平台品牌合作费 (万元)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={cooperationFeeWan}
                        onChange={e => setCooperationFeeWan(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-500 font-medium block mb-1">
                        商家营业额分润模式
                      </label>
                      <input
                        type="text"
                        value={commissionRateText}
                        onChange={e => setCommissionRateText(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-500 font-medium block mb-1">
                        下级代理抽佣收益权
                      </label>
                      <input
                        type="text"
                        value={subAgentCommissionShareText}
                        onChange={e => setSubAgentCommissionShareText(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                        智能音箱/收银设备配额
                      </label>
                      <input
                        type="text"
                        value={deviceRewardText}
                        onChange={e => setDeviceRewardText(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-800 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                        商家续费分润比例
                      </label>
                      <input
                        type="text"
                        value={renewalShareText}
                        onChange={e => setRenewalShareText(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-800 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                        发展同级/下级代理奖励
                      </label>
                      <input
                        type="text"
                        value={peerReferralRewardText}
                        onChange={e => setPeerReferralRewardText(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-800 bg-white"
                      />
                    </div>
                    <div className="p-3 rounded-xl bg-[#f7f7f8] border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                        年度达标福利与期权
                      </label>
                      <input
                        type="text"
                        value={equityIncentiveText}
                        onChange={e => setEquityIncentiveText(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-800 bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* 第二步：系统登录账号与负责人管理岗位设置 (可编辑) */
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
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    系统登录账号 (手机号/专属账号) *
                  </label>
                  <input
                    type="text"
                    value={agentLoginAccount}
                    onChange={e => setAgentLoginAccount(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] text-neutral-400 font-medium">
                      初始登录密码 *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline flex items-center gap-0.5"
                    >
                      {showPassword ? <EyeOff size={11} /> : <Eye size={11} />}
                      {showPassword ? '隐藏' : '明文'}
                    </button>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={agentLoginPassword}
                    onChange={e => setAgentLoginPassword(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    负责人管理岗位名称
                  </label>
                  <input
                    type="text"
                    value={agentPositionTitle}
                    onChange={e => setAgentPositionTitle(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-neutral-200/80">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    数据隔离与管辖范围
                  </label>
                  <select
                    value={agentDataScope}
                    onChange={e => setAgentDataScope(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                  >
                    <option value="本代理及下级 (可查看本级代理商及所辖所有下级代理、门店数据)">
                      本代理及下级 (可查看本级代理商及所辖所有下级代理、门店数据)
                    </option>
                    <option value="全部 (可查看所有代理机构、门店及全量交易明细)">
                      全部 (可查看所有代理机构、门店及全量交易明细)
                    </option>
                    <option value="当前代理 (仅查看当前直辖业务数据，不含下级独立代理)">
                      当前代理 (仅查看当前直辖业务数据，不含下级独立代理)
                    </option>
                    <option value="仅个人账户 (仅查看该账号本人经手或认领的商户与交易数据)">
                      仅个人账户 (仅查看该账号本人经手或认领的商户与交易数据)
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // 2. 分润审核 (SPLIT_AUDIT) 可编辑视图 (与查看详情结构 1:1 对齐)
  // =========================================================================
  const renderEditableSplitAuditContent = () => {
    const updateBeneficiaryField = (
      index: number,
      field: 'accountName' | 'inStoreAmount' | 'deliveryAmount' | 'posOrderRate',
      value: string | number
    ) => {
      setSplitBeneficiaries(prev =>
        prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
      );
    };

    return (
      <div className="space-y-3.5">
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5 space-y-3">
          <div
            className={`flex ${
              isMobile ? 'flex-col items-start' : 'items-center justify-between'
            } gap-1`}
          >
            <span className="text-xs font-bold text-neutral-900">
              多级分润主体明细表 (调整前 vs 申请调整后 · 可直接编辑调整后数值)
            </span>
            <span className="text-[11px] font-medium text-neutral-500">
              到店业务与外卖业务均按单笔固定金额 (¥0.30 ~ ¥1.50) 实时清分
            </span>
          </div>

          {isMobile ? (
            <div className="space-y-2.5">
              {splitBeneficiaries.map((b, index) => (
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
                  <div>
                    <label className="text-[10px] text-neutral-400 block mb-0.5">分润主体名称</label>
                    <input
                      type="text"
                      value={b.accountName}
                      onChange={e => updateBeneficiaryField(index, 'accountName', e.target.value)}
                      className="w-full px-2.5 py-1 rounded-lg border border-neutral-300 font-bold text-neutral-900 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 pt-1 text-[11px]">
                    <div className="flex items-center justify-between bg-[#f7f7f8] px-2.5 py-1.5 rounded-lg">
                      <span className="text-neutral-500">到店分润(固定)</span>
                      <div className="font-mono flex items-center gap-1">
                        <span className="text-neutral-400 line-through">
                          ¥{Number(b.prevInStoreAmount).toFixed(2)}
                        </span>
                        <ArrowRight size={11} className="text-neutral-400" />
                        <div className="flex items-center gap-0.5">
                          <span className="text-neutral-700 font-bold">¥</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={b.inStoreAmount}
                            onChange={e =>
                              updateBeneficiaryField(index, 'inStoreAmount', Number(e.target.value))
                            }
                            className="w-16 px-1.5 py-0.5 rounded border border-orange-400 bg-white font-bold text-neutral-900 text-right"
                          />
                          <span className="text-neutral-500">/单</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-[#f7f7f8] px-2.5 py-1.5 rounded-lg">
                      <span className="text-neutral-500">外卖分润(固定)</span>
                      <div className="font-mono flex items-center gap-1">
                        <span className="text-neutral-400 line-through">
                          ¥{Number(b.prevDeliveryAmount).toFixed(2)}
                        </span>
                        <ArrowRight size={11} className="text-neutral-400" />
                        <div className="flex items-center gap-0.5">
                          <span className="text-neutral-700 font-bold">¥</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={b.deliveryAmount}
                            onChange={e =>
                              updateBeneficiaryField(index, 'deliveryAmount', Number(e.target.value))
                            }
                            className="w-16 px-1.5 py-0.5 rounded border border-orange-400 bg-white font-bold text-neutral-900 text-right"
                          />
                          <span className="text-neutral-500">/份</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-[#f7f7f8] px-2.5 py-1.5 rounded-lg">
                      <span className="text-neutral-500">收银机点单业务</span>
                      <div className="font-mono flex items-center gap-1">
                        <span className="text-neutral-400 line-through">{b.prevPosOrderRate}%</span>
                        <ArrowRight size={11} className="text-neutral-400" />
                        <div className="flex items-center gap-0.5">
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="100"
                            value={b.posOrderRate}
                            onChange={e =>
                              updateBeneficiaryField(index, 'posOrderRate', Number(e.target.value))
                            }
                            className="w-16 px-1.5 py-0.5 rounded border border-orange-400 bg-white font-bold text-neutral-900 text-right"
                          />
                          <span className="text-neutral-500">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-xl border border-neutral-200/70">
              <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-100/80 text-neutral-600 text-[11px] font-bold border-b border-neutral-200/70 whitespace-nowrap">
                    <th className="py-2.5 px-3">分润层级角色</th>
                    <th className="py-2.5 px-3">编号 / 分润主体名称</th>
                    <th className="py-2.5 px-3 text-center">
                      到店业务分润 · 固定金额 (前 ➔ 编辑调整后)
                    </th>
                    <th className="py-2.5 px-3 text-center">
                      外卖业务分润 · 固定金额 (前 ➔ 编辑调整后)
                    </th>
                    <th className="py-2.5 px-3 text-center">
                      收银机点单业务 (前 ➔ 编辑调整后)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {splitBeneficiaries.map((b, index) => (
                    <tr key={b.accountId || index} className="hover:bg-neutral-50 whitespace-nowrap">
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200 whitespace-nowrap">
                          {b.roleLabel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-neutral-400">
                            {b.accountCode}
                          </span>
                          <input
                            type="text"
                            value={b.accountName}
                            onChange={e =>
                              updateBeneficiaryField(index, 'accountName', e.target.value)
                            }
                            className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs w-44 focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-neutral-400 line-through">
                            ¥{Number(b.prevInStoreAmount).toFixed(2)}/单
                          </span>
                          <ArrowRight size={11} className="text-neutral-400" />
                          <span className="text-neutral-700 font-bold">¥</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={b.inStoreAmount}
                            onChange={e =>
                              updateBeneficiaryField(index, 'inStoreAmount', Number(e.target.value))
                            }
                            className="w-16 px-2 py-1 rounded border border-orange-400 bg-orange-50/30 font-bold text-neutral-900 text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                          />
                          <span className="text-neutral-600">/单</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-neutral-400 line-through">
                            ¥{Number(b.prevDeliveryAmount).toFixed(2)}/份
                          </span>
                          <ArrowRight size={11} className="text-neutral-400" />
                          <span className="text-neutral-700 font-bold">¥</span>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={b.deliveryAmount}
                            onChange={e =>
                              updateBeneficiaryField(
                                index,
                                'deliveryAmount',
                                Number(e.target.value)
                              )
                            }
                            className="w-16 px-2 py-1 rounded border border-orange-400 bg-orange-50/30 font-bold text-neutral-900 text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                          />
                          <span className="text-neutral-600">/份</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-neutral-400 line-through">
                            {b.prevPosOrderRate}%
                          </span>
                          <ArrowRight size={11} className="text-neutral-400" />
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="100"
                            value={b.posOrderRate}
                            onChange={e =>
                              updateBeneficiaryField(index, 'posOrderRate', Number(e.target.value))
                            }
                            className="w-16 px-2 py-1 rounded border border-orange-400 bg-orange-50/30 font-bold text-neutral-900 text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                          />
                          <span className="text-neutral-600">%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 分润变更说明编辑区 */}
          <div className="bg-white p-3 rounded-xl border border-neutral-200/80 space-y-1">
            <label className="text-[11px] text-neutral-500 font-bold block">
              分润比例/定额调整申请事由说明 (可编辑)：
            </label>
            <input
              type="text"
              value={splitChangeReason}
              onChange={e => setSplitChangeReason(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-900 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // 3. 门店入驻/绑定审核 (STORE_ONBOARD_AUDIT) 可编辑视图 (与查看详情 3 个 Tab 1:1 对齐)
  // =========================================================================
  const renderEditableStoreOnboardAuditContent = () => {
    const certItems = [
      {
        title: '营业执照正本扫描件',
        subtitle: `统一社会信用代码：${businessLicenseNo}`,
        badge: '工商核验',
        url: licenseImageUrl,
        setter: setLicenseImageUrl
      },
      {
        title: '食品经营许可证 / 行业经营许可',
        subtitle: '许可证编号：JY24403050199281',
        badge: '资质文件',
        url: hygienePermitUrl,
        setter: setHygienePermitUrl
      },
      {
        title: '法人身份证人像面',
        subtitle: `法人姓名：${legalPersonName}`,
        badge: '实名核验',
        url: idCardFrontUrl,
        setter: setIdCardFrontUrl
      },
      {
        title: '法人身份证国徽面',
        subtitle: '签发机关：深圳市公安局南山分局',
        badge: '证件背面',
        url: idCardBackUrl,
        setter: setIdCardBackUrl
      }
    ];

    const photoItems = [
      {
        title: '门店门头招牌实景照',
        subtitle: '门头清晰完整，含街道门牌号',
        badge: '门头实景',
        url: storeFrontImageUrl,
        setter: setStoreFrontImageUrl
      },
      {
        title: '店内大堂环境全景照',
        subtitle: '堂食就餐区与包厢走廊实拍',
        badge: '堂食环境',
        url: indoorImageUrl,
        setter: setIndoorImageUrl
      },
      {
        title: '收银台及智能播报设备照',
        subtitle: '已张贴拼就乐聚合码牌并部署云音箱',
        badge: '收银硬件',
        url: cashierImageUrl,
        setter: setCashierImageUrl
      }
    ];

    return (
      <div className="space-y-3.5">
        {/* 3 步标签栏：与查看详情一致 */}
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
            } gap-2 cursor-pointer ${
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
            <span className="leading-snug">1. 门店基础信息 (全量字段可编辑)</span>
          </button>
          <button
            type="button"
            onClick={() => setStoreOnboardTab(2)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 cursor-pointer ${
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
            <span className="leading-snug">2. 法人、营业执照资质与结算账户 (可编辑)</span>
          </button>
          <button
            type="button"
            onClick={() => setStoreOnboardTab(3)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
              isMobile ? 'justify-start text-left' : 'justify-center text-center'
            } gap-2 cursor-pointer ${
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
            <span className="leading-snug">3. 门店现场照片与归属链路 (可编辑)</span>
          </button>
        </div>

        {storeOnboardTab === 1 && (
          <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5 space-y-3.5">
            {/* 门店头像、店名与简介可编辑区 */}
            <div className="pb-3 border-b border-neutral-200/70 space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="relative group shrink-0">
                  <img
                    src={storeLogo}
                    alt={storeName}
                    className="w-14 h-14 rounded-xl object-cover border border-neutral-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleImageFileUpload(setStoreLogo)}
                    className="mt-1 w-full text-[10px] font-bold text-orange-600 hover:underline text-center block"
                  >
                    更换LOGO
                  </button>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div>
                    <label className="text-[10px] text-neutral-400 font-medium block mb-0.5">
                      门店名称 (招牌全称) *
                    </label>
                    <input
                      type="text"
                      value={storeName}
                      onChange={e => setStoreName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-white text-neutral-800 border border-neutral-200 font-mono text-[11px] font-bold whitespace-nowrap">
                      编号：{storeCode}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-700 text-[11px] font-bold whitespace-nowrap">
                      {isChain ? '连锁品牌门店' : '独立单店'}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  门店经营简介 (可编辑)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-800 bg-white focus:outline-none focus:border-orange-500 resize-none"
                />
              </div>
            </div>

            {/* 基础入驻信息 11 项网格 (全可编辑) */}
            <div
              className={`grid ${
                isMobile ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-4'
              } gap-2.5 text-xs`}
            >
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  1. 门店编号
                </label>
                <input
                  type="text"
                  value={storeCode}
                  disabled
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-100 font-mono font-bold text-neutral-600 cursor-not-allowed"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  2. 所属行业分类
                </label>
                <input
                  type="text"
                  value={industryLabel}
                  onChange={e => setIndustryLabel(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  3. 是否连锁门店
                </label>
                <select
                  value={isChain ? 'chain' : 'single'}
                  onChange={e => setIsChain(e.target.value === 'chain')}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                >
                  <option value="chain">是 (连锁门店)</option>
                  <option value="single">否 (精品单店)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  4. 商户主体类型
                </label>
                <select
                  value={merchantTypeLabel}
                  onChange={e => setMerchantTypeLabel(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                >
                  <option value="企业商户">企业商户</option>
                  <option value="个体工商户">个体工商户</option>
                  <option value="小微商户">小微商户</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  5. 营业执照注册号
                </label>
                <input
                  type="text"
                  value={businessLicenseNo}
                  onChange={e => setBusinessLicenseNo(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  6. 成立日期
                </label>
                <input
                  type="text"
                  value={establishedDate}
                  onChange={e => setEstablishedDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  7. 门店营业时间
                </label>
                <input
                  type="text"
                  value={businessHours}
                  onChange={e => setBusinessHours(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  8. 法人代表姓名
                </label>
                <input
                  type="text"
                  value={legalPersonName}
                  onChange={e => setLegalPersonName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  9. 法人联系手机
                </label>
                <input
                  type="text"
                  value={legalPersonPhone}
                  onChange={e => setLegalPersonPhone(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  10. 门店客服座机
                </label>
                <input
                  type="text"
                  value={storePhone}
                  onChange={e => setStorePhone(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div
                className={`p-3 rounded-xl bg-white border border-neutral-200/60 ${
                  isMobile ? '' : 'md:col-span-2'
                }`}
              >
                <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                  11. 所在省市区及详细经营地址
                </label>
                <div className="grid grid-cols-3 gap-1.5 mb-1.5">
                  <input
                    type="text"
                    value={province}
                    onChange={e => setProvince(e.target.value)}
                    placeholder="省份"
                    className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="城市"
                    className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs"
                  />
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    placeholder="区县"
                    className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="详细街道门牌地址"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* 12. 门店特色标签 */}
            <div className="pt-2.5 border-t border-neutral-200/70 text-xs space-y-1.5">
              <label className="text-neutral-500 font-medium block">
                12. 门店特色标签 (多个标签用逗号分隔)：
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* 13 & 14. 门店后台登录名与密码配置 (可编辑) */}
            <div
              className={`grid ${
                isMobile ? 'grid-cols-1' : 'grid-cols-2'
              } gap-2.5 pt-2.5 border-t border-neutral-200/70 text-xs`}
            >
              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-neutral-400 font-medium">
                    13. 门店后台登录名（可用手机号） *
                  </label>
                  <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[10px] font-bold">
                    门店主账号
                  </span>
                </div>
                <input
                  type="text"
                  value={storeLoginUsername}
                  onChange={e => setStoreLoginUsername(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-neutral-400 font-medium">
                    14. 门店后台登录密码 (至少6位) *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline whitespace-nowrap shrink-0"
                  >
                    {showPassword ? '隐藏密码' : '查看密码'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={storeLoginPassword}
                  onChange={e => setStoreLoginPassword(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>
        )}

        {storeOnboardTab === 2 && (
          <div className="space-y-3.5">
            {/* 法人身份与结算银行卡信息 (可编辑) */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
                <CreditCard size={15} className="text-neutral-700 shrink-0" />
                <span>法人实名证件与第三方支付存管结算卡信息 (可编辑)</span>
              </h5>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                } gap-2.5 text-xs`}
              >
                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    法人身份证号
                  </label>
                  <input
                    type="text"
                    value={legalPersonIdCard}
                    onChange={e => setLegalPersonIdCard(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    结算银行账号 (银盛通道卡号)
                  </label>
                  <input
                    type="text"
                    value={bankAccountNo}
                    onChange={e => setBankAccountNo(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    开户银行支行名称
                  </label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    结算账户开户名
                  </label>
                  <input
                    type="text"
                    value={bankAccountName}
                    onChange={e => setBankAccountName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>

            {/* 4 张核心资质证照核验与重新上传 */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1 mb-3`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <ImageIcon size={15} className="text-neutral-700 shrink-0" />
                  <span>营业执照、经营许可证与法人双面身份证影印件 (支持重新上传替换)</span>
                </h5>
                <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">
                  点击图片放大预览 · 点击下方按钮替换图片
                </span>
              </div>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'
                } gap-2.5`}
              >
                {certItems.map((c, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-neutral-200/80 overflow-hidden bg-white flex flex-col justify-between"
                  >
                    <div
                      onClick={() => setLightboxImage(c)}
                      className="group cursor-pointer relative h-24 overflow-hidden bg-neutral-900"
                    >
                      <img
                        src={c.url}
                        alt={c.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-neutral-900/80 text-white text-[10px] font-bold">
                        {c.badge}
                      </span>
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-2 py-1 rounded-lg bg-white text-neutral-900 text-[10px] font-bold flex items-center gap-1 shadow-md">
                          <ZoomIn size={11} /> 放大查看
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 space-y-2">
                      <div>
                        <div className="text-xs font-bold text-neutral-900 truncate">{c.title}</div>
                        <div className="text-[10px] text-neutral-500 truncate mt-0.5">{c.subtitle}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleImageFileUpload(c.setter)}
                        className="w-full py-1 px-2 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Upload size={11} />
                        <span>重新上传证照</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {storeOnboardTab === 3 && (
          <div className="space-y-3.5">
            {/* 门店现场三张实景照 (可重新上传) */}
            <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
              <div
                className={`flex ${
                  isMobile ? 'flex-col items-start' : 'items-center justify-between'
                } gap-1 mb-3`}
              >
                <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                  <Store size={15} className="text-neutral-700 shrink-0" />
                  <span>门店门头照、堂食环境照与收银台实景照片 (支持重新上传替换)</span>
                </h5>
                <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">
                  共 3 张必传现场照片
                </span>
              </div>
              <div
                className={`grid ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                } gap-3`}
              >
                {photoItems.map((p, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-neutral-200/80 overflow-hidden bg-white flex flex-col justify-between"
                  >
                    <div
                      onClick={() => setLightboxImage(p)}
                      className="group cursor-pointer relative h-32 overflow-hidden bg-neutral-900"
                    >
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
                          <ZoomIn size={12} /> 放大查看现场照
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 space-y-2">
                      <div>
                        <div className="text-xs font-bold text-neutral-900">{p.title}</div>
                        <div className="text-[11px] text-neutral-500 mt-0.5">{p.subtitle}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleImageFileUpload(p.setter)}
                        className="w-full py-1.5 px-2.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Upload size={12} />
                        <span>重新上传现场照片</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 上级代理归属链与推荐拓店关系 (下拉菜单 - 严格限定在本代理层级关系内选择) */}
            {(() => {
              const accountMap = new Map<string, UserAccount>(accounts.map(a => [a.id, a]));
              // 1. 确定当前操作主体的根代理账号
              const baseOperator =
                currentUser.accountType === 'SUB_OPERATOR' && currentUser.parentId
                  ? accountMap.get(currentUser.parentId) || currentUser
                  : currentUser.role === 'HEADQUARTERS'
                  ? accounts.find(a => a.id === audit.applicantId || a.name === audit.applicantName) ||
                    accountMap.get(upperUpperAgentId || 'usr_l1_sz') ||
                    currentUser
                  : currentUser;

              // 2. 向上追溯本代理所属的一级代理 (城市总代) 与二级代理 (区域代理)
              let myL1Agent: UserAccount | undefined =
                baseOperator.role === 'LEVEL_1' ? baseOperator : undefined;
              let myL2Agent: UserAccount | undefined =
                baseOperator.role === 'LEVEL_2' ? baseOperator : undefined;

              if (!myL1Agent) {
                let curr: UserAccount | undefined = baseOperator;
                const visited = new Set<string>();
                while (curr && curr.parentId && !visited.has(curr.id)) {
                  visited.add(curr.id);
                  const parent = accountMap.get(curr.parentId);
                  if (parent?.role === 'LEVEL_2' && !myL2Agent) {
                    myL2Agent = parent;
                  }
                  if (parent?.role === 'LEVEL_1') {
                    myL1Agent = parent;
                    break;
                  }
                  curr = parent;
                }
              }
              if (!myL1Agent) {
                myL1Agent =
                  accountMap.get(upperUpperAgentId) ||
                  accounts.find(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR');
              }

              // 3. 收集本代理层级树下的所有可用节点 (不含子操作员和平台总部)
              const l1RootId = myL1Agent?.id || 'usr_l1_sz';
              const isDescendantOf = (candidateId: string, ancestorId: string): boolean => {
                if (candidateId === ancestorId) return true;
                let curr = accountMap.get(candidateId);
                const seen = new Set<string>();
                while (curr && curr.parentId && !seen.has(curr.id)) {
                  seen.add(curr.id);
                  if (curr.parentId === ancestorId) return true;
                  curr = accountMap.get(curr.parentId);
                }
                return false;
              };

              // 选项一：上上级代理 (城市总代) —— 锁定在本代理所属的一级总代层级
              const l1SelectOptions: Array<{ id: string; name: string; code: string; display: string }> = [];
              if (myL1Agent) {
                const code = formatAgentId(myL1Agent.id);
                l1SelectOptions.push({
                  id: myL1Agent.id,
                  name: myL1Agent.name,
                  code,
                  display: `${myL1Agent.name} (${code})`
                });
              }

              // 选项二：直属上级代理 (区域代理 / 本代理层级内归属节点)
              // 若当前登录是一级总代：可选本总代直属的所有二级区域代理 + 一级总代本级直管
              // 若当前登录是二级区域代理：可选本二级代理自身 + 本二级代理下辖分支机构
              // 若当前登录是普通代理/BD：可选其所属直属上级二级代理 + 本代理自身
              const l2Accounts = accounts.filter(a => {
                if (a.accountType === 'SUB_OPERATOR' || a.role === 'HEADQUARTERS') return false;
                if (baseOperator.role === 'LEVEL_1' || currentUser.role === 'HEADQUARTERS') {
                  return (
                    (a.role === 'LEVEL_2' && a.parentId === l1RootId) ||
                    a.id === l1RootId
                  );
                }
                if (baseOperator.role === 'LEVEL_2') {
                  return a.id === baseOperator.id || (a.role === 'LEVEL_2' && a.parentId === baseOperator.id);
                }
                // INVESTMENT_AGENT or PARTNER
                return (
                  (myL2Agent && a.id === myL2Agent.id) ||
                  a.id === baseOperator.id ||
                  (myL1Agent && a.id === myL1Agent.id)
                );
              });

              const l2SelectOptions = l2Accounts.map(a => {
                const code = formatAgentId(a.id);
                const roleTag =
                  a.role === 'LEVEL_1'
                    ? '城市总代本级直辖'
                    : a.role === 'LEVEL_2'
                    ? '二级区域代理'
                    : a.role === 'INVESTMENT_AGENT'
                    ? '普通代理 (拓店合伙人)'
                    : '个人创业者 (BD)';
                return {
                  id: a.id,
                  name: a.name,
                  code,
                  roleTag,
                  region: a.region || '',
                  display: `${a.name} (${code}) · ${roleTag}`
                };
              });

              // 确保当前已绑定的代理也在下拉选项中（防止历史数据失配）
              if (
                boundAgentName &&
                !l2SelectOptions.some(opt => opt.id === boundAgentId || opt.name === boundAgentName)
              ) {
                l2SelectOptions.unshift({
                  id: boundAgentId || 'custom_bound',
                  name: boundAgentName,
                  code: boundAgentCode || 'P20881',
                  roleTag: '本体系关联代理',
                  region: '',
                  display: `${boundAgentName} (${boundAgentCode || 'P20881'})`
                });
              }

              // 选项三：推荐拓店关系 (普通代理 / 个人创业者 BD) —— 控制在本代理层级关系中
              const partnerAccounts = accounts.filter(a => {
                if (a.accountType === 'SUB_OPERATOR') return false;
                if (a.role !== 'INVESTMENT_AGENT' && a.role !== 'PARTNER') return false;
                // 必须属于当前代理体系下
                if (baseOperator.role === 'INVESTMENT_AGENT' || baseOperator.role === 'PARTNER') {
                  return isDescendantOf(a.id, baseOperator.id);
                }
                if (baseOperator.role === 'LEVEL_2') {
                  return isDescendantOf(a.id, baseOperator.id);
                }
                // 一级总代：优先筛选所选直属二级代理下辖的推荐人，同时也包含本一级总代体系下的全部拓店合伙人/BD
                return isDescendantOf(a.id, l1RootId);
              });

              // 将所选直属上级代理(boundAgentId)直接下辖的拓店人排在前面
              const sortedPartnerAccounts = [...partnerAccounts].sort((a, b) => {
                const aDirect = a.parentId === boundAgentId ? 0 : 1;
                const bDirect = b.parentId === boundAgentId ? 0 : 1;
                return aDirect - bDirect;
              });

              const partnerSelectOptions = sortedPartnerAccounts.map(a => {
                const code = formatAgentId(a.id);
                const parentAcc = a.parentId ? accountMap.get(a.parentId) : undefined;
                const roleTag = a.role === 'INVESTMENT_AGENT' ? '普通代理/拓店合伙人' : '个人创业者/BD';
                return {
                  id: a.id,
                  name: a.name,
                  code,
                  roleTag,
                  parentName: parentAcc?.name || '',
                  display: `${a.name} (${code}) · ${roleTag}${parentAcc ? ` [归属: ${parentAcc.name}]` : ''}`
                };
              });

              const selectedL1Value =
                l1SelectOptions.find(
                  o => o.id === upperUpperAgentId || o.display === upperUpperAgentName || o.name === upperUpperAgentName
                )?.id ||
                l1SelectOptions[0]?.id ||
                '';

              const selectedL2Value =
                l2SelectOptions.find(o => o.id === boundAgentId || o.name === boundAgentName)?.id ||
                l2SelectOptions[0]?.id ||
                '';

              const selectedPartnerValue =
                partnerAgentId && partnerAgentId !== 'NONE' && partnerSelectOptions.some(o => o.id === partnerAgentId)
                  ? partnerAgentId
                  : partnerSelectOptions.find(o => o.name === partnerAgentName)?.id || 'NONE';

              return (
                <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                      <GitBranch size={15} className="text-neutral-700 shrink-0" />
                      <span>门店入驻归属代理商与推荐拓店关系 (可编辑 · 仅限本代理层级内选择)</span>
                    </h5>
                    <span className="px-2 py-0.5 rounded-md bg-neutral-900 text-white text-[11px] font-bold">
                      当前代理体系：{myL1Agent?.name || baseOperator.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    {/* 1. 上上级代理 (城市总代) */}
                    <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-500 font-medium block mb-1.5">
                        上上级代理 (城市总代 · 本级体系根节点)
                      </label>
                      <select
                        value={selectedL1Value}
                        onChange={e => {
                          const chosen = l1SelectOptions.find(o => o.id === e.target.value);
                          if (chosen) {
                            setUpperUpperAgentId(chosen.id);
                            setUpperUpperAgentName(chosen.display);
                            setUpperUpperAgentCode(chosen.code);
                          }
                        }}
                        className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        {l1SelectOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>
                            {opt.display}
                          </option>
                        ))}
                      </select>
                      <div className="text-[10px] text-neutral-400 mt-1">
                        已锁定在本代理所属的一级城市总代层级下
                      </div>
                    </div>

                    {/* 2. 直属上级代理 (区域代理) */}
                    <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-500 font-medium block mb-1.5">
                        直属上级代理 (区域代理 · 管辖归属选择)
                      </label>
                      <select
                        value={selectedL2Value}
                        onChange={e => {
                          const chosen = l2SelectOptions.find(o => o.id === e.target.value);
                          if (chosen) {
                            setBoundAgentId(chosen.id);
                            setBoundAgentName(chosen.name);
                            setBoundAgentCode(chosen.code);
                            // 若当前选中的推荐拓店人不属于新选的二级代理且不是本级体系，保持或自动匹配其下属第一个推荐人
                            const currentPartnerAcc = accountMap.get(partnerAgentId);
                            if (
                              currentPartnerAcc &&
                              currentPartnerAcc.parentId !== chosen.id &&
                              chosen.id !== l1RootId
                            ) {
                              const firstSubPartner = partnerAccounts.find(p => p.parentId === chosen.id);
                              if (firstSubPartner) {
                                setPartnerAgentId(firstSubPartner.id);
                                setPartnerAgentName(firstSubPartner.name);
                                setPartnerAgentCode(formatAgentId(firstSubPartner.id));
                              } else {
                                setPartnerAgentId('NONE');
                                setPartnerAgentName('无 (直属上级代理直接拓店)');
                                setPartnerAgentCode('');
                              }
                            }
                          }
                        }}
                        className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        {l2SelectOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>
                            {opt.display}
                          </option>
                        ))}
                      </select>
                      <div className="text-[10px] text-neutral-400 mt-1">
                        仅限选择【{baseOperator.name}】管辖层级内的代理节点
                      </div>
                    </div>

                    {/* 3. 推荐拓店关系 (普通代理 / BD) */}
                    <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                      <label className="text-[11px] text-neutral-500 font-medium block mb-1.5">
                        推荐拓店关系 (普通代理 / 个人创业者 BD)
                      </label>
                      <select
                        value={selectedPartnerValue}
                        onChange={e => {
                          const val = e.target.value;
                          if (val === 'NONE') {
                            setPartnerAgentId('NONE');
                            setPartnerAgentName('无 (直属上级代理直接拓店)');
                            setPartnerAgentCode('');
                          } else {
                            const chosen = partnerSelectOptions.find(o => o.id === val);
                            if (chosen) {
                              setPartnerAgentId(chosen.id);
                              setPartnerAgentName(chosen.name);
                              setPartnerAgentCode(chosen.code);
                            }
                          }
                        }}
                        className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="NONE">无推荐拓店人 (直属上级代理直接拓店签约)</option>
                        {partnerSelectOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>
                            {opt.display}
                          </option>
                        ))}
                      </select>
                      <div className="text-[10px] text-neutral-400 mt-1">
                        从本代理层级下辖的普通代理 / BD 拓客人员中选择
                      </div>
                    </div>
                  </div>

                  {/* 实时归属链路预览 */}
                  <div className="p-2.5 rounded-xl bg-white border border-neutral-200/80 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-600">
                    <span className="font-bold text-neutral-500">变更后归属链路：</span>
                    <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 font-bold">
                      {upperUpperAgentName}
                    </span>
                    <ArrowRight size={12} className="text-neutral-400 shrink-0" />
                    <span className="px-2 py-0.5 rounded bg-neutral-900 text-white font-bold">
                      {boundAgentName} ({boundAgentCode})
                    </span>
                    <ArrowRight size={12} className="text-neutral-400 shrink-0" />
                    <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200 font-bold">
                      推荐拓店：{selectedPartnerValue === 'NONE' ? '直属上级直接拓店' : `${partnerAgentName} (${partnerAgentCode})`}
                    </span>
                    <ArrowRight size={12} className="text-neutral-400 shrink-0" />
                    <span className="font-bold text-neutral-900">
                      {storeName || audit.targetName}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // 4. 解绑门店审核 (STORE_UNBIND_AUDIT) 可编辑视图 (与查看详情结构 1:1 对齐)
  // =========================================================================
  const renderEditableStoreUnbindAuditContent = () => {
    return (
      <div className="space-y-3.5">
        <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/80 p-3.5 space-y-3">
          <div
            className={`flex ${
              isMobile ? 'flex-col items-start' : 'items-center justify-between'
            } gap-2 pb-2.5 border-b border-neutral-200/70`}
          >
            <div>
              <h5 className="text-xs sm:text-sm font-bold text-neutral-900 flex items-center gap-2 leading-snug">
                <GitBranch size={16} className="text-neutral-700 shrink-0" />
                <span>申请解绑门店与【直属上级代理】及【上上级代理】组织归属关系链路 (可编辑)</span>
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
                  <span className="font-bold text-neutral-900">{unbindChain.hq.name}</span>
                  <span className="font-mono text-neutral-400 ml-1.5">({unbindChain.hq.code})</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[11px] font-medium">
                {unbindChain.hq.roleLabel}
              </span>
            </div>

            <div className="flex justify-center text-neutral-400 text-xs font-bold">
              ↓ 下辖一级城市总代 (门店的上上级代理关系)
            </div>

            {/* Level 1: 上上级代理商 (可编辑) */}
            <div className="p-3.5 rounded-xl bg-white border border-neutral-300 text-xs space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-neutral-800 text-white font-bold text-[11px] whitespace-nowrap shrink-0">
                  上上级代理 (一级总代)
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 font-mono font-bold text-[11px] whitespace-nowrap">
                  编号：{unbindChain.upperUpperAgent.code}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">上上级代理名称</label>
                  <input
                    type="text"
                    value={unbindChain.upperUpperAgent.name}
                    onChange={e =>
                      setUnbindChain(prev => ({
                        ...prev,
                        upperUpperAgent: { ...prev.upperUpperAgent, name: e.target.value }
                      }))
                    }
                    className="w-full px-2.5 py-1 rounded border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">管辖区域</label>
                  <input
                    type="text"
                    value={unbindChain.upperUpperAgent.region}
                    onChange={e =>
                      setUnbindChain(prev => ({
                        ...prev,
                        upperUpperAgent: { ...prev.upperUpperAgent, region: e.target.value }
                      }))
                    }
                    className="w-full px-2.5 py-1 rounded border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">负责人电话</label>
                  <input
                    type="text"
                    value={unbindChain.upperUpperAgent.phone}
                    onChange={e =>
                      setUnbindChain(prev => ({
                        ...prev,
                        upperUpperAgent: { ...prev.upperUpperAgent, phone: e.target.value }
                      }))
                    }
                    className="w-full px-2.5 py-1 rounded border border-neutral-300 font-mono font-bold text-neutral-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center text-neutral-400 text-xs font-bold">
              ↓ 下辖二级区域代理 (门店的直属上级代理关系)
            </div>

            {/* Level 2: 直属上级代理商 (可编辑) */}
            <div className="p-3.5 rounded-xl bg-white border border-neutral-300 text-xs space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-neutral-700 text-white font-bold text-[11px] whitespace-nowrap shrink-0">
                  直属上级代理 (二级代理)
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 font-mono font-bold text-[11px] whitespace-nowrap">
                  编号：{unbindChain.upperAgent.code}
                </span>
                <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-800 font-bold text-[10px] whitespace-nowrap">
                  归属代理发起方
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">直属上级代理名称</label>
                  <input
                    type="text"
                    value={unbindChain.upperAgent.name}
                    onChange={e =>
                      setUnbindChain(prev => ({
                        ...prev,
                        upperAgent: { ...prev.upperAgent, name: e.target.value }
                      }))
                    }
                    className="w-full px-2.5 py-1 rounded border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">管辖区域</label>
                  <input
                    type="text"
                    value={unbindChain.upperAgent.region}
                    onChange={e =>
                      setUnbindChain(prev => ({
                        ...prev,
                        upperAgent: { ...prev.upperAgent, region: e.target.value }
                      }))
                    }
                    className="w-full px-2.5 py-1 rounded border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">负责人电话</label>
                  <input
                    type="text"
                    value={unbindChain.upperAgent.phone}
                    onChange={e =>
                      setUnbindChain(prev => ({
                        ...prev,
                        upperAgent: { ...prev.upperAgent, phone: e.target.value }
                      }))
                    }
                    className="w-full px-2.5 py-1 rounded border border-neutral-300 font-mono font-bold text-neutral-900"
                  />
                </div>
              </div>
            </div>

            {/* Level 3: 直属拓店推荐人 */}
            {unbindChain.directPartner && (
              <>
                <div className="flex justify-center text-neutral-400 text-xs font-bold">
                  ↓ 下辖直属拓店合伙人 / BD
                </div>
                <div className="p-3 rounded-xl bg-white border border-neutral-200/70 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-neutral-400 block mb-0.5">直属拓店方名称</label>
                    <input
                      type="text"
                      value={unbindChain.directPartner.name}
                      onChange={e =>
                        setUnbindChain(prev => ({
                          ...prev,
                          directPartner: prev.directPartner
                            ? { ...prev.directPartner, name: e.target.value }
                            : undefined
                        }))
                      }
                      className="w-full px-2.5 py-1 rounded border border-neutral-300 font-bold text-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-neutral-400 block mb-0.5">所属商圈/区域</label>
                    <input
                      type="text"
                      value={unbindChain.directPartner.region}
                      onChange={e =>
                        setUnbindChain(prev => ({
                          ...prev,
                          directPartner: prev.directPartner
                            ? { ...prev.directPartner, region: e.target.value }
                            : undefined
                        }))
                      }
                      className="w-full px-2.5 py-1 rounded border border-neutral-300 font-bold text-neutral-900"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-center text-neutral-500 text-xs font-bold">
              ✂ 申请解除门店组织挂靠关系 ✂
            </div>

            {/* Target Store: 申请解绑门店 (可编辑) */}
            <div className="p-3.5 rounded-xl bg-white border-2 border-neutral-900 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-neutral-900 text-white font-bold text-[10px] whitespace-nowrap">
                  申请解绑目标门店
                </span>
                <span className="font-mono font-bold text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 whitespace-nowrap">
                  编号：{unbindStoreCode}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    解绑门店名称
                  </label>
                  <input
                    type="text"
                    value={unbindStoreName}
                    onChange={e => setUnbindStoreName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    门店经营地址
                  </label>
                  <input
                    type="text"
                    value={unbindStoreAddress}
                    onChange={e => setUnbindStoreAddress(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    免押智能硬件回收核验状态
                  </label>
                  <input
                    type="text"
                    value={unbindHardwareStatus}
                    onChange={e => setUnbindHardwareStatus(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                    申请解绑具体原因及账款结清说明
                  </label>
                  <input
                    type="text"
                    value={unbindReason}
                    onChange={e => setUnbindReason(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-2.5 md:p-6 animate-in fade-in duration-200">
      {/* 与 AuditDetailModal 完全一致的大尺寸容器与圆角风格 */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-neutral-200 w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* 顶栏：与 AuditDetailModal 结构一致 */}
        <div className="px-4 py-3 md:px-6 md:py-3.5 bg-white border-b border-neutral-200 shrink-0 space-y-1.5">
          {/* 第一行：分类标签 + 右侧状态与关闭按钮 */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-[#f4f4f5] text-neutral-800 border border-neutral-200/80 whitespace-nowrap shrink-0">
                {catConfig.label}
              </span>
              <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 flex items-center gap-1 whitespace-nowrap">
                <RotateCcw size={12} />
                <span>重新编辑提交模式</span>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 border bg-red-50 text-red-600 border-red-200 whitespace-nowrap shrink-0">
                <XCircle size={12} className="shrink-0" />
                <span>已审批驳回</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* 第二行：可编辑申请标题 + 归属代理与提交时间 */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editableTitle}
                onChange={e => setEditableTitle(e.target.value)}
                className="w-full px-2.5 py-1 rounded-lg border border-neutral-300 text-sm md:text-base font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-neutral-50/60"
              />
            </div>
            <div
              className={`flex ${
                isMobile ? 'flex-col gap-0.5' : 'flex-wrap items-center gap-x-3 gap-y-0.5'
              } text-[11px] text-neutral-500`}
            >
              <span className="break-words">
                归属代理：<strong className="font-semibold text-neutral-700">{audit.applicantName}</strong> ({audit.applicantRole})
              </span>
              <span className="font-mono text-neutral-400">
                原提交时间：{audit.createdAt}
              </span>
            </div>
          </div>
        </div>

        {/* Toast 提示 */}
        {toastMessage && (
          <div className="mx-5 mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* =========================================================
            区域一：与查看详情一致的主体内容区（全字段可编辑状态）
        ========================================================= */}
        <div className="p-3.5 md:p-5 overflow-y-auto space-y-3.5 flex-1 bg-white">
          {/* 平台风控原驳回原因醒目提示框 */}
          <div className="p-3 rounded-2xl bg-red-50/80 border border-red-200 text-red-900 text-xs space-y-1">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <span className="font-bold text-red-700 flex items-center gap-1">
                <XCircle size={14} className="shrink-0" />
                <span>平台风控驳回原因（请对照以下意见修改下方对应内容后重新提交）：</span>
              </span>
              {audit.auditorName && (
                <span className="text-[11px] text-red-600/80 font-mono">
                  审核人：{audit.auditorName} {audit.auditedAt || ''}
                </span>
              )}
            </div>
            <p className="font-bold leading-relaxed pl-5">
              {audit.auditComment || '资料或分润配置不符合风控规范，请核对修改后重新提交。'}
            </p>
          </div>

          {/* 申请摘要横幅：与 AuditDetailModal 一致 */}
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
                {audit.category === 'AGENT_AUDIT'
                  ? agentCompanyName
                  : audit.category === 'STORE_ONBOARD_AUDIT'
                  ? storeName
                  : audit.category === 'STORE_UNBIND_AUDIT'
                  ? unbindStoreName
                  : audit.targetName}
              </span>
              <span className="font-mono text-neutral-600 font-bold text-xs whitespace-nowrap">
                (编号：{payload.agentCode || payload.storeCode || audit.targetId})
              </span>
              {audit.category === 'SPLIT_AUDIT' && (
                <span className="px-2.5 py-0.5 rounded-lg bg-white border border-neutral-200 text-xs font-bold text-neutral-700 whitespace-nowrap shrink-0">
                  共 {splitBeneficiaries.length} 方分润主体
                </span>
              )}
            </div>
          </div>

          {/* 四大类专属精细化可编辑内容 (与 AuditDetailModal 查看详情 1:1 对应) */}
          {audit.category === 'AGENT_AUDIT' && renderEditableAgentAuditContent()}
          {audit.category === 'SPLIT_AUDIT' && renderEditableSplitAuditContent()}
          {audit.category === 'STORE_ONBOARD_AUDIT' && renderEditableStoreOnboardAuditContent()}
          {audit.category === 'STORE_UNBIND_AUDIT' && renderEditableStoreUnbindAuditContent()}
        </div>

        {/* =========================================================
            区域二：底部重新提交说明与操作按钮区 (对应查看详情底部区域)
        ========================================================= */}
        <div className="px-3.5 py-2.5 md:px-6 md:py-3 bg-[#f4f4f5] border-t border-neutral-200 shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <MessageSquareText size={14} className="text-neutral-800 shrink-0" />
              <span className="text-xs font-bold text-neutral-900 whitespace-nowrap">
                {isMobile ? '重提整改说明' : '重新编辑整改说明与提审区'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
              {[
                { label: '已更新有效证照及门头照', full: '已按驳回意见补传最新有效许可证及清晰门头实景照，请复核。' },
                { label: '已按规范下调分润金额', full: '已按平台风控上限要求重新调整各层级分润金额与比例，请复审。' },
                { label: '已结清在途款项并回收硬件', full: '门店在途分账款项已全部结清，免押音箱硬件已完成退库交接，请批准解绑。' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setResubmitNote(item.full)}
                  className="px-2 py-0.5 rounded-lg bg-white hover:bg-neutral-200/80 text-neutral-700 border border-neutral-200/80 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  +{item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <textarea
                ref={resubmitNoteRef}
                value={resubmitNote}
                onChange={e => setResubmitNote(e.target.value)}
                rows={2}
                placeholder="在此填写本次修改与补充说明（选填），提交后单据将恢复为“待审”状态..."
                className="w-full pl-3 pr-8 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 font-medium focus:outline-none focus:border-orange-500 transition-all resize-none leading-relaxed"
              />
              {resubmitNote.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setResubmitNote('');
                    resubmitNoteRef.current?.focus();
                  }}
                  title="一键清除说明"
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-400 hover:text-neutral-700 flex items-center justify-center transition-colors"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                取消关闭
              </button>
              <button
                type="button"
                onClick={handleSaveAndResubmit}
                className="px-5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-xs cursor-pointer"
              >
                <RotateCcw size={13} className="shrink-0" />
                <span>保存修改并重新提交审核</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 高清证照与门店现场照片放大预览弹窗 */}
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
            <div className="px-4 py-3 sm:px-5 bg-neutral-900 border-t border-neutral-800 flex justify-end">
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="px-4 py-1.5 rounded-xl bg-white text-neutral-900 text-xs font-bold"
              >
                关闭预览
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
