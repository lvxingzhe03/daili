import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, UserAccount, SplitOrderRecord, UnifiedAuditItem, SystemLogItem } from '../../types';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { StoreDetailModal } from '../modals/StoreDetailModal';
import { CommissionSplitConfigModal } from '../modals/CommissionSplitConfigModal';
import { YinshengOnboardModal } from '../modals/YinshengOnboardModal';
import { AddExistingStoreModal } from '../modals/AddExistingStoreModal';
import { EditHierarchyModal } from '../modals/EditHierarchyModal';
import { AddOperatorModal } from '../modals/AddOperatorModal';
import { AccountPermissionModal } from '../modals/AccountPermissionModal';
import { HolographicSplitRouteDrawer } from '../pc/HolographicSplitRouteDrawer';
import { ExportSettlementModal } from '../modals/ExportSettlementModal';
import { AddStoreModal } from '../modals/AddStoreModal';
import { AddAgentModal } from '../modals/AddAgentModal';
import { WithdrawModal } from '../modals/WithdrawModal';
import { Tooltip as UiTooltip, TOOLTIP_TEXTS } from '../common/Tooltip';
import { formatAgentId } from '../../utils/permissionUtils';
import { MobileSystemSettingsView } from './MobileSystemSettingsView';
import { MobilePlatformAuditView } from './MobilePlatformAuditView';
import { MobileMySubmittedAuditsView } from './MobileMySubmittedAuditsView';
import { MobileStoresView } from './MobileStoresView';
import { MobileHierarchyView } from './MobileHierarchyView';
import {
  Wallet,
  TrendingUp,
  Store,
  Users,
  Plus,
  Zap,
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  FileText,
  Sliders,
  DollarSign,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Building2,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  GitBranch,
  Copy,
  Check,
  Eye,
  Filter,
  ArrowUpRight,
  RotateCcw,
  UserCheck,
  Lock,
  X,
  ListFilter,
  LogOut,
  Download,
  Calculator,
  Utensils,
  Bike,
  Monitor,
  ClipboardCheck
} from 'lucide-react';

interface MobileAppViewProps {
  onOpenAddStore: (agent?: UserAccount) => void;
  onOpenAddAgent: (parent?: UserAccount) => void;
  onOpenWithdraw: () => void;
  isAddStoreOpen?: boolean;
  onCloseAddStore?: () => void;
  presetAgentForStore?: UserAccount;
  isAddAgentOpen?: boolean;
  onCloseAddAgent?: () => void;
  presetParentForAgent?: UserAccount;
  isWithdrawOpen?: boolean;
  onCloseWithdraw?: () => void;
}

export const MobileAppView: React.FC<MobileAppViewProps> = ({
  onOpenAddStore,
  onOpenAddAgent,
  onOpenWithdraw,
  isAddStoreOpen = false,
  onCloseAddStore,
  presetAgentForStore,
  isAddAgentOpen = false,
  onCloseAddAgent,
  presetParentForAgent,
  isWithdrawOpen = false,
  onCloseWithdraw,
}) => {
  const {
    currentUser,
    userMetrics,
    accessibleStores,
    accessibleSubAccounts,
    splitOrders,
    simulateOrder,
    withdrawals,
    accounts,
    stores,
    unifiedAudits,
    auditUnifiedItem,
    systemLogs,
    levelConfigs,
    updateLevelRuleConfig,
    logout
  } = useApp();

  // Active navigation tab (Standard 5 Mobile Tabs)
  const [activeTab, setActiveTab] = useState<'home' | 'stores' | 'team' | 'settlement' | 'manage'>('home');

  // Management Sub-tab: Policy / Level Rules / Audit / My Audits / System Logs / Earnings Calculator
  const [manageSubTab, setManageSubTab] = useState<'policy' | 'levels' | 'audit' | 'my-audits' | 'logs'>('policy');

  // Search queries
  const [settlementSearch, setSettlementSearch] = useState('');
  const [logSearch, setLogSearch] = useState('');

  // Filters
  const [settlementChannelFilter, setSettlementChannelFilter] = useState<'ALL' | 'YINSHENG' | 'PINJIULE'>('ALL');
  const [mobileSettlementTier, setMobileSettlementTier] = useState<string>('ALL');
  const [mobileSelectedAgentId, setMobileSelectedAgentId] = useState<string | null>(null);
  const [isMobileAgentDropdownOpen, setIsMobileAgentDropdownOpen] = useState(false);
  const [mobileAgentSearchKeyword, setMobileAgentSearchKeyword] = useState('');
  const mobileAgentDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileAgentDropdownRef.current && !mobileAgentDropdownRef.current.contains(event.target as Node)) {
        setIsMobileAgentDropdownOpen(false);
      }
    };
    if (isMobileAgentDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileAgentDropdownOpen]);

  // Interactive Earnings Calculator in Dashboard
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcStoreCount, setCalcStoreCount] = useState(20);
  const [calcDailyGMV, setCalcDailyGMV] = useState(3500);

  // Copy indicator for transaction numbers
  const [copiedOrderNo, setCopiedOrderNo] = useState<string | null>(null);

  // Modals state
  const [selectedStoreDetail, setSelectedStoreDetail] = useState<StoreMerchant | null>(null);
  const [splitConfigStore, setSplitConfigStore] = useState<StoreMerchant | null>(null);
  const [onboardStore, setOnboardStore] = useState<StoreMerchant | null>(null);
  const [editHierarchyTarget, setEditHierarchyTarget] = useState<UserAccount | null>(null);
  const [isAddStoreMenuOpen, setIsAddStoreMenuOpen] = useState(false);
  const [isAddExistingStoreOpen, setIsAddExistingStoreOpen] = useState(false);
  const [isAddOperatorOpen, setIsAddOperatorOpen] = useState(false);
  const [accountPermissionTarget, setAccountPermissionTarget] = useState<UserAccount | null>(null);

  // Holographic route drawer state
  const [selectedOrderForRoute, setSelectedOrderForRoute] = useState<SplitOrderRecord | null>(null);
  const [isHolographicOpen, setIsHolographicOpen] = useState(false);
  const [isMobileExportOpen, setIsMobileExportOpen] = useState(false);

  // Mobile Policy Calculator States (1:1 aligned with PC RecruitmentPolicyView)
  const [mobilePolicyMode, setMobilePolicyMode] = useState<'CALC' | 'GUIDE'>('CALC');
  const [mobileCalcRole, setMobileCalcRole] = useState<'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER'>('LEVEL_1');
  const [mobileCalcStores, setMobileCalcStores] = useState(30);
  const [mobileDineInMode, setMobileDineInMode] = useState<'ORDER_FIXED' | 'PORTION_FIXED' | 'PERCENTAGE'>('ORDER_FIXED');
  const [mobileDineInVal, setMobileDineInVal] = useState(1.5);
  const [mobileDineInDirect, setMobileDineInDirect] = useState(true);
  const [mobileDineInDirectVal, setMobileDineInDirectVal] = useState(8.0);

  const [mobileTakeawayMode, setMobileTakeawayMode] = useState<'ORDER_FIXED' | 'PORTION_FIXED' | 'PERCENTAGE'>('ORDER_FIXED');
  const [mobileTakeawayVal, setMobileTakeawayVal] = useState(1.5);
  const [mobileTakeawayDirect, setMobileTakeawayDirect] = useState(true);
  const [mobileTakeawayDirectVal, setMobileTakeawayDirectVal] = useState(6.0);

  const [mobileCashierRate, setMobileCashierRate] = useState(60);

  const handleMobileRoleChange = (role: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER') => {
    setMobileCalcRole(role);
    if (role === 'LEVEL_1') {
      setMobileDineInMode('ORDER_FIXED');
      setMobileDineInVal(1.5);
      setMobileDineInDirect(true);
      setMobileDineInDirectVal(8.0);
      setMobileTakeawayMode('ORDER_FIXED');
      setMobileTakeawayVal(1.5);
      setMobileTakeawayDirect(true);
      setMobileTakeawayDirectVal(6.0);
      setMobileCashierRate(60);
    } else if (role === 'LEVEL_2') {
      setMobileDineInMode('ORDER_FIXED');
      setMobileDineInVal(0.8);
      setMobileDineInDirect(false);
      setMobileDineInDirectVal(5.0);
      setMobileTakeawayMode('ORDER_FIXED');
      setMobileTakeawayVal(0.8);
      setMobileTakeawayDirect(false);
      setMobileTakeawayDirectVal(5.0);
      setMobileCashierRate(40);
    } else if (role === 'INVESTMENT_AGENT') {
      setMobileDineInMode('ORDER_FIXED');
      setMobileDineInVal(0.5);
      setMobileDineInDirect(false);
      setMobileDineInDirectVal(3.0);
      setMobileTakeawayMode('PORTION_FIXED');
      setMobileTakeawayVal(0.5);
      setMobileTakeawayDirect(false);
      setMobileTakeawayDirectVal(3.0);
      setMobileCashierRate(30);
    } else {
      setMobileDineInMode('ORDER_FIXED');
      setMobileDineInVal(0.3);
      setMobileDineInDirect(false);
      setMobileDineInDirectVal(2.0);
      setMobileTakeawayMode('PORTION_FIXED');
      setMobileTakeawayVal(0.3);
      setMobileTakeawayDirect(false);
      setMobileTakeawayDirectVal(2.0);
      setMobileCashierRate(20);
    }
  };

  const mobileDineInEarnings = useMemo(() => {
    let lottery = 0;
    if (mobileDineInMode === 'ORDER_FIXED') {
      lottery = mobileCalcStores * 60 * 30 * mobileDineInVal;
    } else if (mobileDineInMode === 'PORTION_FIXED') {
      lottery = mobileCalcStores * (60 * 1.5) * 30 * mobileDineInVal;
    } else {
      lottery = mobileCalcStores * (60 * 68) * 30 * (mobileDineInVal / 100);
    }
    const direct = mobileDineInDirect ? mobileCalcStores * 1200 * 30 * (mobileDineInDirectVal / 100) : 0;
    return Math.round(lottery + direct);
  }, [mobileCalcStores, mobileDineInMode, mobileDineInVal, mobileDineInDirect, mobileDineInDirectVal]);

  const mobileTakeawayEarnings = useMemo(() => {
    let lottery = 0;
    if (mobileTakeawayMode === 'ORDER_FIXED') {
      lottery = mobileCalcStores * (45 / 1.2) * 30 * mobileTakeawayVal;
    } else if (mobileTakeawayMode === 'PORTION_FIXED') {
      lottery = mobileCalcStores * 45 * 30 * mobileTakeawayVal;
    } else {
      lottery = mobileCalcStores * (45 / 1.2 * 36) * 30 * (mobileTakeawayVal / 100);
    }
    const direct = mobileTakeawayDirect ? mobileCalcStores * 800 * 30 * (mobileTakeawayDirectVal / 100) : 0;
    return Math.round(lottery + direct);
  }, [mobileCalcStores, mobileTakeawayMode, mobileTakeawayVal, mobileTakeawayDirect, mobileTakeawayDirectVal]);

  const mobileCashierEarnings = useMemo(() => {
    return Math.round(mobileCalcStores * 65000 * 0.012 * (mobileCashierRate / 100));
  }, [mobileCalcStores, mobileCashierRate]);

  const mobileTotalEarnings = mobileDineInEarnings + mobileTakeawayEarnings + mobileCashierEarnings;

  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    store: StoreMerchant | null;
  }>({
    isOpen: false,
    store: null,
  });

  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Copy order helper
  const handleCopyOrderNo = (orderNo: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(orderNo);
    setCopiedOrderNo(orderNo);
    setTimeout(() => setCopiedOrderNo(null), 1800);
  };

  // Open holographic split route
  const handleOpenHolographic = (order: SplitOrderRecord) => {
    setSelectedOrderForRoute(order);
    setIsHolographicOpen(true);
  };

  // Accessible agents for mobile settlement search
  const mobileAccessibleAgents = useMemo(() => {
    if (currentUser.role === 'HEADQUARTERS') {
      return accounts.filter(a => a.id !== 'usr_hq_admin' && a.accountType !== 'SUB_OPERATOR');
    }
    if (currentUser.role === 'LEVEL_1') {
      const directL2s = accounts.filter(a => a.parentId === currentUser.id && a.accountType !== 'SUB_OPERATOR');
      const directL2Ids = new Set(directL2s.map(a => a.id));
      const subAgents = accounts.filter(a => a.parentId && directL2Ids.has(a.parentId) && a.accountType !== 'SUB_OPERATOR');
      return [currentUser, ...directL2s, ...subAgents];
    }
    if (currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') {
      const subAgents = accounts.filter(a => a.parentId === currentUser.id && a.accountType !== 'SUB_OPERATOR');
      return [currentUser, ...subAgents];
    }
    return [currentUser];
  }, [currentUser, accounts]);

  const mobileSelectedAgent = useMemo(() => {
    if (!mobileSelectedAgentId) return null;
    return accounts.find(a => a.id === mobileSelectedAgentId) || null;
  }, [mobileSelectedAgentId, accounts]);

  // Available Tier tabs for mobile (aligned with PC: "全部" & "BD")
  const mobileAvailableTiers = useMemo(() => {
    const tiers: { key: string; label: string; count: number }[] = [
      { key: 'ALL', label: '全部', count: mobileAccessibleAgents.length },
    ];
    const l1List = mobileAccessibleAgents.filter(a => a.role === 'LEVEL_1');
    const l2List = mobileAccessibleAgents.filter(a => a.role === 'LEVEL_2');
    const invList = mobileAccessibleAgents.filter(a => a.role === 'INVESTMENT_AGENT');
    const partnerList = mobileAccessibleAgents.filter(a => a.role === 'PARTNER');

    if (l1List.length > 0) tiers.push({ key: 'LEVEL_1', label: '一级代理', count: l1List.length });
    if (l2List.length > 0) tiers.push({ key: 'LEVEL_2', label: '二级代理', count: l2List.length });
    if (invList.length > 0) tiers.push({ key: 'INVESTMENT_AGENT', label: '普通代理', count: invList.length });
    if (partnerList.length > 0) tiers.push({ key: 'PARTNER', label: 'BD', count: partnerList.length });

    return tiers;
  }, [mobileAccessibleAgents]);

  // Dropdown filtered agents for mobile agent search popup
  const mobileDropdownFilteredAgents = useMemo(() => {
    return mobileAccessibleAgents.filter(agent => {
      if (mobileSettlementTier !== 'ALL' && agent.role !== mobileSettlementTier) {
        return false;
      }
      if (mobileAgentSearchKeyword.trim()) {
        const q = mobileAgentSearchKeyword.trim().toLowerCase();
        const pCode = formatAgentId(agent.id).toLowerCase();
        const matchName = agent.name.toLowerCase().includes(q);
        const matchPhone = (agent.phone || '').toLowerCase().includes(q);
        const matchRegion = (agent.region || '').toLowerCase().includes(q);
        const matchPCode = pCode.includes(q);
        const matchLevel = (agent.levelName || '').toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchRegion && !matchPCode && !matchLevel) {
          return false;
        }
      }
      return true;
    });
  }, [mobileAccessibleAgents, mobileSettlementTier, mobileAgentSearchKeyword]);

  // Filtered split orders
  const filteredOrders = useMemo(() => {
    let result = splitOrders;
    if (settlementChannelFilter === 'YINSHENG') {
      result = result.filter(o => o.splitChannel !== '拼就乐已分账');
    } else if (settlementChannelFilter === 'PINJIULE') {
      result = result.filter(o => o.splitChannel === '拼就乐已分账');
    }
    if (settlementSearch.trim()) {
      const q = settlementSearch.toLowerCase();
      result = result.filter(o => {
        const matchNo = o.orderNo.toLowerCase().includes(q);
        const matchStore = o.storeName.toLowerCase().includes(q);
        const store = stores.find(s => s.id === o.storeId);
        const matchAgent = !!(
          store?.level1AgentName?.toLowerCase().includes(q) ||
          store?.level2AgentName?.toLowerCase().includes(q) ||
          store?.partnerName?.toLowerCase().includes(q) ||
          o.holographicDetail?.agentSplitDetails?.agentName?.toLowerCase().includes(q) ||
          o.holographicDetail?.agentSplitDetails?.secondaryAgentName?.toLowerCase().includes(q) ||
          o.holographicDetail?.agentSplitDetails?.partnerName?.toLowerCase().includes(q)
        );
        return matchNo || matchStore || matchAgent;
      });
    }

    if (mobileSelectedAgent) {
      result = result.filter(order => {
        const store = stores.find(s => s.id === order.storeId);
        if (store) {
          if (mobileSelectedAgent.role === 'LEVEL_1' && (store.level1AgentId === mobileSelectedAgent.id || store.level1AgentName?.includes(mobileSelectedAgent.name))) return true;
          if (mobileSelectedAgent.role === 'LEVEL_2' && (store.level2AgentId === mobileSelectedAgent.id || store.level2AgentName?.includes(mobileSelectedAgent.name))) return true;
          if (mobileSelectedAgent.role === 'INVESTMENT_AGENT' && (store.partnerId === mobileSelectedAgent.id || store.partnerName?.includes(mobileSelectedAgent.name))) return true;
          if (mobileSelectedAgent.role === 'PARTNER' && (store.partnerId === mobileSelectedAgent.id || store.partnerName?.includes(mobileSelectedAgent.name))) return true;
        }
        return false;
      });
    } else if (mobileSettlementTier !== 'ALL') {
      if (mobileSettlementTier === 'LEVEL_1') result = result.filter(o => o.level1Amount > 0);
      if (mobileSettlementTier === 'LEVEL_2') result = result.filter(o => o.level2Amount > 0);
      if (mobileSettlementTier === 'INVESTMENT_AGENT') result = result.filter(o => o.partnerAmount > 0);
      if (mobileSettlementTier === 'PARTNER') result = result.filter(o => (o.channelPartnerAmount ?? 0) > 0 || o.partnerAmount > 0);
    }

    return result;
  }, [splitOrders, settlementChannelFilter, settlementSearch, mobileSelectedAgent, mobileSettlementTier, stores]);

  const mobileSelectedAgentTotalSplit = useMemo(() => {
    if (!mobileSelectedAgent) return 0;
    return filteredOrders.reduce((sum, o) => {
      if (mobileSelectedAgent.role === 'LEVEL_1') return sum + o.level1Amount;
      if (mobileSelectedAgent.role === 'LEVEL_2') return sum + o.level2Amount;
      if (mobileSelectedAgent.role === 'INVESTMENT_AGENT') return sum + o.partnerAmount;
      if (mobileSelectedAgent.role === 'PARTNER') return sum + (o.channelPartnerAmount ?? (o.partnerAmount > 0 ? +(o.partnerAmount * 0.5).toFixed(2) : 0));
      return sum;
    }, 0);
  }, [filteredOrders, mobileSelectedAgent]);

  // Dynamic split rules interval range calculation for mobile
  const splitRuleRange = useMemo(() => {
    if (!accessibleStores || accessibleStores.length === 0) {
      const d = currentUser.businessSplitRules?.dineIn.value ?? 1;
      const t = currentUser.businessSplitRules?.takeaway.value ?? 1;
      const c = currentUser.businessSplitRules?.cashier.value ?? 20;
      return { count: 0, dineInMin: d, dineInMax: d, takeawayMin: t, takeawayMax: t, cashierMin: c, cashierMax: c };
    }
    const dVals: number[] = [];
    const tVals: number[] = [];
    const cVals: number[] = [];
    accessibleStores.forEach(s => {
      const b = s.splitBeneficiaries?.find(ben => ben.role === currentUser.role);
      if (b) {
        if (typeof b.dineIn?.value === 'number') dVals.push(b.dineIn.value);
        if (typeof b.takeaway?.value === 'number') tVals.push(b.takeaway.value);
        if (typeof b.cashier?.value === 'number') cVals.push(b.cashier.value);
      } else if (s.businessSplitRules) {
        if (typeof s.businessSplitRules.dineIn?.value === 'number') dVals.push(s.businessSplitRules.dineIn.value);
        if (typeof s.businessSplitRules.takeaway?.value === 'number') tVals.push(s.businessSplitRules.takeaway.value);
        if (typeof s.businessSplitRules.cashier?.value === 'number') cVals.push(s.businessSplitRules.cashier.value);
      }
    });
    const dList = dVals.length > 0 ? dVals : [currentUser.businessSplitRules?.dineIn.value ?? 1];
    const tList = tVals.length > 0 ? tVals : [currentUser.businessSplitRules?.takeaway.value ?? 1];
    const cList = cVals.length > 0 ? cVals : [currentUser.businessSplitRules?.cashier.value ?? 20];
    return {
      count: accessibleStores.length,
      dineInMin: Math.min(...dList),
      dineInMax: Math.max(...dList),
      takeawayMin: Math.min(...tList),
      takeawayMax: Math.max(...tList),
      cashierMin: Math.min(...cList),
      cashierMax: Math.max(...cList),
    };
  }, [accessibleStores, currentUser]);

  // Today and Yesterday split revenue for mobile
  const { todaySplitIncome, yesterdaySplitIncome, growthRate } = useMemo(() => {
    let todayOrdersSum = 0;
    let yesterdayOrdersSum = 0;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const mockTodayStr = '2026-10-06';
    const mockYesterdayStr = '2026-10-05';

    splitOrders.forEach(o => {
      let myAmt = 0;
      if (currentUser.role === 'HEADQUARTERS') {
        const channelFee = o.channelPartnerAmount ?? (o.partnerAmount > 0 ? +(o.partnerAmount * 0.5).toFixed(2) : 0);
        const totalAgentSplit = +(o.level1Amount + o.level2Amount + o.partnerAmount + channelFee).toFixed(2);
        const entryFee = o.merchantEntryFee ?? o.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (o.orderAmount - o.storePayoutAmount) * 0.05)).toFixed(2);
        myAmt = Math.max(0, +(o.orderAmount - o.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
      } else if (currentUser.role === 'LEVEL_1') {
        myAmt = o.level1Amount;
      } else if (currentUser.role === 'LEVEL_2') {
        myAmt = o.level2Amount;
      } else if (currentUser.role === 'INVESTMENT_AGENT') {
        myAmt = o.partnerAmount;
      } else if (currentUser.role === 'PARTNER') {
        myAmt = o.channelPartnerAmount ?? (o.partnerAmount > 0 ? +(o.partnerAmount * 0.5).toFixed(2) : 0);
      }

      const d = o.createdAt || '';
      if (d.startsWith(todayStr) || d.startsWith(mockTodayStr)) {
        todayOrdersSum += myAmt;
      } else if (d.startsWith(mockYesterdayStr)) {
        yesterdayOrdersSum += myAmt;
      }
    });

    const isHQ = currentUser.role === 'HEADQUARTERS';
    const baseDailyIncome = isHQ
      ? ((currentUser.monthGMV || 150000) * 0.05) / 30 * 1.12
      : ((currentUser.monthGMV || 80000) * (currentUser.commissionRate || 0.018)) / 30 * 1.12;

    const finalToday = todayOrdersSum > 0 ? +todayOrdersSum.toFixed(2) : +baseDailyIncome.toFixed(2);
    const finalYesterday = yesterdayOrdersSum > 0 ? +yesterdayOrdersSum.toFixed(2) : +(finalToday * 0.92).toFixed(2);
    const diff = finalToday - finalYesterday;
    const rate = finalYesterday > 0 ? +((diff / finalYesterday) * 100).toFixed(1) : 8.5;

    return {
      todaySplitIncome: finalToday,
      yesterdaySplitIncome: finalYesterday,
      growthRate: rate,
    };
  }, [splitOrders, currentUser]);

  // Pending audits count
  const pendingAuditsCount = useMemo(() => {
    return unifiedAudits.filter(a => a.status === 'pending').length;
  }, [unifiedAudits]);

  return (
    <div className="flex justify-center py-2 px-2 w-full select-none">
      {/* Flagship Mobile Frame Container */}
      <div className="w-[416px] h-[852px] bg-slate-900 rounded-[52px] p-3 shadow-[0_25px_70px_-15px_rgba(15,23,42,0.5)] border-[4px] border-slate-800 ring-1 ring-white/15 relative flex flex-col">
        {/* Side Hardware Buttons */}
        <div className="w-[3px] h-7 bg-slate-700 rounded-l-md absolute -left-[7px] top-28 pointer-events-none" />
        <div className="w-[3px] h-12 bg-slate-700 rounded-l-md absolute -left-[7px] top-40 pointer-events-none" />
        <div className="w-[3px] h-12 bg-slate-700 rounded-l-md absolute -left-[7px] top-56 pointer-events-none" />
        <div className="w-[3px] h-16 bg-slate-700 rounded-r-md absolute -right-[7px] top-44 pointer-events-none" />

        {/* Screen Container (.mobile-phone-screen traps all fixed modals strictly inside the phone border) */}
        <div className="mobile-phone-screen w-full h-full bg-[#F4F6F9] rounded-[40px] overflow-hidden flex flex-col relative text-xs">
          {/* iOS Top Status Bar + Dynamic Island */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white px-6 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-semibold shrink-0 relative z-30">
            <span className="tracking-tight font-bold text-white/95 w-12">09:41</span>
            <div className="w-24 h-5 bg-black rounded-full border border-white/15 flex items-center justify-end pr-2.5 shadow-inner">
              <div className="w-2 h-2 rounded-full bg-indigo-950 ring-1 ring-indigo-400/40" />
            </div>
            <div className="flex items-center justify-end gap-1.5 w-12 text-white/95">
              <span className="text-[9px] font-extrabold tracking-tighter">5G</span>
              <div className="w-5 h-2.5 rounded-[3px] border border-white/90 p-0.5 flex items-center relative">
                <div className="w-full h-full bg-white rounded-[1px]" />
                <div className="w-0.5 h-1 bg-white/90 rounded-r-xs absolute -right-1 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Upgraded App Header Bar */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white px-4 pt-1.5 pb-3.5 shrink-0 shadow-sm rounded-b-[22px] relative z-20">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] bg-white/25 backdrop-blur-xs px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-2xs">
                    {currentUser.levelName}
                  </span>
                  <span className="text-[10px] bg-black/20 px-2 py-0.5 rounded-full font-mono text-orange-50 whitespace-nowrap">
                    {currentUser.username || currentUser.phone || currentUser.id}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <h3 className="font-black text-sm tracking-tight truncate">{currentUser.name}</h3>
                  <span className="text-[10px] text-orange-100/90 truncate shrink-0">
                    · {currentUser.region || '全国'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={simulateOrder}
                  className="px-2.5 py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-2xs border border-white/15"
                  title="模拟顾客扫码点单触发分账"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  <span>点单模拟</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-[11px] font-bold flex items-center justify-center active:scale-95 transition-all cursor-pointer text-white border border-white/15"
                  title="退出登录"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Body with Clean Scrollable View */}
          <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5 pb-20">

            {/* ========================================================================= */}
            {/* TAB 1: 工作台 (Home / Dashboard) */}
            {/* ========================================================================= */}
            {activeTab === 'home' && (
              <div className="space-y-3 w-full">
                {/* 数字化中枢 单行通告栏 */}
                <div className="w-full bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-orange-950 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span
                    className="whitespace-nowrap overflow-hidden text-ellipsis flex-1 font-medium text-[10.5px]"
                    title="覆盖城市代理、区域代理及普通合作伙伴，实现代理关系管理、业务协同、收益分账与结算明细统一管理，让合作更高效，账目更清晰。"
                  >
                    覆盖城市代理、区域代理及普通合作伙伴，实现代理关系管理、业务协同、收益分账与结算明细统一管理，让合作更高效，账目更清晰。
                  </span>
                </div>

                {/* 4 Core Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 w-full">
                  <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
                    <div className="text-[10px] text-gray-500 font-medium flex items-center justify-between">
                      <span className="whitespace-nowrap">累计总流水 (GMV)</span>
                      <TrendingUp className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    </div>
                    <div className="text-base font-black text-gray-900 font-mono mt-1 whitespace-nowrap">
                      ¥{(userMetrics.monthGMV / 10000).toFixed(1)} <span className="text-[10px] font-normal text-gray-400">万</span>
                    </div>
                    <div className="text-[9px] text-emerald-600 font-medium mt-0.5 whitespace-nowrap">
                      环比增长 +12.4%
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
                    <div className="text-[10px] text-gray-500 font-medium flex items-center justify-between">
                      <span className="whitespace-nowrap">分润可提现余额</span>
                      <Wallet className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    </div>
                    <div className="text-base font-black text-emerald-600 font-mono mt-1 whitespace-nowrap">
                      ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[9px] text-gray-400 font-medium mt-0.5 whitespace-nowrap">
                      银盛直清存管专户
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
                    <div className="text-[10px] text-gray-500 font-medium flex items-center justify-between">
                      <span className="whitespace-nowrap">合作商户门店</span>
                      <Store className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    </div>
                    <div className="text-base font-black text-purple-600 font-mono mt-1 whitespace-nowrap">
                      {userMetrics.storesCount} <span className="text-[10px] font-normal text-gray-400">家</span>
                    </div>
                    <div className="text-[9px] text-gray-400 font-medium mt-0.5 whitespace-nowrap">
                      签约有效营业中
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
                    <div className="text-[10px] text-gray-500 font-medium flex items-center justify-between">
                      <span className="whitespace-nowrap">免押智能音箱</span>
                      <CreditCard className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    </div>
                    <div className="text-base font-black text-blue-600 font-mono mt-1 whitespace-nowrap">
                      {userMetrics.devicesCount} <span className="text-[10px] font-normal text-gray-400">套</span>
                    </div>
                    <div className="text-[9px] text-gray-400 font-medium mt-0.5 whitespace-nowrap">
                      全网实时在线
                    </div>
                  </div>
                </div>

                {/* Key Action Launchers (金刚区) */}
                <div className={`grid ${currentUser.role === 'HEADQUARTERS' ? 'grid-cols-3' : 'grid-cols-4'} gap-1.5 w-full bg-white p-2.5 rounded-2xl border border-gray-200 shadow-2xs`}>
                  {currentUser.role !== 'HEADQUARTERS' && (
                    <button
                      type="button"
                      onClick={() => onOpenAddStore()}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-orange-50 active:scale-95 transition-all text-gray-800"
                    >
                      <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-bold whitespace-nowrap">新店入驻</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenAddAgent()}
                    className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-orange-50 active:scale-95 transition-all text-gray-800"
                  >
                    <div className={`w-8 h-8 rounded-xl ${currentUser.role === 'HEADQUARTERS' ? 'bg-orange-600 text-white shadow-xs' : 'bg-blue-100 text-blue-600'} flex items-center justify-center`}>
                      <Users className="w-4 h-4" />
                    </div>
                    <span className={`text-[10px] ${currentUser.role === 'HEADQUARTERS' ? 'font-black text-orange-700' : 'font-bold'} whitespace-nowrap`}>开设代理</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenWithdraw}
                    className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-emerald-50 active:scale-95 transition-all text-gray-800"
                  >
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold whitespace-nowrap">收益提现</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCalculator(prev => !prev)}
                    className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-purple-50 active:scale-95 transition-all text-gray-800"
                  >
                    <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold whitespace-nowrap">收益测算</span>
                  </button>
                </div>

                {/* Quick Button: 我提交的审核 (Synchronized with PC Sidebar below 新店入驻 & 开设下级代理) */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('manage');
                    setManageSubTab('my-audits');
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>我提交的审核</span>
                  {pendingAuditsCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-orange-200/80 text-orange-800">
                      {pendingAuditsCount}
                    </span>
                  )}
                </button>

                {/* Earnings Calculator Card (Collapsible) */}
                {showCalculator && (
                  <div className="w-full bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-3.5 rounded-2xl space-y-3 shadow-md border border-slate-800 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sliders className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-white">收益模拟测算器</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCalculator(false)}
                        className="text-slate-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div>
                        <div className="flex justify-between text-slate-300">
                          <span>签约门店数</span>
                          <strong className="font-mono text-amber-400">{calcStoreCount} 家</strong>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={100}
                          value={calcStoreCount}
                          onChange={e => setCalcStoreCount(Number(e.target.value))}
                          className="w-full accent-amber-500 mt-1 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-slate-300">
                          <span>单店日均流水</span>
                          <strong className="font-mono text-amber-400">¥{calcDailyGMV.toLocaleString()}</strong>
                        </div>
                        <input
                          type="range"
                          min={1000}
                          max={15000}
                          step={500}
                          value={calcDailyGMV}
                          onChange={e => setCalcDailyGMV(Number(e.target.value))}
                          className="w-full accent-amber-500 mt-1 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Calculated Earnings Result */}
                    <div className="bg-white/10 p-2.5 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <div className="text-[10px] text-slate-300">预估月度总 GMV</div>
                        <div className="font-mono font-bold text-white">
                          ¥{((calcStoreCount * calcDailyGMV * 30) / 10000).toFixed(1)}万
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-amber-300 font-semibold">预估月分账收益</div>
                        <div className="font-mono font-black text-amber-400 text-sm">
                          ¥{((calcStoreCount * calcDailyGMV * 30) * 0.02).toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Top Store Revenue Ranking */}
                <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>门店营收 TOP 榜</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('stores')}
                      className="text-[11px] text-orange-600 font-medium hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>全部门店</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-1.5 pt-0.5">
                    {accessibleStores.slice(0, 3).map((store, index) => (
                      <div
                        key={store.id}
                        onClick={() => setSelectedStoreDetail(store)}
                        className="flex items-center justify-between p-2 bg-gray-50/80 hover:bg-gray-100 rounded-xl cursor-pointer text-xs transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0 pr-2">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              index === 0
                                ? 'bg-amber-400 text-gray-900'
                                : index === 1
                                ? 'bg-gray-300 text-gray-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {index + 1}
                          </span>
                          <span className="font-semibold text-gray-900 truncate">{store.storeName}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold font-mono text-gray-900 whitespace-nowrap">
                            ¥{(store.monthlyGMV / 10000).toFixed(1)}万
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Yinsheng Direct Clearing Escrow Guarantee Card */}
                <div className="w-full bg-gradient-to-r from-blue-50 to-indigo-50/70 border border-blue-200/80 p-3 rounded-2xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs font-bold text-xs">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-blue-950 truncate">分账与结算明细</div>
                      <div className="text-[10px] text-blue-700/80 truncate">T+1专户自动化清分划拨，资金零沉淀</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settlement')}
                    className="px-2 py-1 bg-white text-blue-700 font-bold rounded-lg border border-blue-200 text-[10px] shrink-0 whitespace-nowrap"
                  >
                    查账单
                  </button>
                </div>

                {/* Recent Orders Realtime Feed */}
                <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                    <span>最新扫码流水</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settlement')}
                      className="text-[10px] text-orange-600 font-medium hover:underline flex items-center whitespace-nowrap"
                    >
                      <span>查看完整流水</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {splitOrders.slice(0, 3).map(order => (
                      <div
                        key={order.id}
                        onClick={() => handleOpenHolographic(order)}
                        className="flex items-center justify-between p-2 bg-gray-50 hover:bg-gray-100 rounded-xl text-[11px] cursor-pointer transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-gray-900 truncate">{order.storeName}</div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">{order.splitTime || order.createdAt}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold font-mono text-gray-900 whitespace-nowrap">¥{order.orderAmount.toFixed(2)}</div>
                          <div className="text-[10px] text-orange-600 font-bold font-mono whitespace-nowrap">
                            分润 +¥{isHQ ? order.serviceFee.toFixed(2) : (currentUser.role === 'LEVEL_1' ? order.level1Amount : order.partnerAmount).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 2: 门店 (Stores Management - Fully Ported from PC) */}
            {/* ========================================================================= */}
            {activeTab === 'stores' && (
              <MobileStoresView onOpenAddStore={onOpenAddStore} />
            )}

            {/* ========================================================================= */}
            {/* TAB 3: 渠道架构与团队 (Hierarchy & Sub-Operators - Fully Ported from PC) */}
            {/* ========================================================================= */}
            {activeTab === 'team' && (
              <MobileHierarchyView
                onOpenAddAgent={onOpenAddAgent}
                onOpenAddStore={onOpenAddStore}
              />
            )}

            {/* ========================================================================= */}
            {/* TAB 4: 分账与结算 (Settlement - Fully Synchronized PC Rules) */}
            {/* ========================================================================= */}
            {activeTab === 'settlement' && (
              <div className="space-y-3 w-full">
                {/* Account Balances Summary Card */}
                <div className="w-full bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 text-white p-4 rounded-2xl space-y-3 shadow-lg border border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-300">
                      {isHQ ? '平台银盛分账归集池' : `${currentUser.levelName} · 可提现余额`}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-medium whitespace-nowrap">
                      第三方支付公司存管
                    </span>
                  </div>
                  <div className="text-2xl font-black font-mono text-amber-400 whitespace-nowrap">
                    ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWithdraw}
                    className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>收益提现</span>
                  </button>
                </div>

                {/* 今日分润收益 与 昨日分润收益 卡片 */}
                <div className="w-full bg-orange-50/70 p-3.5 rounded-2xl border border-orange-200/90 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between text-xs">
                    <UiTooltip content={TOOLTIP_TEXTS.TODAY_INCOME}>
                      <span className="font-bold text-orange-950 flex items-center gap-1">今日分润收益</span>
                    </UiTooltip>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-orange-200/80 text-orange-900 border border-orange-300">
                      实时统计 T+1结算
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between flex-wrap gap-1">
                    <div className="text-xl font-black font-mono text-orange-700">
                      ¥{todaySplitIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <span className={`text-[11px] font-bold font-sans ${growthRate >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {growthRate >= 0 ? `较昨日 +${growthRate}%` : `较昨日 ${growthRate}%`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-orange-200/60 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-orange-900/90 font-medium">昨日分润收益</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-orange-950 text-xs">
                        ¥{yesterdaySplitIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsMobileExportOpen(true)}
                        className="text-orange-700 hover:text-orange-900 text-[10px] font-bold flex items-center gap-0.5 underline cursor-pointer ml-1"
                        title="自选日期导出Excel"
                      >
                        <Download className="w-3 h-3" />
                        <span>导出Excel</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Filter and Search Bar for Settlement Records (Aligned with PC) */}
                <div className="w-full space-y-2">
                  {/* Row 1: Search Input & Agent Searchable Dropdown Button */}
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="搜索支付号 / 门店 / 代理..."
                        value={settlementSearch}
                        onChange={e => setSettlementSearch(e.target.value)}
                        className="w-full pl-8 pr-7 py-2 bg-white border border-gray-200 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
                      />
                      {settlementSearch && (
                        <button
                          type="button"
                          onClick={() => setSettlementSearch('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Searchable Agent Combobox Trigger */}
                    <div className="relative shrink-0" ref={mobileAgentDropdownRef}>
                      <button
                        type="button"
                        onClick={() => setIsMobileAgentDropdownOpen(prev => !prev)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer shadow-2xs whitespace-nowrap ${
                          mobileSelectedAgent
                            ? 'bg-orange-50/90 text-orange-950 border-orange-300 ring-2 ring-orange-400/20'
                            : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200'
                        }`}
                        title="点击打开代理商下拉菜单，可搜索并选择代理商"
                      >
                        <Users className={`w-3.5 h-3.5 ${mobileSelectedAgent ? 'text-orange-600' : 'text-gray-400'}`} />
                        <span className="truncate max-w-[110px]">
                          {mobileSelectedAgent ? (
                            <span className="flex items-center gap-1">
                              <span className="px-1 py-0.2 rounded text-[9px] bg-orange-600 text-white font-medium">
                                {mobileSelectedAgent.role === 'LEVEL_1' ? '一级' : mobileSelectedAgent.role === 'LEVEL_2' ? '二级' : mobileSelectedAgent.role === 'INVESTMENT_AGENT' ? '普通' : 'BD'}
                              </span>
                              <span>{mobileSelectedAgent.name}</span>
                            </span>
                          ) : (
                            '选择代理商'
                          )}
                        </span>
                        {mobileSelectedAgent ? (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              setMobileSelectedAgentId(null);
                            }}
                            className="p-0.5 hover:bg-orange-200/80 rounded-full text-orange-700 cursor-pointer ml-0.5"
                            title="取消选中代理商"
                          >
                            <X className="w-3 h-3" />
                          </span>
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        )}
                      </button>

                      {/* Dropdown Menu Popup (Strictly 0 horizontal scrolling) */}
                      {isMobileAgentDropdownOpen && (
                        <div className="absolute right-0 mt-1.5 w-[290px] sm:w-[320px] max-w-[calc(100vw-36px)] bg-white rounded-2xl shadow-xl border border-gray-200 z-50 overflow-hidden animate-fadeIn text-xs">
                          {/* Search box inside dropdown */}
                          <div className="p-2.5 bg-gray-50 border-b border-gray-100 space-y-2">
                            <div className="relative">
                              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                placeholder="搜索代理商姓名、代理商编号、手机号..."
                                value={mobileAgentSearchKeyword}
                                onChange={e => setMobileAgentSearchKeyword(e.target.value)}
                                autoFocus
                                className="w-full pl-8 pr-7 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                              {mobileAgentSearchKeyword && (
                                <button
                                  type="button"
                                  onClick={() => setMobileAgentSearchKeyword('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {/* Quick Tier Filter Pills inside dropdown (Wrapped, No horizontal scrollbar) */}
                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                              {mobileAvailableTiers.map(tier => (
                                <button
                                  key={tier.key}
                                  type="button"
                                  onClick={() => setMobileSettlementTier(tier.key)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                                    mobileSettlementTier === tier.key
                                      ? 'bg-slate-800 text-white'
                                      : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'
                                  }`}
                                >
                                  {tier.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Dropdown Agent Items List */}
                          <div className="max-h-56 overflow-y-auto overflow-x-hidden divide-y divide-gray-100">
                            {/* List of Agents */}
                            {mobileDropdownFilteredAgents.length === 0 ? (
                              <div className="py-6 text-center text-gray-400 space-y-1">
                                <Search className="w-5 h-5 mx-auto text-gray-300" />
                                <div className="text-xs">该分类下未找到匹配的代理商</div>
                                <div className="text-[10px] text-gray-400">可尝试更换搜索词或切换层级</div>
                              </div>
                            ) : (
                              mobileDropdownFilteredAgents.map(agent => {
                                const isSelected = mobileSelectedAgentId === agent.id;
                                const isL1 = agent.role === 'LEVEL_1';
                                const isL2 = agent.role === 'LEVEL_2';
                                const isInv = agent.role === 'INVESTMENT_AGENT';

                                return (
                                  <div
                                    key={agent.id}
                                    onClick={() => {
                                      setMobileSelectedAgentId(agent.id);
                                      setIsMobileAgentDropdownOpen(false);
                                    }}
                                    className={`p-2.5 hover:bg-orange-50/60 cursor-pointer flex items-center justify-between transition-colors ${
                                      isSelected ? 'bg-orange-50/80 font-bold text-orange-950' : 'text-gray-700'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 min-w-0 pr-2">
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                                          isL1
                                            ? 'bg-orange-100 text-orange-800 border border-orange-200'
                                            : isL2
                                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                            : isInv
                                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                            : 'bg-purple-100 text-purple-800 border border-purple-200'
                                        }`}
                                      >
                                        {isL1
                                          ? '一级代理'
                                          : isL2
                                          ? '二级代理'
                                          : isInv
                                          ? '普通代理'
                                          : 'BD'}
                                      </span>
                                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                        <span className="font-semibold text-xs text-gray-900 truncate">
                                          {agent.name}
                                        </span>
                                        <span className="text-[10px] font-mono text-gray-400 bg-gray-50 px-1 rounded border border-gray-200">
                                          {formatAgentId(agent.id)}
                                        </span>
                                      </div>
                                    </div>
                                    {isSelected && <Check className="w-4 h-4 text-orange-600 shrink-0" />}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Selected Agent Split Highlight Card */}
                  {mobileSelectedAgent && (
                    <div className="p-2.5 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200 flex items-center justify-between text-xs animate-fadeIn">
                      <div className="min-w-0 pr-2">
                        <div className="text-[10px] text-gray-500 font-medium truncate">
                          已选: <strong className="text-gray-900">{mobileSelectedAgent.name}</strong> ({mobileSelectedAgent.levelName})
                        </div>
                        <div className="text-xs text-orange-950 font-bold mt-0.5">
                          该代理商分润所得:{' '}
                          <span className="font-mono text-sm text-orange-600 font-black">
                            ¥{mobileSelectedAgentTotalSplit.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileSelectedAgentId(null)}
                        className="px-2 py-1 bg-white text-orange-700 font-bold rounded-lg text-[10px] border border-orange-200 shadow-2xs cursor-pointer shrink-0"
                      >
                        清除
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs px-0.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSettlementChannelFilter('ALL')}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          settlementChannelFilter === 'ALL' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                        }`}
                      >
                        全部 ({filteredOrders.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettlementChannelFilter('YINSHENG')}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          settlementChannelFilter === 'YINSHENG' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                        }`}
                      >
                        综合账户（银盛）
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettlementChannelFilter('PINJIULE')}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          settlementChannelFilter === 'PINJIULE' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                        }`}
                      >
                        拼就乐账户
                      </button>
                    </div>

                    {(settlementSearch || mobileSelectedAgentId || mobileSettlementTier !== 'ALL' || settlementChannelFilter !== 'ALL') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSettlementSearch('');
                          setMobileSettlementTier('ALL');
                          setMobileSelectedAgentId(null);
                          setSettlementChannelFilter('ALL');
                        }}
                        className="text-[10px] text-gray-500 hover:text-gray-800 underline cursor-pointer"
                      >
                        重置筛选
                      </button>
                    )}
                  </div>
                </div>

                {/* Split Order Cards - Clean Mobile Financial Product Card Design (Strict 0-wrapping) */}
                <div className="space-y-2.5">
                  {filteredOrders.map(order => {
                    const myAmount =
                      currentUser.role === 'LEVEL_1'
                        ? order.level1Amount
                        : currentUser.role === 'LEVEL_2'
                        ? order.level2Amount
                        : currentUser.role === 'INVESTMENT_AGENT'
                        ? order.partnerAmount
                        : (order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0));

                    return (
                      <div
                        key={order.id}
                        onClick={() => isHQ && handleOpenHolographic(order)}
                        className={`w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5 transition-all ${
                          isHQ ? 'cursor-pointer hover:border-orange-300 hover:shadow-xs active:scale-[0.99]' : ''
                        }`}
                      >
                        {/* Order Header: Order No + Copy + Status Pill */}
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 min-w-0 pr-2">
                            <span className="font-mono font-bold text-gray-900 text-xs truncate">
                              {order.orderNo}
                            </span>
                            <button
                              type="button"
                              onClick={e => handleCopyOrderNo(order.orderNo, e)}
                              className="text-gray-400 hover:text-gray-600 p-0.5 shrink-0"
                              title="复制支付单号"
                            >
                              {copiedOrderNo === order.orderNo ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                            {order.splitChannel === '拼就乐已分账' ? '拼就乐账户' : '综合账户（银盛）'}
                          </span>
                        </div>

                        {/* Store & Split Time */}
                        <div className="flex items-center justify-between text-[11px] text-gray-500">
                          <div className="font-bold text-gray-800 truncate max-w-[190px]">
                            {order.storeName}
                          </div>
                          <div className="font-mono text-[10px] text-gray-400 shrink-0 whitespace-nowrap">
                            {order.splitTime || order.createdAt}
                          </div>
                        </div>

                        {/* Core Highlighted Strip */}
                        <div className="flex items-center justify-between p-2.5 bg-gray-50/80 rounded-xl">
                          <div>
                            <span className="text-[10px] text-gray-400 block whitespace-nowrap">订单总额 (GMV)</span>
                            <strong className="font-mono text-gray-700 font-medium text-xs whitespace-nowrap">
                              ¥{order.orderAmount.toFixed(2)}
                            </strong>
                          </div>

                          {/* Role-Specific Colored Metric */}
                          <div className="text-right">
                            {isHQ ? (
                              (() => {
                                const channelFee = order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
                                const totalAgentSplit = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelFee).toFixed(2);
                                const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
                                const platformGrossRevenue = Math.max(0, +(order.orderAmount - order.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
                                return (
                                  <>
                                    <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE}>
                                      <span className="text-[10px] text-orange-600 font-bold block whitespace-nowrap">
                                        平台毛收入
                                      </span>
                                    </UiTooltip>
                                    <div className="font-mono font-black text-sm text-orange-600 whitespace-nowrap">
                                      ¥{platformGrossRevenue.toFixed(2)}
                                    </div>
                                  </>
                                );
                              })()
                            ) : (
                              <>
                                <span className="text-[10px] text-orange-600 font-bold block whitespace-nowrap">
                                  当前层级{currentUser.levelName}
                                </span>
                                <div className="font-mono font-black text-sm text-orange-600 whitespace-nowrap">
                                  +¥{myAmount.toFixed(2)}
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Subordinate Split Breakdown Chain (Wrapped, Zero Horizontal Scrollbar) */}
                        <div className="p-2 bg-gray-50/70 rounded-lg text-[10px] text-gray-500 flex flex-wrap items-center justify-between gap-1">
                          {isHQ ? (
                            <>
                              <span className={mobileSelectedAgent?.role === 'LEVEL_1' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                一级: ¥{order.level1Amount.toFixed(2)}
                              </span>
                              <span>·</span>
                              <span className={mobileSelectedAgent?.role === 'LEVEL_2' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                二级: ¥{order.level2Amount.toFixed(2)}
                              </span>
                              <span>·</span>
                              <span className={mobileSelectedAgent?.role === 'INVESTMENT_AGENT' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                普通: ¥{order.partnerAmount.toFixed(2)}
                              </span>
                              <span>·</span>
                              <span className={mobileSelectedAgent?.role === 'PARTNER' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                BD: ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                              </span>
                              <span>·</span>
                              <span>门店: ¥{order.storePayoutAmount.toFixed(2)}</span>
                            </>
                          ) : (
                            <>
                              {currentUser.role === 'LEVEL_1' && (
                                <>
                                  <span className={mobileSelectedAgent?.role === 'LEVEL_2' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                    二级: ¥{order.level2Amount.toFixed(2)}
                                  </span>
                                  <span>·</span>
                                </>
                              )}
                              {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                                <>
                                  <span className={mobileSelectedAgent?.role === 'INVESTMENT_AGENT' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                    普通: ¥{order.partnerAmount.toFixed(2)}
                                  </span>
                                  <span>·</span>
                                </>
                              )}
                              {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                                <>
                                  <span className={mobileSelectedAgent?.role === 'PARTNER' ? 'text-orange-700 font-bold bg-orange-100/90 px-1 py-0.2 rounded' : ''}>
                                    BD: ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                                  </span>
                                  <span>·</span>
                                </>
                              )}
                              <span>终端门店: ¥{order.storePayoutAmount.toFixed(2)}</span>
                            </>
                          )}
                        </div>

                        {/* Card Footer: Detail Button to Open Holographic Route (Only for Platform Account) */}
                        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                          <span className="text-[10px] text-gray-400">
                            银盛监管专线清分
                          </span>
                          {isHQ && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenHolographic(order);
                              }}
                              className="px-2.5 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 font-medium rounded-lg text-xs flex items-center gap-1 active:scale-95 transition-all whitespace-nowrap cursor-pointer border border-orange-200 shadow-2xs"
                              title="查看账单详情"
                            >
                              <Eye className="w-3.5 h-3.5 text-orange-600" />
                              <span>账单详情</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 5: 管理中心 (Policy / Level Rules / Audit / System Logs) */}
            {/* ========================================================================= */}
            {activeTab === 'manage' && (
              <div className="space-y-3 w-full">
                {/* 5-Tab Segmented Controller */}
                <div className="w-full grid grid-cols-5 gap-1 bg-gray-200/80 p-1 rounded-xl text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setManageSubTab('policy')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap ${
                      manageSubTab === 'policy' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    代理测算
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageSubTab('levels')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap ${
                      manageSubTab === 'levels' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    系统设置
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageSubTab('my-audits')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap ${
                      manageSubTab === 'my-audits' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    我的审核
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageSubTab('audit')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap relative ${
                      manageSubTab === 'audit' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    <span>平台审核</span>
                    {pendingAuditsCount > 0 && (
                      <span className="ml-0.5 px-1 py-0.2 bg-red-500 text-white rounded-full text-[9px]">
                        {pendingAuditsCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageSubTab('logs')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap ${
                      manageSubTab === 'logs' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    系统日志
                  </button>
                </div>

                {/* Sub Tab 1: 招募方案 & 招商测算器 (Recruitment Policy & Calculator) */}
                {manageSubTab === 'policy' && (
                  <div className="space-y-3">
                    {/* Mode Segmented Controller */}
                    <div className="flex bg-gray-200/80 p-0.5 rounded-xl text-xs">
                      <button
                        type="button"
                        onClick={() => setMobilePolicyMode('CALC')}
                        className={`flex-1 py-1 rounded-lg text-center font-bold transition-all flex items-center justify-center gap-1 ${
                          mobilePolicyMode === 'CALC' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                        }`}
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>招商政策测算器</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMobilePolicyMode('GUIDE')}
                        className={`flex-1 py-1 rounded-lg text-center font-bold transition-all flex items-center justify-center gap-1 ${
                          mobilePolicyMode === 'GUIDE' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>政策指南与标准</span>
                      </button>
                    </div>

                    {mobilePolicyMode === 'CALC' ? (
                      <div className="space-y-3">
                        {/* Summary Result Banner */}
                        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 text-white p-3.5 rounded-2xl shadow-md border border-slate-700 space-y-2">
                          <div className="flex items-center justify-between text-[11px] text-slate-300">
                            <span>当前层级预估月度被动收益</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">
                              {mobileCalcStores} 家商户
                            </span>
                          </div>
                          <div className="text-2xl font-black font-mono text-amber-400">
                            ¥{mobileTotalEarnings.toLocaleString('zh-CN')}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-700/80">
                            <span>年化收益预估 (12个月):</span>
                            <strong className="text-white font-mono">¥{(mobileTotalEarnings * 12).toLocaleString('zh-CN')}</strong>
                          </div>
                        </div>

                        {/* Step 1: Role Chips */}
                        <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                          <label className="font-bold text-gray-900 text-xs flex items-center justify-between">
                            <span>拟测算代理身份:</span>
                            <span className="text-[10px] font-normal text-gray-400">自动对齐门店规则</span>
                          </label>
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { key: 'LEVEL_1', label: '一级代理 (城市代理商)' },
                              { key: 'LEVEL_2', label: '二级代理 (区域代理商)' },
                              { key: 'INVESTMENT_AGENT', label: '普通代理 (专业拓店)' },
                              { key: 'PARTNER', label: 'BD' },
                            ].map(r => (
                              <button
                                key={r.key}
                                type="button"
                                onClick={() => handleMobileRoleChange(r.key as any)}
                                className={`py-1.5 px-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                                  mobileCalcRole === r.key
                                    ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold shadow-2xs'
                                    : 'bg-gray-50 border-gray-200 text-gray-600'
                                }`}
                              >
                                {r.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Step 2: Store Count Slider */}
                        <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-gray-900">签约商户门店数:</span>
                            <span className="font-mono font-black text-orange-600 text-base">{mobileCalcStores} 家</span>
                          </div>
                          <input
                            type="range"
                            min="5"
                            max="150"
                            step="5"
                            value={mobileCalcStores}
                            onChange={e => setMobileCalcStores(Number(e.target.value))}
                            className="w-full accent-orange-600 h-1.5 bg-gray-200 rounded-lg cursor-pointer"
                          />
                        </div>

                        {/* Step 3: 到店业务 (DineIn) */}
                        <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 font-bold text-gray-900">
                              <Utensils className="w-3.5 h-3.5 text-purple-600" />
                              <span>到店业务分润</span>
                            </div>
                            <span className="font-mono font-bold text-orange-600 text-[11px]">
                              月约 ¥{mobileDineInEarnings.toLocaleString('zh-CN')}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              value={mobileDineInMode}
                              onChange={e => setMobileDineInMode(e.target.value as any)}
                              className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-semibold"
                            >
                              <option value="ORDER_FIXED">按订单 (元/单)</option>
                              <option value="PORTION_FIXED">按份数 (元/份)</option>
                              <option value="PERCENTAGE">按比例 (%)</option>
                            </select>
                            <div className="relative w-20">
                              <input
                                type="number"
                                step="0.1"
                                value={mobileDineInVal}
                                onChange={e => setMobileDineInVal(parseFloat(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 text-right font-mono font-bold border border-gray-200 rounded-lg text-xs"
                              />
                            </div>
                          </div>

                          {/* Direct split toggle */}
                          <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[11px]">
                            {mobileDineInDirect ? (
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-1 text-orange-700 font-semibold">
                                  <span>直购分润:</span>
                                  <input
                                    type="number"
                                    step="0.5"
                                    value={mobileDineInDirectVal}
                                    onChange={e => setMobileDineInDirectVal(parseFloat(e.target.value) || 0)}
                                    className="w-12 px-1 py-0.5 border border-orange-300 rounded text-center text-xs font-bold"
                                  />
                                  <span>%</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setMobileDineInDirect(false)}
                                  className="text-[10px] text-gray-400 hover:text-red-500"
                                >
                                  仅抽奖
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between w-full text-gray-400">
                                <span>范围: 仅抽奖订单</span>
                                <button
                                  type="button"
                                  onClick={() => setMobileDineInDirect(true)}
                                  className="text-orange-600 font-bold"
                                >
                                  + 直购分润
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Step 4: 外卖业务 (Takeaway) */}
                        <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 font-bold text-gray-900">
                              <Bike className="w-3.5 h-3.5 text-pink-600" />
                              <span>外卖业务分润</span>
                            </div>
                            <span className="font-mono font-bold text-blue-600 text-[11px]">
                              月约 ¥{mobileTakeawayEarnings.toLocaleString('zh-CN')}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              value={mobileTakeawayMode}
                              onChange={e => setMobileTakeawayMode(e.target.value as any)}
                              className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-semibold"
                            >
                              <option value="ORDER_FIXED">按订单 (元/单)</option>
                              <option value="PORTION_FIXED">按份数 (元/份)</option>
                              <option value="PERCENTAGE">按比例 (%)</option>
                            </select>
                            <div className="relative w-20">
                              <input
                                type="number"
                                step="0.1"
                                value={mobileTakeawayVal}
                                onChange={e => setMobileTakeawayVal(parseFloat(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 text-right font-mono font-bold border border-gray-200 rounded-lg text-xs"
                              />
                            </div>
                          </div>

                          {/* Direct split toggle */}
                          <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[11px]">
                            {mobileTakeawayDirect ? (
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-1 text-blue-700 font-semibold">
                                  <span>直购分润:</span>
                                  <input
                                    type="number"
                                    step="0.5"
                                    value={mobileTakeawayDirectVal}
                                    onChange={e => setMobileTakeawayDirectVal(parseFloat(e.target.value) || 0)}
                                    className="w-12 px-1 py-0.5 border border-blue-300 rounded text-center text-xs font-bold"
                                  />
                                  <span>%</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setMobileTakeawayDirect(false)}
                                  className="text-[10px] text-gray-400 hover:text-red-500"
                                >
                                  仅抽奖
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between w-full text-gray-400">
                                <span>范围: 仅抽奖订单</span>
                                <button
                                  type="button"
                                  onClick={() => setMobileTakeawayDirect(true)}
                                  className="text-blue-600 font-bold"
                                >
                                  + 直购分润
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Step 5: 收银机业务 (Cashier) */}
                        <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 font-bold text-gray-900">
                              <Monitor className="w-3.5 h-3.5 text-indigo-600" />
                              <span>收银溢价分成</span>
                            </div>
                            <span className="font-mono font-bold text-purple-600 text-[11px]">
                              月约 ¥{mobileCashierEarnings.toLocaleString('zh-CN')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="5"
                              value={mobileCashierRate}
                              onChange={e => setMobileCashierRate(parseFloat(e.target.value) || 0)}
                              className="flex-1 px-2 py-1.5 text-right font-mono font-bold border border-gray-200 rounded-lg text-xs text-purple-700"
                            />
                            <span className="text-purple-700 font-bold text-xs">%</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Guide Mode */
                      <div className="space-y-2.5">
                        <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                            <FileText className="w-4 h-4 text-orange-600 shrink-0" />
                            <span>2026 招商合伙人政策指导</span>
                          </div>
                          <p className="text-[11px] text-gray-600 leading-relaxed">
                            一级代理 (城市代理商) 享有地级市全域代理权，享GMV提成1.8%~2.5%；二级代理 (区域代理商) 深耕区县，享GMV提成0.6%~1.0%；普通代理 (专业拓店合伙人) 享受高额一次性开店分润；BD享持续稳健分润。
                          </p>
                        </div>

                        <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
                          <div className="font-bold text-gray-900">免押硬件调配政策标准</div>
                          <div className="text-[11px] text-gray-600 space-y-1.5 pt-1">
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>城市代理商 (一级代理)</span>
                              <strong className="text-orange-600 font-mono">首期免押调配 500 套</strong>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>区域代理商 (二级代理)</span>
                              <strong className="text-blue-600 font-mono">首期免押调配 200 套</strong>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>普通代理 (专业拓店)</span>
                              <strong className="text-rose-600 font-mono">首期免押调配 50 套</strong>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>BD</span>
                              <strong className="text-purple-600 font-mono">按需免押调配 20 套</strong>
                            </div>
                          </div>
                        </div>

                        <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1.5 text-xs">
                          <div className="font-bold text-gray-900">餐饮保底履约规则</div>
                          <p className="text-[11px] text-gray-500 leading-relaxed">
                            餐饮门店到店就餐抽奖订单按订单固定保底金额结算；外卖抽奖按商品份数结算；智能收银台业务按溢价比例分成，全链路银盛自动清算。
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub Tab 2: 系统设置 (代理商层级与权限规则配置 / 后台树形自定义菜单) */}
                {manageSubTab === 'levels' && (
                  <div className="w-full">
                    <MobileSystemSettingsView />
                  </div>
                )}

                {/* Sub Tab 3: 我提交的审核 (My Submitted Audits) */}
                {manageSubTab === 'my-audits' && (
                  <MobileMySubmittedAuditsView />
                )}

                {/* Sub Tab 4: 平台审核 (Platform Audit Flow) */}
                {manageSubTab === 'audit' && (
                  <MobilePlatformAuditView />
                )}

                {/* Sub Tab 4: 系统日志 (System Security Logs) */}
                {manageSubTab === 'logs' && (
                  <div className="space-y-2.5">
                    <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                          <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>平台安全与操作日志</span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">
                          实时审计流
                        </span>
                      </div>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="搜索操作人/模块/内容..."
                          value={logSearch}
                          onChange={e => setLogSearch(e.target.value)}
                          className="w-full pl-7 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      {systemLogs
                        .filter(l => !logSearch.trim() || l.detail.includes(logSearch) || l.accountName.includes(logSearch) || l.module.includes(logSearch))
                        .slice(0, 15)
                        .map(log => (
                          <div key={log.id} className="w-full bg-white p-3 rounded-xl border border-gray-200 shadow-2xs text-[11px] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-gray-900 truncate pr-2">{log.action}</span>
                              <span className="text-[9px] px-1.5 py-0.2 bg-gray-100 text-gray-600 rounded font-medium shrink-0 whitespace-nowrap">
                                {log.module}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-600 leading-normal">{log.detail}</p>
                            <div className="flex items-center justify-between pt-1 text-[9px] text-gray-400 font-mono">
                              <span>{log.accountName}</span>
                              <span>{log.timestamp}</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Navigation Bar - Upgraded Mobile 5 Tabs + Home Indicator */}
          <div className="bg-white/95 backdrop-blur-md border-t border-slate-200/80 pt-1.5 pb-2 px-2 flex flex-col shrink-0 z-20 shadow-[0_-4px_20px_-4px_rgba(15,23,42,0.06)]">
            <div className="flex items-center justify-around">
              {[
                { id: 'home', label: '工作台', icon: TrendingUp },
                { id: 'stores', label: '门店', icon: Store },
                { id: 'team', label: '渠道', icon: GitBranch },
                { id: 'settlement', label: '结算', icon: Wallet },
                { id: 'manage', label: '管理', icon: ShieldCheck, badge: pendingAuditsCount > 0 },
              ].map(tabItem => {
                const Icon = tabItem.icon;
                const isActive = activeTab === tabItem.id;
                return (
                  <button
                    key={tabItem.id}
                    type="button"
                    onClick={() => setActiveTab(tabItem.id as any)}
                    className={`relative flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                      isActive
                        ? 'text-orange-600 bg-orange-50/90'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-orange-600 stroke-[2.5]' : ''}`} />
                    <span>{tabItem.label}</span>
                    {tabItem.badge && (
                      <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                    )}
                  </button>
                );
              })}
            </div>
            {/* iOS Home Indicator Pill */}
            <div className="w-32 h-1 bg-slate-300/90 rounded-full mx-auto mt-1.5" />
          </div>

          {/* ========================================================================= */}
          {/* ALL MOBILE MODALS & DRAWERS (Strictly contained inside .mobile-phone-screen) */}
          {/* ========================================================================= */}
          <AddStoreModal
            isOpen={isAddStoreOpen}
            onClose={() => onCloseAddStore && onCloseAddStore()}
            presetAgent={presetAgentForStore}
          />
          <AddAgentModal
            isOpen={isAddAgentOpen}
            onClose={() => onCloseAddAgent && onCloseAddAgent()}
            presetParent={presetParentForAgent}
          />
          <WithdrawModal
            isOpen={isWithdrawOpen}
            onClose={() => onCloseWithdraw && onCloseWithdraw()}
          />
          <AddExistingStoreModal
            isOpen={isAddExistingStoreOpen}
            onClose={() => setIsAddExistingStoreOpen(false)}
          />
          <YinshengOnboardModal
            isOpen={!!onboardStore}
            onClose={() => setOnboardStore(null)}
            store={onboardStore || undefined}
          />
          <StoreDetailModal
            isOpen={!!selectedStoreDetail}
            onClose={() => setSelectedStoreDetail(null)}
            store={selectedStoreDetail}
          />
          <CommissionSplitConfigModal
            isOpen={!!splitConfigStore}
            onClose={() => setSplitConfigStore(null)}
            store={splitConfigStore}
          />
          <EditHierarchyModal
            isOpen={!!editHierarchyTarget}
            agent={editHierarchyTarget}
            onClose={() => setEditHierarchyTarget(null)}
          />
          <AddOperatorModal
            isOpen={isAddOperatorOpen}
            onClose={() => setIsAddOperatorOpen(false)}
          />
          <AccountPermissionModal
            isOpen={!!accountPermissionTarget}
            targetAccount={accountPermissionTarget}
            onClose={() => setAccountPermissionTarget(null)}
          />
          {/* Holographic Route Drawer (Contained inside mobile phone screen) */}
          <HolographicSplitRouteDrawer
            isOpen={isHolographicOpen}
            onClose={() => setIsHolographicOpen(false)}
            order={selectedOrderForRoute}
          />
          {deleteModalState.store && (
            <DeleteConfirmModal
              isOpen={deleteModalState.isOpen}
              onClose={() => setDeleteModalState({ isOpen: false, store: null })}
              targetType="STORE"
              targetId={deleteModalState.store.id}
              targetName={deleteModalState.store.storeName}
              targetDetail={`所属区域: ${deleteModalState.store.region} | 智能音箱: ${deleteModalState.store.deviceCount}套`}
            />
          )}
          {/* Export Settlement to Excel Modal */}
          <ExportSettlementModal
            isOpen={isMobileExportOpen}
            onClose={() => setIsMobileExportOpen(false)}
            orders={splitOrders}
            currentUser={currentUser}
          />
        </div>
      </div>
    </div>
  );
};
