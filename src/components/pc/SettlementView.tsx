import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { HolographicSplitRouteDrawer } from './HolographicSplitRouteDrawer';
import { ExportSettlementModal } from '../modals/ExportSettlementModal';
import { exportSplitOrdersToExcel } from '../../utils/exportExcel';
import { getAccessibleStores, formatAgentId } from '../../utils/permissionUtils';
import { UserAccount, SplitOrderRecord } from '../../types';
import { Tooltip as UiTooltip, TOOLTIP_TEXTS } from '../common/Tooltip';
import {
  Wallet,
  DollarSign,
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  Download,
  Filter,
  CheckCircle2,
  Clock,
  Zap,
  Building2,
  Percent,
  ShieldCheck,
  HelpCircle,
  Receipt,
  Eye,
  Route,
  Search,
  Calendar,
  X,
  FileSpreadsheet,
  RotateCcw,
  Sparkles,
  Users,
  User,
  ChevronDown,
  Check
} from 'lucide-react';

interface SettlementViewProps {
  onOpenWithdraw: () => void;
}

export const SettlementView: React.FC<SettlementViewProps> = ({ onOpenWithdraw }) => {
  const { currentUser, splitOrders, withdrawals, simulateOrder, stores, accounts } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'withdrawals'>('orders');
  const [selectedHolographicOrder, setSelectedHolographicOrder] = useState<typeof splitOrders[0] | null>(null);
  const [isHolographicDrawerOpen, setIsHolographicDrawerOpen] = useState(false);

  // Export Modal & Toast Notification
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Search & Date Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [datePreset, setDatePreset] = useState<'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH' | 'CUSTOM'>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [splitChannelFilter, setSplitChannelFilter] = useState<'ALL' | 'YINSHENG' | 'PINJIULE'>('ALL');

  // Agent Hierarchy & Searchable Dropdown State
  const [selectedTier, setSelectedTier] = useState<string>('ALL');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [isAgentDropdownOpen, setIsAgentDropdownOpen] = useState(false);
  const [agentSearchKeyword, setAgentSearchKeyword] = useState('');
  const agentDropdownRef = useRef<HTMLDivElement>(null);

  // Auto-dismiss export notification
  useEffect(() => {
    if (exportNotice) {
      const timer = setTimeout(() => setExportNotice(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [exportNotice]);

  // Click outside to close agent dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (agentDropdownRef.current && !agentDropdownRef.current.contains(event.target as Node)) {
        setIsAgentDropdownOpen(false);
      }
    };
    if (isAgentDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isAgentDropdownOpen]);

  const handleOpenHolographicRoute = (order: typeof splitOrders[0]) => {
    setSelectedHolographicOrder(order);
    setIsHolographicDrawerOpen(true);
  };

  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Get current role's split amount for an order
  const getCurrentRoleSplitAmount = (order: typeof splitOrders[0]) => {
    switch (currentUser.role) {
      case 'LEVEL_1':
        return order.level1Amount;
      case 'LEVEL_2':
        return order.level2Amount;
      case 'INVESTMENT_AGENT':
        return order.partnerAmount;
      case 'PARTNER':
        return order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
      default: {
        const channelFee = order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
        const totalAgentSplit = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelFee).toFixed(2);
        const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
        return Math.max(0, +(order.orderAmount - order.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
      }
    }
  };

  // Get current role split type tag/desc
  const getCurrentRoleSplitDesc = (order: typeof splitOrders[0]) => {
    if (order.id.endsWith('1') || order.id.endsWith('4') || order.id.endsWith('7')) {
      return '到店抽奖固定分润';
    } else if (order.id.endsWith('2') || order.id.endsWith('5') || order.id.endsWith('8')) {
      return '外卖抽奖份数分润';
    } else {
      return '智能收银机溢价分成';
    }
  };

  // Accessible stores under current agent hierarchy
  const userStores = useMemo(() => {
    return getAccessibleStores(currentUser, stores, accounts);
  }, [currentUser, stores, accounts]);

  // Requirement 1: Dynamic split rule interval range calculation across stores (从小到大的区间值)
  const splitRuleRange = useMemo(() => {
    if (!userStores || userStores.length === 0) {
      const d = currentUser.businessSplitRules?.dineIn.value ?? 1;
      const t = currentUser.businessSplitRules?.takeaway.value ?? 1;
      const c = currentUser.businessSplitRules?.cashier.value ?? 20;
      return {
        count: 0,
        dineInMin: d,
        dineInMax: d,
        takeawayMin: t,
        takeawayMax: t,
        cashierMin: c,
        cashierMax: c,
      };
    }

    const dVals: number[] = [];
    const tVals: number[] = [];
    const cVals: number[] = [];

    userStores.forEach(s => {
      // Check if store has specific beneficiary configuration for current role
      const beneficiary = s.splitBeneficiaries?.find(b => b.role === currentUser.role);
      if (beneficiary) {
        if (typeof beneficiary.dineIn?.value === 'number') dVals.push(beneficiary.dineIn.value);
        if (typeof beneficiary.takeaway?.value === 'number') tVals.push(beneficiary.takeaway.value);
        if (typeof beneficiary.cashier?.value === 'number') cVals.push(beneficiary.cashier.value);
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
      count: userStores.length,
      dineInMin: Math.min(...dList),
      dineInMax: Math.max(...dList),
      takeawayMin: Math.min(...tList),
      takeawayMax: Math.max(...tList),
      cashierMin: Math.min(...cList),
      cashierMax: Math.max(...cList),
    };
  }, [userStores, currentUser]);

  // Today and Yesterday split revenue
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

  // Accessible agents based on current user's role
  const accessibleAgents = useMemo(() => {
    if (currentUser.role === 'HEADQUARTERS') {
      return accounts.filter(a => a.id !== 'usr_hq_admin' && a.accountType !== 'SUB_OPERATOR');
    }
    if (currentUser.role === 'LEVEL_1') {
      const directL2s = accounts.filter(a => a.parentId === currentUser.id && a.accountType !== 'SUB_OPERATOR');
      const directL2Ids = new Set(directL2s.map(a => a.id));
      const subAgents = accounts.filter(a => a.parentId && directL2Ids.has(a.parentId) && a.accountType !== 'SUB_OPERATOR');
      return [currentUser, ...directL2s, ...subAgents];
    }
    if (currentUser.role === 'LEVEL_2') {
      const subAgents = accounts.filter(a => a.parentId === currentUser.id && a.accountType !== 'SUB_OPERATOR');
      return [currentUser, ...subAgents];
    }
    if (currentUser.role === 'INVESTMENT_AGENT') {
      const subAgents = accounts.filter(a => a.parentId === currentUser.id && a.accountType !== 'SUB_OPERATOR');
      return [currentUser, ...subAgents];
    }
    return [currentUser];
  }, [currentUser, accounts]);

  // Available Tier tabs based on current user and accessible agents
  const availableTiers = useMemo(() => {
    const tiers: { key: string; label: string; count: number }[] = [
      { key: 'ALL', label: '全部', count: accessibleAgents.length },
    ];

    const l1List = accessibleAgents.filter(a => a.role === 'LEVEL_1');
    const l2List = accessibleAgents.filter(a => a.role === 'LEVEL_2');
    const invList = accessibleAgents.filter(a => a.role === 'INVESTMENT_AGENT');
    const partnerList = accessibleAgents.filter(a => a.role === 'PARTNER');

    if (l1List.length > 0) tiers.push({ key: 'LEVEL_1', label: '一级代理', count: l1List.length });
    if (l2List.length > 0) tiers.push({ key: 'LEVEL_2', label: '二级代理', count: l2List.length });
    if (invList.length > 0) tiers.push({ key: 'INVESTMENT_AGENT', label: '普通代理', count: invList.length });
    if (partnerList.length > 0) tiers.push({ key: 'PARTNER', label: 'BD', count: partnerList.length });

    return tiers;
  }, [accessibleAgents]);

  // Agents filtered by selected tier and dropdown search keyword
  const dropdownFilteredAgents = useMemo(() => {
    return accessibleAgents.filter(agent => {
      if (selectedTier !== 'ALL' && agent.role !== selectedTier) {
        return false;
      }
      if (agentSearchKeyword.trim()) {
        const q = agentSearchKeyword.trim().toLowerCase();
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
  }, [accessibleAgents, selectedTier, agentSearchKeyword]);

  // Currently selected agent entity
  const selectedAgent = useMemo(() => {
    if (!selectedAgentId) return null;
    return accounts.find(a => a.id === selectedAgentId) || null;
  }, [selectedAgentId, accounts]);

  // Check if an order is associated with a specific agent
  const checkOrderMatchesAgent = (order: SplitOrderRecord, agent: UserAccount): boolean => {
    if (agent.role === 'HEADQUARTERS') return true;

    const store = stores.find(s => s.id === order.storeId);
    if (store) {
      if (agent.role === 'LEVEL_1') {
        if (store.level1AgentId === agent.id) return true;
        if (store.level1AgentName && (store.level1AgentName.includes(agent.name) || agent.name.includes(store.level1AgentName))) return true;
        if (store.splitBeneficiaries?.some(b => b.role === 'LEVEL_1' && (b.accountId === agent.id || b.accountName === agent.name))) return true;
      } else if (agent.role === 'LEVEL_2') {
        if (store.level2AgentId === agent.id) return true;
        if (store.level2AgentName && (store.level2AgentName.includes(agent.name) || agent.name.includes(store.level2AgentName))) return true;
        if (store.splitBeneficiaries?.some(b => b.role === 'LEVEL_2' && (b.accountId === agent.id || b.accountName === agent.name))) return true;
      } else if (agent.role === 'INVESTMENT_AGENT') {
        if (store.partnerId === agent.id) return true;
        if (store.partnerName && (store.partnerName.includes(agent.name) || agent.name.includes(store.partnerName))) return true;
        if (store.splitBeneficiaries?.some(b => (b.role === 'INVESTMENT_AGENT' || b.role === '招商代理') && (b.accountId === agent.id || b.accountName === agent.name))) return true;
      } else if (agent.role === 'PARTNER') {
        if (store.partnerId === agent.id) return true;
        if (store.partnerName && (store.partnerName.includes(agent.name) || agent.name.includes(store.partnerName))) return true;
        if (store.splitBeneficiaries?.some(b => (b.role === 'PARTNER' || b.role === '渠道合作伙伴') && (b.accountId === agent.id || b.accountName === agent.name))) return true;
      }
    }

    const holoAgents = order.holographicDetail?.agentSplitDetails;
    if (holoAgents) {
      if (agent.role === 'LEVEL_1' && holoAgents.agentName && (holoAgents.agentName.includes(agent.name) || agent.name.includes(holoAgents.agentName))) {
        return true;
      }
      if (agent.role === 'LEVEL_2' && holoAgents.secondaryAgentName && (holoAgents.secondaryAgentName.includes(agent.name) || agent.name.includes(holoAgents.secondaryAgentName))) {
        return true;
      }
      if ((agent.role === 'INVESTMENT_AGENT' || agent.role === 'PARTNER') && holoAgents.partnerName && (holoAgents.partnerName.includes(agent.name) || agent.name.includes(holoAgents.partnerName))) {
        return true;
      }
    }

    return false;
  };

  // Get specific agent's split amount for an order
  const getAgentSplitAmount = (order: SplitOrderRecord, agent: UserAccount): number => {
    switch (agent.role) {
      case 'LEVEL_1':
        return order.level1Amount || 0;
      case 'LEVEL_2':
        return order.level2Amount || 0;
      case 'INVESTMENT_AGENT':
        return order.partnerAmount || 0;
      case 'PARTNER':
        return (order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)) || 0;
      case 'HEADQUARTERS': {
        const channelFee = order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
        const totalAgentSplit = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelFee).toFixed(2);
        const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
        return Math.max(0, +(order.orderAmount - order.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
      }
      default:
        return 0;
    }
  };

  // For non-HQ, filter orders where current role has split revenue
  const roleFilteredOrders = splitOrders.filter(order => {
    if (currentUser.role === 'LEVEL_1') return order.level1Amount > 0;
    if (currentUser.role === 'LEVEL_2') return order.level2Amount > 0;
    if (currentUser.role === 'INVESTMENT_AGENT') return order.partnerAmount > 0;
    if (currentUser.role === 'PARTNER') return (order.channelPartnerAmount ?? 0) > 0 || order.partnerAmount > 0;
    return true;
  });

  const displayedOrders = isHQ
    ? splitOrders
    : (roleFilteredOrders.length > 0 ? roleFilteredOrders : splitOrders);

  // Requirement 2: Search & Date & Agent Filtering Logic
  const filteredOrders = useMemo(() => {
    return displayedOrders.filter(order => {
      // 1. Fuzzy search keyword by order payment number, store name, or agent name
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchNo = order.orderNo.toLowerCase().includes(q);
        const matchStore = order.storeName.toLowerCase().includes(q);
        const store = stores.find(s => s.id === order.storeId);
        const matchAgent = !!(
          store?.level1AgentName?.toLowerCase().includes(q) ||
          store?.level2AgentName?.toLowerCase().includes(q) ||
          store?.partnerName?.toLowerCase().includes(q) ||
          order.holographicDetail?.agentSplitDetails?.agentName?.toLowerCase().includes(q) ||
          order.holographicDetail?.agentSplitDetails?.secondaryAgentName?.toLowerCase().includes(q) ||
          order.holographicDetail?.agentSplitDetails?.partnerName?.toLowerCase().includes(q)
        );
        if (!matchNo && !matchStore && !matchAgent) return false;
      }

      // 2. Channel filter
      if (splitChannelFilter === 'YINSHENG' && order.splitChannel !== '银盛已分账') return false;
      if (splitChannelFilter === 'PINJIULE' && order.splitChannel !== '拼就乐已分账') return false;

      // 3. Date range filter
      const orderDateStr = order.splitTime || order.createdAt;
      if (orderDateStr) {
        const orderDate = orderDateStr.split(' ')[0];
        if (startDate && orderDate < startDate) return false;
        if (endDate && orderDate > endDate) return false;
      }

      // 4. Selected Agent filter (用户在下拉菜单中选中某个代理商后，专门搜索该代理商的具体分润数据)
      if (selectedAgent) {
        if (!checkOrderMatchesAgent(order, selectedAgent)) {
          return false;
        }
      } else if (selectedTier !== 'ALL') {
        if (selectedTier === 'LEVEL_1' && order.level1Amount <= 0) return false;
        if (selectedTier === 'LEVEL_2' && order.level2Amount <= 0) return false;
        if (selectedTier === 'INVESTMENT_AGENT' && order.partnerAmount <= 0) return false;
        if (selectedTier === 'PARTNER' && (order.channelPartnerAmount ?? 0) <= 0 && order.partnerAmount <= 0) return false;
      }

      return true;
    });
  }, [displayedOrders, searchQuery, splitChannelFilter, startDate, endDate, selectedAgent, selectedTier, stores]);

  // Filtered Totals
  const filteredTotalGMV = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + o.orderAmount, 0);
  }, [filteredOrders]);

  // Total split amount for currently selected agent across filtered orders
  const selectedAgentTotalSplit = useMemo(() => {
    if (!selectedAgent) return 0;
    return filteredOrders.reduce((sum, o) => sum + getAgentSplitAmount(o, selectedAgent), 0);
  }, [filteredOrders, selectedAgent]);

  const filteredTotalMySplit = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + getCurrentRoleSplitAmount(o), 0);
  }, [filteredOrders, currentUser.role]);

  // Date Preset Selection Handler
  const handleSelectDatePreset = (preset: 'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH' | 'CUSTOM') => {
    setDatePreset(preset);
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const getOffset = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    switch (preset) {
      case 'ALL':
        setStartDate('');
        setEndDate('');
        break;
      case 'TODAY':
        setStartDate(todayStr);
        setEndDate(todayStr);
        break;
      case 'LAST_7_DAYS':
        setStartDate(getOffset(-6));
        setEndDate(todayStr);
        break;
      case 'LAST_30_DAYS':
        setStartDate(getOffset(-29));
        setEndDate(todayStr);
        break;
      case 'THIS_MONTH': {
        const firstDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
        setStartDate(firstDay);
        setEndDate(todayStr);
        break;
      }
      case 'CUSTOM':
        if (!startDate) setStartDate(getOffset(-30));
        if (!endDate) setEndDate(todayStr);
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setDatePreset('ALL');
    setStartDate('');
    setEndDate('');
    setSplitChannelFilter('ALL');
    setSelectedTier('ALL');
    setSelectedAgentId(null);
    setAgentSearchKeyword('');
  };

  // Requirement 3: Quick 1-click Excel export for current filtered records
  const handleQuickExportCurrent = () => {
    if (filteredOrders.length === 0) return;
    try {
      const res = exportSplitOrdersToExcel(filteredOrders, currentUser, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        rangeName: datePreset === 'ALL' ? '全部明细' : (startDate && endDate ? `${startDate}_${endDate}` : undefined)
      });
      setExportNotice(`已成功导出 ${res.count} 笔分账明细到 Excel 报表 (${res.filename})`);
    } catch (e) {
      console.error(e);
    }
  };

  // Withdrawals list: HQ sees all; agents see their own (or all if filtered is empty)
  const displayedWithdrawals = isHQ
    ? withdrawals
    : withdrawals.filter(w => w.userId === currentUser.id).length > 0
    ? withdrawals.filter(w => w.userId === currentUser.id)
    : withdrawals;

  return (
    <div className="space-y-4">
      {/* Toast Notification when Excel Export Succeeds */}
      {exportNotice && (
        <div className="p-3.5 bg-emerald-600 text-white rounded-2xl shadow-lg flex items-center justify-between text-xs font-bold animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{exportNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="text-white/80 hover:text-white ml-3 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Banner with Financial Summary */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-semibold block">
                {isHQ ? '平台全网银盛分账归集与技术服务资金池' : `${currentUser.levelName} · 银盛特约账户可提现余额`}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                银盛资金存管 T+1
              </span>
            </div>
            <div className="text-3xl font-black text-gray-900 font-mono mt-1 flex items-baseline gap-2">
              ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-gray-400 font-sans font-normal">
                (已冻结划拨中: ¥{currentUser.frozenBalance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={simulateOrder}
              className="px-3.5 py-2.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs rounded-xl border border-orange-200 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-600" />
              <span>点单分账模拟</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              title="自由选择日期并导出分账Excel明细"
            >
              <Download className="w-4 h-4" />
              <span>导出Excel账单</span>
            </button>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              <span>申请结算提现</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="p-3.5 bg-gray-50/70 rounded-xl border border-gray-200">
            <UiTooltip content="自代理合作生效起，旗下所有门店订单交易分账累计已结算到账的历史分润收益总金额">
              <span className="text-xs text-gray-500 font-medium">累计历史分润收益总额</span>
            </UiTooltip>
            <div className="text-xl font-bold font-mono text-gray-900 mt-0.5">
              ¥{currentUser.totalIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[10px] text-gray-400 mt-0.5 block">综合账户和拼就乐账户一起结算</span>
          </div>
          <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100">
            <UiTooltip content="旗下所有入驻门店在当前自然月内产生的到店、外卖及收银机业务加权分润收益总额">
              <span className="text-xs text-blue-900 font-medium">本月分润收益</span>
            </UiTooltip>
            <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">
              ¥{(isHQ ? currentUser.monthGMV * 0.05 : currentUser.monthGMV * (currentUser.commissionRate || 0.018)).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[10px] text-gray-400 mt-0.5 block">仅展示本月的分润收益</span>
          </div>

          {/* Metric Card 3: 今日分润收益 与 昨日分润收益 */}
          <div className="p-3.5 bg-orange-50/70 rounded-xl border border-orange-200/90 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <UiTooltip content={TOOLTIP_TEXTS.TODAY_INCOME}>
                  <span className="text-xs text-orange-950 font-bold">今日分润收益</span>
                </UiTooltip>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-orange-200/80 text-orange-900 border border-orange-300">
                  实时结算中
                </span>
              </div>
              <div className="text-xl font-bold font-mono text-orange-700 mt-0.5 flex items-baseline justify-between flex-wrap gap-1">
                <span>
                  ¥{todaySplitIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className={`text-[11px] font-medium font-sans flex items-center gap-0.5 ${growthRate >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {growthRate >= 0 ? `较昨日 +${growthRate}%` : `较昨日 ${growthRate}%`}
                </span>
              </div>
            </div>

            {/* 第二行: 昨日分润收益 */}
            <div className="pt-2 mt-1.5 border-t border-orange-200/60 flex items-center justify-between text-xs">
              <UiTooltip content={TOOLTIP_TEXTS.YESTERDAY_INCOME}>
                <span className="text-[11px] text-orange-900/90 font-medium">昨日分润收益</span>
              </UiTooltip>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-orange-950 text-xs">
                  ¥{yesterdaySplitIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-orange-700/80 font-medium bg-orange-100/80 px-1 py-0.2 rounded">
                  已结转
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'orders'
              ? 'bg-orange-600 text-white shadow-2xs'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {isHQ ? `全网订单多级分账拆账总明细 (${filteredOrders.length})` : `当前层级分账明细 (${filteredOrders.length})`}
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('withdrawals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'withdrawals'
              ? 'bg-orange-600 text-white shadow-2xs'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          收益提现打款记录 ({withdrawals.length})
        </button>
      </div>

      {/* Tab 1: Orders with Search, Date Filter & Export */}
      {activeSubTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          {/* Header Title Bar */}
          <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-gray-900 text-xs flex items-center gap-2">
                <Receipt className="w-4 h-4 text-orange-600" />
                <span>
                  {isHQ
                    ? '平台全网多级分账拆账明细列表 (总部全景视图)'
                    : `【${currentUser.levelName}】分账明细列表 (当前层级及下级代理/终端门店全链明细)`}
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {isHQ ? (
                  <span>
                    包含
                    <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE}>
                      <span className="font-semibold text-gray-700">平台毛收入</span>
                    </UiTooltip>
                    及下属一级代理商、二级代理商、普通代理、BD的全链路拆账 · 点击行可查看资金分账全息路由
                  </span>
                ) : (
                  `展示当前【${currentUser.levelName}】分账所得及所辖下级代理与终端门店的分账金额明细`
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-xs font-bold border border-orange-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>自选日期导出Excel</span>
              </button>
              {isHQ && (
                <span className="text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 font-medium flex items-center gap-1">
                  <Route className="w-3.5 h-3.5 text-blue-600" />
                  点击明细可滑出全息路由
                </span>
              )}
              <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                银盛资金存管 T+1
              </span>
            </div>
          </div>

          {/* Search, Date Filter and Actions Toolbar */}
          <div className="p-4 bg-gray-50/70 border-b border-gray-100 space-y-3">
            {/* Row 1: Fuzzy search & Agent Searchable Dropdown */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              {/* Left group: Search Input + Agent Searchable Dropdown */}
              <div className="flex items-center gap-2 flex-1 max-w-2xl">
                {/* 1. Keyword search (支付号 / 就餐门店 / 代理商) */}
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="输入支付号 / 门店名称 / 代理商名称查询..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* 2. Searchable Agent Combobox Dropdown Menu */}
                <div className="relative shrink-0" ref={agentDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsAgentDropdownOpen(prev => !prev)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                      selectedAgent
                        ? 'bg-orange-50/90 text-orange-950 border-orange-300 ring-2 ring-orange-400/20'
                        : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                    title="点击打开代理商下拉菜单，可搜索并选择代理商查看具体分润所得"
                  >
                    <Users className={`w-3.5 h-3.5 ${selectedAgent ? 'text-orange-600' : 'text-gray-400'}`} />
                    <span className="truncate max-w-[130px] sm:max-w-[160px]">
                      {selectedAgent ? (
                        <span className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.2 rounded text-[10px] bg-orange-600 text-white font-medium">
                            {selectedAgent.role === 'LEVEL_1' ? '一级' : selectedAgent.role === 'LEVEL_2' ? '二级' : selectedAgent.role === 'INVESTMENT_AGENT' ? '普通' : 'BD'}
                          </span>
                          <span>{selectedAgent.name}</span>
                        </span>
                      ) : (
                        '选择代理商'
                      )}
                    </span>
                    {selectedAgent ? (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAgentId(null);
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

                  {/* Dropdown Menu Popup */}
                  {isAgentDropdownOpen && (
                    <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[340px] sm:w-[380px] bg-white rounded-2xl shadow-xl border border-gray-200 z-50 overflow-hidden animate-fadeIn text-xs">
                      {/* Search box inside dropdown */}
                      <div className="p-2.5 bg-gray-50 border-b border-gray-100 space-y-2">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="搜索代理商姓名、P编号、手机号、区域..."
                            value={agentSearchKeyword}
                            onChange={e => setAgentSearchKeyword(e.target.value)}
                            autoFocus
                            className="w-full pl-8 pr-7 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                          {agentSearchKeyword && (
                            <button
                              type="button"
                              onClick={() => setAgentSearchKeyword('')}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {/* Quick Tier Filter Pills inside dropdown */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {availableTiers.map(tier => (
                            <button
                              key={tier.key}
                              type="button"
                              onClick={() => setSelectedTier(tier.key)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                                selectedTier === tier.key
                                  ? 'bg-slate-800 text-white'
                                  : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'
                              }`}
                            >
                              {tier.label} ({tier.count})
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Dropdown Agent Items List */}
                      <div className="max-h-64 sm:max-h-72 overflow-y-auto overflow-x-hidden divide-y divide-gray-100">
                        {/* Option 1: All Agents in this tier */}
                        <div
                          onClick={() => {
                            setSelectedAgentId(null);
                            setIsAgentDropdownOpen(false);
                          }}
                          className={`p-2.5 hover:bg-orange-50/60 cursor-pointer flex items-center justify-between transition-colors ${
                            !selectedAgentId ? 'bg-orange-50/70 font-bold text-orange-900' : 'text-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                              <Users className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-semibold text-xs">
                                全部代理商 (不指定具体代理)
                              </div>
                              <div className="text-[10px] text-gray-400">
                                查看{selectedTier === 'ALL' ? '全部' : availableTiers.find(t => t.key === selectedTier)?.label}下所有分账明细
                              </div>
                            </div>
                          </div>
                          {!selectedAgentId && <Check className="w-4 h-4 text-orange-600" />}
                        </div>

                        {/* List of Agents */}
                        {dropdownFilteredAgents.length === 0 ? (
                          <div className="py-8 text-center text-gray-400 space-y-1">
                            <Search className="w-6 h-6 mx-auto text-gray-300" />
                            <div className="text-xs">该层级下未找到匹配的代理商</div>
                            <div className="text-[10px] text-gray-400">可尝试更换搜索词或切换层级</div>
                          </div>
                        ) : (
                          dropdownFilteredAgents.map(agent => {
                            const isSelected = selectedAgentId === agent.id;
                            const isL1 = agent.role === 'LEVEL_1';
                            const isL2 = agent.role === 'LEVEL_2';
                            const isInv = agent.role === 'INVESTMENT_AGENT';

                            return (
                              <div
                                key={agent.id}
                                onClick={() => {
                                  setSelectedAgentId(agent.id);
                                  setIsAgentDropdownOpen(false);
                                }}
                                className={`p-2.5 hover:bg-orange-50/60 cursor-pointer flex items-center justify-between transition-colors ${
                                  isSelected ? 'bg-orange-50/80 text-orange-950 font-bold' : 'text-gray-700'
                                }`}
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <div className="mt-0.5 shrink-0">
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                        isL1
                                          ? 'bg-orange-50 text-orange-700 border-orange-200'
                                          : isL2
                                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                                          : isInv
                                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                                          : 'bg-purple-50 text-purple-700 border-purple-200'
                                      }`}
                                    >
                                      {agent.role === 'LEVEL_1'
                                        ? '一级总代'
                                        : agent.role === 'LEVEL_2'
                                        ? '二级区域'
                                        : agent.role === 'INVESTMENT_AGENT'
                                        ? '普通代理'
                                        : 'BD'}
                                    </span>
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-bold text-gray-900 truncate">{agent.name}</span>
                                      <span className="text-[10px] font-mono text-gray-400 bg-gray-50 px-1 rounded border border-gray-200">
                                        {formatAgentId(agent.id)}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-2 flex-wrap">
                                      <span>{agent.region || '全国'}</span>
                                      {agent.parentName && <span>· 上级: {agent.parentName.split(' ')[0]}</span>}
                                      {agent.phone && <span>· {agent.phone}</span>}
                                    </div>
                                  </div>
                                </div>

                                {isSelected && (
                                  <Check className="w-4 h-4 text-orange-600 shrink-0 ml-2" />
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Dropdown Footer */}
                      <div className="p-2 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
                        <span>当前层级共 {dropdownFilteredAgents.length} 位代理</span>
                        <span className="text-orange-600 font-medium">选择后可查看具体分润所得</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Reset Filters */}
              {(searchQuery || datePreset !== 'ALL' || startDate || endDate || splitChannelFilter !== 'ALL' || selectedTier !== 'ALL' || selectedAgentId) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-2.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 self-end lg:self-auto"
                  title="重置所有查询、代理商与日期筛选"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置所有筛选</span>
                </button>
              )}
            </div>

            {/* Row 2: Custom Date Pickers, Presets & Channel Filters Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-gray-200/50">
              {/* Date Presets and Pickers */}
              <div className="flex items-center gap-2 flex-wrap text-xs">
                {/* Date Presets Pills */}
                <div className="flex items-center gap-1 flex-wrap">
                  {[
                    { id: 'ALL', label: '全部日期' },
                    { id: 'TODAY', label: '今日' },
                    { id: 'LAST_7_DAYS', label: '近7天' },
                    { id: 'LAST_30_DAYS', label: '近30天' },
                    { id: 'THIS_MONTH', label: '本月' },
                    { id: 'CUSTOM', label: '自定义' },
                  ].map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectDatePreset(p.id as any)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        datePreset === p.id
                          ? 'bg-orange-600 text-white shadow-2xs'
                          : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-xl border border-gray-200 shadow-2xs">
                  <Calendar className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => {
                      setStartDate(e.target.value);
                      setDatePreset('CUSTOM');
                    }}
                    className="bg-transparent text-xs text-gray-700 focus:outline-none font-medium cursor-pointer"
                  />
                  <span className="text-gray-400 font-light">至</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => {
                      setEndDate(e.target.value);
                      setDatePreset('CUSTOM');
                    }}
                    className="bg-transparent text-xs text-gray-700 focus:outline-none font-medium cursor-pointer"
                  />
                </div>
              </div>

              {/* Channel Filter */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-xl border border-gray-200 shadow-2xs text-xs">
                  <button
                    type="button"
                    onClick={() => setSplitChannelFilter('ALL')}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      splitChannelFilter === 'ALL' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    全部分账通道
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitChannelFilter('YINSHENG')}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      splitChannelFilter === 'YINSHENG' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    银盛通道
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitChannelFilter('PINJIULE')}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      splitChannelFilter === 'PINJIULE' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    拼就乐通道
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Prominent Selected Agent Specific Split Summary Card */}
          {selectedAgent && (
            <div className="mx-4 mt-3 p-3.5 bg-gradient-to-r from-orange-50 via-amber-50/60 to-orange-50 rounded-xl border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-fadeIn">
              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap text-xs">
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-orange-600 text-white shadow-2xs flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>{selectedAgent.levelName}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-gray-900 text-xs">{selectedAgent.name}</span>
                  <span className="text-[10px] font-mono text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                    {formatAgentId(selectedAgent.id)}
                  </span>
                </div>
                <span className="text-orange-300 font-light hidden sm:inline">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-700 font-semibold">该代理商分润所得 (实际收益):</span>
                  <strong className="text-orange-600 font-mono text-lg font-black">
                    ¥{selectedAgentTotalSplit.toFixed(2)}
                  </strong>
                </div>
                <span className="text-orange-300 font-light hidden sm:inline">|</span>
                <span className="text-gray-600">
                  关联分账订单: <strong className="text-gray-900 font-mono font-bold">{filteredOrders.length}</strong> 笔
                </span>
                <span className="text-orange-300 font-light hidden sm:inline">|</span>
                <span className="text-gray-600">
                  关联GMV订单流水: <strong className="text-gray-900 font-mono font-bold">¥{filteredTotalGMV.toFixed(2)}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAgentId(null)}
                className="text-xs text-orange-700 hover:text-orange-900 font-bold flex items-center gap-1 cursor-pointer hover:underline self-end sm:self-auto shrink-0 bg-white/90 hover:bg-white px-3 py-1.5 rounded-lg border border-orange-200 transition-colors shadow-2xs"
                title="清除选中的代理商"
              >
                <X className="w-3.5 h-3.5" />
                <span>清除代理商筛选</span>
              </button>
            </div>
          )}

          {/* Results Summary Strip */}
          <div className="px-4 py-2.5 bg-orange-50/50 border-b border-orange-100/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap text-gray-600">
              <span className="font-medium text-gray-700">
                筛选结果: <strong className="text-orange-600 font-mono text-sm">{filteredOrders.length}</strong> 笔订单
              </span>
              <span className="text-gray-300">|</span>
              <span>
                GMV订单流水: <strong className="text-gray-900 font-mono font-bold">¥{filteredTotalGMV.toFixed(2)}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span>
                {selectedAgent ? (
                  <>
                    所选代理商【{selectedAgent.name.split(' ')[0]}】分润所得:{' '}
                    <strong className="text-orange-600 font-mono font-bold text-sm">
                      ¥{selectedAgentTotalSplit.toFixed(2)}
                    </strong>
                  </>
                ) : (
                  <>
                    当前层级分润所得:{' '}
                    <strong className="text-orange-600 font-mono font-bold">
                      ¥{filteredTotalMySplit.toFixed(2)}
                    </strong>
                  </>
                )}
              </span>
            </div>

            {filteredOrders.length > 0 && (
              <button
                type="button"
                onClick={handleQuickExportCurrent}
                className="text-orange-600 hover:text-orange-700 font-bold text-xs flex items-center gap-1 cursor-pointer hover:underline self-end sm:self-auto"
                title="立即将当前筛选结果导出为 Excel 文件"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>快捷导出当前结果 ({filteredOrders.length} 笔)</span>
              </button>
            )}
          </div>

          {/* Table List */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-full">
              <thead>
                {isHQ ? (
                  /* Headquarters Full Table Header: Compact to avoid horizontal scrollbars */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold text-[11px]">
                    <th className="py-2.5 px-3 whitespace-nowrap">支付号/时间</th>
                    <th className="py-2.5 px-2.5 whitespace-nowrap">就餐门店</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">总额(GMV)</th>
                    <th className="py-2.5 px-2.5 text-orange-600 font-bold bg-orange-50/70 border-x border-orange-100 whitespace-nowrap">
                      <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE} position="bottom">
                        <span>平台毛收入</span>
                      </UiTooltip>
                    </th>
                    <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                      selectedAgent?.role === 'LEVEL_1'
                        ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                        : 'text-gray-500 font-semibold'
                    }`}>
                      一级总代
                      {selectedAgent?.role === 'LEVEL_1' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                    </th>
                    <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                      selectedAgent?.role === 'LEVEL_2'
                        ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                        : 'text-gray-500 font-semibold'
                    }`}>
                      二级代理
                      {selectedAgent?.role === 'LEVEL_2' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                    </th>
                    <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                      selectedAgent?.role === 'INVESTMENT_AGENT'
                        ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                        : 'text-gray-500 font-semibold'
                    }`}>
                      普通代理
                      {selectedAgent?.role === 'INVESTMENT_AGENT' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                    </th>
                    <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                      selectedAgent?.role === 'PARTNER'
                        ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                        : 'text-gray-500 font-semibold'
                    }`}>
                      BD
                      {selectedAgent?.role === 'PARTNER' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                    </th>
                    <th className="py-2.5 px-2.5 text-gray-500 font-semibold whitespace-nowrap">终端门店</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">结算状态</th>
                    <th className="py-2.5 px-2 text-center whitespace-nowrap">操作</th>
                  </tr>
                ) : (
                  /* Non-Headquarters Role-Specific Table Header with Subordinate Chain */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold text-[11px]">
                    <th className="py-2.5 px-3 whitespace-nowrap">支付号/时间</th>
                    <th className="py-2.5 px-2.5 whitespace-nowrap">就餐门店</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">总额(GMV)</th>
                    <th className="py-2.5 px-2.5 bg-orange-100/70 text-orange-950 font-bold border-x border-orange-200 whitespace-nowrap">
                      本级所得 ({currentUser.levelName})
                      {selectedAgent?.id === currentUser.id && <span className="ml-1 text-[9px] bg-orange-600 text-white px-1 py-0.2 rounded">已选</span>}
                    </th>

                    {/* 下级各层级代理分账金额 */}
                    {currentUser.role === 'LEVEL_1' && (
                      <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                        selectedAgent?.role === 'LEVEL_2'
                          ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                          : 'text-gray-500 font-semibold'
                      }`}>
                        二级代理
                        {selectedAgent?.role === 'LEVEL_2' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                      </th>
                    )}
                    {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                      <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                        selectedAgent?.role === 'INVESTMENT_AGENT'
                          ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                          : 'text-gray-500 font-semibold'
                      }`}>
                        普通代理
                        {selectedAgent?.role === 'INVESTMENT_AGENT' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                      </th>
                    )}
                    {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                      <th className={`py-2.5 px-2 whitespace-nowrap transition-colors ${
                        selectedAgent?.role === 'PARTNER'
                          ? 'text-orange-600 font-bold bg-orange-50/80 border-x border-orange-200'
                          : 'text-gray-500 font-semibold'
                      }`}>
                        BD
                        {selectedAgent?.role === 'PARTNER' && <span className="ml-1 text-[9px] text-orange-700 bg-orange-100/90 px-1 py-0.2 rounded font-normal">已选</span>}
                      </th>
                    )}

                    {/* 终端门店分账金额 */}
                    <th className="py-2.5 px-2.5 text-gray-500 font-semibold whitespace-nowrap">
                      终端门店
                    </th>

                    <th className="py-2.5 px-2 whitespace-nowrap">业务来源</th>
                    <th className="py-2.5 px-2.5 whitespace-nowrap">结算状态</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={isHQ ? 11 : 8} className="py-12 text-center text-gray-400">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <Search className="w-8 h-8 text-gray-300" />
                        <div className="text-xs font-bold text-gray-700">未找到符合条件的分账订单明细</div>
                        <p className="text-[11px] text-gray-400 max-w-sm">
                          请尝试更换搜索支付号、门店名称、代理商或选择更宽泛的结算日期范围
                        </p>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-1 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold rounded-xl text-xs border border-orange-200 transition-all cursor-pointer"
                        >
                          重置搜索、代理与日期条件
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map(order => {
                    const currentSplitVal = getCurrentRoleSplitAmount(order);
                    const splitSourceDesc = getCurrentRoleSplitDesc(order);

                    return (
                      <tr
                        key={order.id}
                        onClick={() => isHQ && handleOpenHolographicRoute(order)}
                        className={`transition-colors ${
                          isHQ
                            ? 'hover:bg-gray-50 cursor-pointer group'
                            : 'hover:bg-gray-50/80'
                        }`}
                        title={isHQ ? '点击查看该订单资金分账全息路由追踪' : undefined}
                      >
                        {isHQ ? (
                          /* Headquarters Row: Highlight selected agent split cell in orange */
                          <>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <span className="font-mono font-medium text-gray-700 block">
                                {order.orderNo}
                              </span>
                              <span className="text-[10px] text-gray-400 font-mono block" title={`分账结算时间: ${order.splitTime || order.createdAt}`}>
                                {order.splitTime || order.createdAt}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <span className="font-medium text-gray-700 block truncate max-w-[120px]" title={order.storeName}>
                                {order.storeName}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 font-mono text-gray-600 font-medium whitespace-nowrap">
                              ¥{order.orderAmount.toFixed(2)}
                            </td>
                            {/* 平台毛收入 */}
                            {(() => {
                              const channelFee = order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
                              const totalAgentSplit = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelFee).toFixed(2);
                              const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
                              const platformGrossRevenue = Math.max(0, +(order.orderAmount - order.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
                              return (
                                <td className="py-2.5 px-2.5 bg-orange-50/40 border-x border-orange-100 whitespace-nowrap">
                                  <div className="font-mono text-orange-600 font-black text-xs sm:text-sm">
                                    ¥{platformGrossRevenue.toFixed(2)}
                                  </div>
                                </td>
                              );
                            })()}
                            {/* 一级总代 */}
                            <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                              selectedAgent?.role === 'LEVEL_1'
                                ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                : 'text-gray-500 font-medium'
                            }`}>
                              ¥{order.level1Amount.toFixed(2)}
                            </td>
                            {/* 二级代理 */}
                            <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                              selectedAgent?.role === 'LEVEL_2'
                                ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                : 'text-gray-500 font-medium'
                            }`}>
                              ¥{order.level2Amount.toFixed(2)}
                            </td>
                            {/* 普通代理 */}
                            <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                              selectedAgent?.role === 'INVESTMENT_AGENT'
                                ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                : 'text-gray-500 font-medium'
                            }`}>
                              ¥{order.partnerAmount.toFixed(2)}
                            </td>
                            {/* 个人BD */}
                            <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                              selectedAgent?.role === 'PARTNER'
                                ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                : 'text-gray-500 font-medium'
                            }`}>
                              ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                            </td>
                            {/* 终端门店 */}
                            <td className="py-2.5 px-2.5 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.storePayoutAmount.toFixed(2)}
                            </td>
                            {/* 结算状态 */}
                            <td className="py-2.5 px-2 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                {order.splitChannel === '拼就乐已分账' ? '拼就乐分账' : '银盛分账'}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenHolographicRoute(order);
                                }}
                                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 rounded-lg text-xs font-medium border border-gray-200 transition-all inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                                title="查看账单详情"
                              >
                                <Eye className="w-3.5 h-3.5 text-gray-500" />
                                <span>详情</span>
                              </button>
                            </td>
                          </>
                        ) : (
                          /* Non-Headquarters Role Row: Current Role in orange, subordinate layers highlight if selected */
                          <>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <span className="font-mono font-medium text-gray-700 block">{order.orderNo}</span>
                              <span className="text-[10px] text-gray-400 font-mono block" title={`分账结算时间: ${order.splitTime || order.createdAt}`}>
                                {order.splitTime || order.createdAt}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <span className="font-medium text-gray-700 block truncate max-w-[120px]" title={order.storeName}>
                                {order.storeName}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.orderAmount.toFixed(2)}
                            </td>

                            {/* 当前层级分账所得 - 橘色高亮 */}
                            <td className="py-2.5 px-2.5 bg-orange-50/50 border-x border-orange-200 whitespace-nowrap">
                              <div className="font-mono font-black text-xs sm:text-sm text-orange-600">
                                +¥{currentSplitVal.toFixed(2)}
                              </div>
                              <span className="text-[10px] text-orange-700/80">
                                {currentUser.role === 'LEVEL_1'
                                  ? '城市分成'
                                  : currentUser.role === 'LEVEL_2'
                                  ? '区域服务分成'
                                  : currentUser.role === 'INVESTMENT_AGENT'
                                  ? '拓店合伙分成'
                                  : '渠道BD分成'}
                              </span>
                            </td>

                            {/* 下级各层级代理分账金额 (若选中相应下级代理则高亮) */}
                            {currentUser.role === 'LEVEL_1' && (
                              <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                                selectedAgent?.role === 'LEVEL_2'
                                  ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                  : 'text-gray-500 font-medium'
                              }`}>
                                ¥{order.level2Amount.toFixed(2)}
                              </td>
                            )}

                            {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                              <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                                selectedAgent?.role === 'INVESTMENT_AGENT'
                                  ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                  : 'text-gray-500 font-medium'
                              }`}>
                                ¥{order.partnerAmount.toFixed(2)}
                              </td>
                            )}

                            {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                              <td className={`py-2.5 px-2 font-mono whitespace-nowrap ${
                                selectedAgent?.role === 'PARTNER'
                                  ? 'text-orange-600 font-black bg-orange-50/70 border-x border-orange-200'
                                  : 'text-gray-500 font-medium'
                              }`}>
                                ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                              </td>
                            )}

                            {/* 终端门店分账金额 */}
                            <td className="py-2.5 px-2.5 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.storePayoutAmount.toFixed(2)}
                            </td>

                            {/* 业务分润来源 */}
                            <td className="py-2.5 px-2 whitespace-nowrap">
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                {splitSourceDesc}
                              </span>
                            </td>

                            {/* 结算状态 */}
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                {order.splitChannel === '拼就乐已分账' ? '拼就乐分账' : '银盛分账'}
                              </span>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Withdrawals */}
      {activeSubTab === 'withdrawals' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-xs flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-orange-600" />
                <span>提现打款历史记录 (银盛银行卡专线)</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                代理商分账钱包提现申请通过银盛资金存管专户直接打款划转至绑定银行卡
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-xs font-bold border border-orange-200 transition-colors cursor-pointer"
            >
              发起新提现申请
            </button>
          </div>

          {displayedWithdrawals.length === 0 ? (
            <div className="text-center py-12 text-gray-400 space-y-2">
              <Wallet className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-xs">暂无提现申请记录，点击右上角可发起提现</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-gray-500 font-semibold">
                    <th className="py-3 px-4">申请时间 / 流水号</th>
                    {isHQ && <th className="py-3 px-3">提现主体 / 代理商</th>}
                    <th className="py-3 px-3">提现金额</th>
                    <th className="py-3 px-3">收款渠道</th>
                    <th className="py-3 px-3">打款银行卡/账户</th>
                    <th className="py-3 px-4">银盛结算打款状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {displayedWithdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="text-gray-900 font-medium">{w.createdAt}</div>
                        <div className="font-mono text-[10px] text-gray-400">单号: {w.id}</div>
                      </td>
                      {isHQ && (
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-gray-800">{w.userName}</div>
                          <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
                            {w.role === 'LEVEL_1' ? '一级代理商' : w.role === 'LEVEL_2' ? '二级代理商' : '招商/合作伙伴'}
                          </span>
                        </td>
                      )}
                      <td className="py-3.5 px-3 font-mono font-black text-gray-900 text-sm">
                        ¥{w.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="font-medium text-gray-700 bg-gray-50 px-2 py-1 rounded-md border border-gray-200 inline-block text-[11px]">
                          {w.channel}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-gray-600">
                        {w.accountNo}
                      </td>
                      <td className="py-3.5 px-4">
                        {w.status === 'completed' ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1 shadow-2xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            已划拨到账 (银盛清算完成)
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1 shadow-2xs">
                            <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                            银盛T+1处理中 (等待银行划转)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Holographic Split Route Slide-over Drawer (右侧抽屉全息路由模式) */}
      <HolographicSplitRouteDrawer
        isOpen={isHolographicDrawerOpen}
        onClose={() => setIsHolographicDrawerOpen(false)}
        order={selectedHolographicOrder}
      />

      {/* Requirement 3: Export Settlement to Excel Modal (代理商自选日期导出) */}
      <ExportSettlementModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        orders={displayedOrders}
        currentUser={currentUser}
      />
    </div>
  );
};
