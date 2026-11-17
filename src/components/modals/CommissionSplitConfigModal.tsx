import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, StoreBeneficiarySplit, UserRole, OrderScopeType, DeficitSplitPolicy } from '../../types';
import { defaultStoreBeneficiaries } from '../../data/mockData';
import { Tooltip as UiTooltip, TOOLTIP_TEXTS } from '../common/Tooltip';
import { formatAgentId, formatStoreId, isAgentContractExpired } from '../../utils/permissionUtils';
import {
  X,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Utensils,
  Bike,
  Monitor,
  Plus,
  Trash2,
  Calculator,
  UserPlus,
  RotateCcw,
  Check,
  ShieldCheck,
  Users,
  ChevronRight,
  ChevronDown,
  Search,
  Eye,
  Info,
  Clock,
  FileText,
  ShieldAlert,
  PauseCircle,
  Play,
  Lock
} from 'lucide-react';

export const DEFICIT_POLICY_OPTIONS: {
  value: DeficitSplitPolicy;
  label: string;
  desc: string;
}[] = [
  {
    value: 'PRIORITY_UPPER',
    label: '优先分上级',
    desc: '当平台毛收入不足时，按层级由顶向下（平台总部、一级代理商）优先足额分配并完成出款。',
  },
  {
    value: 'PRIORITY_LOWER',
    label: '优先分下级',
    desc: '当平台毛收入不足时，按层级由底向上（终端拓店合伙人、二级区域服务商）优先足额分配。',
  },
  {
    value: 'NONE',
    label: '都不分账',
    desc: '当平台毛收入低于分账总额时，触发系统风控挂起，各参与方均暂不执行自动分账，等待平台人工核验。',
  },
  {
    value: 'ALL',
    label: '都分账',
    desc: '允许由平台先行垫付差额资金缺口，所有参与层级均按原设定比例正常足额分账出款。',
  },
];

interface CommissionSplitConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreMerchant | null;
}

interface PartyCandidateItem {
  id: string;
  type: 'AGENT' | 'REFERRER';
  name: string;
  code: string;
  role: UserRole;
  roleName: string;
  phone?: string;
  region?: string;
  extraDesc?: string;
}

export const CommissionSplitConfigModal: React.FC<CommissionSplitConfigModalProps> = ({
  isOpen,
  onClose,
  store,
}) => {
  const {
    updateStoreSplitConfig,
    accounts,
    viewMode,
    addUnifiedAudit,
    unifiedAudits,
    currentUser,
    agentReferrals,
  } = useApp();
  
  // Real window width tracking to guarantee perfect mobile detection regardless of viewMode toggle
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileDevice = viewMode === 'MOBILE' || windowWidth < 768;

  const [beneficiaries, setBeneficiaries] = useState<StoreBeneficiarySplit[]>([]);
  // Sub-tab: 'ALL' to view all parties, or specific party id
  const [selectedPartyId, setSelectedPartyId] = useState<string>('ALL');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Split rule modal state (Platform Headquarters only)
  const [isRuleSettingsOpen, setIsRuleSettingsOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<DeficitSplitPolicy>('PRIORITY_UPPER');
  const [policySavedToast, setPolicySavedToast] = useState(false);

  // Deletion audit state
  const [deleteAuditTarget, setDeleteAuditTarget] = useState<StoreBeneficiarySplit | null>(null);
  const [deleteReason, setDeleteReason] = useState<string>('合作协议到期终止');

  // Pause audit state
  const [pauseAuditTarget, setPauseAuditTarget] = useState<StoreBeneficiarySplit | null>(null);
  const [pauseReason, setPauseReason] = useState<string>('风控巡检核验 / 暂时停止分润划拨');

  const [auditSubmitSuccess, setAuditSubmitSuccess] = useState<string | null>(null);

  // New beneficiary form state & Searchable Combobox Dropdown state
  const [isAddingBeneficiary, setIsAddingBeneficiary] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [customRoleName, setCustomRoleName] = useState<string>('二级代理商');
  const [customRoleType, setCustomRoleType] = useState<UserRole>('LEVEL_2');

  // Search & Filter Dropdown states for Add Beneficiary (参考分账与结算明细--搜索-选择代理商)
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [partySearchKeyword, setPartySearchKeyword] = useState('');
  const [selectedPartyCategory, setSelectedPartyCategory] = useState<'ALL' | 'AGENT' | 'REFERRER'>('ALL');
  const [selectedParty, setSelectedParty] = useState<PartyCandidateItem | null>(null);
  const partyDropdownRef = useRef<HTMLDivElement>(null);

  // Click outside to close the dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (partyDropdownRef.current && !partyDropdownRef.current.contains(event.target as Node)) {
        setIsPartyDropdownOpen(false);
      }
    };
    if (isPartyDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPartyDropdownOpen]);

  // Synchronize beneficiaries when store or modal open state changes
  useEffect(() => {
    if (isOpen && store) {
      const initialBeneficiaries: StoreBeneficiarySplit[] =
        store.splitBeneficiaries && store.splitBeneficiaries.length > 0
          ? store.splitBeneficiaries
          : defaultStoreBeneficiaries;
      setBeneficiaries(initialBeneficiaries);
      setSelectedPartyId('ALL');
      setSavedSuccess(false);
      setIsAddingBeneficiary(false);
      setSelectedAgentId('');
      setSelectedParty(null);
      setIsPartyDropdownOpen(false);
      setPartySearchKeyword('');
      setSelectedPartyCategory('ALL');
      setSelectedPolicy(store.deficitSplitPolicy || 'PRIORITY_UPPER');
      setIsRuleSettingsOpen(false);
      setPolicySavedToast(false);
    }
  }, [isOpen, store]);

  // 1. Candidate List: 代理商 (Agents)
  const agentCandidates = useMemo<PartyCandidateItem[]>(() => {
    return accounts
      .filter(a => a.role !== 'HEADQUARTERS' && a.accountType !== 'SUB_OPERATOR')
      .map(a => ({
        id: a.id,
        type: 'AGENT',
        name: a.name,
        code: formatAgentId(a.id),
        role: a.role,
        roleName: a.levelName,
        phone: a.phone || '',
        region: a.region || '全国',
        extraDesc: a.parentName ? `上级: ${a.parentName.split(' ')[0]}` : '直属平台总部',
      }));
  }, [accounts]);

  // 2. Candidate List: 推荐人 (Referrers - 整合转介绍体系及推荐管理名单)
  const referrerCandidates = useMemo<PartyCandidateItem[]>(() => {
    const systemReferrers: PartyCandidateItem[] = [
      {
        id: 'usr_partner_01',
        type: 'REFERRER',
        name: '深圳湾创投合伙人 (陈建华)',
        code: 'P30901',
        role: 'INVESTMENT_AGENT',
        roleName: '转介绍推荐人 (创业合伙人)',
        phone: '13600136001',
        region: '深圳市·南山区',
        extraDesc: '资深引荐人 · 累计引荐5家代理',
      },
      {
        id: 'usr_partner_02',
        type: 'REFERRER',
        name: '宝安渠道拓展中心 (刘海滨)',
        code: 'P30902',
        role: 'PARTNER',
        roleName: '转介绍推荐人 (渠道拓展)',
        phone: '13500135002',
        region: '深圳市·宝安区',
        extraDesc: '金牌推荐官 · 渠道合伙人',
      },
      {
        id: 'ref_huang_xiaoyun',
        type: 'REFERRER',
        name: '黄晓芸 (华南餐饮连锁拓展顾问)',
        code: 'REF-HY882',
        role: 'PARTNER',
        roleName: '行业特邀推荐人',
        phone: '13822188902',
        region: '广州市·天河区',
        extraDesc: '外部引荐专家 · 连锁餐饮资源',
      },
      {
        id: 'ref_zhao_desheng',
        type: 'REFERRER',
        name: '赵德胜 (粤东餐饮渠道合作拓展人)',
        code: 'REF-ZD903',
        role: 'PARTNER',
        roleName: '资深业务引荐人',
        phone: '13928819033',
        region: '广东省·东莞/惠州',
        extraDesc: '商业拓展转介绍合作方',
      },
    ];

    const dynamicReferrers: PartyCandidateItem[] = (agentReferrals || []).map(r => ({
      id: r.referrerId || r.id,
      type: 'REFERRER',
      name: r.referrerName,
      code: r.referrerCode || formatAgentId(r.referrerId || '') || r.id,
      role: 'PARTNER',
      roleName: r.referrerRoleName || '转介绍推荐人',
      phone: r.referrerPhone,
      region: r.referredAgentRegion || '广东省',
      extraDesc: r.receiverAgentName ? `引荐给: ${r.receiverAgentName.split(' ')[0]}` : '代理商转介绍合作方',
    }));

    const seen = new Set<string>();
    const list: PartyCandidateItem[] = [];
    [...dynamicReferrers, ...systemReferrers].forEach(item => {
      const key = item.phone || item.name;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(item);
      }
    });
    return list;
  }, [agentReferrals]);

  // Combined candidates
  const allCandidates = useMemo<PartyCandidateItem[]>(() => {
    return [...agentCandidates, ...referrerCandidates];
  }, [agentCandidates, referrerCandidates]);

  // Dropdown filtered candidates based on category filter & search keyword
  const dropdownFilteredCandidates = useMemo(() => {
    return allCandidates.filter(item => {
      if (selectedPartyCategory === 'AGENT' && item.type !== 'AGENT') return false;
      if (selectedPartyCategory === 'REFERRER' && item.type !== 'REFERRER') return false;

      if (partySearchKeyword.trim()) {
        const q = partySearchKeyword.trim().toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchCode = item.code.toLowerCase().includes(q);
        const matchRole = item.roleName.toLowerCase().includes(q);
        const matchPhone = (item.phone || '').includes(q);
        const matchRegion = (item.region || '').toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchRole && !matchPhone && !matchRegion) {
          return false;
        }
      }
      return true;
    });
  }, [allCandidates, selectedPartyCategory, partySearchKeyword]);

  // Quick Category Filter Tabs (默认全部，分“代理商”和“推荐人”)
  const partyCategoryTabs = [
    { key: 'ALL' as const, label: '全部', count: allCandidates.length },
    { key: 'AGENT' as const, label: '代理商', count: agentCandidates.length },
    { key: 'REFERRER' as const, label: '推荐人', count: referrerCandidates.length },
  ];

  if (!isOpen || !store) return null;

  // Check if this store currently has a split audit in progress ('pending') or rejected ('rejected')
  const latestSplitAudit = unifiedAudits.find(
    a =>
      a.category === 'SPLIT_AUDIT' &&
      (a.targetId === store.id ||
        a.dataPayload?.storeId === store.id ||
        a.targetId === formatStoreId(store.id) ||
        a.dataPayload?.storeCode === formatStoreId(store.id))
  );
  const isSplitAuditing = latestSplitAudit?.status === 'pending';
  const isSplitRejected = latestSplitAudit?.status === 'rejected';

  // Handle adding a new beneficiary
  const handleAddBeneficiary = () => {
    let accName = '新分润合作方';
    let roleName = customRoleName;
    let accId = selectedAgentId || `beneficiary_${Date.now().toString().slice(-4)}`;

    if (selectedParty) {
      accName = selectedParty.name;
      roleName = customRoleName || selectedParty.roleName;
      accId = selectedParty.id;
    } else if (selectedAgentId) {
      const found = accounts.find(a => a.id === selectedAgentId);
      if (found) {
        accName = found.name;
        roleName = customRoleName || found.levelName;
      }
    } else if (customRoleName) {
      accName = `${customRoleName} (自定)`;
      roleName = customRoleName;
    }

    const newBeneficiary: StoreBeneficiarySplit = {
      id: `beneficiary_${Date.now()}`,
      role: customRoleType,
      roleName: roleName,
      accountId: accId,
      accountName: accName,
      dineIn: {
        settlementType: 'GUARANTEED',
        orderScope: 'LOTTERY_ONLY',
        calcMode: 'ORDER_FIXED',
        value: 1.0,
        desc: '从平台到店业务毛利池中按订单分润',
        directCalcMode: 'PERCENTAGE',
        directValue: 5.0,
        directDesc: '到店直购分润',
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        orderScope: 'LOTTERY_ONLY',
        calcMode: 'ORDER_FIXED',
        value: 1.0,
        desc: '从平台外卖业务毛利池中按订单分润',
        directCalcMode: 'PERCENTAGE',
        directValue: 5.0,
        directDesc: '外卖直购分润',
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: 'PERCENTAGE',
        value: 20.0,
        desc: '从收银机点单业务溢价中按比例分润 20% (扣除费率后)',
      },
    };

    const nextBeneficiaries = [...beneficiaries, newBeneficiary];
    setBeneficiaries(nextBeneficiaries);
    updateStoreSplitConfig(store.id, {
      splitBeneficiaries: nextBeneficiaries,
      deficitSplitPolicy: selectedPolicy,
    });
    setSelectedPartyId(newBeneficiary.id);
    setIsAddingBeneficiary(false);
    setSelectedParty(null);
    setSelectedAgentId('');
    setIsPartyDropdownOpen(false);
    setPartySearchKeyword('');
  };

  // Check if a beneficiary has a pending deletion audit
  const isBeneficiaryPendingAudit = (beneficiaryId: string) => {
    if (!store) return false;
    return unifiedAudits.some(
      a =>
        a.category === 'SPLIT_AUDIT' &&
        a.status === 'pending' &&
        a.dataPayload?.storeId === store.id &&
        a.dataPayload?.beneficiaryId === beneficiaryId
    );
  };

  // Submit deletion request to platform risk & audit center (and immediately remove if HQ or confirmed)
  const handleSubmitDeleteAudit = () => {
    if (!deleteAuditTarget || !store) return;
    const partyIdx = beneficiaries.findIndex(b => b.id === deleteAuditTarget.id) + 1;
    const reasonText = deleteReason.trim() || '合作协议到期终止';

    const nextBeneficiaries = beneficiaries.filter(b => b.id !== deleteAuditTarget.id);
    setBeneficiaries(nextBeneficiaries);
    updateStoreSplitConfig(store.id, {
      splitBeneficiaries: nextBeneficiaries,
      deficitSplitPolicy: selectedPolicy,
    });
    if (selectedPartyId === deleteAuditTarget.id) {
      setSelectedPartyId('ALL');
    }

    addUnifiedAudit({
      category: 'SPLIT_AUDIT',
      title: `申请移除门店分润方: ${deleteAuditTarget.accountName} (${deleteAuditTarget.roleName})`,
      targetId: store.id,
      targetName: store.storeName,
      targetDetail: `申请移除门店【${store.storeName}】的第 ${partyIdx} 分润方【${deleteAuditTarget.accountName}】(${deleteAuditTarget.roleName}, 代理商编号: ${formatAgentId(deleteAuditTarget.accountId)})。申请原因：${reasonText}`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: '分润方移除申请',
      dataPayload: {
        storeId: store.id,
        storeName: store.storeName,
        beneficiaryId: deleteAuditTarget.id,
        beneficiaryName: deleteAuditTarget.accountName,
        roleName: deleteAuditTarget.roleName,
        accountId: deleteAuditTarget.accountId,
        partyIndex: partyIdx,
        reason: reasonText,
      },
    });

    setAuditSubmitSuccess(
      `已成功移除第 ${partyIdx} 分润方【${deleteAuditTarget.accountName}】并同步至【平台风控审批中心】备案。`
    );
    setDeleteAuditTarget(null);
    setDeleteReason('合作协议到期终止');
  };

  // Check if a beneficiary has a pending pause audit
  const isBeneficiaryPendingPauseAudit = (beneficiaryId: string) => {
    if (!store) return false;
    return unifiedAudits.some(
      a =>
        a.category === 'SPLIT_AUDIT' &&
        a.status === 'pending' &&
        a.tag === '分润方暂停申请' &&
        a.dataPayload?.storeId === store.id &&
        a.dataPayload?.beneficiaryId === beneficiaryId
    );
  };

  // Compute active status for a beneficiary
  const getBeneficiaryStatus = (b: StoreBeneficiarySplit): 'ACTIVE' | 'PAUSED' | 'AUDITING' | 'CONTRACT_EXPIRED' => {
    const matchedAcc = accounts.find(
      a => a.id === b.accountId || formatAgentId(a.id) === formatAgentId(b.accountId)
    );
    if (isAgentContractExpired(matchedAcc)) {
      return 'CONTRACT_EXPIRED';
    }
    if (isBeneficiaryPendingAudit(b.id) || isBeneficiaryPendingPauseAudit(b.id)) {
      return 'AUDITING';
    }
    return b.status || 'ACTIVE';
  };

  const getStatusBadge = (status: 'ACTIVE' | 'PAUSED' | 'AUDITING' | 'CONTRACT_EXPIRED') => {
    switch (status) {
      case 'CONTRACT_EXPIRED':
        return { label: '代理合约到期 · 分润停止', bg: 'bg-red-50 text-red-600 border-red-300' };
      case 'PAUSED':
        return { label: '暂停', bg: 'bg-amber-50 text-amber-700 border-amber-300' };
      case 'AUDITING':
        return { label: '审核中', bg: 'bg-blue-50 text-blue-700 border-blue-300' };
      default:
        return { label: '正常', bg: 'bg-emerald-50 text-emerald-700 border-emerald-300' };
    }
  };

  // Submit pause request to platform risk & audit center
  const handleSubmitPauseAudit = () => {
    if (!pauseAuditTarget || !store) return;
    const partyIdx = beneficiaries.findIndex(b => b.id === pauseAuditTarget.id) + 1;
    const reasonText = pauseReason.trim() || '风控巡检核验 / 暂时停止分润划拨';

    setBeneficiaries(prev =>
      prev.map(b => (b.id === pauseAuditTarget.id ? { ...b, status: 'PAUSED', pauseReason: reasonText } : b))
    );

    addUnifiedAudit({
      category: 'SPLIT_AUDIT',
      title: `申请暂停门店分润方: ${pauseAuditTarget.accountName} (${pauseAuditTarget.roleName})`,
      targetId: store.id,
      targetName: store.storeName,
      targetDetail: `申请暂停门店【${store.storeName}】的第 ${partyIdx} 分润方【${pauseAuditTarget.accountName}】(${pauseAuditTarget.roleName}, 账号ID: ${pauseAuditTarget.accountId})。申请原因：${reasonText}`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: '分润方暂停申请',
      dataPayload: {
        storeId: store.id,
        storeName: store.storeName,
        beneficiaryId: pauseAuditTarget.id,
        beneficiaryName: pauseAuditTarget.accountName,
        roleName: pauseAuditTarget.roleName,
        accountId: pauseAuditTarget.accountId,
        partyIndex: partyIdx,
        reason: reasonText,
      },
    });

    setAuditSubmitSuccess(
      `已成功提交暂停第 ${partyIdx} 分润方【${pauseAuditTarget.accountName}】的申请至【平台风控审批中心】，该分润方状态已调整为【暂停】。`
    );
    setPauseAuditTarget(null);
    setPauseReason('风控巡检核验 / 暂时停止分润划拨');
  };

  // Resume paused beneficiary
  const handleResumeBeneficiary = (beneficiary: StoreBeneficiarySplit) => {
    setBeneficiaries(prev =>
      prev.map(b => (b.id === beneficiary.id ? { ...b, status: 'ACTIVE', pauseReason: undefined } : b))
    );
    setAuditSubmitSuccess(`已成功恢复分润方【${beneficiary.accountName}】为【正常】分润状态。`);
  };

  // Update a specific beneficiary's business rule
  const updateBeneficiaryField = (
    beneficiaryId: string,
    business: 'dineIn' | 'takeaway' | 'cashier',
    updates: {
      orderScope?: OrderScopeType;
      calcMode?: 'PERCENTAGE' | 'ORDER_FIXED' | 'PORTION_FIXED';
      value?: number;
      desc?: string;
      directCalcMode?: 'PERCENTAGE';
      directValue?: number;
      directDesc?: string;
    }
  ) => {
    setBeneficiaries(prev =>
      prev.map(b => {
        if (b.id === beneficiaryId) {
          if (business === 'cashier') {
            return {
              ...b,
              cashier: {
                ...b.cashier,
                calcMode: 'PERCENTAGE' as const,
                ...(updates.value !== undefined ? { value: updates.value } : {}),
                ...(updates.desc !== undefined ? { desc: updates.desc } : {}),
              },
            };
          }
          return {
            ...b,
            [business]: {
              ...b[business],
              ...updates,
            },
          };
        }
        return b;
      })
    );
  };

  // Save changes and submit to Platform Risk Control Audit Center
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSplitAuditing) return;

    updateStoreSplitConfig(store.id, {
      splitBeneficiaries: beneficiaries,
      deficitSplitPolicy: selectedPolicy,
    });

    addUnifiedAudit({
      category: 'SPLIT_AUDIT',
      title: `门店多级分润规则变更审核: ${store.storeName}`,
      targetId: store.id,
      targetName: store.storeName,
      targetDetail: `门店编号: ${formatStoreId(store.id)} | 共 ${beneficiaries.length} 方分润主体 (${beneficiaries.map(b => b.roleName).join(' + ')})`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: '分润规则变更申请',
      dataPayload: {
        storeId: store.id,
        storeCode: formatStoreId(store.id),
        storeName: store.storeName,
        merchantCode: store.yinshengMerchantNo || 'YS82900192831',
        parentChain: `${store.level1AgentName || '总平台'}${store.level2AgentName ? ` → ${store.level2AgentName}` : ''}`,
        splitBeneficiariesSnapshot: beneficiaries,
        multiLevelNodes: beneficiaries.map(b => ({
          roleType: b.role,
          roleName: b.roleName,
          entityName: b.accountName,
          agentCode: formatAgentId(b.accountId),
          yinshengNo: `YS_${formatAgentId(b.accountId)}`,
          status: b.status === 'PAUSED' ? '暂停分润' : '正常分润',
          dineInRule:
            b.dineIn.calcMode === 'PERCENTAGE'
              ? `${b.dineIn.value}%`
              : b.dineIn.calcMode === 'ORDER_FIXED'
              ? `¥${Number(b.dineIn.value).toFixed(2)}/单`
              : `¥${Number(b.dineIn.value).toFixed(2)}/份`,
          dineInScope: b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? '抽奖+直购' : '仅抽奖订单',
          takeawayRule:
            b.takeaway.calcMode === 'PERCENTAGE'
              ? `${b.takeaway.value}%`
              : b.takeaway.calcMode === 'ORDER_FIXED'
              ? `¥${Number(b.takeaway.value).toFixed(2)}/单`
              : `¥${Number(b.takeaway.value).toFixed(2)}/份`,
          takeawayScope: b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? '抽奖+直购' : '仅抽奖订单',
          cashierRule: `${b.cashier.value}%`,
        })),
        reason: '代理商提交门店分润规则变更申请，待平台风控审批中心复核生效。',
      },
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  // Save policy directly from submodal
  const handleSavePolicy = () => {
    updateStoreSplitConfig(store.id, {
      deficitSplitPolicy: selectedPolicy,
    });
    setPolicySavedToast(true);
    setIsRuleSettingsOpen(false);
    setTimeout(() => {
      setPolicySavedToast(false);
    }, 3000);
  };

  // Helper to format rule summary text
  const formatRuleSummary = (b: StoreBeneficiarySplit) => {
    const dineInText =
      b.dineIn.calcMode === 'PERCENTAGE'
        ? `${b.dineIn.value}%`
        : b.dineIn.calcMode === 'ORDER_FIXED'
        ? `¥${b.dineIn.value}/单`
        : `¥${b.dineIn.value}/份`;
    const dineInDirect =
      b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? `(+直购${b.dineIn.directValue}%)` : '';

    const takeawayText =
      b.takeaway.calcMode === 'PERCENTAGE'
        ? `${b.takeaway.value}%`
        : b.takeaway.calcMode === 'ORDER_FIXED'
        ? `¥${b.takeaway.value}/单`
        : `¥${b.takeaway.value}/份`;
    const takeawayDirect =
      b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? `(+直购${b.takeaway.directValue}%)` : '';

    const cashierText = `${b.cashier.value}%`;

    return {
      dineIn: `${dineInText} ${dineInDirect}`.trim(),
      takeaway: `${takeawayText} ${takeawayDirect}`.trim(),
      cashier: cashierText,
    };
  };

  // Filtered beneficiaries to display based on party tab selection
  const displayedBeneficiaries =
    selectedPartyId === 'ALL'
      ? beneficiaries
      : beneficiaries.filter(b => b.id === selectedPartyId);

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200 ${
        isMobileDevice ? 'items-end p-0 mobile-bottom-sheet-overlay' : 'items-center p-2 sm:p-5'
      }`}
    >
      <div
        className={`bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-800 transition-all ${
          isMobileDevice
            ? 'w-full max-w-full h-[95%] max-h-[95%] rounded-t-3xl rounded-b-none text-xs animate-in slide-in-from-bottom duration-200'
            : 'rounded-2xl sm:rounded-3xl w-full max-w-5xl max-h-[92vh] text-xs'
        }`}
      >
        {/* Pinned Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0 shadow-xs">
              <Sliders className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 whitespace-nowrap">
                  【{store.storeName}】分润设置
                </h3>
                {store.yinshengStatus === 'PASSED' ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 whitespace-nowrap">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    银盛已激活
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0 whitespace-nowrap">
                    <Clock className="w-3 h-3 text-amber-600" />
                    银盛待激活
                  </span>
                )}
                {isSplitAuditing && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0 whitespace-nowrap">
                    <Clock className="w-3 h-3 text-amber-700" />
                    分润审核中
                  </span>
                )}
                {isSplitRejected && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-red-50 text-red-600 border border-red-200 shrink-0 whitespace-nowrap">
                    <AlertCircle className="w-3 h-3 text-red-600" />
                    上次审核已驳回 · 可重新提交
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 truncate">
                按到店、外卖、收银独立配置分成 · 银盛结算实时划拨
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-bar: Beneficiary Summary & Policy Setting (All Horizontal) */}
        <div className="bg-slate-50 px-4 py-2.5 sm:px-6 sm:py-3 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center justify-center w-6 h-6 rounded-md bg-orange-600 text-white font-black text-xs shrink-0 shadow-xs">
              {beneficiaries.length}
            </div>
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1 whitespace-nowrap min-w-0">
              <span>共配置</span>
              <span className="text-orange-600 font-extrabold">{beneficiaries.length}</span>
              <span>方分润主体</span>
              <span
                className={`text-[10px] font-normal text-slate-400 truncate ${
                  isMobileDevice ? 'max-w-[110px]' : 'max-w-[150px] sm:max-w-none'
                }`}
              >
                ({beneficiaries.map(b => b.roleName).join(' + ')})
              </span>
            </div>
          </div>

          {/* Top Controls: Platform Admin exclusive "分润规则设置" button */}
          <div className="flex items-center gap-2 shrink-0">
            {currentUser.role === 'HEADQUARTERS' && (
              <button
                type="button"
                disabled={isSplitAuditing}
                onClick={() => !isSplitAuditing && setIsRuleSettingsOpen(true)}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs whitespace-nowrap ${
                  isSplitAuditing
                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-60'
                    : 'border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 cursor-pointer'
                }`}
                title={isSplitAuditing ? '分润审核中，暂不可修改分润规则' : '设置当平台毛收入低于分账总额时的兜底规则'}
              >
                <Sliders className={`w-3.5 h-3.5 ${isSplitAuditing ? 'text-slate-400' : 'text-purple-600'}`} />
                <span>分润规则</span>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap ${
                  isSplitAuditing ? 'bg-slate-300 text-slate-600' : 'bg-purple-600 text-white'
                }`}>
                  {DEFICIT_POLICY_OPTIONS.find(o => o.value === selectedPolicy)?.label || '优先分上级'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Beneficiary Party Selector: Horizontal Swipeable Pill Strip (Never wraps into multiple lines) */}
        <div className="bg-white px-3 sm:px-6 py-2 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {/* 全部总览 */}
            <button
              type="button"
              onClick={() => setSelectedPartyId('ALL')}
              className={`px-3 py-1.5 text-xs rounded-xl font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                selectedPartyId === 'ALL'
                  ? 'bg-orange-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>全部总览</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  selectedPartyId === 'ALL'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {beneficiaries.length}方
              </span>
            </button>

            {/* 各分润方选项卡 */}
            {beneficiaries.map((b, idx) => {
              const isActive = selectedPartyId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedPartyId(b.id)}
                  title={`${b.accountName} (${b.roleName})`}
                  className={`px-3 py-1.5 text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-orange-600 text-white shadow-xs font-bold'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-black inline-flex items-center justify-center ${
                      isActive ? 'bg-white text-orange-600' : 'bg-slate-800 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="whitespace-nowrap">{b.roleName}</span>
                </button>
              );
            })}

            {/* 添加分润方操作 */}
            <button
              type="button"
              disabled={isSplitAuditing}
              onClick={() => !isSplitAuditing && setIsAddingBeneficiary(true)}
              className={`px-2.5 py-1.5 text-xs font-bold rounded-xl border border-dashed flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                isSplitAuditing
                  ? 'text-slate-400 border-slate-300 bg-slate-50 cursor-not-allowed opacity-60'
                  : 'text-orange-600 hover:text-orange-700 hover:bg-orange-50 border-orange-300 cursor-pointer'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添加分润方</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4 bg-slate-50/70">
          {/* 分润审核中锁定提示条 */}
          {isSplitAuditing && (
            <div className="p-3.5 bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl text-xs flex items-start gap-2.5 shadow-2xs">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                  <div className="font-bold text-amber-900 flex items-center gap-2 flex-wrap">
                    <span>分润审核中 · 当前分润设置无法操作</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200/80 text-amber-900">
                      风控审批挂起
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-lg border border-amber-200/80 flex-wrap">
                    <span>
                      提交人：<strong className="font-bold text-amber-950">{latestSplitAudit?.applicantName || currentUser.name}</strong>
                    </span>
                    <span className="text-amber-400">|</span>
                    <span>
                      提交时间：<strong className="font-mono font-bold text-amber-950">{latestSplitAudit?.createdAt || '-'}</strong>
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  该门店的分润设置正处于【平台风控审批中心】审核中，审核期间所有分润参数已锁定无法修改。请等待平台审核通过或驳回恢复正常状态后，方可变更新的分润方案。
                </p>
              </div>
            </div>
          )}

          {/* 分润审核已驳回提示条（已恢复可编辑状态） */}
          {isSplitRejected && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-950 rounded-2xl text-xs flex items-start gap-2.5 shadow-2xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                  <div className="font-bold text-red-900">
                    上次分润变更审核已驳回 · 现已恢复正常可编辑状态
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-red-800 bg-red-100/70 px-2.5 py-1 rounded-lg border border-red-200/80 flex-wrap">
                    <span>
                      提交人：<strong className="font-bold text-red-950">{latestSplitAudit?.applicantName || currentUser.name}</strong>
                    </span>
                    <span className="text-red-300">|</span>
                    <span>
                      提交时间：<strong className="font-mono font-bold text-red-950">{latestSplitAudit?.createdAt || '-'}</strong>
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-red-700 leading-relaxed">
                  驳回原因：{latestSplitAudit?.auditComment || '分润比例超出风控阈值，请重新核定后再提交'}。您现在可以重新修改下方分润设置并提交新的分润方案。
                </p>
              </div>
            </div>
          )}

          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>分润变更方案已提交至【平台风控审批中心】审核，门店已进入“分润审核中”状态。</span>
            </div>
          )}

          {auditSubmitSuccess && (
            <div className="p-3 bg-blue-50 border border-blue-200 text-blue-900 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 animate-in fade-in">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{auditSubmitSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => setAuditSubmitSuccess(null)}
                className="text-blue-500 hover:text-blue-700 text-xs ml-2 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {/* Add Beneficiary Panel */}
          {isAddingBeneficiary && (
            <div className="p-3.5 sm:p-4 bg-white border border-orange-200 rounded-2xl shadow-sm space-y-3.5 animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-orange-600" />
                  <h5 className="font-bold text-slate-900 text-xs whitespace-nowrap">
                    添加第 {beneficiaries.length + 1} 方分润主体
                  </h5>
                  <span className="text-[10px] text-slate-400">
                    (支持按“代理商”或“推荐人”检索与下拉选择)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingBeneficiary(false);
                    setIsPartyDropdownOpen(false);
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  取消
                </button>
              </div>

              <div className="space-y-3 text-xs">
                {/* 1. Searchable Combobox Dropdown: 选择分润主体 (样式参考分账与结算明细--搜索-选择代理商) */}
                <div>
                  <label className="block text-slate-700 font-semibold mb-1.5 whitespace-nowrap">
                    选择分润主体 (可搜索 / 下拉选择，支持代理商与推荐人)：
                  </label>

                  <div className="relative" ref={partyDropdownRef}>
                    {/* Trigger Button */}
                    <button
                      type="button"
                      onClick={() => setIsPartyDropdownOpen(prev => !prev)}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs border transition-all flex items-center justify-between cursor-pointer shadow-2xs ${
                        selectedParty
                          ? 'bg-orange-50/90 text-orange-950 border-orange-300 ring-2 ring-orange-400/20'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Users className={`w-4 h-4 shrink-0 ${selectedParty ? 'text-orange-600' : 'text-slate-400'}`} />
                        {selectedParty ? (
                          <div className="flex items-center gap-1.5 min-w-0 truncate">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border shrink-0 ${
                                selectedParty.type === 'AGENT'
                                  ? selectedParty.role === 'LEVEL_1'
                                    ? 'bg-orange-100 text-orange-800 border-orange-300'
                                    : selectedParty.role === 'LEVEL_2'
                                    ? 'bg-blue-100 text-blue-800 border-blue-300'
                                    : 'bg-purple-100 text-purple-800 border-purple-300'
                                  : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              }`}
                            >
                              {selectedParty.type === 'AGENT'
                                ? selectedParty.role === 'LEVEL_1'
                                  ? '一级总代'
                                  : selectedParty.role === 'LEVEL_2'
                                  ? '二级区域'
                                  : '普通代理'
                                : '推荐人'}
                            </span>
                            <span className="font-bold text-slate-900 truncate">{selectedParty.name}</span>
                            <span className="text-[10px] font-mono text-slate-500 bg-white/80 px-1 rounded border border-slate-200 shrink-0">
                              {selectedParty.code}
                            </span>
                            {selectedParty.phone && (
                              <span className="text-[10px] text-slate-400 shrink-0 hidden sm:inline">
                                ({selectedParty.phone})
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">
                            点击打开搜索下拉列表 · 默认全部 (分代理商与推荐人)...
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {selectedParty ? (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedParty(null);
                              setSelectedAgentId('');
                              setCustomRoleName('自定义分润合作方');
                              setCustomRoleType('LEVEL_2');
                            }}
                            className="p-1 hover:bg-orange-200/80 rounded-full text-orange-700 cursor-pointer"
                            title="清除选中分润主体"
                          >
                            <X className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isPartyDropdownOpen ? 'rotate-180 text-orange-600' : ''}`} />
                        )}
                      </div>
                    </button>

                    {/* Search & Filter Dropdown Popup (参考分账与结算明细--搜索-选择代理商) */}
                    {isPartyDropdownOpen && (
                      <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden text-xs animate-in fade-in">
                        {/* Search header & Category pills inside dropdown */}
                        <div className="p-2.5 bg-slate-50 border-b border-slate-100 space-y-2">
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              placeholder="搜索代理商/推荐人姓名、代理商编号、手机号、区域..."
                              value={partySearchKeyword}
                              onChange={e => setPartySearchKeyword(e.target.value)}
                              autoFocus
                              className="w-full pl-8 pr-7 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                            {partySearchKeyword && (
                              <button
                                type="button"
                                onClick={() => setPartySearchKeyword('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          {/* Quick Category Filter Pills: 全部 (默认) / 代理商 / 推荐人 */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {partyCategoryTabs.map(tab => (
                              <button
                                key={tab.key}
                                type="button"
                                onClick={() => setSelectedPartyCategory(tab.key)}
                                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                                  selectedPartyCategory === tab.key
                                    ? 'bg-slate-800 text-white shadow-2xs'
                                    : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {tab.label} ({tab.count})
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Dropdown Items List */}
                        <div className="max-h-60 sm:max-h-72 overflow-y-auto divide-y divide-slate-100">
                          {/* Option 1: 自定义主体 (不指定系统账号) */}
                          <div
                            onClick={() => {
                              setSelectedParty(null);
                              setSelectedAgentId('');
                              setCustomRoleName('自定义合作方');
                              setIsPartyDropdownOpen(false);
                            }}
                            className={`p-2.5 hover:bg-orange-50/60 cursor-pointer flex items-center justify-between transition-colors ${
                              !selectedParty ? 'bg-orange-50/50 font-bold text-orange-900' : 'text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <Users className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="font-semibold text-xs">
                                  自定义合作方 (手动填写名称与角色)
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  不关联系统现有代理商或推荐人，由您自由定义分润主体
                                </div>
                              </div>
                            </div>
                            {!selectedParty && <Check className="w-4 h-4 text-orange-600 shrink-0" />}
                          </div>

                          {/* Candidates List */}
                          {dropdownFilteredCandidates.length === 0 ? (
                            <div className="py-8 text-center text-slate-400 space-y-1">
                              <Search className="w-5 h-5 mx-auto text-slate-300" />
                              <div className="text-xs">未找到匹配的代理商或推荐人</div>
                              <div className="text-[10px] text-slate-400">可尝试更换搜索词或切换分类</div>
                            </div>
                          ) : (
                            dropdownFilteredCandidates.map(item => {
                              const isSelected = selectedParty?.id === item.id;
                              const isAgent = item.type === 'AGENT';
                              return (
                                <div
                                  key={`${item.type}_${item.id}`}
                                  onClick={() => {
                                    setSelectedParty(item);
                                    setSelectedAgentId(item.id);
                                    setCustomRoleName(item.roleName);
                                    setCustomRoleType(item.role);
                                    setIsPartyDropdownOpen(false);
                                  }}
                                  className={`p-2.5 hover:bg-orange-50/60 cursor-pointer flex items-center justify-between transition-colors ${
                                    isSelected ? 'bg-orange-50/80 text-orange-950 font-bold' : 'text-slate-700'
                                  }`}
                                >
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <div className="mt-0.5 shrink-0">
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                          isAgent
                                            ? item.role === 'LEVEL_1'
                                              ? 'bg-orange-50 text-orange-700 border-orange-200'
                                              : item.role === 'LEVEL_2'
                                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                                              : item.role === 'INVESTMENT_AGENT'
                                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                                              : 'bg-purple-50 text-purple-700 border-purple-200'
                                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        }`}
                                      >
                                        {isAgent
                                          ? item.role === 'LEVEL_1'
                                            ? '一级总代'
                                            : item.role === 'LEVEL_2'
                                            ? '二级区域'
                                            : item.role === 'INVESTMENT_AGENT'
                                            ? '普通代理'
                                            : 'BD'
                                          : '推荐人'}
                                      </span>
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-slate-900 truncate">{item.name}</span>
                                        <span className="text-[10px] font-mono text-slate-500 bg-slate-50 px-1 rounded border border-slate-200">
                                          {item.code}
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                                        {item.roleName && <span className="text-slate-600 font-medium">{item.roleName}</span>}
                                        {item.region && <span>· {item.region}</span>}
                                        {item.phone && <span>· {item.phone}</span>}
                                        {item.extraDesc && <span>· {item.extraDesc}</span>}
                                      </div>
                                    </div>
                                  </div>
                                  {isSelected && <Check className="w-4 h-4 text-orange-600 shrink-0 ml-2" />}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Role name & Confirm Add button */}
                <div>
                  <label className="block text-slate-600 font-medium mb-1 whitespace-nowrap">
                    分润主体角色显示名称 (可微调自定义)：
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customRoleName}
                      onChange={e => setCustomRoleName(e.target.value)}
                      placeholder="例如: 城市合伙人 / 区域招商服务商 / 转介绍推荐人"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddBeneficiary}
                      className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 active:scale-95 shrink-0 shadow-xs cursor-pointer transition-all whitespace-nowrap"
                    >
                      确认添加
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Multi-Party Quick Summary (Shown when in ALL view) */}
          {selectedPartyId === 'ALL' && (
            <div className="space-y-3">
              {/* Desktop Table View (Only when NOT mobile device) */}
              {!isMobileDevice && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-600" />
                      <span className="font-bold text-xs text-slate-800 whitespace-nowrap">
                        {beneficiaries.length} 方分润规则对比速览
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">
                      点击各方右侧“调整配置”可直接编辑
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left min-w-[680px]">
                      <thead className="bg-slate-50/70 text-slate-600 border-b border-slate-200 font-semibold whitespace-nowrap">
                        <tr>
                          <th className="py-2.5 px-4">分润方</th>
                          <th className="py-2.5 px-3">主体账号 / 角色</th>
                          <th className="py-2.5 px-3">分润状态</th>
                          <th className="py-2.5 px-3">到店业务分润</th>
                          <th className="py-2.5 px-3">外卖业务分润</th>
                          <th className="py-2.5 px-3">收银业务分润</th>
                          <th className="py-2.5 px-3 text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {beneficiaries.map((b, idx) => {
                          const summary = formatRuleSummary(b);
                          const bStatus = getBeneficiaryStatus(b);
                          const badge = getStatusBadge(bStatus);
                          return (
                            <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-2.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1">
                                  <span>第</span>
                                  <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold inline-flex items-center justify-center">
                                    {idx + 1}
                                  </span>
                                  <span>方</span>
                                </span>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="font-bold text-slate-900">{b.accountName}</div>
                                <div className="text-[11px] text-slate-500">{b.roleName}</div>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${badge.bg}`}>
                                  {badge.label}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                                <div>{summary.dineIn}</div>
                                <div className="text-[10px] text-slate-400">
                                  {b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? '抽奖+直购' : '仅抽奖'}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                                <div>{summary.takeaway}</div>
                                <div className="text-[10px] text-slate-400">
                                  {b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? '抽奖+直购' : '仅抽奖'}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                                <div>{summary.cashier}</div>
                                <div className="text-[10px] text-slate-400">溢价分成</div>
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPartyId(b.id)}
                                  className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline cursor-pointer"
                                >
                                  调整配置
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Mobile View: Clean, 100% Horizontal Cards (Never any squeezed 7-column table) */}
              {isMobileDevice && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1 whitespace-nowrap">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      各方分润速览 ({beneficiaries.length}方)
                    </span>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">点击右侧“编辑”可聚焦调整</span>
                  </div>

                  {beneficiaries.map((b, idx) => {
                    const summary = formatRuleSummary(b);
                    const bStatus = getBeneficiaryStatus(b);
                    const badge = getStatusBadge(bStatus);
                    return (
                      <div
                        key={b.id}
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-2.5"
                      >
                        {/* Top row: Name, Role, Status, Edit Button */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <span className="font-bold text-xs text-slate-900 truncate block">
                                {b.accountName}
                              </span>
                              <div className="text-[10px] text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                                <span>{b.roleName}</span>
                                <span className="text-slate-300">·</span>
                                <span className="font-mono text-slate-400">代理商编号: {formatAgentId(b.accountId)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${badge.bg}`}>
                              {badge.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedPartyId(b.id)}
                              className="px-2.5 py-1 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
                            >
                              编辑
                            </button>
                          </div>
                        </div>

                        {/* Horizontal Rates List: Each business item on a clear horizontal row */}
                        <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                              <Utensils className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              <span>到店业务分润</span>
                            </span>
                            <span className="font-bold text-purple-700 whitespace-nowrap">
                              {summary.dineIn}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                              <Bike className="w-3.5 h-3.5 text-pink-600 shrink-0" />
                              <span>外卖业务分润</span>
                            </span>
                            <span className="font-bold text-pink-700 whitespace-nowrap">
                              {summary.takeaway}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                              <Monitor className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                              <span>收银点单溢价</span>
                            </span>
                            <span className="font-bold text-sky-700 whitespace-nowrap">
                              {summary.cashier}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Beneficiary Detail Editing Cards */}
          <div className={`space-y-4 ${isSplitAuditing ? 'pointer-events-none opacity-60 select-none' : ''}`}>
            {displayedBeneficiaries.map(beneficiary => {
              const globalIdx = beneficiaries.findIndex(b => b.id === beneficiary.id);
              const bStatus = getBeneficiaryStatus(beneficiary);
              const badge = getStatusBadge(bStatus);

              return (
                <div
                  key={beneficiary.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden"
                >
                  {/* Clean Card Header: Horizontal layout */}
                  <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold inline-flex items-center justify-center shadow-xs shrink-0">
                          {globalIdx + 1}
                        </span>
                        <span className="font-extrabold text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                          第{globalIdx + 1}方分润主体:
                        </span>
                        <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                          {beneficiary.accountName}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200/80 text-slate-700 whitespace-nowrap shrink-0">
                          {beneficiary.roleName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
                          代理商编号: {formatAgentId(beneficiary.accountId)}
                        </span>
                        {bStatus === 'CONTRACT_EXPIRED' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 whitespace-nowrap shrink-0">
                            代理合约到期 · 分润已停止 (分润设置不可操作)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons: 申请暂停 / 申请删除 (Horizontal) */}
                    <div className="flex items-center gap-2 shrink-0">
                      {bStatus === 'CONTRACT_EXPIRED' ? (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200 text-xs font-bold shadow-2xs whitespace-nowrap">
                          <Lock className="w-3.5 h-3.5 text-red-600" />
                          <span>分润停止</span>
                        </div>
                      ) : bStatus === 'PAUSED' ? (
                        <button
                          type="button"
                          onClick={() => handleResumeBeneficiary(beneficiary)}
                          className="text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer shadow-2xs whitespace-nowrap"
                          title="恢复此分润方正常参与分润"
                        >
                          <Play className="w-3.5 h-3.5 text-emerald-600" />
                          <span>申请恢复</span>
                        </button>
                      ) : bStatus === 'AUDITING' ? (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold shadow-2xs whitespace-nowrap">
                          <Clock className="w-3.5 h-3.5 animate-spin text-blue-600" />
                          <span>暂停审核中</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPauseAuditTarget(beneficiary);
                            setPauseReason('风控巡检核验 / 暂时停止分润划拨');
                          }}
                          className="text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer shadow-2xs whitespace-nowrap"
                          title="提交暂停分润申请至平台风控审批中心"
                        >
                          <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>申请暂停</span>
                        </button>
                      )}

                      {beneficiaries.length > 1 && bStatus !== 'CONTRACT_EXPIRED' && (
                        isBeneficiaryPendingAudit(beneficiary.id) ? (
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold shadow-2xs whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 animate-spin text-amber-600" />
                            <span>删除审核中</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteAuditTarget(beneficiary);
                              setDeleteReason('合作协议到期终止');
                            }}
                            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer shadow-2xs whitespace-nowrap"
                            title="提交删除审批至平台风控审批中心"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>申请删除</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* 3-Business Setting Panel: 到店, 外卖, 收银机 */}
                  {/* On Mobile Device: strictly 1 column (full width cards)! Never 3 narrow squeezed columns! */}
                  <div className={`p-3.5 sm:p-5 ${bStatus === 'CONTRACT_EXPIRED' ? 'pointer-events-none opacity-45 select-none' : ''}`}>
                    <div className={isMobileDevice ? 'grid grid-cols-1 gap-3.5' : 'grid grid-cols-1 lg:grid-cols-3 gap-3.5'}>
                      {/* 1. 到店业务 */}
                      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs space-y-3">
                        {/* Title Row */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                              <Utensils className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-slate-800 text-sm whitespace-nowrap">到店业务分润</span>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap">
                            保底价结算
                          </span>
                        </div>

                        {/* Setting Row 1: 结算模式 (Horizontal) */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-600 font-semibold whitespace-nowrap shrink-0">
                            结算模式:
                          </span>
                          <select
                            value={beneficiary.dineIn.calcMode}
                            onChange={e =>
                              updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                calcMode: e.target.value as any,
                              })
                            }
                            className="w-48 sm:w-52 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-1 focus:ring-orange-500 focus:outline-none cursor-pointer"
                          >
                            <option value="ORDER_FIXED">按订单 (元/单)</option>
                            <option value="PORTION_FIXED">按份数 (元/份)</option>
                            <option value="PERCENTAGE">按比例 (%)</option>
                          </select>
                        </div>

                        {/* Setting Row 2: 分润数值 (Horizontal) */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-600 font-semibold whitespace-nowrap shrink-0">
                            分润数值:
                          </span>
                          <div className="relative w-48 sm:w-52">
                            <input
                              type="number"
                              step={beneficiary.dineIn.calcMode === 'PERCENTAGE' ? '0.1' : '0.01'}
                              value={beneficiary.dineIn.value}
                              onChange={e =>
                                updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                  value: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full pl-3 pr-12 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 text-right focus:bg-white focus:ring-1 focus:ring-orange-500 focus:outline-none"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold pointer-events-none whitespace-nowrap">
                              {beneficiary.dineIn.calcMode === 'PERCENTAGE'
                                ? '%'
                                : beneficiary.dineIn.calcMode === 'ORDER_FIXED'
                                ? '元/单'
                                : '元/份'}
                            </span>
                          </div>
                        </div>

                        {/* Setting Row 3: 直购分润设置 (Horizontal) */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
                          <span className="text-slate-500 whitespace-nowrap shrink-0">订单范围:</span>
                          {beneficiary.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? (
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                                <span className="text-slate-600 font-medium whitespace-nowrap">直购分润:</span>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={beneficiary.dineIn.directValue ?? 5}
                                  onChange={e =>
                                    updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                      directValue: parseFloat(e.target.value) || 0,
                                      directCalcMode: 'PERCENTAGE',
                                    })
                                  }
                                  className="w-12 px-1 py-0.5 border border-slate-300 rounded text-center font-bold text-slate-900 text-xs bg-white"
                                />
                                <span className="text-slate-500 font-bold">%</span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                    orderScope: 'LOTTERY_ONLY',
                                  })
                                }
                                className="text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer whitespace-nowrap px-1 py-0.5"
                              >
                                仅抽奖
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 whitespace-nowrap">仅抽奖订单</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                    orderScope: 'LOTTERY_AND_DIRECT',
                                    directCalcMode: 'PERCENTAGE',
                                    directValue: beneficiary.dineIn.directValue ?? 5,
                                    directDesc: '到店直购分润',
                                  })
                                }
                                className="px-2 py-1 rounded-lg bg-orange-50 text-orange-600 border border-orange-200 text-xs font-bold hover:bg-orange-100 cursor-pointer whitespace-nowrap"
                              >
                                + 开启直购分润
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Footnote Explanation */}
                        <div className="p-2 bg-slate-50/80 rounded-xl text-[11px] text-slate-500 leading-relaxed">
                          规则释义：{beneficiary.dineIn.calcMode === 'ORDER_FIXED'
                            ? `按订单固定分润 ${beneficiary.dineIn.value} 元/单`
                            : beneficiary.dineIn.calcMode === 'PORTION_FIXED'
                            ? `按份数固定分润 ${beneficiary.dineIn.value} 元/份`
                            : `按到店毛利比例分润 ${beneficiary.dineIn.value}%`}
                          {beneficiary.dineIn.orderScope === 'LOTTERY_AND_DIRECT' && `，同时直购订单按 ${beneficiary.dineIn.directValue ?? 5}% 划拨分润`}。
                        </div>
                      </div>

                      {/* 2. 外卖业务 */}
                      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs space-y-3">
                        {/* Title Row */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
                              <Bike className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-slate-800 text-sm whitespace-nowrap">外卖业务分润</span>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-50 text-pink-700 border border-pink-200 whitespace-nowrap">
                            保底价结算
                          </span>
                        </div>

                        {/* Setting Row 1: 结算模式 (Horizontal) */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-600 font-semibold whitespace-nowrap shrink-0">
                            结算模式:
                          </span>
                          <select
                            value={beneficiary.takeaway.calcMode}
                            onChange={e =>
                              updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                calcMode: e.target.value as any,
                              })
                            }
                            className="w-48 sm:w-52 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-1 focus:ring-orange-500 focus:outline-none cursor-pointer"
                          >
                            <option value="ORDER_FIXED">按订单 (元/单)</option>
                            <option value="PORTION_FIXED">按份数 (元/份)</option>
                            <option value="PERCENTAGE">按比例 (%)</option>
                          </select>
                        </div>

                        {/* Setting Row 2: 分润数值 (Horizontal) */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-600 font-semibold whitespace-nowrap shrink-0">
                            分润数值:
                          </span>
                          <div className="relative w-48 sm:w-52">
                            <input
                              type="number"
                              step={beneficiary.takeaway.calcMode === 'PERCENTAGE' ? '0.1' : '0.01'}
                              value={beneficiary.takeaway.value}
                              onChange={e =>
                                updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                  value: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full pl-3 pr-12 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 text-right focus:bg-white focus:ring-1 focus:ring-orange-500 focus:outline-none"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold pointer-events-none whitespace-nowrap">
                              {beneficiary.takeaway.calcMode === 'PERCENTAGE'
                                ? '%'
                                : beneficiary.takeaway.calcMode === 'ORDER_FIXED'
                                ? '元/单'
                                : '元/份'}
                            </span>
                          </div>
                        </div>

                        {/* Setting Row 3: 直购分润设置 (Horizontal) */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
                          <span className="text-slate-500 whitespace-nowrap shrink-0">订单范围:</span>
                          {beneficiary.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? (
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                                <span className="text-slate-600 font-medium whitespace-nowrap">直购分润:</span>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={beneficiary.takeaway.directValue ?? 5}
                                  onChange={e =>
                                    updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                      directValue: parseFloat(e.target.value) || 0,
                                      directCalcMode: 'PERCENTAGE',
                                    })
                                  }
                                  className="w-12 px-1 py-0.5 border border-slate-300 rounded text-center font-bold text-slate-900 text-xs bg-white"
                                />
                                <span className="text-slate-500 font-bold">%</span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                    orderScope: 'LOTTERY_ONLY',
                                  })
                                }
                                className="text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer whitespace-nowrap px-1 py-0.5"
                              >
                                仅抽奖
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 whitespace-nowrap">仅抽奖订单</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                    orderScope: 'LOTTERY_AND_DIRECT',
                                    directCalcMode: 'PERCENTAGE',
                                    directValue: beneficiary.takeaway.directValue ?? 5,
                                    directDesc: '外卖直购分润',
                                  })
                                }
                                className="px-2 py-1 rounded-lg bg-orange-50 text-orange-600 border border-orange-200 text-xs font-bold hover:bg-orange-100 cursor-pointer whitespace-nowrap"
                              >
                                + 开启直购分润
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Footnote Explanation */}
                        <div className="p-2 bg-slate-50/80 rounded-xl text-[11px] text-slate-500 leading-relaxed">
                          规则释义：{beneficiary.takeaway.calcMode === 'ORDER_FIXED'
                            ? `按订单固定分润 ${beneficiary.takeaway.value} 元/单`
                            : beneficiary.takeaway.calcMode === 'PORTION_FIXED'
                            ? `按份数固定分润 ${beneficiary.takeaway.value} 元/份`
                            : `按外卖毛利比例分润 ${beneficiary.takeaway.value}%`}
                          {beneficiary.takeaway.orderScope === 'LOTTERY_AND_DIRECT' && `，同时直购订单按 ${beneficiary.takeaway.directValue ?? 5}% 划拨分润`}。
                        </div>
                      </div>

                      {/* 3. 收银机业务 */}
                      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs space-y-3">
                        {/* Title Row */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                              <Monitor className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-slate-800 text-sm whitespace-nowrap">收银机点单业务</span>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
                            扣点溢价分润
                          </span>
                        </div>

                        {/* Setting Row 1: 结算模式 (Horizontal) */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-600 font-semibold whitespace-nowrap shrink-0">
                            结算模式:
                          </span>
                          <div className="w-48 sm:w-52 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center justify-between">
                            <span>按比例 (%)</span>
                            <span className="text-[10px] text-slate-400">银盛限定通道</span>
                          </div>
                        </div>

                        {/* Setting Row 2: 分润数值 (Horizontal) */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-600 font-semibold whitespace-nowrap shrink-0">
                            分润比例:
                          </span>
                          <div className="relative w-48 sm:w-52">
                            <input
                              type="number"
                              step="0.1"
                              value={beneficiary.cashier.value}
                              onChange={e =>
                                updateBeneficiaryField(beneficiary.id, 'cashier', {
                                  value: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full pl-3 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 text-right focus:bg-white focus:ring-1 focus:ring-orange-500 focus:outline-none"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold pointer-events-none whitespace-nowrap">
                              %
                            </span>
                          </div>
                        </div>

                        {/* Footnote Explanation */}
                        <div className="p-2 bg-slate-50/80 rounded-xl text-[11px] text-slate-500 leading-relaxed">
                          规则释义：从收银机点单业务商户扣点溢价中按比例分润 {beneficiary.cashier.value}% (扣除通道费率后实时出款)。
                        </div>

                        <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100">
                          <span>结算方式:</span>
                          <span className="font-medium text-slate-600">银盛支付多方实时分账</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pinned Footer (All Horizontal) */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
            {isSplitAuditing ? (
              <span className="text-amber-700 font-bold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>分润审核中 · 需等待审核通过或驳回后方可变更分润</span>
              </span>
            ) : (
              <>
                <span>已配置</span>
                <strong className="text-slate-900 font-bold">{beneficiaries.length}</strong>
                <span>个分润方 · 银盛支付多方实时分账结算</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors text-center cursor-pointer whitespace-nowrap"
            >
              {isSplitAuditing ? '关闭窗口' : '取消'}
            </button>
            {isSplitAuditing ? (
              <button
                type="button"
                disabled
                className="flex-1 sm:flex-initial px-5 py-2 text-xs font-bold text-amber-800 bg-amber-100 border border-amber-300 rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed whitespace-nowrap"
              >
                <Lock className="w-4 h-4 text-amber-700" />
                <span>分润审核中</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 sm:flex-initial px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 active:scale-95 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>保存分润方案</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 申请暂停分润方 (需提交平台审核) 弹窗 */}
      {pauseAuditTarget && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-[420px] sm:max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                  <PauseCircle className="w-4 h-4 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm truncate">
                    申请暂停分润方 (需平台审核)
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                    暂时挂起分润资金划拨，资金保留在专户
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPauseAuditTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <span className="font-bold">暂停分润提示：</span>
                  申请暂停后，该分润方名下业务分账将冻结挂起，待复核后可恢复。
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between text-slate-500">
                  <span>商户门店:</span>
                  <span className="font-bold text-slate-800">{store?.storeName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>待暂停分润方:</span>
                  <span className="font-bold text-slate-900">{pauseAuditTarget.accountName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>角色 / 代理商编号:</span>
                  <span className="text-slate-700">{pauseAuditTarget.roleName} ({formatAgentId(pauseAuditTarget.accountId)})</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-800 text-xs">
                  申请暂停原因说明 <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['风控巡检核验中', '专户异常', '商户争议暂扣', '协议中止'].map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setPauseReason(tag)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                        pauseReason === tag
                          ? 'bg-amber-100 text-amber-800 border border-amber-300 font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <textarea
                  value={pauseReason}
                  onChange={e => setPauseReason(e.target.value)}
                  rows={2}
                  placeholder="请输入申请暂停的具体原因..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPauseAuditTarget(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer whitespace-nowrap"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSubmitPauseAudit}
                className="px-4 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>确认提交</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 申请删除分润方 (需提交平台审核) 弹窗 */}
      {deleteAuditTarget && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-[420px] sm:max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm truncate">
                    申请删除门店分润方 (需平台审核)
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                    变更资金结算路由，必须提交平台审批
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteAuditTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <span className="font-bold">风控合规提示：</span>
                  门店分润主体已在银盛支付系统绑定。为保障资金安全，需平台复核通过后方可移除。
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between text-slate-500">
                  <span>商户门店:</span>
                  <span className="font-bold text-slate-800">{store?.storeName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>待删除分润方:</span>
                  <span className="font-bold text-slate-900">{deleteAuditTarget.accountName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>角色 / 代理商编号:</span>
                  <span className="text-slate-700">{deleteAuditTarget.roleName} ({formatAgentId(deleteAuditTarget.accountId)})</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-800 text-xs">
                  申请删除原因说明 <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['协议到期终止', '商户主体变更', '份额转让', '区域调整'].map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setDeleteReason(tag)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                        deleteReason === tag
                          ? 'bg-orange-100 text-orange-800 border border-orange-300 font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <textarea
                  value={deleteReason}
                  onChange={e => setDeleteReason(e.target.value)}
                  rows={2}
                  placeholder="请输入申请删除的具体原因..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDeleteAuditTarget(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer whitespace-nowrap"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSubmitDeleteAudit}
                className="px-4 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>确认提交</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 平台管理员专享：分润规则设置弹窗 */}
      {isRuleSettingsOpen && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-[420px] sm:max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                      分润规则设置
                    </h4>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-purple-100 text-purple-700 border border-purple-200 whitespace-nowrap">
                      平台特权
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 truncate">
                    毛收入不足时的兜底分配策略
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRuleSettingsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
              <div className="flex items-center gap-2 p-2.5 bg-purple-50/70 border border-purple-200/80 rounded-xl text-purple-900">
                <AlertCircle className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="text-xs font-bold whitespace-nowrap">
                  当
                  <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE}>
                    <span className="text-purple-950">
                      平台毛收入
                    </span>
                  </UiTooltip>
                  低于分账总额时：
                </span>
              </div>

              <div className="space-y-2">
                {DEFICIT_POLICY_OPTIONS.map(opt => {
                  const isChecked = selectedPolicy === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-purple-50/80 border-purple-500 ring-2 ring-purple-200'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deficitSplitPolicyRadio"
                        value={opt.value}
                        checked={isChecked}
                        onChange={() => setSelectedPolicy(opt.value)}
                        className="mt-0.5 w-4 h-4 text-purple-600 focus:ring-purple-500 border-slate-300 cursor-pointer shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className={`text-xs font-bold whitespace-nowrap ${isChecked ? 'text-purple-950 font-extrabold' : 'text-slate-800'}`}>
                            {opt.label}
                          </span>
                          {isChecked && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-600 text-white shrink-0 whitespace-nowrap">
                              <Check className="w-2.5 h-2.5" />
                              已选中
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                          {opt.desc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsRuleSettingsOpen(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer whitespace-nowrap"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSavePolicy}
                className="px-4 py-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>确认设置</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {policySavedToast && (
        <div className="fixed bottom-6 right-6 z-70 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>
            分润规则设置已保存：【
            {DEFICIT_POLICY_OPTIONS.find(o => o.value === selectedPolicy)?.label}
            】
          </span>
        </div>
      )}
    </div>
  );
};
