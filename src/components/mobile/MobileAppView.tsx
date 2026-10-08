import React, { useState, useMemo } from 'react';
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
  Monitor
} from 'lucide-react';

interface MobileAppViewProps {
  onOpenAddStore: (agent?: UserAccount) => void;
  onOpenAddAgent: (parent?: UserAccount) => void;
  onOpenWithdraw: () => void;
}

export const MobileAppView: React.FC<MobileAppViewProps> = ({
  onOpenAddStore,
  onOpenAddAgent,
  onOpenWithdraw,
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

  // Channel Sub-tab: Hierarchy Tree vs Sub-Operator Accounts
  const [teamSubTab, setTeamSubTab] = useState<'tree' | 'operators'>('tree');

  // Management Sub-tab: Policy / Level Rules / Audit / System Logs / Earnings Calculator
  const [manageSubTab, setManageSubTab] = useState<'policy' | 'levels' | 'audit' | 'logs'>('policy');

  // Search queries
  const [storeSearch, setStoreSearch] = useState('');
  const [teamSearch, setTeamSearch] = useState('');
  const [settlementSearch, setSettlementSearch] = useState('');
  const [logSearch, setLogSearch] = useState('');

  // Filters
  const [storeStatusFilter, setStoreStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING'>('ALL');
  const [settlementChannelFilter, setSettlementChannelFilter] = useState<'ALL' | 'YINSHENG' | 'PINJIULE'>('ALL');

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

  // Filtered stores
  const filteredStores = useMemo(() => {
    let result = accessibleStores;
    if (storeStatusFilter === 'ACTIVE') {
      result = result.filter(s => s.status !== 'pending_deletion');
    } else if (storeStatusFilter === 'PENDING') {
      result = result.filter(s => s.status === 'pending_deletion');
    }
    if (storeSearch.trim()) {
      const q = storeSearch.toLowerCase();
      result = result.filter(
        s => s.storeName.toLowerCase().includes(q) || (s.region && s.region.toLowerCase().includes(q))
      );
    }
    return result;
  }, [accessibleStores, storeSearch, storeStatusFilter]);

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
      result = result.filter(
        o => o.orderNo.toLowerCase().includes(q) || o.storeName.toLowerCase().includes(q)
      );
    }
    return result;
  }, [splitOrders, settlementChannelFilter, settlementSearch]);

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

  // Expanded nodes for mobile hierarchy tree
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    usr_hq_admin: true,
    usr_l1_sz: true,
    usr_l2_nanshan: true,
  });

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    accounts.forEach(a => {
      all[a.id] = true;
    });
    setExpandedNodes(all);
  };

  const collapseAll = () => {
    setExpandedNodes({});
  };

  // Find stores for a given agent in tree
  const getStoresForAgent = (agent: UserAccount): StoreMerchant[] => {
    if (agent.role === 'HEADQUARTERS') {
      return stores.filter(
        s =>
          (!s.level1AgentId && !s.level2AgentId && !s.partnerId) ||
          s.level1AgentId === 'usr_hq_admin' ||
          s.level1AgentId === agent.id ||
          (!accounts.some(a => a.id === s.level1AgentId) &&
            !accounts.some(a => a.id === s.level2AgentId) &&
            !accounts.some(a => a.id === s.partnerId))
      );
    }
    if (agent.role === 'LEVEL_1') {
      return stores.filter(
        s =>
          s.level1AgentId === agent.id &&
          (!s.level2AgentId || !accounts.some(a => a.id === s.level2AgentId)) &&
          (!s.partnerId || !accounts.some(a => a.id === s.partnerId))
      );
    }
    if (agent.role === 'LEVEL_2') {
      return stores.filter(
        s =>
          s.level2AgentId === agent.id &&
          (!s.partnerId || !accounts.some(a => a.id === s.partnerId))
      );
    }
    if (agent.role === 'INVESTMENT_AGENT' || agent.role === 'PARTNER') {
      return stores.filter(s => s.partnerId === agent.id);
    }
    return [];
  };

  const rootAccounts = useMemo(() => {
    if (currentUser.role === 'HEADQUARTERS') {
      return accounts.filter(
        a => a.role === 'HEADQUARTERS' && a.accountType !== 'SUB_OPERATOR'
      );
    }
    const me = accounts.find(a => a.id === currentUser.id);
    if (me) return [me];
    return accounts.filter(a => a.parentId === currentUser.id && a.accountType !== 'SUB_OPERATOR');
  }, [currentUser, accounts]);

  // Tree search matching
  const matchesSearch = (agent: UserAccount): boolean => {
    if (!teamSearch.trim()) return true;
    const q = teamSearch.toLowerCase();
    if (
      agent.name.toLowerCase().includes(q) ||
      agent.region.toLowerCase().includes(q) ||
      agent.phone.includes(q)
    ) {
      return true;
    }
    const boundStores = getStoresForAgent(agent);
    if (boundStores.some(s => s.storeName.toLowerCase().includes(q) || (s.region && s.region.toLowerCase().includes(q)))) {
      return true;
    }
    const subAgents = agent.role === 'HEADQUARTERS'
      ? accounts.filter(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR')
      : agent.role === 'LEVEL_1'
      ? accounts.filter(
          a =>
            a.role === 'LEVEL_2' &&
            a.accountType !== 'SUB_OPERATOR' &&
            (a.parentId === agent.id ||
              (!a.parentId || a.parentId === 'usr_hq_admin' ? agent.id === 'usr_l1_sz' : false) ||
              (accounts.find(p => p.id === a.parentId)?.role === 'LEVEL_2' &&
                (accounts.find(p => p.id === a.parentId)?.parentId === agent.id || agent.id === 'usr_l1_sz')))
        )
      : agent.role === 'LEVEL_2'
      ? accounts.filter(
          a =>
            (a.role === 'INVESTMENT_AGENT' || a.role === 'PARTNER') &&
            a.accountType !== 'SUB_OPERATOR' &&
            (a.parentId === agent.id ||
              (accounts.find(p => p.id === a.parentId)?.role === a.role && accounts.find(p => p.id === a.parentId)?.parentId === agent.id))
        )
      : accounts.filter(a => a.parentId === agent.id && a.accountType !== 'SUB_OPERATOR');
    return subAgents.some(sub => matchesSearch(sub));
  };

  // Sub-operators under current account
  const currentSubOperators = useMemo(() => {
    return accounts.filter(
      a => a.accountType === 'SUB_OPERATOR' && (a.parentId === currentUser.id || isHQ)
    );
  }, [accounts, currentUser.id, isHQ]);

  // Pending audits count
  const pendingAuditsCount = useMemo(() => {
    return unifiedAudits.filter(a => a.status === 'pending').length;
  }, [unifiedAudits]);

  // Render Store leaf in tree
  const renderMobileStoreNode = (store: StoreMerchant) => {
    return (
      <div key={store.id} className="relative flex items-start group my-1.5">
        <div className="w-3 h-5 border-b-2 border-l-2 border-dashed border-emerald-400 rounded-bl-lg shrink-0 mt-2 -ml-2" />
        <div className="flex-1 bg-white border border-emerald-200/90 rounded-xl p-2.5 shadow-2xs space-y-1.5 transition-all">
          <div className="flex items-start justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="p-1 bg-emerald-100 text-emerald-700 rounded-md shrink-0">
                <Store className="w-3 h-3" />
              </span>
              <span className="font-bold text-gray-900 text-xs truncate">
                {store.storeName}
              </span>
            </div>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-md font-bold shrink-0">
              {store.status === 'pending_deletion' ? '审批中' : '营业中'}
            </span>
          </div>

          <div className="text-[10px] text-gray-500 flex items-center justify-between">
            <span className="truncate">{store.category} · {store.region}</span>
            <span className="font-mono text-emerald-700 font-semibold shrink-0">
              月营: ¥{(store.monthlyGMV / 10000).toFixed(1)}万
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[10px]">
            <span className="text-gray-500">
              设备: <strong className="text-gray-800">{store.deviceCount}</strong> 套
            </span>
            <div className="flex items-center gap-1.5">
              {store.yinshengStatus === 'PASSED' ? (
                <button
                  type="button"
                  onClick={() => setOnboardStore(store)}
                  className="px-1.5 py-0.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold rounded border border-gray-200 text-[10px] flex items-center gap-0.5 active:scale-95 transition-all"
                >
                  <CreditCard className="w-2.5 h-2.5 text-gray-500" />
                  <span>银盛凭证</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOnboardStore(store)}
                  className="px-1.5 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded border border-blue-200 text-[10px] active:scale-95 transition-all"
                >
                  银盛申请
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedStoreDetail(store)}
                className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded active:scale-95 transition-all"
              >
                详情
              </button>
              <button
                type="button"
                onClick={() => setSplitConfigStore(store)}
                className="px-2 py-0.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-semibold rounded active:scale-95 transition-all"
              >
                分润
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Agent node in tree
  const renderMobileAgentNode = (agent: UserAccount, depth = 0) => {
    const isExpanded = !!expandedNodes[agent.id] || (teamSearch.trim() !== '' && matchesSearch(agent));
    const subAgents = agent.role === 'HEADQUARTERS'
      ? accounts.filter(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR')
      : agent.role === 'LEVEL_1'
      ? accounts.filter(
          a =>
            a.role === 'LEVEL_2' &&
            a.accountType !== 'SUB_OPERATOR' &&
            (a.parentId === agent.id ||
              (!a.parentId || a.parentId === 'usr_hq_admin' ? agent.id === 'usr_l1_sz' : false) ||
              (accounts.find(p => p.id === a.parentId)?.role === 'LEVEL_2' &&
                (accounts.find(p => p.id === a.parentId)?.parentId === agent.id || agent.id === 'usr_l1_sz')))
        )
      : agent.role === 'LEVEL_2'
      ? accounts.filter(
          a =>
            (a.role === 'INVESTMENT_AGENT' || a.role === 'PARTNER') &&
            a.accountType !== 'SUB_OPERATOR' &&
            (a.parentId === agent.id ||
              (accounts.find(p => p.id === a.parentId)?.role === a.role && accounts.find(p => p.id === a.parentId)?.parentId === agent.id))
        )
      : accounts.filter(a => a.parentId === agent.id && a.accountType !== 'SUB_OPERATOR');
    const boundStores = getStoresForAgent(agent);
    const hasChildren = subAgents.length > 0 || boundStores.length > 0;

    const roleBorderColor =
      depth === 0
        ? 'border-indigo-900/60 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-sm'
        : agent.role === 'LEVEL_1'
        ? 'border-l-4 border-l-orange-500 border-gray-200 bg-white'
        : agent.role === 'LEVEL_2'
        ? 'border-l-4 border-l-blue-500 border-gray-200 bg-white'
        : agent.role === 'INVESTMENT_AGENT'
        ? 'border-l-4 border-l-rose-500 border-gray-200 bg-white'
        : 'border-l-4 border-l-teal-500 border-gray-200 bg-white';

    return (
      <div key={agent.id} className="relative select-none my-1.5">
        {depth > 0 && (
          <div className="absolute -left-3 top-5 w-2.5 h-4 border-b-2 border-l-2 border-dashed border-gray-300 rounded-bl-lg pointer-events-none" />
        )}

        <div className={`p-3 rounded-2xl border transition-all ${roleBorderColor} shadow-2xs`}>
          <div className="flex items-start justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleNode(agent.id)}
                  className={`p-1 rounded-md transition-colors shrink-0 ${
                    depth === 0
                      ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                  title={isExpanded ? '折叠分支' : '展开分支'}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : (
                <div className={`w-5 h-5 flex items-center justify-center shrink-0 ${depth === 0 ? 'text-slate-400' : 'text-gray-300'}`}>
                  <GitBranch className="w-3.5 h-3.5" />
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                      depth === 0
                        ? 'bg-white/20 text-white'
                        : agent.role === 'LEVEL_1'
                        ? 'bg-orange-50 text-orange-700 border border-orange-200'
                        : agent.role === 'LEVEL_2'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : agent.role === 'INVESTMENT_AGENT'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-teal-50 text-teal-700 border border-teal-200'
                    }`}
                  >
                    {agent.levelName}
                  </span>
                  <span className={`font-bold text-xs truncate ${depth === 0 ? 'text-white' : 'text-gray-900'}`}>
                    {agent.name}
                  </span>
                </div>
              </div>
            </div>

            {isHQ && agent.role !== 'HEADQUARTERS' && (
              <button
                type="button"
                onClick={() => setEditHierarchyTarget(agent)}
                className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded text-[10px] shrink-0 active:scale-95 transition-all"
              >
                编辑层级
              </button>
            )}
          </div>

          <div className={`flex items-center justify-between mt-2 pt-2 border-t text-[10px] ${depth === 0 ? 'border-white/10 text-slate-300' : 'border-gray-100 text-gray-500'}`}>
            <span className="truncate">区域: {agent.region || '全国'}</span>
            <div className="flex items-center gap-2 shrink-0">
              <span>门店: <strong className={depth === 0 ? 'text-amber-400' : 'text-orange-600'}>{agent.storeCount}</strong> 家</span>
              <span>音箱: <strong className={depth === 0 ? 'text-blue-300' : 'text-blue-600'}>{agent.deviceCount}</strong> 台</span>
            </div>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div className="relative pl-3 sm:pl-4 my-1 ml-2.5 sm:ml-3">
            <div className="absolute left-0 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300 pointer-events-none" />
            {boundStores.map(store => renderMobileStoreNode(store))}
            {subAgents.map(child => renderMobileAgentNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex justify-center py-4 px-2 w-full">
      {/* Mobile Frame Container */}
      <div className="w-full max-w-[420px] bg-gray-900 rounded-[44px] p-3 shadow-2xl border-4 border-gray-800 relative">
        {/* Notch / Dynamic Island */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-full z-30" />

        {/* Screen Container */}
        <div className="bg-slate-50 rounded-[36px] overflow-hidden min-h-[740px] max-h-[800px] flex flex-col relative text-xs">
          
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-4 pt-7 pb-3.5 shrink-0 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                    {currentUser.levelName}
                  </span>
                  <span className="text-[10px] text-orange-100 whitespace-nowrap">
                    {currentUser.region || '全国'}
                  </span>
                </div>
                <h3 className="font-black text-base mt-0.5 tracking-tight truncate">{currentUser.name}</h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={simulateOrder}
                  className="px-2.5 py-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                  title="模拟顾客扫码点单触发分账"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>点单模拟</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-[11px] font-bold flex items-center justify-center active:scale-95 transition-all cursor-pointer text-white"
                  title="退出登录"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Body with Clean Scrollable View */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 pb-24">

            {/* ========================================================================= */}
            {/* TAB 1: 工作台 (Home / Dashboard) */}
            {/* ========================================================================= */}
            {activeTab === 'home' && (
              <div className="space-y-3 w-full">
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

                {/* 4 Key Action Launchers (金刚区) */}
                <div className="grid grid-cols-4 gap-1.5 w-full bg-white p-2.5 rounded-2xl border border-gray-200 shadow-2xs">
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

                  <button
                    type="button"
                    onClick={() => onOpenAddAgent()}
                    className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-blue-50 active:scale-95 transition-all text-gray-800"
                  >
                    <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold whitespace-nowrap">开设代理</span>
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
                      银盛
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-blue-950 truncate">央行牌照 · 银盛直清存管</div>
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
            {/* TAB 2: 门店 (Stores Management) */}
            {/* ========================================================================= */}
            {activeTab === 'stores' && (
              <div className="space-y-3 w-full">
                {/* Search & Add Store Bar */}
                <div className="w-full flex items-center gap-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索门店名称/区域..."
                      value={storeSearch}
                      onChange={e => setStoreSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  
                  {/* Add Store Dropdown Menu */}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAddStoreMenuOpen(prev => !prev)}
                      className="px-3 py-2 bg-orange-600 text-white rounded-xl font-bold text-xs flex items-center gap-1 shadow-2xs shrink-0 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>入驻</span>
                      <ChevronDown className="w-3 h-3 opacity-80" />
                    </button>

                    {isAddStoreMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setIsAddStoreMenuOpen(false)}
                        />
                        <div className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 p-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddStoreMenuOpen(false);
                              setIsAddExistingStoreOpen(true);
                            }}
                            className="w-full px-2.5 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2 cursor-pointer text-gray-800"
                          >
                            <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                              <Building2 className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-gray-900 whitespace-nowrap">已有门店添加</div>
                              <div className="text-[10px] text-gray-400 truncate">公海池直接绑定</div>
                            </div>
                          </button>

                          <div className="my-1 border-t border-gray-100" />

                          <button
                            type="button"
                            onClick={() => {
                              setIsAddStoreMenuOpen(false);
                              onOpenAddStore();
                            }}
                            className="w-full px-2.5 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2 cursor-pointer text-gray-800"
                          >
                            <div className="w-6 h-6 rounded-md bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100">
                              <UploadCloud className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-gray-900 whitespace-nowrap">本地上传入驻</div>
                              <div className="text-[10px] text-gray-400 truncate">填资料开通新商户</div>
                            </div>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center justify-between text-xs px-0.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setStoreStatusFilter('ALL')}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        storeStatusFilter === 'ALL' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                      }`}
                    >
                      全部 ({accessibleStores.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoreStatusFilter('ACTIVE')}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        storeStatusFilter === 'ACTIVE' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                      }`}
                    >
                      营业中
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoreStatusFilter('PENDING')}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        storeStatusFilter === 'PENDING' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                      }`}
                    >
                      注销审批中
                    </button>
                  </div>
                </div>

                {/* Store Cards List */}
                <div className="space-y-2.5">
                  {filteredStores.map(store => {
                    const isPending = store.status === 'pending_deletion';
                    return (
                      <div key={store.id} className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 pr-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-gray-900 text-xs truncate max-w-[190px]">{store.storeName}</span>
                              <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-bold shrink-0 whitespace-nowrap">
                                {store.industry || store.category || '餐饮美食'}
                              </span>
                            </div>
                            <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-1 truncate">
                              <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                              <span className="truncate">{store.region}</span>
                            </div>
                          </div>
                          {isPending && (
                            <span className="text-[9px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-bold shrink-0 whitespace-nowrap">
                              注销审批中
                            </span>
                          )}
                        </div>

                        {/* Revenue Strip */}
                        <div className="grid grid-cols-3 gap-1 bg-gray-50 p-2 rounded-xl text-center text-[10px]">
                          <div>
                            <span className="text-gray-400 block whitespace-nowrap">日均流水</span>
                            <strong className="text-gray-900 font-mono whitespace-nowrap">¥{store.dailyAverageGMV}</strong>
                          </div>
                          <div>
                            <span className="text-gray-400 block whitespace-nowrap">月流水</span>
                            <strong className="text-gray-900 font-mono whitespace-nowrap">¥{(store.monthlyGMV / 10000).toFixed(1)}万</strong>
                          </div>
                          <div>
                            <span className="text-gray-400 block whitespace-nowrap">智能设备</span>
                            <strong className="text-blue-600 font-mono whitespace-nowrap">{store.deviceCount} 套</strong>
                          </div>
                        </div>

                        {/* Actions Row */}
                        <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-xs">
                          {store.yinshengStatus === 'PASSED' ? (
                            <button
                              type="button"
                              onClick={() => setOnboardStore(store)}
                              className="text-[10px] text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 font-semibold px-2 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <CreditCard className="w-3 h-3 text-gray-500" />
                              <span>银盛凭证</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setOnboardStore(store)}
                              className="text-[10px] text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 font-bold px-2 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              银盛申请
                            </button>
                          )}

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setSelectedStoreDetail(store)}
                              className="text-[11px] text-gray-700 font-semibold px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer whitespace-nowrap"
                            >
                              详情
                            </button>
                            <button
                              type="button"
                              onClick={() => setSplitConfigStore(store)}
                              className="text-[11px] text-orange-600 font-bold px-2 py-1 bg-orange-50 hover:bg-orange-100 rounded-lg cursor-pointer whitespace-nowrap"
                            >
                              分润设置
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => setDeleteModalState({ isOpen: true, store })}
                              className="text-[11px] text-red-500 font-bold px-2 py-1 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-40 whitespace-nowrap"
                            >
                              解绑
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 3: 渠道架构与团队 (Hierarchy & Sub-Operators) */}
            {/* ========================================================================= */}
            {activeTab === 'team' && (
              <div className="space-y-3 w-full">
                {/* Search Bar & Add Agent */}
                <div className="w-full flex items-center gap-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索代理商/区域/电话/门店..."
                      value={teamSearch}
                      onChange={e => setTeamSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenAddAgent()}
                    className="px-3 py-2 bg-orange-600 text-white rounded-xl font-bold text-xs flex items-center gap-1 shadow-2xs shrink-0 active:scale-95 transition-all whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>开设</span>
                  </button>
                </div>

                {/* Sub Tab Switcher: Hierarchy Tree vs Sub-Operators */}
                <div className="w-full grid grid-cols-2 gap-1 bg-gray-200/80 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setTeamSubTab('tree')}
                    className={`py-1.5 rounded-lg text-center transition-all ${
                      teamSubTab === 'tree' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    树状架构图
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeamSubTab('operators')}
                    className={`py-1.5 rounded-lg text-center transition-all ${
                      teamSubTab === 'operators' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    机构子账号 ({currentSubOperators.length})
                  </button>
                </div>

                {/* Mode 1: Hierarchy Tree View */}
                {teamSubTab === 'tree' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1 text-[11px] text-gray-500">
                      <span>
                        共计 <strong>{accounts.filter(a => a.accountType !== 'SUB_OPERATOR').length}</strong> 家代理 · <strong>{stores.length}</strong> 家门店
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={expandAll}
                          className="text-orange-600 hover:text-orange-700 font-bold active:scale-95 whitespace-nowrap"
                        >
                          全部展开
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          type="button"
                          onClick={collapseAll}
                          className="text-gray-500 hover:text-gray-700 active:scale-95 whitespace-nowrap"
                        >
                          全部折叠
                        </button>
                      </div>
                    </div>

                    {rootAccounts.filter(r => matchesSearch(r)).map(root => renderMobileAgentNode(root, 0))}
                  </div>
                )}

                {/* Mode 2: Sub-Operators Management */}
                {teamSubTab === 'operators' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] text-gray-500">
                        当前机构专属员工与核算专员
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAddOperatorOpen(true)}
                        className="px-2.5 py-1 bg-orange-50 border border-orange-200 text-orange-700 font-bold rounded-lg text-[11px] flex items-center gap-1 active:scale-95 whitespace-nowrap"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>新增子账号</span>
                      </button>
                    </div>

                    {currentSubOperators.length === 0 ? (
                      <div className="bg-white rounded-2xl p-6 text-center border border-gray-200 text-gray-400 space-y-2">
                        <UserCheck className="w-8 h-8 mx-auto text-gray-300" />
                        <div className="text-xs font-bold text-gray-600">暂无开通的机构子账号</div>
                        <p className="text-[10px] text-gray-400">点击上方按钮可为员工开通专属登录账号</p>
                      </div>
                    ) : (
                      currentSubOperators.map(op => (
                        <div key={op.id} className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                                {op.name.slice(0, 1)}
                              </div>
                              <div>
                                <div className="font-bold text-gray-900 text-xs">{op.name}</div>
                                <div className="text-[10px] text-gray-400 font-mono">{op.phone}</div>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[10px] font-bold">
                              {op.operatorRoleName || '财务专员'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                            <span className="text-[10px] text-gray-500 font-mono">
                              账号: {op.username || op.phone}
                            </span>
                            <button
                              type="button"
                              onClick={() => setAccountPermissionTarget(op)}
                              className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded text-[10px] active:scale-95 transition-all whitespace-nowrap"
                            >
                              管理权限/凭据
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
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
                      银盛直清存管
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
                    <DollarSign className="w-4 h-4" />
                    <span>申请收益提现</span>
                  </button>
                </div>

                {/* Dynamic Split Rules Range Card (从小到大的区间值) */}
                <div className="w-full bg-orange-50/70 p-3 rounded-2xl border border-orange-200/80 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-orange-950 flex items-center gap-1">当前执行分润与费率规则</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-orange-200/80 text-orange-900 border border-orange-300">
                      动态区间
                    </span>
                  </div>
                  <div className="text-xs font-black text-orange-700 flex items-center gap-1.5 flex-wrap">
                    <span>到店¥{splitRuleRange.dineInMin.toFixed(2)} ~ ¥{splitRuleRange.dineInMax.toFixed(2)}</span>
                    <span className="text-orange-300 font-light">·</span>
                    <span>外卖¥{splitRuleRange.takeawayMin.toFixed(2)} ~ ¥{splitRuleRange.takeawayMax.toFixed(2)}</span>
                    <span className="text-orange-300 font-light">·</span>
                    <span>收银{splitRuleRange.cashierMin}% ~ {splitRuleRange.cashierMax}%</span>
                  </div>
                  <div className="text-[10px] text-orange-700/80 flex items-center justify-between pt-1 border-t border-orange-200/40">
                    <span className="truncate">所辖 {splitRuleRange.count} 家商户多维设定 · 区间聚合</span>
                    <button
                      type="button"
                      onClick={() => setIsMobileExportOpen(true)}
                      className="text-orange-700 hover:text-orange-900 font-bold flex items-center gap-0.5 shrink-0 underline cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>自选日期导出Excel</span>
                    </button>
                  </div>
                </div>

                {/* Filter and Search Bar for Settlement Records */}
                <div className="w-full space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="搜索支付号/门店名称..."
                      value={settlementSearch}
                      onChange={e => setSettlementSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs px-0.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSettlementChannelFilter('ALL')}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          settlementChannelFilter === 'ALL' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                        }`}
                      >
                        全部 ({splitOrders.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettlementChannelFilter('YINSHENG')}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          settlementChannelFilter === 'YINSHENG' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                        }`}
                      >
                        银盛已分账
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettlementChannelFilter('PINJIULE')}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          settlementChannelFilter === 'PINJIULE' ? 'bg-orange-600 text-white' : 'bg-gray-200/80 text-gray-700'
                        }`}
                      >
                        拼就乐已分账
                      </button>
                    </div>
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
                        className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5 hover:border-orange-200 transition-colors"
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
                            {order.splitChannel === '拼就乐已分账' ? '拼就乐已分账' : '银盛已分账'}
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
                                    <span className="text-[10px] text-orange-600 font-bold block whitespace-nowrap">
                                      平台毛收入
                                    </span>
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

                        {/* Subordinate Split Breakdown Chain (All Neutral Gray) */}
                        <div className="p-2 bg-gray-50/50 rounded-lg text-[10px] text-gray-500 flex items-center justify-between overflow-x-auto whitespace-nowrap gap-2">
                          {isHQ ? (
                            <>
                              <span>一级: ¥{order.level1Amount.toFixed(2)}</span>
                              <span>·</span>
                              <span>二级: ¥{order.level2Amount.toFixed(2)}</span>
                              <span>·</span>
                              <span>招商: ¥{order.partnerAmount.toFixed(2)}</span>
                              <span>·</span>
                              <span>门店: ¥{order.storePayoutAmount.toFixed(2)}</span>
                            </>
                          ) : (
                            <>
                              {currentUser.role === 'LEVEL_1' && (
                                <>
                                  <span>二级: ¥{order.level2Amount.toFixed(2)}</span>
                                  <span>·</span>
                                </>
                              )}
                              {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                                <>
                                  <span>招商: ¥{order.partnerAmount.toFixed(2)}</span>
                                  <span>·</span>
                                </>
                              )}
                              <span>终端门店: ¥{order.storePayoutAmount.toFixed(2)}</span>
                            </>
                          )}
                        </div>

                        {/* Card Footer: Detail Button to Open Holographic Route */}
                        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                          <span className="text-[10px] text-gray-400">
                            银盛监管专线清分
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenHolographic(order)}
                            className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg text-xs flex items-center gap-1 active:scale-95 transition-all whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5 text-gray-500" />
                            <span>账单详情</span>
                          </button>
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
                {/* 4-Tab Segmented Controller */}
                <div className="w-full grid grid-cols-4 gap-1 bg-gray-200/80 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setManageSubTab('policy')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap ${
                      manageSubTab === 'policy' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    招募方案
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageSubTab('levels')}
                    className={`py-1.5 rounded-lg text-center transition-all whitespace-nowrap ${
                      manageSubTab === 'levels' ? 'bg-white text-orange-600 shadow-2xs font-bold' : 'text-gray-600'
                    }`}
                  >
                    职级考核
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
                              { key: 'LEVEL_1', label: '一级城市总代' },
                              { key: 'LEVEL_2', label: '二级区域服务商' },
                              { key: 'INVESTMENT_AGENT', label: '金牌拓店代理' },
                              { key: 'PARTNER', label: '渠道合作伙伴' },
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
                            一级城市合伙人享有地级市全域代理权，享GMV提成1.8%~2.5%；二级区域服务商深耕区县，享GMV提成0.6%~1.0%；专业拓店合伙人享受高额一次性开店分润。
                          </p>
                        </div>

                        <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
                          <div className="font-bold text-gray-900">免押硬件调配政策标准</div>
                          <div className="text-[11px] text-gray-600 space-y-1.5 pt-1">
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>城市合伙人 (一级代理)</span>
                              <strong className="text-orange-600 font-mono">首期免押调配 500 套</strong>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>区域服务商 (二级代理)</span>
                              <strong className="text-blue-600 font-mono">首期免押调配 200 套</strong>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded-xl">
                              <span>招商代理 (专业拓店)</span>
                              <strong className="text-rose-600 font-mono">首期免押调配 50 套</strong>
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

                {/* Sub Tab 2: 职级考核 (Level Settings & Rules) */}
                {manageSubTab === 'levels' && (
                  <div className="space-y-2.5">
                    <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                          <Sliders className="w-4 h-4 text-orange-600 shrink-0" />
                          <span>代理商层级分润基准规则</span>
                        </div>
                        {isHQ && (
                          <span className="text-[10px] text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded font-bold">
                            平台管理员可调
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500">
                        系统预置各级渠道拓展分润比例，保障上下级利益链条清晰稳健。
                      </p>
                    </div>

                    {levelConfigs.map(cfg => (
                      <div key={cfg.role} className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-xs text-gray-900">{cfg.title}</div>
                          <span className="font-mono text-orange-600 font-bold text-xs">
                            到店抽奖: ¥{cfg.dineInVal.toFixed(2)}/单
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500 leading-relaxed">
                          {cfg.desc}
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[10px] text-gray-400">
                          <span>免押音箱配额: {cfg.hardwareQuota}</span>
                          <span>可开下级: {cfg.canAddAgents ? '支持' : '不可'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Sub Tab 3: 平台审核 (Platform Audit Flow) */}
                {manageSubTab === 'audit' && (
                  <div className="space-y-2.5">
                    <div className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>合规审核与解绑审批流</span>
                        </div>
                        <span className="text-[10px] text-gray-500">
                          共 {unifiedAudits.length} 项记录
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500">
                        对商户解绑注销、大额分润核验以及银盛存管进件实行实时审批。
                      </p>
                    </div>

                    {unifiedAudits.map(item => (
                      <div key={item.id} className="w-full bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-gray-900 text-xs">{item.title}</div>
                            <div className="text-[10px] text-gray-400 font-mono mt-0.5">{item.createdAt}</div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 whitespace-nowrap ${
                              item.status === 'pending'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : item.status === 'approved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-600 border border-red-200'
                            }`}
                          >
                            {item.status === 'pending' ? '待审批' : item.status === 'approved' ? '已通过' : '已驳回'}
                          </span>
                        </div>

                        <div className="p-2 bg-gray-50 rounded-xl text-[11px] text-gray-600 space-y-1">
                          <div>申请主体: <strong className="text-gray-800">{item.applicantName}</strong></div>
                          <div>申请事项: {item.targetDetail}</div>
                        </div>

                        {/* Interactive Approval Buttons for Pending Items */}
                        {item.status === 'pending' && (
                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                            <button
                              type="button"
                              onClick={() => auditUnifiedItem(item.id, false, '经审核不符合平台资质准则')}
                              className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg text-xs active:scale-95 transition-all whitespace-nowrap"
                            >
                              驳回
                            </button>
                            <button
                              type="button"
                              onClick={() => auditUnifiedItem(item.id, true, '资质审核通过，准予核准执行')}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs active:scale-95 transition-all whitespace-nowrap shadow-2xs"
                            >
                              通过审批
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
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

          {/* Bottom Navigation Bar - Standard Mobile 5 Tabs */}
          <div className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 py-2 flex items-center justify-around z-20">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                activeTab === 'home' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>工作台</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stores')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                activeTab === 'stores' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>门店</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('team')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                activeTab === 'team' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <GitBranch className="w-4 h-4" />
              <span>渠道</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settlement')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                activeTab === 'settlement' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>结算</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold cursor-pointer transition-colors relative ${
                activeTab === 'manage' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>管理</span>
              {pendingAuditsCount > 0 && (
                <span className="absolute -top-0.5 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white"></span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Global Modals for Mobile View */}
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
      {/* Holographic Route Drawer (Full detail view on mobile) */}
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
  );
};
