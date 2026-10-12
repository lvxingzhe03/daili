import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { HolographicSplitRouteDrawer } from './HolographicSplitRouteDrawer';
import { ExportSettlementModal } from '../modals/ExportSettlementModal';
import { exportSplitOrdersToExcel } from '../../utils/exportExcel';
import { getAccessibleStores } from '../../utils/permissionUtils';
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
  Sparkles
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

  // Auto-dismiss export notification
  useEffect(() => {
    if (exportNotice) {
      const timer = setTimeout(() => setExportNotice(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [exportNotice]);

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

  // Requirement 2: Search & Date Filtering Logic
  const filteredOrders = useMemo(() => {
    return displayedOrders.filter(order => {
      // 1. Fuzzy search keyword by order payment number or store name
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchNo = order.orderNo.toLowerCase().includes(q);
        const matchStore = order.storeName.toLowerCase().includes(q);
        if (!matchNo && !matchStore) return false;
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

      return true;
    });
  }, [displayedOrders, searchQuery, splitChannelFilter, startDate, endDate]);

  // Filtered Totals
  const filteredTotalGMV = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + o.orderAmount, 0);
  }, [filteredOrders]);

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
            <span className="text-[10px] text-gray-400 mt-0.5 block">银盛特约商户结算已打款</span>
          </div>
          <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100">
            <UiTooltip content="旗下所有入驻门店在当前自然月内产生的到店、外卖及收银机业务加权分润收益总额">
              <span className="text-xs text-blue-900 font-medium">本月分润收益</span>
            </UiTooltip>
            <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">
              ¥{(isHQ ? currentUser.monthGMV * 0.05 : currentUser.monthGMV * (currentUser.commissionRate || 0.018)).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[10px] text-gray-400 mt-0.5 block">堂食桌贴抽奖 + 外卖抽奖 + 收银机业务综合分润</span>
          </div>

          {/* Metric Card 3: Dynamic Split Rules Range / Platform Execution Rules */}
          <div className="p-3.5 bg-orange-50/60 rounded-xl border border-orange-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <UiTooltip content="当前代理商身份所享有的到店抽奖保底结算、外卖抽奖份数保底结算及收银机扣点溢价分成比例规则">
                  <span className="text-xs text-orange-950 font-bold">
                    {isHQ
                      ? '平台统筹分润与费率规则'
                      : '当前执行分润与费率规则'}
                  </span>
                </UiTooltip>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-orange-200/80 text-orange-900 border border-orange-300">
                  {isHQ ? '平台统一机制' : '动态区间'}
                </span>
              </div>
              {isHQ ? (
                <div className="text-xs sm:text-sm font-black text-orange-700 mt-1 flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-lg bg-orange-100/80 border border-orange-200 text-orange-900 font-extrabold text-[11px] sm:text-xs">
                    到店保底价结算
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-orange-100/80 border border-orange-200 text-orange-900 font-extrabold text-[11px] sm:text-xs">
                    外卖保底价结算
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-orange-100/80 border border-orange-200 text-orange-900 font-extrabold text-[11px] sm:text-xs">
                    收银机扣点溢价
                  </span>
                </div>
              ) : (
                <div className="text-sm sm:text-base font-black text-orange-700 mt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span>
                    到店{splitRuleRange.dineInMin === splitRuleRange.dineInMax
                      ? `¥${splitRuleRange.dineInMin.toFixed(2)}`
                      : `¥${splitRuleRange.dineInMin.toFixed(2)} ~ ¥${splitRuleRange.dineInMax.toFixed(2)}`}
                  </span>
                  <span className="text-orange-300 font-light">·</span>
                  <span>
                    外卖{splitRuleRange.takeawayMin === splitRuleRange.takeawayMax
                      ? `¥${splitRuleRange.takeawayMin.toFixed(2)}`
                      : `¥${splitRuleRange.takeawayMin.toFixed(2)} ~ ¥${splitRuleRange.takeawayMax.toFixed(2)}`}
                  </span>
                  <span className="text-orange-300 font-light">·</span>
                  <span>
                    收银{splitRuleRange.cashierMin === splitRuleRange.cashierMax
                      ? `${splitRuleRange.cashierMin}%`
                      : `${splitRuleRange.cashierMin}% ~ ${splitRuleRange.cashierMax}%`}
                  </span>
                </div>
              )}
            </div>
            <div className="text-[10px] text-orange-700/80 mt-1 flex items-center justify-between gap-1 pt-1 border-t border-orange-200/40">
              <span className="truncate">
                {isHQ ? '全网商户执行规则：到店保底价 · 外卖保底价 · 收银扣点溢价' : `所辖 ${splitRuleRange.count} 家商户多维设定 · 从小到大区间聚合`}
              </span>
              <span className="font-semibold text-orange-800 shrink-0">银盛分账协议</span>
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
                    及下属一级代理商、二级代理商、普通代理、个人创业者的全链路拆账 · 点击行可查看资金分账全息路由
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
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Fuzzy Search Bar (支付号 / 门店名称) */}
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="输入支付号(流水单号)或就餐门店名称模糊查询..."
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

              {/* Date Presets Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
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
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      datePreset === p.id
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}

                {/* Reset Filters */}
                {(searchQuery || datePreset !== 'ALL' || startDate || endDate || splitChannelFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-2.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                    title="重置所有查询与日期筛选"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>重置</span>
                  </button>
                )}
              </div>
            </div>

            {/* Custom Date Pickers & Channel Filters Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="text-gray-500 font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-orange-600" />
                  <span>日期区间:</span>
                </span>
                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-gray-200 shadow-2xs">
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

              {/* Channel Filter & Export Action */}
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
                当前层级分润所得: <strong className="text-orange-600 font-mono font-bold">¥{filteredTotalMySplit.toFixed(2)}</strong>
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
            <table className="w-full text-left text-xs">
              <thead>
                {isHQ ? (
                  /* Headquarters Full Table Header: All neutral gray except 平台毛收入 in orange */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold">
                    <th className="py-3 px-4 whitespace-nowrap">支付号/分账时间</th>
                    <th className="py-3 px-3 whitespace-nowrap">就餐门店</th>
                    <th className="py-3 px-3 whitespace-nowrap">订单总额 (GMV)</th>
                    <th className="py-3 px-3 text-orange-600 font-bold bg-orange-50/70 border-x border-orange-100 whitespace-nowrap">
                      <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE} position="bottom">
                        <span>平台毛收入</span>
                      </UiTooltip>
                    </th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">一级代理 (城市代理商)</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">二级代理 (区域代理商)</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">普通代理 (专业拓店合伙人)</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">个人创业者 (BD)</th>
                    <th className="py-3 px-4 text-gray-500 font-semibold whitespace-nowrap">终端门店</th>
                    <th className="py-3 px-3 whitespace-nowrap">结算状态</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">操作</th>
                  </tr>
                ) : (
                  /* Non-Headquarters Role-Specific Table Header with Subordinate Chain in neutral gray & Current Level in orange */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold">
                    <th className="py-3 px-4 whitespace-nowrap">支付号/分账时间</th>
                    <th className="py-3 px-3 whitespace-nowrap">就餐餐饮门店</th>
                    <th className="py-3 px-3 whitespace-nowrap">订单总额 (GMV)</th>
                    <th className="py-3 px-4 bg-orange-100/70 text-orange-950 font-bold border-x border-orange-200 whitespace-nowrap">
                      当前层级{currentUser.levelName}
                    </th>

                    {/* 下级各层级代理分账金额 (统一为灰色) */}
                    {currentUser.role === 'LEVEL_1' && (
                      <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">
                        二级代理 (区域代理商)
                      </th>
                    )}
                    {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                      <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">
                        普通代理 (专业拓店合伙人)
                      </th>
                    )}
                    {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                      <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">
                        个人创业者 (BD)
                      </th>
                    )}

                    {/* 终端门店分账金额 (统一为灰色) */}
                    <th className="py-3 px-4 text-gray-500 font-semibold whitespace-nowrap">
                      终端门店
                    </th>

                    <th className="py-3 px-3 whitespace-nowrap">业务分润来源</th>
                    <th className="py-3 px-4 whitespace-nowrap">结算状态</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={isHQ ? 11 : 8} className="py-14 text-center text-gray-400">
                      <div className="flex flex-col items-center justify-center space-y-2.5">
                        <Search className="w-9 h-9 text-gray-300" />
                        <div className="text-xs font-bold text-gray-700">未找到符合条件的分账订单明细</div>
                        <p className="text-[11px] text-gray-400 max-w-sm">
                          请尝试更换搜索支付号、门店名称或选择更宽泛的结算日期范围
                        </p>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-1 px-3.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold rounded-xl text-xs border border-orange-200 transition-all cursor-pointer"
                        >
                          重置搜索与日期条件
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
                          /* Headquarters Row: Only 平台毛收入 in orange, all others gray */
                          <>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-mono font-medium text-gray-700 block">
                                {order.orderNo}
                              </span>
                              <span className="text-[10px] text-gray-400 font-mono block" title={`分账结算时间: ${order.splitTime || order.createdAt}`}>
                                {order.splitTime || order.createdAt}
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className="font-medium text-gray-700 block truncate max-w-[150px]" title={order.storeName}>
                                {order.storeName}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 font-mono text-gray-600 font-medium whitespace-nowrap">
                              ¥{order.orderAmount.toFixed(2)}
                            </td>
                            {/* 平台毛收入 = “订单金额” 减去 “拨付：终端门店应结货款”，再减去 “代理分账总额”，再剔除 “商家平台入驻费” */}
                            {(() => {
                              const channelFee = order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
                              const totalAgentSplit = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelFee).toFixed(2);
                              const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
                              const platformGrossRevenue = Math.max(0, +(order.orderAmount - order.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
                              return (
                                <td className="py-3.5 px-3 bg-orange-50/40 border-x border-orange-100 whitespace-nowrap">
                                  <div className="font-mono text-orange-600 font-black text-sm">
                                    ¥{platformGrossRevenue.toFixed(2)}
                                  </div>
                                </td>
                              );
                            })()}
                            {/* 一级代理 (城市代理商) - 灰色 */}
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.level1Amount.toFixed(2)}
                            </td>
                            {/* 二级代理 (区域代理商) - 灰色 */}
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.level2Amount.toFixed(2)}
                            </td>
                            {/* 普通代理 (专业拓店合伙人) - 灰色 */}
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.partnerAmount.toFixed(2)}
                            </td>
                            {/* 个人创业者 (BD) - 灰色 */}
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                            </td>
                            {/* 终端门店 - 灰色 */}
                            <td className="py-3.5 px-4 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.storePayoutAmount.toFixed(2)}
                            </td>
                            {/* 结算状态 - 灰色 */}
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                {order.splitChannel === '拼就乐已分账' ? '拼就乐已分账' : '银盛已分账'}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenHolographicRoute(order);
                                }}
                                className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 rounded-lg text-xs font-medium border border-gray-200 transition-all inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                                title="查看账单详情"
                              >
                                <Eye className="w-3.5 h-3.5 text-gray-500" />
                                <span>账单详情</span>
                              </button>
                            </td>
                          </>
                        ) : (
                          /* Non-Headquarters Role Row: Current Role in orange, subordinate layers in neutral gray */
                          <>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-mono font-medium text-gray-700 block">{order.orderNo}</span>
                              <span className="text-[10px] text-gray-400 font-mono block" title={`分账结算时间: ${order.splitTime || order.createdAt}`}>
                                {order.splitTime || order.createdAt}
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className="font-medium text-gray-700 block truncate max-w-[150px]" title={order.storeName}>
                                {order.storeName}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.orderAmount.toFixed(2)}
                            </td>

                            {/* 当前层级分账所得 - 橘色高亮 */}
                            <td className="py-3.5 px-4 bg-orange-50/50 border-x border-orange-200 whitespace-nowrap">
                              <div className="font-mono font-black text-sm text-orange-600">
                                +¥{currentSplitVal.toFixed(2)}
                              </div>
                              <span className="text-[10px] text-orange-700/80">
                                {currentUser.role === 'LEVEL_1'
                                  ? '城市合伙分成'
                                  : currentUser.role === 'LEVEL_2'
                                  ? '区域服务分成'
                                  : currentUser.role === 'INVESTMENT_AGENT'
                                  ? '拓店合伙分成'
                                  : '渠道BD合作分成'}
                              </span>
                            </td>

                            {/* 下级各层级代理分账金额 (全部统一为灰色) */}
                            {currentUser.role === 'LEVEL_1' && (
                              <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                                ¥{order.level2Amount.toFixed(2)}
                              </td>
                            )}

                            {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                              <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                                ¥{order.partnerAmount.toFixed(2)}
                              </td>
                            )}

                            {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                              <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                                ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                              </td>
                            )}

                            {/* 终端门店分账金额 - 全部统一为灰色 */}
                            <td className="py-3.5 px-4 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.storePayoutAmount.toFixed(2)}
                            </td>

                            {/* 业务分润来源 - 灰色 */}
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                {splitSourceDesc}
                              </span>
                            </td>

                            {/* 结算状态 - 灰色 */}
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                {order.splitChannel === '拼就乐已分账' ? '拼就乐已分账' : '银盛已分账'}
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
