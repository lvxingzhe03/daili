import React, { useState } from 'react';
import {
  Calculator,
  Building,
  Store,
  Speaker,
  Sparkles,
  TrendingUp,
  Percent,
  CheckCircle2,
  DollarSign,
  ShieldCheck,
  Utensils,
  Bike,
  Monitor,
  ArrowRight
} from 'lucide-react';

export const RecruitmentPolicyView: React.FC = () => {
  // Simulator inputs
  const [roleType, setRoleType] = useState<'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER'>('LEVEL_1');
  const [storeCount, setStoreCount] = useState<number>(30);

  // Business Suite 1: 到店业务 (保底价结算)
  const [dineInOrdersPerStore, setDineInOrdersPerStore] = useState<number>(60); // 单店日均就餐抽奖订单
  // Business Suite 2: 外卖业务 (保底价结算)
  const [takeawayPortionsPerStore, setTakeawayPortionsPerStore] = useState<number>(45); // 单店日均外卖抽奖份数
  // Business Suite 3: 收银机业务 (扣点溢价分润)
  const [cashierGmvPerStore, setCashierGmvPerStore] = useState<number>(65000); // 单店月扫码收银流水

  // Default suite parameters matching AddAgentModal
  const roleSuiteRules = {
    LEVEL_1: {
      label: '一级代理商 (城市合伙人)',
      shortLabel: '一级城市总代',
      badge: '独家城市运营',
      dineInVal: 1.5, // 1.5 元/单
      dineInUnit: '元/单',
      takeawayVal: 1.5, // 1.5 元/份
      takeawayUnit: '元/份',
      cashierVal: 60, // 60% 溢价分成
      cashierUnit: '% 扣点分成',
    },
    LEVEL_2: {
      label: '二级代理商 (区域服务商)',
      shortLabel: '二级区域服务商',
      badge: '区域商户服务',
      dineInVal: 0.8,
      dineInUnit: '元/单',
      takeawayVal: 0.8,
      takeawayUnit: '元/份',
      cashierVal: 40,
      cashierUnit: '% 扣点分成',
    },
    INVESTMENT_AGENT: {
      label: '招商代理 (拓店专员)',
      shortLabel: '招商合伙人',
      badge: '新商户拓展',
      dineInVal: 0.5,
      dineInUnit: '元/单',
      takeawayVal: 0.5,
      takeawayUnit: '元/份',
      cashierVal: 30,
      cashierUnit: '% 扣点分成',
    },
    PARTNER: {
      label: '合作伙伴 (BD渠道方)',
      shortLabel: '渠道合作伙伴',
      badge: '资源转介合作',
      dineInVal: 0.3,
      dineInUnit: '元/单',
      takeawayVal: 0.3,
      takeawayUnit: '元/份',
      cashierVal: 20,
      cashierUnit: '% 扣点分成',
    },
  };

  const currentRules = roleSuiteRules[roleType];

  // Custom adjustable unit prices initialized with current role's standard
  const [customDineIn, setCustomDineIn] = useState<number>(currentRules.dineInVal);
  const [customTakeaway, setCustomTakeaway] = useState<number>(currentRules.takeawayVal);
  const [customCashierRate, setCustomCashierRate] = useState<number>(currentRules.cashierVal);

  // Sync when role changes
  const handleRoleChange = (r: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER') => {
    setRoleType(r);
    setCustomDineIn(roleSuiteRules[r].dineInVal);
    setCustomTakeaway(roleSuiteRules[r].takeawayVal);
    setCustomCashierRate(roleSuiteRules[r].cashierVal);
  };

  // Calculations
  // 1. 到店业务月收益 = 门店数 × 单店日均抽奖订单 × 30天 × 到店单笔分润 (元/单)
  const monthlyDineIn = storeCount * dineInOrdersPerStore * 30 * customDineIn;

  // 2. 外卖业务月收益 = 门店数 × 单店日均外卖抽奖份数 × 30天 × 外卖份数分润 (元/份)
  const monthlyTakeaway = storeCount * takeawayPortionsPerStore * 30 * customTakeaway;

  // 3. 收银机业务月收益 = 门店数 × 单店月扫码收银流水 × 平台综合溢价率(1.2%) × 分账分成比例(%)
  const monthlyCashier = storeCount * cashierGmvPerStore * 0.012 * (customCashierRate / 100);

  // 总月收益 & 年化收益
  const totalMonthlyEarnings = monthlyDineIn + monthlyTakeaway + monthlyCashier;
  const annualEarnings = totalMonthlyEarnings * 12;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-orange-600" />
          <h2 className="text-base font-bold text-gray-900">
            招商政策与业务套件分润测算器
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700 border border-orange-200">
            与【开设下级代理】业务套件规则一致
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          分润模型与系统开设代理及商户入驻的三大业务线（到店保底、外卖保底、收银机扣点溢价）完全保持一致
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Parameters Form */}
        <div className="lg:col-span-2 space-y-4">
          {/* Role selector */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
            <label className="block font-bold text-gray-800 text-xs">选择拟测算的代理商层级角色</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['LEVEL_1', 'LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'] as const).map(r => {
                const cfg = roleSuiteRules[r];
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      roleType === r
                        ? 'bg-orange-50/70 border-orange-500 text-orange-950 shadow-2xs font-bold'
                        : 'bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-bold text-xs">{cfg.shortLabel}</div>
                    <div className="text-[10px] text-gray-500 mt-1 space-y-0.5">
                      <div>到店: {cfg.dineInVal}元/单</div>
                      <div>外卖: {cfg.takeawayVal}元/份</div>
                      <div>收银: {cfg.cashierVal}%</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Store count slider */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <label className="font-bold text-gray-800 flex items-center gap-1.5">
                <Store className="w-4 h-4 text-orange-600" />
                <span>签约并有效运营的餐饮门店总数</span>
              </label>
              <span className="font-mono font-black text-orange-600 text-base">{storeCount} 家</span>
            </div>
            <input
              type="range"
              min="5"
              max="150"
              step="5"
              value={storeCount}
              onChange={e => setStoreCount(Number(e.target.value))}
              className="w-full accent-orange-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>5 家 (起步初期)</span>
              <span>50 家 (成熟区域)</span>
              <span>150 家 (地市全覆盖)</span>
            </div>
          </div>

          {/* 3 Core Business Suites Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 1. 到店业务 */}
            <div className="bg-white p-4 rounded-2xl border border-orange-200 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 border-b border-orange-100 pb-2">
                <div className="p-1.5 bg-orange-100 text-orange-600 rounded-lg">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">1. 到店业务 (保底价结算)</h4>
                  <p className="text-[10px] text-gray-400">堂食桌贴 · 抽奖订单</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1">单店日均抽奖订单量 (单)</label>
                <input
                  type="number"
                  min="10"
                  max="500"
                  value={dineInOrdersPerStore}
                  onChange={e => setDineInOrdersPerStore(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1">抽奖订单固定分润 (元/单)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={customDineIn}
                  onChange={e => setCustomDineIn(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-orange-300 rounded-lg text-xs font-mono font-bold text-orange-600 bg-orange-50/30"
                />
              </div>

              <div className="pt-2 border-t border-gray-100">
                <span className="text-[11px] text-gray-500">到店月收益预估:</span>
                <div className="font-mono font-bold text-orange-600 text-sm mt-0.5">
                  ¥{monthlyDineIn.toLocaleString('zh-CN', { maximumFractionDigits: 0 })} /月
                </div>
              </div>
            </div>

            {/* 2. 外卖业务 */}
            <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 border-b border-blue-100 pb-2">
                <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
                  <Bike className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">2. 外卖业务 (保底价结算)</h4>
                  <p className="text-[10px] text-gray-400">美团/饿了么抽奖套件</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1">单店日均外卖抽奖份数 (份)</label>
                <input
                  type="number"
                  min="10"
                  max="500"
                  value={takeawayPortionsPerStore}
                  onChange={e => setTakeawayPortionsPerStore(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1">抽奖商品份数分润 (元/份)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={customTakeaway}
                  onChange={e => setCustomTakeaway(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-blue-300 rounded-lg text-xs font-mono font-bold text-blue-600 bg-blue-50/30"
                />
              </div>

              <div className="pt-2 border-t border-gray-100">
                <span className="text-[11px] text-gray-500">外卖月收益预估:</span>
                <div className="font-mono font-bold text-blue-600 text-sm mt-0.5">
                  ¥{monthlyTakeaway.toLocaleString('zh-CN', { maximumFractionDigits: 0 })} /月
                </div>
              </div>
            </div>

            {/* 3. 收银机业务 */}
            <div className="bg-white p-4 rounded-2xl border border-purple-200 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 border-b border-purple-100 pb-2">
                <div className="p-1.5 bg-purple-100 text-purple-600 rounded-lg">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">3. 收银机业务 (扣点溢价)</h4>
                  <p className="text-[10px] text-gray-400">播报音箱 · 扫码收款</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1">单店月均收银流水 (元/月)</label>
                <input
                  type="number"
                  step="5000"
                  min="10000"
                  value={cashierGmvPerStore}
                  onChange={e => setCashierGmvPerStore(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1">收银溢价分成比例 (%)</label>
                <input
                  type="number"
                  step="5"
                  min="5"
                  max="100"
                  value={customCashierRate}
                  onChange={e => setCustomCashierRate(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-purple-300 rounded-lg text-xs font-mono font-bold text-purple-600 bg-purple-50/30"
                />
              </div>

              <div className="pt-2 border-t border-gray-100">
                <span className="text-[11px] text-gray-500">收银机月分润预估:</span>
                <div className="font-mono font-bold text-purple-600 text-sm mt-0.5">
                  ¥{monthlyCashier.toLocaleString('zh-CN', { maximumFractionDigits: 0 })} /月
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Output Projection Dashboard */}
        <div className="space-y-4">
          {/* Main Earnings Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
              <div>
                <span className="text-xs text-slate-400 font-medium">当前层级预估被动月收益</span>
                <div className="text-3xl font-black font-mono text-orange-400 mt-1">
                  ¥{totalMonthlyEarnings.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">
                {currentRules.shortLabel}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>年化收益总额 (12个月):</span>
                <strong className="text-white font-mono text-base font-black">
                  ¥{annualEarnings.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>直辖/所辖签约门店数:</span>
                <span className="font-mono text-white font-semibold">{storeCount} 家商户</span>
              </div>
            </div>

            {/* Split breakdown proportion bar */}
            <div className="space-y-1.5 pt-2 border-t border-slate-700/80">
              <div className="text-[11px] text-slate-400 font-medium">业务套件收益构成占比:</div>
              <div className="h-2.5 w-full bg-slate-700 rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${(monthlyDineIn / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-orange-500 h-full"
                  title="到店业务"
                />
                <div
                  style={{ width: `${(monthlyTakeaway / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-blue-500 h-full"
                  title="外卖业务"
                />
                <div
                  style={{ width: `${(monthlyCashier / (totalMonthlyEarnings || 1)) * 100}%` }}
                  className="bg-purple-500 h-full"
                  title="收银机业务"
                />
              </div>
              <div className="grid grid-cols-3 text-[10px] text-slate-400 pt-1">
                <span className="text-orange-400">到店: {((monthlyDineIn / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                <span className="text-blue-400">外卖: {((monthlyTakeaway / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
                <span className="text-purple-400">收银: {((monthlyCashier / (totalMonthlyEarnings || 1)) * 100).toFixed(0)}%</span>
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
              • 代理商添加后须完成<strong>银盛进件/分账协议审核</strong>，特约商户资质通过后系统自动开通日结T+1分账打款；<br />
              • 所有分润资金直接由银盛三方存管专户划入代理商绑定银行账户，平台不截留资金，合规透明。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
