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
  ShieldCheck
} from 'lucide-react';

export const RecruitmentPolicyView: React.FC = () => {
  // Simulator inputs
  const [roleType, setRoleType] = useState<'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER'>('LEVEL_1');
  const [storeCount, setStoreCount] = useState<number>(30);
  const [avgTablesPerStore, setAvgTablesPerStore] = useState<number>(18);
  const [avgDailyOrdersPerTable, setAvgDailyOrdersPerTable] = useState<number>(5);
  const [avgTicketPrice, setAvgTicketPrice] = useState<number>(45);
  const [storeFeeRate, setStoreFeeRate] = useState<number>(0.03); // 3.0%

  // Role split rates mapping
  const roleRates = {
    LEVEL_1: { label: '一级城市合伙人', gmvRate: 0.018, feeShare: 0.60, badge: '独家城市运营' },
    LEVEL_2: { label: '二级区域服务商', gmvRate: 0.006, feeShare: 0.20, badge: '区域商户服务' },
    INVESTMENT_AGENT: { label: '招商代理 (拓店专员)', gmvRate: 0.004, feeShare: 0.12, badge: '新商户拓展' },
    PARTNER: { label: '合作伙伴 (渠道BD)', gmvRate: 0.003, feeShare: 0.10, badge: '转介绍与资源' },
  };

  const currentPolicy = roleRates[roleType];

  // Projections
  const totalDevices = storeCount * avgTablesPerStore;
  const dailyOrdersPerStore = avgTablesPerStore * avgDailyOrdersPerTable;
  const dailyGMVPerStore = dailyOrdersPerStore * avgTicketPrice;
  const totalMonthlyGMV = storeCount * dailyGMVPerStore * 30;
  const totalMonthlyServiceFee = totalMonthlyGMV * storeFeeRate;
  const monthlyEarnings = totalMonthlyGMV * currentPolicy.gmvRate;
  const annualEarnings = monthlyEarnings * 12;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-orange-600" />
          <h2 className="text-lg font-bold text-gray-900">
            拼就乐 · 招商政策与多级分润测算器
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700">
            0元入驻 / 智能桌牌音箱
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          根据签约门店数、智能桌牌音箱铺设量及就餐翻台率，测算一级/二级/招商代理/合作伙伴的月度及年度被动分润流水
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Input Parameters */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4 text-xs">
          <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-3">
            <Sparkles className="w-4 h-4 text-orange-500" />
            测算参数配置
          </h3>

          <div>
            <label className="block font-bold text-gray-700 mb-1.5">代理商层级角色</label>
            <div className="grid grid-cols-2 gap-2">
              {(['LEVEL_1', 'LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'] as const).map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleType(r)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    roleType === r
                      ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="font-bold text-xs">{roleRates[r].label.split(' ')[0]}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    提成: {(roleRates[r].gmvRate * 100).toFixed(2)}%
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-gray-700">拓店门店总数 (家)</label>
              <span className="font-mono font-black text-orange-600 text-sm">{storeCount} 家</span>
            </div>
            <input
              type="range"
              min="5"
              max="200"
              step="5"
              value={storeCount}
              onChange={e => setStoreCount(Number(e.target.value))}
              className="w-full accent-orange-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-gray-700">单店餐桌/智能桌牌音箱 (套)</label>
              <span className="font-mono font-black text-blue-600 text-sm">{avgTablesPerStore} 套</span>
            </div>
            <input
              type="range"
              min="6"
              max="60"
              step="2"
              value={avgTablesPerStore}
              onChange={e => setAvgTablesPerStore(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-gray-700">单桌日均扫码点单数 (翻台)</label>
              <span className="font-mono font-black text-emerald-600 text-sm">{avgDailyOrdersPerTable} 单</span>
            </div>
            <input
              type="range"
              min="2"
              max="15"
              step="1"
              value={avgDailyOrdersPerTable}
              onChange={e => setAvgDailyOrdersPerTable(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-gray-700">顾客扫码客单价 (元)</label>
              <span className="font-mono font-black text-gray-900 text-sm">¥{avgTicketPrice}</span>
            </div>
            <input
              type="range"
              min="15"
              max="180"
              step="5"
              value={avgTicketPrice}
              onChange={e => setAvgTicketPrice(Number(e.target.value))}
              className="w-full accent-gray-800 cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Projection Results */}
        <div className="lg:col-span-2 space-y-4">
          {/* Big Highlight Box */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 p-6 rounded-3xl text-white shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-orange-600 text-white">
                  {currentPolicy.label}
                </span>
                <span className="text-xs text-slate-300">
                  执行分成比: <strong className="text-orange-400 font-mono">{(currentPolicy.gmvRate * 100).toFixed(2)}% 流水</strong>
                </span>
              </div>
              <span className="text-xs text-slate-400">持续被动管道收益</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
                <span className="text-xs text-slate-400 block">预计每月被动分润</span>
                <div className="text-3xl font-black font-mono text-orange-400 mt-1">
                  ¥{Math.round(monthlyEarnings).toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  基于辖区 {storeCount} 家门店月流水 ¥{Math.round(totalMonthlyGMV).toLocaleString()}
                </span>
              </div>

              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
                <span className="text-xs text-slate-400 block">预计年度累计分润</span>
                <div className="text-3xl font-black font-mono text-amber-300 mt-1">
                  ¥{Math.round(annualEarnings).toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  智能桌牌音箱持续自动结算
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-700/60 text-center text-xs">
              <div>
                <span className="text-slate-400 text-[10px] block">总铺设音箱</span>
                <strong className="text-white font-mono">{totalDevices} 套</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">单店日均GMV</span>
                <strong className="text-white font-mono">¥{dailyGMVPerStore.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">辖区月订单总数</span>
                <strong className="text-white font-mono">{(dailyOrdersPerStore * storeCount * 30).toLocaleString()} 单</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">门店服务费池</span>
                <strong className="text-emerald-400 font-mono">¥{Math.round(totalMonthlyServiceFee).toLocaleString()}</strong>
              </div>
            </div>
          </div>

          {/* Policy Advantages Cards */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 bg-white rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="font-bold text-orange-600 block">0费用免押金入驻</span>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                商户无需缴纳高额系统费或硬件押金，极大降低BD拓店门槛。
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="font-bold text-blue-600 block">智能桌牌即扫即播</span>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                4G全网通播报，防逃单漏单，顾客扫码买单核销一体化。
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-2xl border border-gray-200 shadow-2xs space-y-1">
              <span className="font-bold text-emerald-600 block">T+1 自动划转分账</span>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                系统全自动化拆账结算，分账资金透明直达代理商账户。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
