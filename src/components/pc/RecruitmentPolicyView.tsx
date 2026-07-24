import React, { useState } from 'react';
import { RECRUITMENT_POLICIES } from '../../data/mockData';
import { CityTier } from '../../types';
import {
  Calculator,
  Award,
  DollarSign,
  TrendingUp,
  Building,
  CheckCircle2,
  Gift,
  Zap,
  Sparkles,
  HelpCircle
} from 'lucide-react';

export const RecruitmentPolicyView: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<CityTier>('一类城市');
  const [targetStores, setTargetStores] = useState<number>(300);
  const [avgDailyOrders, setAvgDailyOrders] = useState<number>(40);
  const [avgOrderAmount, setAvgOrderAmount] = useState<number>(65);

  const policy = RECRUITMENT_POLICIES.find(p => p.cityTier === selectedTier) || RECRUITMENT_POLICIES[0];

  // Calculations
  const dailyTotalOrders = targetStores * avgDailyOrders;
  const dailyTotalGMV = dailyTotalOrders * avgOrderAmount;
  const monthlyTotalGMV = dailyTotalGMV * 30;
  const yearlyTotalGMV = dailyTotalGMV * 365;

  // Platform standard service fee is 3%
  const platformTechFeeYearly = yearlyTotalGMV * 0.03;

  // City Partner gets 80% of platform tech fee (or tier commission)
  const cityPartnerYearlyCommission = platformTechFeeYearly * policy.commissionRate;
  const cityPartnerMonthlyCommission = cityPartnerYearlyCommission / 12;

  // Order referral reward (0.3 yuan per order)
  const yearlyReferralFee = dailyTotalOrders * 365 * policy.referralFeePerOrder;

  // Service Provider (Level 2) estimated annual share (approx 12%)
  const serviceProviderYearlyShare = platformTechFeeYearly * 0.12;

  // Total Initial Investment
  const totalInvestment = policy.cooperationFee + policy.deposit; // 万
  const paybackMonths = totalInvestment > 0 ? (totalInvestment * 10000) / (cityPartnerMonthlyCommission) : 0;

  return (
    <div className="space-y-6">
      {/* Title & Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-amber-200" />
            <span className="text-xs font-bold bg-white/20 px-2.5 py-0.5 rounded-full border border-white/30">
              拼就乐 2024招商加盟战略
            </span>
          </div>
          <h2 className="text-xl font-black">城市合伙人招商政策与收益测算模型</h2>
          <p className="text-xs text-orange-100 mt-1 max-w-xl">
            门店0费用入驻 · 订单实时拆账分润 · 转介绍多维变现 · 平台流量会销全免扶持
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 text-center shrink-0">
          <div className="text-[10px] text-amber-200">综合首期合伙人最高分润比例</div>
          <div className="text-3xl font-black text-amber-300">80%</div>
        </div>
      </div>

      {/* Grid: Policy Benchmark Table + Interactive ROI Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Standard City Policy Parameters (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-orange-600" />
              全国城市合伙人招商政策梯队
            </h3>
            <span className="text-xs text-gray-400">单位：万元</span>
          </div>

          <div className="space-y-3">
            {RECRUITMENT_POLICIES.map(p => (
              <div
                key={p.cityTier}
                onClick={() => setSelectedTier(p.cityTier)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedTier === p.cityTier
                    ? 'bg-orange-50/80 border-orange-500 ring-2 ring-orange-500/20 shadow-xs'
                    : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                    {p.cityTier}
                    {selectedTier === p.cityTier && (
                      <CheckCircle2 className="w-4 h-4 text-orange-600" />
                    )}
                  </span>
                  <span className="text-xs font-bold text-orange-600">
                    分润比例: {(p.commissionRate * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white p-2 rounded-lg border border-gray-200/80">
                    <div className="text-[10px] text-gray-400">合作费</div>
                    <div className="font-black text-gray-800">{p.cooperationFee} 万</div>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-gray-200/80">
                    <div className="text-[10px] text-gray-400">保证金</div>
                    <div className="font-black text-gray-800">{p.deposit} 万</div>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-gray-200/80">
                    <div className="text-[10px] text-gray-400">推荐奖励</div>
                    <div className="font-black text-emerald-600">{(p.recommendRewardRate * 100).toFixed(0)}%</div>
                  </div>
                </div>

                <div className="mt-2 text-[11px] text-gray-500 flex items-center justify-between pt-2 border-t border-gray-200/60">
                  <span>单笔订单转介绍: <strong>¥{p.referralFeePerOrder}/单</strong></span>
                  <span>会销扶持: <strong>全免 {p.freeEventSupportCount} 场</strong></span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center gap-1 text-amber-800">
              <Gift className="w-3.5 h-3.5" /> 平台独家赋能扶持:
            </div>
            <ul className="list-disc list-inside text-[11px] space-y-0.5 text-amber-800/90">
              <li>平台免费提供桌面智能音箱喇叭桌牌设备物料</li>
              <li>总部派驻会销导师协助开办本地招商发布会</li>
              <li>提供独家区域数据隔离后台与多级分润算法结算支持</li>
            </ul>
          </div>
        </div>

        {/* Right: Interactive ROI Profit Calculator (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Calculator className="w-4 h-4 text-orange-600" />
              合伙人辖区体量与收益仿真测算器
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              拖动下方滑块，实时计算辖区开拓门店规模对应的年化收益与回本周期
            </p>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            {/* Slider 1: Stores Count */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-medium text-gray-700">拓展开店目标 (家):</span>
                <span className="font-black text-orange-600 text-sm">{targetStores} 家门店</span>
              </div>
              <input
                type="range"
                min="50"
                max="1000"
                step="10"
                value={targetStores}
                onChange={e => setTargetStores(Number(e.target.value))}
                className="w-full accent-orange-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 2: Daily Orders per Store */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-medium text-gray-700">单店日均出单数 (笔):</span>
                <span className="font-black text-orange-600 text-sm">{avgDailyOrders} 单/天</span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                step="5"
                value={avgDailyOrders}
                onChange={e => setAvgDailyOrders(Number(e.target.value))}
                className="w-full accent-orange-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 3: Average Order Value */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-medium text-gray-700">客单价平均客单 (元):</span>
                <span className="font-black text-orange-600 text-sm">¥{avgOrderAmount} 元/单</span>
              </div>
              <input
                type="range"
                min="20"
                max="300"
                step="5"
                value={avgOrderAmount}
                onChange={e => setAvgOrderAmount(Number(e.target.value))}
                className="w-full accent-orange-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Dynamic Result Summary Board */}
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-5 rounded-2xl border border-orange-200/80 space-y-4">
            <div className="text-xs font-bold text-gray-800 flex items-center justify-between border-b border-orange-200/60 pb-2">
              <span>测算结果概览 ({selectedTier})</span>
              <span className="text-[11px] text-orange-700 font-normal">平台抽点基准: 3%</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white p-3 rounded-xl border border-orange-100 shadow-2xs">
                <div className="text-[10px] text-gray-400">辖区年化流转 GMV</div>
                <div className="text-lg font-black text-gray-900 mt-0.5">
                  ¥{(yearlyTotalGMV / 10000).toFixed(1)} 万元
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-orange-100 shadow-2xs">
                <div className="text-[10px] text-gray-400">日均产生订单总量</div>
                <div className="text-lg font-black text-blue-600 mt-0.5">
                  {dailyTotalOrders.toLocaleString()} 单/日
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-4 rounded-xl shadow-sm text-center">
              <div className="text-xs text-orange-100 font-medium">
                城市合伙人预计年化分润纯收益 (80%分润比例)
              </div>
              <div className="text-3xl font-black text-amber-300 mt-1">
                ¥{cityPartnerYearlyCommission.toLocaleString('zh-CN', { maximumFractionDigits: 0 })} 元/年
              </div>
              <div className="text-xs text-orange-100 mt-1">
                相当于月均纯到账收入约: <strong>¥{(cityPartnerMonthlyCommission).toFixed(0)} 元/月</strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-orange-100">
                <div className="text-gray-500">额外订单转介绍年化收益</div>
                <div className="font-bold text-emerald-600 text-sm mt-0.5">
                  +¥{yearlyReferralFee.toLocaleString('zh-CN', { maximumFractionDigits: 0 })} 元
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-orange-100">
                <div className="text-gray-500">测算投入静态回本周期</div>
                <div className="font-bold text-gray-900 text-sm mt-0.5">
                  {paybackMonths > 0 ? `${paybackMonths.toFixed(1)} 个月` : '已回本'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
