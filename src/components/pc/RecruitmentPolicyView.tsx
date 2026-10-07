import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calculator,
  Building,
  Store,
  Sparkles,
  TrendingUp,
  Percent,
  CheckCircle2,
  DollarSign,
  ShieldCheck,
  Utensils,
  Bike,
  Monitor,
  ArrowRight,
  Plus,
  Trash2,
  RotateCcw,
  Info,
  Sliders,
  ChevronDown,
  ChevronUp,
  Check,
  HelpCircle,
  Layers
} from 'lucide-react';

type RoleType = 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER';
type CalcModeType = 'ORDER_FIXED' | 'PORTION_FIXED' | 'PERCENTAGE';
type OrderScopeType = 'LOTTERY_ONLY' | 'LOTTERY_AND_DIRECT';

interface RoleDefaultPolicy {
  label: string;
  shortLabel: string;
  badge: string;
  desc: string;
  dineIn: {
    calcMode: CalcModeType;
    value: number;
    orderScope: OrderScopeType;
    directValue: number;
  };
  takeaway: {
    calcMode: CalcModeType;
    value: number;
    orderScope: OrderScopeType;
    directValue: number;
  };
  cashier: {
    value: number; // %
  };
}

// 统一按照【代理与层级架构】中的标准业务套件与分润规则预设
const ROLE_POLICIES: Record<RoleType, RoleDefaultPolicy> = {
  LEVEL_1: {
    label: '一级代理商 (城市合伙人)',
    shortLabel: '一级城市总代',
    badge: '独家城市运营',
    desc: '拥有地市全域招商拓店与分润特权，享高额保底分润及直购点位',
    dineIn: {
      calcMode: 'ORDER_FIXED',
      value: 1.5,
      orderScope: 'LOTTERY_AND_DIRECT',
      directValue: 8.0,
    },
    takeaway: {
      calcMode: 'PORTION_FIXED',
      value: 1.5,
      orderScope: 'LOTTERY_AND_DIRECT',
      directValue: 6.0,
    },
    cashier: {
      value: 60,
    },
  },
  LEVEL_2: {
    label: '二级代理商 (区域服务商)',
    shortLabel: '二级区域服务商',
    badge: '区县精细运营',
    desc: '深耕区县商圈落地服务，享有区域商户专属保底分润',
    dineIn: {
      calcMode: 'ORDER_FIXED',
      value: 0.8,
      orderScope: 'LOTTERY_ONLY',
      directValue: 5.0,
    },
    takeaway: {
      calcMode: 'PORTION_FIXED',
      value: 0.8,
      orderScope: 'LOTTERY_ONLY',
      directValue: 5.0,
    },
    cashier: {
      value: 40,
    },
  },
  INVESTMENT_AGENT: {
    label: '招商代理 (专业拓店合伙人)',
    shortLabel: '金牌拓店合伙人',
    badge: '新商户开拓',
    desc: '专注优质餐饮商户入驻签约，享持续稳定的单店点位收益',
    dineIn: {
      calcMode: 'ORDER_FIXED',
      value: 0.5,
      orderScope: 'LOTTERY_ONLY',
      directValue: 3.0,
    },
    takeaway: {
      calcMode: 'PORTION_FIXED',
      value: 0.5,
      orderScope: 'LOTTERY_ONLY',
      directValue: 3.0,
    },
    cashier: {
      value: 30,
    },
  },
  PARTNER: {
    label: '合作伙伴 (渠道BD/转介绍)',
    shortLabel: '渠道合作伙伴',
    badge: '转介协同合作',
    desc: '发挥行业人脉与异业资源转介绍商户，长期享轻量化被动分成',
    dineIn: {
      calcMode: 'ORDER_FIXED',
      value: 0.3,
      orderScope: 'LOTTERY_ONLY',
      directValue: 2.0,
    },
    takeaway: {
      calcMode: 'PORTION_FIXED',
      value: 0.3,
      orderScope: 'LOTTERY_ONLY',
      directValue: 2.0,
    },
    cashier: {
      value: 20,
    },
  },
};

export const RecruitmentPolicyView: React.FC = () => {
  const { stores, currentUser } = useApp();

  // 1. Role Selection
  const [roleType, setRoleType] = useState<RoleType>('LEVEL_1');
  const activeRoleConfig = ROLE_POLICIES[roleType];

  // 2. Store Scale Parameter
  const [storeCount, setStoreCount] = useState<number>(30);

  // 3. 到店业务配置 (与门店分润设置规则 1:1 统一)
  const [dineInCalcMode, setDineInCalcMode] = useState<CalcModeType>(activeRoleConfig.dineIn.calcMode);
  const [dineInValue, setDineInValue] = useState<number>(activeRoleConfig.dineIn.value);
  const [dineInOrderScope, setDineInOrderScope] = useState<OrderScopeType>(activeRoleConfig.dineIn.orderScope);
  const [dineInDirectValue, setDineInDirectValue] = useState<number>(activeRoleConfig.dineIn.directValue);

  // 4. 外卖业务配置 (与门店分润设置规则 1:1 统一)
  const [takeawayCalcMode, setTakeawayCalcMode] = useState<CalcModeType>(activeRoleConfig.takeaway.calcMode);
  const [takeawayValue, setTakeawayValue] = useState<number>(activeRoleConfig.takeaway.value);
  const [takeawayOrderScope, setTakeawayOrderScope] = useState<OrderScopeType>(activeRoleConfig.takeaway.orderScope);
  const [takeawayDirectValue, setTakeawayDirectValue] = useState<number>(activeRoleConfig.takeaway.directValue);

  // 5. 收银机业务配置 (与门店分润设置规则 1:1 统一)
  const [cashierRate, setCashierRate] = useState<number>(activeRoleConfig.cashier.value);

  // 门店分润模板载入状态
  const [selectedStoreTemplateId, setSelectedStoreTemplateId] = useState<string>('');
  const [templateNotice, setTemplateNotice] = useState<string | null>(null);

  // 6. 单店日均经营参数基础数据 (支持高级调整)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [dineInDailyOrders, setDineInDailyOrders] = useState<number>(60); // 单店日均堂食抽奖订单量 (单)
  const [dineInPortionsPerOrder, setDineInPortionsPerOrder] = useState<number>(1.5); // 单均抽奖菜品份数 (用于按份数测算)
  const [dineInAvgOrderAmount, setDineInAvgOrderAmount] = useState<number>(68); // 堂食抽奖订单客单价 (用于按比例测算)
  const [dineInDirectDailyGmv, setDineInDirectDailyGmv] = useState<number>(1200); // 单店日均堂食直购流水 (元/天)

  const [takeawayDailyPortions, setTakeawayDailyPortions] = useState<number>(45); // 单店日均外卖抽奖份数 (份)
  const [takeawayPortionsPerOrder, setTakeawayPortionsPerOrder] = useState<number>(1.2); // 单均外卖份数
  const [takeawayAvgOrderAmount, setTakeawayAvgOrderAmount] = useState<number>(36); // 外卖单均金额
  const [takeawayDirectDailyGmv, setTakeawayDirectDailyGmv] = useState<number>(800); // 单店日均外卖直购流水 (元/天)

  const [cashierMonthlyGmv, setCashierMonthlyGmv] = useState<number>(65000); // 单店月均扫码收银流水 (元/月)

  // 当切换角色时，自动加载该角色的推荐标准规则
  const handleRoleChange = (newRole: RoleType) => {
    setRoleType(newRole);
    setSelectedStoreTemplateId('');
    const cfg = ROLE_POLICIES[newRole];
    setDineInCalcMode(cfg.dineIn.calcMode);
    setDineInValue(cfg.dineIn.value);
    setDineInOrderScope(cfg.dineIn.orderScope);
    setDineInDirectValue(cfg.dineIn.directValue);

    setTakeawayCalcMode(cfg.takeaway.calcMode);
    setTakeawayValue(cfg.takeaway.value);
    setTakeawayOrderScope(cfg.takeaway.orderScope);
    setTakeawayDirectValue(cfg.takeaway.directValue);

    setCashierRate(cfg.cashier.value);
  };

  // 1键同步【代理与层级架构】中具体门店的实际分润规则
  const handleLoadStorePolicy = (storeId: string) => {
    setSelectedStoreTemplateId(storeId);
    if (!storeId) {
      handleRoleChange(roleType);
      return;
    }
    const targetStore = stores.find(s => s.id === storeId);
    if (!targetStore) return;

    // 优先读取该门店为当前代理商角色配置的独立分润规则 (StoreBeneficiarySplit)
    const beneficiary = targetStore.splitBeneficiaries?.find(b => b.role === roleType);
    if (beneficiary) {
      setDineInCalcMode(beneficiary.dineIn.calcMode);
      setDineInValue(beneficiary.dineIn.value);
      setDineInOrderScope(beneficiary.dineIn.orderScope || 'LOTTERY_ONLY');
      setDineInDirectValue(beneficiary.dineIn.directValue ?? 5);

      setTakeawayCalcMode(beneficiary.takeaway.calcMode);
      setTakeawayValue(beneficiary.takeaway.value);
      setTakeawayOrderScope(beneficiary.takeaway.orderScope || 'LOTTERY_ONLY');
      setTakeawayDirectValue(beneficiary.takeaway.directValue ?? 5);

      setCashierRate(beneficiary.cashier.value);
      setTemplateNotice(`已同步【${targetStore.storeName}】在架构中设定的${activeRoleConfig.shortLabel}分润规则`);
    } else if (targetStore.businessSplitRules) {
      setDineInCalcMode(targetStore.businessSplitRules.dineIn.calcMode);
      setDineInValue(targetStore.businessSplitRules.dineIn.value);
      setDineInOrderScope('LOTTERY_ONLY');

      setTakeawayCalcMode(targetStore.businessSplitRules.takeaway.calcMode);
      setTakeawayValue(targetStore.businessSplitRules.takeaway.value);
      setTakeawayOrderScope('LOTTERY_ONLY');

      setCashierRate(targetStore.businessSplitRules.cashier.value);
      setTemplateNotice(`已同步【${targetStore.storeName}】的商户基准分润规则`);
    }
  };

  // 重置回当前角色的默认设置
  const handleResetCurrentRole = () => {
    setSelectedStoreTemplateId('');
    handleRoleChange(roleType);
    setTemplateNotice('已恢复当前层级的推荐标准分润规则');
  };

  // -------------------------------------------------------------
  // 核心财务与分润收益测算公式 (数学模型与门店分润设置严格对应)
  // -------------------------------------------------------------

  // 1. 到店业务收益测算
  const { monthlyDineInLottery, monthlyDineInDirect, monthlyDineInTotal } = useMemo(() => {
    let lotteryMonthly = 0;
    const daysInMonth = 30;

    if (dineInCalcMode === 'ORDER_FIXED') {
      // 按订单: 门店数 × 单店日均订单数 × 30天 × 单笔订单分润 (元/单)
      lotteryMonthly = storeCount * dineInDailyOrders * daysInMonth * dineInValue;
    } else if (dineInCalcMode === 'PORTION_FIXED') {
      // 按份数: 门店数 × 单店日均订单数 × 份数系数 × 30天 × 单份分润 (元/份)
      lotteryMonthly = storeCount * (dineInDailyOrders * dineInPortionsPerOrder) * daysInMonth * dineInValue;
    } else {
      // 按比例: 门店数 × 单店日均订单数 × 客单价 × 30天 × 分润比例 (%)
      lotteryMonthly = storeCount * (dineInDailyOrders * dineInAvgOrderAmount) * daysInMonth * (dineInValue / 100);
    }

    // 直购分润: 若开启抽奖+直购，计入直购流水的分润 (按比例)
    let directMonthly = 0;
    if (dineInOrderScope === 'LOTTERY_AND_DIRECT') {
      directMonthly = storeCount * dineInDirectDailyGmv * daysInMonth * (dineInDirectValue / 100);
    }

    return {
      monthlyDineInLottery: Math.round(lotteryMonthly),
      monthlyDineInDirect: Math.round(directMonthly),
      monthlyDineInTotal: Math.round(lotteryMonthly + directMonthly),
    };
  }, [
    storeCount,
    dineInCalcMode,
    dineInValue,
    dineInOrderScope,
    dineInDirectValue,
    dineInDailyOrders,
    dineInPortionsPerOrder,
    dineInAvgOrderAmount,
    dineInDirectDailyGmv,
  ]);

  // 2. 外卖业务收益测算
  const { monthlyTakeawayLottery, monthlyTakeawayDirect, monthlyTakeawayTotal } = useMemo(() => {
    let lotteryMonthly = 0;
    const daysInMonth = 30;

    if (takeawayCalcMode === 'PORTION_FIXED') {
      // 按份数: 门店数 × 单店日均外卖抽奖份数 × 30天 × 份数分润 (元/份)
      lotteryMonthly = storeCount * takeawayDailyPortions * daysInMonth * takeawayValue;
    } else if (takeawayCalcMode === 'ORDER_FIXED') {
      // 按订单: 门店数 × (单店日均外卖份数 / 单均份数) × 30天 × 订单分润 (元/单)
      lotteryMonthly = storeCount * (takeawayDailyPortions / (takeawayPortionsPerOrder || 1)) * daysInMonth * takeawayValue;
    } else {
      // 按比例: 门店数 × (日均单量 × 客单价) × 30天 × 分润比例 (%)
      const orders = takeawayDailyPortions / (takeawayPortionsPerOrder || 1);
      lotteryMonthly = storeCount * orders * takeawayAvgOrderAmount * daysInMonth * (takeawayValue / 100);
    }

    // 外卖直购分润
    let directMonthly = 0;
    if (takeawayOrderScope === 'LOTTERY_AND_DIRECT') {
      directMonthly = storeCount * takeawayDirectDailyGmv * daysInMonth * (takeawayDirectValue / 100);
    }

    return {
      monthlyTakeawayLottery: Math.round(lotteryMonthly),
      monthlyTakeawayDirect: Math.round(directMonthly),
      monthlyTakeawayTotal: Math.round(lotteryMonthly + directMonthly),
    };
  }, [
    storeCount,
    takeawayCalcMode,
    takeawayValue,
    takeawayOrderScope,
    takeawayDirectValue,
    takeawayDailyPortions,
    takeawayPortionsPerOrder,
    takeawayAvgOrderAmount,
    takeawayDirectDailyGmv,
  ]);

  // 3. 收银机业务收益测算 (平台综合溢价率 1.2% × 溢价分成比例)
  const monthlyCashierTotal = useMemo(() => {
    return Math.round(storeCount * cashierMonthlyGmv * 0.012 * (cashierRate / 100));
  }, [storeCount, cashierMonthlyGmv, cashierRate]);

  // 4. 汇总指标
  const totalMonthlyEarnings = monthlyDineInTotal + monthlyTakeawayTotal + monthlyCashierTotal;
  const annualEarnings = totalMonthlyEarnings * 12;
  const perStoreMonthly = storeCount > 0 ? Math.round(totalMonthlyEarnings / storeCount) : 0;

  return (
    <div className="space-y-5">
      {/* Top Banner Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-orange-600" />
            <h2 className="text-base font-bold text-gray-900">
              招商政策与业务套件分润测算器
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-orange-600" />
              统一【代理与层级架构】分润设置规则
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            全面对齐门店分润规则：到店业务与外卖业务支持“按订单/按份数/按比例”统一设置分润，支持一键添加直购分润
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Quick sync from actual stores in Hierarchy */}
          <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs">
            <Layers className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="text-gray-600 font-medium whitespace-nowrap">同步门店规则:</span>
            <select
              value={selectedStoreTemplateId}
              onChange={e => handleLoadStorePolicy(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
            >
              <option value="">-- 选择商户门店快速对齐 --</option>
              {stores.map(s => (
                <option key={s.id} value={s.id}>
                  {s.storeName} ({s.category})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetCurrentRole}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="恢复当前层级官方推荐默认值"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
            <span>重置为推荐规则</span>
          </button>
        </div>
      </div>

      {/* Sync Notice Alert */}
      {templateNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{templateNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setTemplateNotice(null)}
            className="text-emerald-600 hover:text-emerald-800 font-bold ml-2 cursor-pointer"
          >
            关闭
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (8 cols): Interactive Configuration Panel */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          {/* Step 1: Role Selector */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                <Building className="w-4 h-4 text-orange-600" />
                <span>拟测算的代理商层级与合作身份</span>
              </label>
              <span className="text-[11px] text-gray-400">
                切换角色将自动加载该层级预设的标准业务套件
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['LEVEL_1', 'LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'] as const).map(r => {
                const cfg = ROLE_POLICIES[r];
                const isActive = roleType === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-orange-50/70 border-orange-500 text-orange-950 shadow-2xs ring-2 ring-orange-500/20'
                        : 'bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs truncate">{cfg.shortLabel}</div>
                      {isActive && <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1.5 space-y-0.5 leading-tight">
                      <div className="truncate">到店: {cfg.dineIn.value}{cfg.dineIn.calcMode === 'PERCENTAGE' ? '%' : '元'}</div>
                      <div className="truncate">外卖: {cfg.takeaway.value}{cfg.takeaway.calcMode === 'PERCENTAGE' ? '%' : '元'}</div>
                      <div className="truncate">收银: {cfg.cashier.value}% 溢价</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Store Count Scale Slider */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <label className="font-bold text-gray-900 flex items-center gap-1.5">
                <Store className="w-4 h-4 text-orange-600" />
                <span>签约并持续运营的餐饮商户门店总数</span>
              </label>
              <div className="flex items-baseline gap-1">
                <span className="font-mono font-black text-orange-600 text-xl">{storeCount}</span>
                <span className="text-gray-500 font-bold">家门店</span>
              </div>
            </div>
            <input
              type="range"
              min="5"
              max="150"
              step="5"
              value={storeCount}
              onChange={e => setStoreCount(Number(e.target.value))}
              className="w-full accent-orange-600 cursor-pointer h-2 bg-gray-200 rounded-lg"
            />
            <div className="flex justify-between text-[11px] text-gray-400 font-medium pt-0.5">
              <span>5 家 (起步阶段)</span>
              <span>30 家 (典型区域)</span>
              <span>80 家 (规模化地级市)</span>
              <span>150 家 (全域垄断)</span>
            </div>
          </div>

          {/* Step 3: 3 Business Suites Cards (1:1 Unified with Store Split Settings in Hierarchy) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Suite 1: 到店业务 (堂食就餐点单) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 flex flex-col justify-between space-y-3.5 hover:border-orange-200 transition-all">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                      <Utensils className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-xs">到店业务</h4>
                      <p className="text-[10px] text-gray-400">堂食扫码点餐 · 桌贴</p>
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    保底价结算
                  </span>
                </div>

                {/* Dropdown mode + Input */}
                <div className="mt-3 space-y-1.5">
                  <label className="block text-[11px] text-gray-600 font-medium">分润计算方式</label>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={dineInCalcMode}
                      onChange={e => setDineInCalcMode(e.target.value as CalcModeType)}
                      className="flex-1 min-w-0 px-2 py-1.5 bg-gray-50 hover:bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer"
                    >
                      <option value="ORDER_FIXED">按订单 (元/单)</option>
                      <option value="PORTION_FIXED">按份数 (元/份)</option>
                      <option value="PERCENTAGE">按比例 (%)</option>
                    </select>

                    <div className="relative w-24 shrink-0">
                      <input
                        type="number"
                        step={dineInCalcMode === 'PERCENTAGE' ? '0.1' : '0.1'}
                        min="0.1"
                        value={dineInValue}
                        onChange={e => setDineInValue(parseFloat(e.target.value) || 0)}
                        className="w-full pl-2 pr-7 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-900 text-right focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium pointer-events-none">
                        {dineInCalcMode === 'PERCENTAGE' ? '%' : dineInCalcMode === 'ORDER_FIXED' ? '元' : '元/份'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 leading-tight pt-0.5">
                    {dineInCalcMode === 'ORDER_FIXED'
                      ? `每笔堂食订单固定保底分润 ${dineInValue} 元/单`
                      : dineInCalcMode === 'PORTION_FIXED'
                      ? `每份堂食点单菜品固定分润 ${dineInValue} 元/份`
                      : `按堂食订单实际GMV金额按比例抽成 ${dineInValue}%`}
                  </p>
                </div>

                {/* Direct Purchase Scope Configuration (+ 直购分润) */}
                <div className="mt-3 pt-2.5 border-t border-gray-100 text-[11px]">
                  {dineInOrderScope === 'LOTTERY_AND_DIRECT' ? (
                    <div className="flex items-center justify-between bg-orange-50/50 p-2 rounded-xl border border-orange-200/60">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-orange-900 text-xs">直购分润:</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="30"
                          value={dineInDirectValue}
                          onChange={e => setDineInDirectValue(parseFloat(e.target.value) || 0)}
                          className="w-14 px-1 py-0.5 bg-white border border-orange-300 rounded-lg text-center font-mono font-bold text-orange-700 text-xs focus:outline-none"
                        />
                        <span className="text-orange-700 font-bold">%</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDineInOrderScope('LOTTERY_ONLY')}
                        className="text-[10px] text-gray-400 hover:text-red-500 font-medium cursor-pointer"
                        title="取消直购分润，仅计算抽奖订单"
                      >
                        仅抽奖
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-gray-400 py-1">
                      <span>范围: 仅抽奖订单</span>
                      <button
                        type="button"
                        onClick={() => setDineInOrderScope('LOTTERY_AND_DIRECT')}
                        className="text-orange-600 hover:text-orange-700 font-bold hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" />
                        <span>直购分润</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Subtotal Footer */}
              <div className="pt-2 border-t border-slate-100 bg-gray-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span>到店月收益预估:</span>
                  <div className="font-mono font-bold text-orange-600 text-sm">
                    ¥{monthlyDineInTotal.toLocaleString('zh-CN')}
                  </div>
                </div>
                {dineInOrderScope === 'LOTTERY_AND_DIRECT' && (
                  <div className="flex justify-between text-[10px] text-gray-400 pt-0.5">
                    <span>抽奖 ¥{monthlyDineInLottery.toLocaleString('zh-CN')}</span>
                    <span>直购 ¥{monthlyDineInDirect.toLocaleString('zh-CN')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Suite 2: 外卖业务 (美团/饿了么抽奖套件) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 flex flex-col justify-between space-y-3.5 hover:border-blue-200 transition-all">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center border border-pink-100">
                      <Bike className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-xs">外卖业务</h4>
                      <p className="text-[10px] text-gray-400">外卖抽奖套件 · 配送</p>
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    保底价结算
                  </span>
                </div>

                {/* Dropdown mode + Input */}
                <div className="mt-3 space-y-1.5">
                  <label className="block text-[11px] text-gray-600 font-medium">分润计算方式</label>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={takeawayCalcMode}
                      onChange={e => setTakeawayCalcMode(e.target.value as CalcModeType)}
                      className="flex-1 min-w-0 px-2 py-1.5 bg-gray-50 hover:bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="ORDER_FIXED">按订单 (元/单)</option>
                      <option value="PORTION_FIXED">按份数 (元/份)</option>
                      <option value="PERCENTAGE">按比例 (%)</option>
                    </select>

                    <div className="relative w-24 shrink-0">
                      <input
                        type="number"
                        step={takeawayCalcMode === 'PERCENTAGE' ? '0.1' : '0.1'}
                        min="0.1"
                        value={takeawayValue}
                        onChange={e => setTakeawayValue(parseFloat(e.target.value) || 0)}
                        className="w-full pl-2 pr-7 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-900 text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium pointer-events-none">
                        {takeawayCalcMode === 'PERCENTAGE' ? '%' : takeawayCalcMode === 'ORDER_FIXED' ? '元' : '元/份'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 leading-tight pt-0.5">
                    {takeawayCalcMode === 'ORDER_FIXED'
                      ? `每笔外卖抽奖点单固定分润 ${takeawayValue} 元/单`
                      : takeawayCalcMode === 'PORTION_FIXED'
                      ? `每份外卖抽奖商品固定分润 ${takeawayValue} 元/份`
                      : `按外卖抽奖订单实际金额比例抽成 ${takeawayValue}%`}
                  </p>
                </div>

                {/* Direct Purchase Scope Configuration (+ 直购分润) */}
                <div className="mt-3 pt-2.5 border-t border-gray-100 text-[11px]">
                  {takeawayOrderScope === 'LOTTERY_AND_DIRECT' ? (
                    <div className="flex items-center justify-between bg-blue-50/50 p-2 rounded-xl border border-blue-200/60">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-blue-900 text-xs">直购分润:</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="30"
                          value={takeawayDirectValue}
                          onChange={e => setTakeawayDirectValue(parseFloat(e.target.value) || 0)}
                          className="w-14 px-1 py-0.5 bg-white border border-blue-300 rounded-lg text-center font-mono font-bold text-blue-700 text-xs focus:outline-none"
                        />
                        <span className="text-blue-700 font-bold">%</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTakeawayOrderScope('LOTTERY_ONLY')}
                        className="text-[10px] text-gray-400 hover:text-red-500 font-medium cursor-pointer"
                        title="取消直购分润"
                      >
                        仅抽奖
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-gray-400 py-1">
                      <span>范围: 仅抽奖订单</span>
                      <button
                        type="button"
                        onClick={() => setTakeawayOrderScope('LOTTERY_AND_DIRECT')}
                        className="text-blue-600 hover:text-blue-700 font-bold hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" />
                        <span>直购分润</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Subtotal Footer */}
              <div className="pt-2 border-t border-slate-100 bg-gray-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span>外卖月收益预估:</span>
                  <div className="font-mono font-bold text-blue-600 text-sm">
                    ¥{monthlyTakeawayTotal.toLocaleString('zh-CN')}
                  </div>
                </div>
                {takeawayOrderScope === 'LOTTERY_AND_DIRECT' && (
                  <div className="flex justify-between text-[10px] text-gray-400 pt-0.5">
                    <span>抽奖 ¥{monthlyTakeawayLottery.toLocaleString('zh-CN')}</span>
                    <span>直购 ¥{monthlyTakeawayDirect.toLocaleString('zh-CN')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Suite 3: 收银机业务 (智能播报收款音箱) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 flex flex-col justify-between space-y-3.5 hover:border-purple-200 transition-all">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                      <Monitor className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-xs">收银机业务</h4>
                      <p className="text-[10px] text-gray-400">播报音箱 · 扫码收款</p>
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                    溢价扣点分成
                  </span>
                </div>

                <div className="mt-3 space-y-1.5">
                  <label className="block text-[11px] text-gray-600 font-medium">收银溢价分成比例</label>
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        step="5"
                        min="5"
                        max="100"
                        value={cashierRate}
                        onChange={e => setCashierRate(parseFloat(e.target.value) || 0)}
                        className="w-full pl-3 pr-8 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-purple-700 focus:outline-none focus:ring-1 focus:ring-purple-500"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-purple-700 font-bold pointer-events-none">
                        %
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 leading-tight pt-0.5">
                    从平台收银业务溢价中按 {cashierRate}% 分成 (平台扣除费率后)
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-gray-100 text-[11px] space-y-1">
                  <div className="text-[11px] text-gray-500">基准收银规模参考:</div>
                  <div className="text-[10px] text-gray-600 flex items-center justify-between">
                    <span>单店月扫码流水:</span>
                    <strong className="font-mono text-gray-800">¥{(cashierMonthlyGmv / 10000).toFixed(1)}万</strong>
                  </div>
                </div>
              </div>

              {/* Subtotal Footer */}
              <div className="pt-2 border-t border-slate-100 bg-gray-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span>收银月收益预估:</span>
                  <div className="font-mono font-bold text-purple-600 text-sm">
                    ¥{monthlyCashierTotal.toLocaleString('zh-CN')}
                  </div>
                </div>
                <div className="text-[10px] text-gray-400 text-right pt-0.5">
                  基于银盛日结T+1专户
                </div>
              </div>
            </div>
          </div>

          {/* Step 4: Collapsible Advanced Operating Parameters Benchmark */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setIsAdvancedOpen(prev => !prev)}
              className="w-full p-4 flex items-center justify-between bg-gray-50/70 hover:bg-gray-100/70 transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-orange-600" />
                <span className="font-bold text-gray-800">单店日均经营参数微调 (客单价 / 直购流水 / 单量)</span>
                <span className="text-[10px] text-gray-400">
                  {isAdvancedOpen ? '点击收起高级参数' : '展开可精细调优单店点单日均模型'}
                </span>
              </div>
              {isAdvancedOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>

            {isAdvancedOpen && (
              <div className="p-4 sm:p-5 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 bg-white">
                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">单店日均堂食抽奖单量 (单)</label>
                  <input
                    type="number"
                    value={dineInDailyOrders}
                    onChange={e => setDineInDailyOrders(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">堂食单均份数 (按份数测算)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={dineInPortionsPerOrder}
                    onChange={e => setDineInPortionsPerOrder(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">堂食单店日均直购流水 (元/天)</label>
                  <input
                    type="number"
                    step="100"
                    value={dineInDirectDailyGmv}
                    onChange={e => setDineInDirectDailyGmv(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">单店日均外卖抽奖份数 (份)</label>
                  <input
                    type="number"
                    value={takeawayDailyPortions}
                    onChange={e => setTakeawayDailyPortions(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">外卖单店日均直购流水 (元/天)</label>
                  <input
                    type="number"
                    step="100"
                    value={takeawayDirectDailyGmv}
                    onChange={e => setTakeawayDirectDailyGmv(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">单店月均扫码收银流水 (元/月)</label>
                  <input
                    type="number"
                    step="5000"
                    value={cashierMonthlyGmv}
                    onChange={e => setCashierMonthlyGmv(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4-5 cols): Financial Dashboard & Visual Breakdown */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Main Earnings Projection Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 text-white p-5 rounded-3xl shadow-xl space-y-4 border border-slate-700/80">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
              <div>
                <span className="text-xs text-slate-300 font-medium">当前层级预估被动月分润收益</span>
                <div className="text-3xl font-black font-mono text-amber-400 mt-1">
                  ¥{totalMonthlyEarnings.toLocaleString('zh-CN')}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">
                {activeRoleConfig.shortLabel}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>年化收益总额 (12个月):</span>
                <strong className="text-white font-mono text-lg font-black">
                  ¥{annualEarnings.toLocaleString('zh-CN')}
                </strong>
              </div>
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>所辖直管有效门店数:</span>
                <span className="font-mono text-white font-semibold">{storeCount} 家商户</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>单店平均每月贡献被动分成:</span>
                <span className="font-mono text-amber-300 font-semibold">约 ¥{perStoreMonthly.toLocaleString('zh-CN')} /店/月</span>
              </div>
            </div>

            {/* Dynamic Visual Breakdown Proportion Bar */}
            <div className="space-y-1.5 pt-2 border-t border-slate-700/80">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                <span>业务线收益构成占比:</span>
                <span className="font-mono text-amber-400">{storeCount}店复合模型</span>
              </div>
              <div className="h-2.5 w-full bg-slate-700 rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${(monthlyDineInLottery / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-orange-500 h-full"
                  title="到店抽奖"
                />
                <div
                  style={{ width: `${(monthlyDineInDirect / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-amber-500 h-full"
                  title="到店直购"
                />
                <div
                  style={{ width: `${(monthlyTakeawayLottery / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-blue-500 h-full"
                  title="外卖抽奖"
                />
                <div
                  style={{ width: `${(monthlyTakeawayDirect / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-cyan-400 h-full"
                  title="外卖直购"
                />
                <div
                  style={{ width: `${(monthlyCashierTotal / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-purple-500 h-full"
                  title="收银机溢价"
                />
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-y-1 gap-x-2 text-[10px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-orange-500" />
                  <span>到店抽奖: {((monthlyDineInLottery / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                </span>
                {monthlyDineInDirect > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>到店直购: {((monthlyDineInDirect / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span>外卖抽奖: {((monthlyTakeawayLottery / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                </span>
                {monthlyTakeawayDirect > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>外卖直购: {((monthlyTakeawayDirect / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  <span>收银溢价: {((monthlyCashierTotal / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                </span>
              </div>
            </div>
          </div>

          {/* Financial Breakdown Summary List */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>各业务线月收益明细拆解</span>
              </span>
              <span className="text-[10px] text-gray-400">按月度结算汇总</span>
            </div>

            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between p-2 rounded-xl bg-orange-50/40 border border-orange-100">
                <div className="flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5 text-purple-600" />
                  <span className="font-semibold text-gray-800">
                    到店业务总计 ({dineInCalcMode === 'ORDER_FIXED' ? '按订单' : dineInCalcMode === 'PORTION_FIXED' ? '按份数' : '按比例'}
                    {dineInOrderScope === 'LOTTERY_AND_DIRECT' ? '+直购' : ''})
                  </span>
                </div>
                <strong className="font-mono text-orange-600 text-xs">¥{monthlyDineInTotal.toLocaleString('zh-CN')}</strong>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-blue-50/40 border border-blue-100">
                <div className="flex items-center gap-1.5">
                  <Bike className="w-3.5 h-3.5 text-pink-600" />
                  <span className="font-semibold text-gray-800">
                    外卖业务总计 ({takeawayCalcMode === 'PORTION_FIXED' ? '按份数' : takeawayCalcMode === 'ORDER_FIXED' ? '按订单' : '按比例'}
                    {takeawayOrderScope === 'LOTTERY_AND_DIRECT' ? '+直购' : ''})
                  </span>
                </div>
                <strong className="font-mono text-blue-600 text-xs">¥{monthlyTakeawayTotal.toLocaleString('zh-CN')}</strong>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-purple-50/40 border border-purple-100">
                <div className="flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-purple-600" />
                  <span className="font-semibold text-gray-800">收银机业务总计 ({cashierRate}% 溢价分成)</span>
                </div>
                <strong className="font-mono text-purple-600 text-xs">¥{monthlyCashierTotal.toLocaleString('zh-CN')}</strong>
              </div>
            </div>
          </div>

          {/* Compliance & Settlement Card */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-gray-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>银盛多级自动分账结算说明</span>
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              • 测算模型与<strong>【代理与层级架构】</strong>中商户实际分润配置完全对应统一；<br />
              • 所有分润资金直接由银盛三方存管专户划入代理商绑定银行账户，T+1 日结清分，平台不截留资金，合规透明。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
