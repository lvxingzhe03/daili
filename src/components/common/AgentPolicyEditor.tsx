import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AgentPolicyConfig,
  CityTier,
  FeePaymentStatus,
  UserRole,
  AllocationPlanType,
} from '../../types';
import {
  CITY_TIER_POLICIES,
  PLATFORM_REFERRAL_INCENTIVES,
  ROLE_DEFAULT_POLICIES,
} from '../../data/agentPolicyData';
import {
  Coins,
  ShieldCheck,
  Package,
  Award,
  Gift,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  TableProperties,
  Sparkles,
  Info,
} from 'lucide-react';

interface AgentPolicyEditorProps {
  role: UserRole;
  region?: string;
  policy: AgentPolicyConfig;
  onChange: (updated: AgentPolicyConfig) => void;
  compact?: boolean;
  defaultExpanded?: boolean;
}

export const AgentPolicyEditor: React.FC<AgentPolicyEditorProps> = ({
  role,
  policy,
  onChange,
  compact = false,
  defaultExpanded = false,
}) => {
  const { viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE' || compact;
  const [showFullTableModal, setShowFullTableModal] = useState(false);
  const [showReferrals, setShowReferrals] = useState(false);
  const [isPolicyExpanded, setIsPolicyExpanded] = useState(defaultExpanded);

  const isLevel1 = role === 'LEVEL_1';
  const currentTier = policy.cityTier || 'TIER_1';
  const tierPolicy = CITY_TIER_POLICIES[currentTier];
  const nonL1Defaults = role !== 'HEADQUARTERS' && role !== 'LEVEL_1' ? ROLE_DEFAULT_POLICIES[role] : null;

  // Handle switching city tier (only for Level 1)
  const handleCityTierChange = (tier: CityTier) => {
    const targetPolicy = CITY_TIER_POLICIES[tier];
    const defaultOption = targetPolicy.productOptions[0];

    onChange({
      ...policy,
      cityTier: tier,
      cooperationFee: targetPolicy.cooperationFee,
      depositAmount: targetPolicy.depositAmount,
      productAllocation: {
        planType: defaultOption.planType,
        goldCount: defaultOption.count,
        silverCount: undefined,
        deviceCount: defaultOption.deviceCount,
        desc: defaultOption.label,
      },
      annualTargetBenefit: targetPolicy.annualTargetBenefit,
      cooperationRights: [...targetPolicy.cooperationRights],
      referralIncentives: [...PLATFORM_REFERRAL_INCENTIVES],
    });
  };

  // Switch Fee Status ('PENDING' | 'PAID')
  const toggleFeeStatus = () => {
    const nextStatus: FeePaymentStatus = policy.cooperationFeeStatus === 'PAID' ? 'PENDING' : 'PAID';
    onChange({
      ...policy,
      cooperationFeeStatus: nextStatus,
    });
  };

  // Switch Deposit Status ('PENDING' | 'PAID')
  const toggleDepositStatus = () => {
    const nextStatus: FeePaymentStatus = policy.depositStatus === 'PAID' ? 'PENDING' : 'PAID';
    onChange({
      ...policy,
      depositStatus: nextStatus,
    });
  };

  // Switch Allocation Option for Level 1
  const handleSelectOption = (planType: AllocationPlanType, label: string, deviceCount: number, count?: number) => {
    onChange({
      ...policy,
      productAllocation: {
        planType,
        goldCount: planType === 'GOLD' ? count : undefined,
        silverCount: planType === 'SILVER' ? count : undefined,
        deviceCount,
        desc: label,
      },
    });
  };

  return (
    <div className="space-y-3">
      {/* 居中箭头折叠/展开指示栏 */}
      <div className="flex items-center justify-center pt-0.5 pb-0.5">
        <button
          type="button"
          onClick={() => setIsPolicyExpanded(prev => !prev)}
          className="group inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-300 text-xs text-slate-700 hover:text-orange-600 font-semibold shadow-2xs transition-all cursor-pointer"
        >
          <Coins className="w-3.5 h-3.5 text-orange-500" />
          <span>{isPolicyExpanded ? '点击收起代理政策与权益配置' : '点击展开代理政策与权益配置 (含政策标准表)'}</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 group-hover:text-orange-600 transition-transform duration-200 ${
              isPolicyExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* 展开才全部显示 (默认隐藏，包含“代理政策与权益配置/查看政策标准表”及全部下属内容) */}
      {isPolicyExpanded && (
        <div className="space-y-3 animate-in fade-in duration-200">
          {/* Policy Top Bar / Tier Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <Coins className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-800">代理政策与权益配置</span>
                  <span className="text-[10px] bg-orange-100 text-orange-700 font-semibold px-1.5 py-0.5 rounded">
                    {isLevel1 ? '城市合伙政策' : nonL1Defaults?.roleName || '服务商代理政策'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500">
                  包含合作费用、履约保证金、产品配货额度与核心权益
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFullTableModal(true)}
                className="px-2.5 py-1 text-xs font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <TableProperties className="w-3.5 h-3.5 text-gray-500" />
                <span>查看政策标准表</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPolicyExpanded(false)}
                className="px-2 py-1 text-xs text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-lg transition-colors cursor-pointer font-medium"
                title="收起此区域"
              >
                收起
              </button>
            </div>
          </div>

          {/* If Level 1: City Tier Tab Selector */}
      {isLevel1 && (
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-gray-700">
            城市代理商级别梯次：
          </label>
          <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {(['TIER_1', 'TIER_2', 'TIER_3', 'TIER_OTHER'] as CityTier[]).map(tierKey => {
              const item = CITY_TIER_POLICIES[tierKey];
              const isSelected = currentTier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => handleCityTierChange(tierKey)}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {isMobile && (
                        <span className={`text-[11px] font-mono ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                          合作费 {item.cooperationFeeWan}万 · 保证金 {item.depositWan}万
                        </span>
                      )}
                      {isSelected && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                      )}
                    </div>
                  </div>
                  {!isMobile && (
                    <div className={`text-[11px] mt-1 font-mono ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                      合作费 {item.cooperationFeeWan}万 · 保证金 {item.depositWan}万
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Row: 合作费用 & 保证金 (含待交/已交状态切换 - 无彩色) */}
      <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {/* 1. 合作费用 */}
        <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-xs font-bold text-gray-800">合作费用</span>
              <span className="text-[10px] text-gray-400">
                ({isLevel1 ? `${tierPolicy.name}基准 ${tierPolicy.cooperationFeeWan}万元` : '依据代理层级标准'})
              </span>
            </div>

            {/* 缴纳状态切换: 未交 / 已交 (不用彩色) */}
            <button
              type="button"
              onClick={toggleFeeStatus}
              className={`px-2 py-0.5 rounded text-[11px] font-medium border flex items-center gap-1 cursor-pointer transition-colors ${
                policy.cooperationFeeStatus === 'PAID'
                  ? 'bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200'
                  : 'bg-white text-gray-500 border-dashed border-gray-300 hover:bg-gray-50'
              }`}
              title="点击切换缴纳状态 (未交/已交)"
            >
              {policy.cooperationFeeStatus === 'PAID' ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-gray-700" />
                  <span>已交</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span>未交</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">¥</span>
              <input
                type="number"
                value={policy.cooperationFee}
                onChange={e => onChange({ ...policy, cooperationFee: Number(e.target.value) || 0 })}
                step={10000}
                min={0}
                className="w-full pl-6 pr-12 py-1.5 text-xs font-mono font-bold text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-gray-500 focus:outline-none"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-500">
                元 ({(policy.cooperationFee / 10000).toFixed(1)}万)
              </span>
            </div>
          </div>
          <div className="text-[10px] text-gray-400 flex items-center justify-between">
            <span>支持自定义调整实际签约合作费用金额</span>
            <span className="text-gray-500">状态：未交 / 已交</span>
          </div>
        </div>

        {/* 2. 保证金 */}
        <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-xs font-bold text-gray-800">保证金 (履约保障)</span>
              <span className="text-[10px] text-gray-400">
                ({isLevel1 ? `${tierPolicy.name}基准 ${tierPolicy.depositWan}万元` : '标准合规履约金'})
              </span>
            </div>

            {/* 缴纳状态切换: 未交 / 已交 (不用彩色) */}
            <button
              type="button"
              onClick={toggleDepositStatus}
              className={`px-2 py-0.5 rounded text-[11px] font-medium border flex items-center gap-1 cursor-pointer transition-colors ${
                policy.depositStatus === 'PAID'
                  ? 'bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200'
                  : 'bg-white text-gray-500 border-dashed border-gray-300 hover:bg-gray-50'
              }`}
              title="点击切换缴纳状态 (未交/已交)"
            >
              {policy.depositStatus === 'PAID' ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-gray-700" />
                  <span>已交</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span>未交</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">¥</span>
              <input
                type="number"
                value={policy.depositAmount}
                onChange={e => onChange({ ...policy, depositAmount: Number(e.target.value) || 0 })}
                step={5000}
                min={0}
                className="w-full pl-6 pr-12 py-1.5 text-xs font-mono font-bold text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-gray-500 focus:outline-none"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-500">
                元 ({(policy.depositAmount / 10000).toFixed(1)}万)
              </span>
            </div>
          </div>
          <div className="text-[10px] text-gray-400 flex items-center justify-between">
            <span>合同期满无违规足额退还</span>
            <span className="text-gray-500">状态：未交 / 已交</span>
          </div>
        </div>
      </div>

      {/* 3. 产品配货 (Product Allocation) */}
      <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-bold text-gray-800">产品配货方案</span>
          </div>
          <span className="text-[11px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded font-medium">
            {isLevel1 ? '3选1政策配货' : '层级专属硬件配额'}
          </span>
        </div>

        {isLevel1 ? (
          <div className={`grid gap-2 pt-0.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
            {tierPolicy.productOptions.map(opt => {
              const isSelected = policy.productAllocation?.planType === opt.planType;
              return (
                <button
                  key={opt.planType}
                  type="button"
                  onClick={() => handleSelectOption(opt.planType, opt.label, opt.deviceCount, opt.count)}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gray-100 border-gray-400 text-gray-900 font-medium'
                      : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800">
                      {opt.label}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1 line-clamp-1">{opt.valueDesc}</p>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <span className="font-semibold text-gray-800">
                {policy.productAllocation?.desc || nonL1Defaults?.productAllocationDesc}
              </span>
              <p className="text-[10px] text-gray-500">
                含智能桌牌物料包、移动播报终端设备
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-mono text-gray-700 font-semibold">
                配货设备: {policy.productAllocation?.deviceCount || nonL1Defaults?.deviceCount || 50} 套
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4. 年度达标福利 & 合作权益 */}
      <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {/* 年度达标福利 */}
        <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-bold text-gray-800">年度达标福利</span>
          </div>
          <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
            <div className="text-xs font-semibold text-gray-800">
              {policy.annualTargetBenefit || tierPolicy.annualTargetBenefit}
            </div>
            <p className="text-[10px] text-gray-500">
              以自然年实际结算有效GMV或拓店指标为核准依据
            </p>
          </div>
        </div>

        {/* 合作权益 */}
        <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
          <div className="flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-bold text-gray-800">核心合作权益</span>
          </div>
          <div className="p-2 bg-gray-50 rounded-lg border border-gray-200 space-y-1 text-[11px] text-gray-700">
            {(policy.cooperationRights || tierPolicy.cooperationRights).map((cr, idx) => (
              <div key={idx} className="flex items-start gap-1">
                <span className="text-gray-500 font-bold shrink-0">{idx + 1}.</span>
                <span className="leading-tight">{cr.replace(/^[0-9]+[、.]\s*/, '')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. 推荐奖励权益 (可展开查看) */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <button
          type="button"
          onClick={() => setShowReferrals(!showReferrals)}
          className="w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 flex items-center justify-between text-xs font-medium text-gray-700 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-gray-500" />
            <span className="font-semibold text-gray-800">推荐奖励权益 (全平台通用)</span>
            <span className="text-[10px] text-gray-400">成功推荐各级合伙人享分成奖励</span>
          </div>
          {showReferrals ? (
            <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          )}
        </button>

        {showReferrals && (
          <div className="p-3 bg-white space-y-1.5 border-t border-gray-100">
            {PLATFORM_REFERRAL_INCENTIVES.map((inc, i) => (
              <div key={i} className="text-xs text-gray-700 flex items-center gap-2 py-0.5">
                <span className="w-4 h-4 rounded-full bg-gray-100 text-gray-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span>{inc.replace(/^[0-9]+[、.]\s*/, '')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )}

      {/* Full Policy Matrix Modal */}
      {showFullTableModal && (
        <div className={`fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center animate-in fade-in ${
          isMobile ? 'pt-10 pb-5 px-2.5' : 'p-3 sm:p-5'
        }`}>
          <div className={`bg-white rounded-2xl flex flex-col overflow-hidden shadow-2xl border border-gray-200 ${
            isMobile ? 'w-full max-w-full max-h-[88%]' : 'max-w-4xl w-full max-h-[90vh]'
          }`}>
            {/* Modal Header */}
            <div className={`${isMobile ? 'p-3' : 'p-4'} bg-slate-900 text-white flex items-center justify-between shrink-0`}>
              <div className="flex items-center gap-2 min-w-0">
                <TableProperties className="w-4 h-4 text-gray-300 shrink-0" />
                <div className="min-w-0">
                  <h3 className={`${isMobile ? 'text-xs' : 'text-base'} font-bold truncate`}>拼就乐代理招商政策一览表</h3>
                  <p className="text-[10px] text-gray-400 truncate">城市代理商梯次标准与权益全景矩阵</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFullTableModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className={`${isMobile ? 'p-3' : 'p-4 sm:p-5'} overflow-y-auto space-y-3 text-xs flex-1`}>
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className={`w-full text-left border-collapse ${isMobile ? 'min-w-[460px]' : ''}`}>
                  <thead>
                    <tr className="bg-gray-100 text-gray-800 font-bold border-b border-gray-200">
                      <th className="p-2.5 border-r border-gray-200 text-center w-24 bg-gray-50">权益/级别</th>
                      <th className="p-2.5 border-r border-gray-200 text-center w-32">一类城市</th>
                      <th className="p-2.5 border-r border-gray-200 text-center w-32">二类城市</th>
                      <th className="p-2.5 border-r border-gray-200 text-center w-32">三类城市</th>
                      <th className="p-2.5 text-center w-32">其他城市</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-700">
                    <tr className="hover:bg-gray-50/80">
                      <td className="p-3 font-bold bg-gray-50 border-r border-gray-200 text-center">合作费用</td>
                      <td className="p-3 border-r border-gray-200 text-center font-bold text-gray-900 font-mono text-sm">60 万</td>
                      <td className="p-3 border-r border-gray-200 text-center font-bold text-gray-900 font-mono text-sm">40 万</td>
                      <td className="p-3 border-r border-gray-200 text-center font-bold text-gray-900 font-mono text-sm">30 万</td>
                      <td className="p-3 text-center font-bold text-gray-900 font-mono text-sm">10 万</td>
                    </tr>
                    <tr className="hover:bg-gray-50/80">
                      <td className="p-3 font-bold bg-gray-50 border-r border-gray-200 text-center">保证金</td>
                      <td className="p-3 border-r border-gray-200 text-center font-bold text-gray-800 font-mono">5 万</td>
                      <td className="p-3 border-r border-gray-200 text-center font-bold text-gray-800 font-mono">3 万</td>
                      <td className="p-3 border-r border-gray-200 text-center font-bold text-gray-800 font-mono">1 万</td>
                      <td className="p-3 text-center font-bold text-gray-800 font-mono">1 万</td>
                    </tr>
                    <tr className="hover:bg-gray-50/80">
                      <td className="p-3 font-bold bg-gray-50 border-r border-gray-200 text-center align-middle">产品配货</td>
                      <td className="p-3 border-r border-gray-200 text-center space-y-1">
                        <div>10 金 (价值 80 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div>20 银 (价值 80 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div className="font-semibold text-gray-900">1000 套设备</div>
                      </td>
                      <td className="p-3 border-r border-gray-200 text-center space-y-1">
                        <div>8 金 (价值 64 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div>16 银 (价值 64 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div className="font-semibold text-gray-900">800 套设备</div>
                      </td>
                      <td className="p-3 border-r border-gray-200 text-center space-y-1">
                        <div>6 金 (价值 48 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div>12 银 (价值 48 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div className="font-semibold text-gray-900">600 套设备</div>
                      </td>
                      <td className="p-3 text-center space-y-1">
                        <div>3 金 (价值 24 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div>6 银 (价值 24 万)</div>
                        <div className="text-gray-400 text-[10px]">或</div>
                        <div className="font-semibold text-gray-900">300 套设备</div>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50/80">
                      <td className="p-3 font-bold bg-gray-50 border-r border-gray-200 text-center align-middle">推荐奖励权益</td>
                      <td colSpan={4} className="p-3 space-y-1 text-gray-800">
                        <div>1. 成功推荐一类城市合伙人，获 <span className="font-bold text-gray-900">20%/名</span> 奖励</div>
                        <div>2. 成功推荐二类城市合伙人，获 <span className="font-bold text-gray-900">18%/名</span> 奖励</div>
                        <div>3. 成功推荐三类城市合伙人，获 <span className="font-bold text-gray-900">16%/名</span> 奖励</div>
                        <div>4. 成功推荐其他城市合伙人，获 <span className="font-bold text-gray-900">10%/名</span> 奖励</div>
                        <div>5. 成功推荐金/银牌服务商，获 <span className="font-bold text-gray-900">0.5 万/名</span> 奖励</div>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50/80">
                      <td className="p-3 font-bold bg-gray-50 border-r border-gray-200 text-center align-middle">年度达标福利</td>
                      <td className="p-3 border-r border-gray-200 text-center space-y-1">
                        <div className="font-semibold text-gray-800">年销售≥3000 万:</div>
                        <div className="font-bold text-gray-900">免下年 80%合作费</div>
                      </td>
                      <td className="p-3 border-r border-gray-200 text-center space-y-1">
                        <div className="font-semibold text-gray-800">年销售≥1000 万:</div>
                        <div className="font-bold text-gray-900">免下年 80%合作费</div>
                      </td>
                      <td className="p-3 border-r border-gray-200 text-center space-y-1">
                        <div className="font-semibold text-gray-800">年销售≥800 万:</div>
                        <div className="font-bold text-gray-900">免下年 80%合作费</div>
                      </td>
                      <td className="p-3 text-center space-y-1">
                        <div className="font-semibold text-gray-800">年销售≥300 万:</div>
                        <div className="font-bold text-gray-900">免下年 80%合作费</div>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50/80">
                      <td className="p-3 font-bold bg-gray-50 border-r border-gray-200 text-center align-middle">合作权益</td>
                      <td colSpan={4} className="p-3 space-y-1 text-gray-800">
                        <div>1、享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益</div>
                        <div>2、面向一、二类城市合伙人，总部将拿出 <span className="font-bold text-gray-900">10-30%</span> 合作费用进行区域专属广告投流，助力成交</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowFullTableModal(false)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-black text-white font-medium rounded-lg text-xs transition-colors cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
