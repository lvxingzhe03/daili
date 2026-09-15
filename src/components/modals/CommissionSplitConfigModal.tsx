import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, StoreBeneficiarySplit, UserRole } from '../../types';
import { defaultStoreBeneficiaries } from '../../data/mockData';
import {
  X,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Building,
  Store,
  Utensils,
  Bike,
  Monitor,
  Plus,
  Trash2,
  Calculator,
  UserPlus,
  Sparkles,
  RotateCcw,
  Check,
  ShieldCheck,
  Percent
} from 'lucide-react';

interface CommissionSplitConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreMerchant | null;
}

export const CommissionSplitConfigModal: React.FC<CommissionSplitConfigModalProps> = ({
  isOpen,
  onClose,
  store,
}) => {
  const { updateStoreSplitConfig, accounts } = useApp();

  if (!isOpen || !store) return null;

  // Initialize beneficiaries from store or fallback to default templates
  const initialBeneficiaries: StoreBeneficiarySplit[] =
    store.splitBeneficiaries && store.splitBeneficiaries.length > 0
      ? store.splitBeneficiaries
      : defaultStoreBeneficiaries;

  const [beneficiaries, setBeneficiaries] = useState<StoreBeneficiarySplit[]>(initialBeneficiaries);
  const [activeTab, setActiveTab] = useState<'beneficiaries' | 'simulator'>('beneficiaries');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New beneficiary form modal state
  const [isAddingBeneficiary, setIsAddingBeneficiary] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [customRoleName, setCustomRoleName] = useState<string>('二级代理商');
  const [customRoleType, setCustomRoleType] = useState<UserRole>('LEVEL_2');

  // Simulator state
  const [simDineInOrders, setSimDineInOrders] = useState<number>(50); // 50 orders
  const [simDineInGMV, setSimDineInGMV] = useState<number>(3000); // 3000 total
  const [simTakeawayPortions, setSimTakeawayPortions] = useState<number>(80); // 80 portions
  const [simCashierGMV, setSimCashierGMV] = useState<number>(5000); // 5000 cash gmv

  // Available agent accounts to add
  const availableAgents = accounts.filter(a => a.role !== 'HEADQUARTERS');

  // Handle adding a new beneficiary
  const handleAddBeneficiary = () => {
    let accName = '新分润合作方';
    let roleName = customRoleName;
    let accId = selectedAgentId || `beneficiary_${Date.now().toString().slice(-4)}`;

    if (selectedAgentId) {
      const found = accounts.find(a => a.id === selectedAgentId);
      if (found) {
        accName = found.name;
        roleName = found.levelName;
      }
    }

    const newBeneficiary: StoreBeneficiarySplit = {
      id: `beneficiary_${Date.now()}`,
      role: customRoleType,
      roleName: roleName,
      accountId: accId,
      accountName: accName,
      dineIn: {
        settlementType: 'GUARANTEED',
        calcMode: 'ORDER_FIXED',
        value: 1.0,
        desc: '默认仅从到店抽奖订单固定分润',
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        calcMode: 'ORDER_FIXED',
        value: 1.0,
        desc: '默认仅从外卖抽奖订单固定分润',
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: 'PERCENTAGE', // Cashier is strictly percentage only
        value: 20,
        desc: '从平台收银业务溢价中按比例分润 20% (扣除费率后)',
      },
    };

    setBeneficiaries(prev => [...prev, newBeneficiary]);
    setIsAddingBeneficiary(false);
    setSelectedAgentId('');
  };

  // Remove a beneficiary
  const handleRemoveBeneficiary = (id: string) => {
    setBeneficiaries(prev => prev.filter(b => b.id !== id));
  };

  // Update a specific beneficiary's business rule
  const updateBeneficiaryField = (
    beneficiaryId: string,
    business: 'dineIn' | 'takeaway' | 'cashier',
    updates: {
      calcMode?: 'PERCENTAGE' | 'ORDER_FIXED' | 'PORTION_FIXED';
      value?: number;
      desc?: string;
    }
  ) => {
    setBeneficiaries(prev =>
      prev.map(b => {
        if (b.id === beneficiaryId) {
          return {
            ...b,
            [business]: {
              ...b[business],
              ...updates,
              // Force cashier to always stay PERCENTAGE
              ...(business === 'cashier' ? { calcMode: 'PERCENTAGE' as const } : {}),
            },
          };
        }
        return b;
      })
    );
  };

  // Reset to default templates
  const handleResetDefault = () => {
    setBeneficiaries(defaultStoreBeneficiaries);
  };

  // Save changes
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSplitConfig(store.id, {
      splitBeneficiaries: beneficiaries,
    });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  // Calculation logic for simulator
  const calculateBeneficiaryEarnings = (b: StoreBeneficiarySplit) => {
    // 1. Dine-in earnings
    let dineInAmt = 0;
    if (b.dineIn.calcMode === 'ORDER_FIXED') {
      dineInAmt = simDineInOrders * b.dineIn.value;
    } else if (b.dineIn.calcMode === 'PORTION_FIXED') {
      dineInAmt = simDineInOrders * b.dineIn.value;
    } else {
      // Percentage
      dineInAmt = (simDineInGMV * b.dineIn.value) / 100;
    }

    // 2. Takeaway earnings
    let takeawayAmt = 0;
    if (b.takeaway.calcMode === 'PORTION_FIXED') {
      takeawayAmt = simTakeawayPortions * b.takeaway.value;
    } else if (b.takeaway.calcMode === 'ORDER_FIXED') {
      takeawayAmt = Math.round(simTakeawayPortions / 2) * b.takeaway.value;
    } else {
      takeawayAmt = (simTakeawayPortions * 35 * b.takeaway.value) / 100;
    }

    // 3. Cashier earnings (strictly percentage on premium pool, say 0.6% profit margin)
    const cashierProfitPool = simCashierGMV * 0.006;
    const cashierAmt = (cashierProfitPool * b.cashier.value) / 100;

    const total = dineInAmt + takeawayAmt + cashierAmt;
    return {
      dineInAmt: +dineInAmt.toFixed(2),
      takeawayAmt: +takeawayAmt.toFixed(2),
      cashierAmt: +cashierAmt.toFixed(2),
      total: +total.toFixed(2),
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-5xl my-6 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-white">
                  【{store.storeName}】商户分润设置
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950">
                  商户终端专属
                </span>
                {store.yinshengStatus === 'PASSED' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    银盛分账已激活
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                商户门店为最终分润结算对象 · 支持添加各层级代理（一级总代/二级运营/招商拓客）作为分润方，分别配置到店、外卖、收银机分润规则
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice Strip */}
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between text-xs text-amber-900 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>分润方业务规则规范：</strong>“到店/外卖”支持【按比例 / 按订单(元/单) / 按份数(元/单)】；“收银机”业务【严格限定按比例分润】。
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('beneficiaries')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'beneficiaries'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-100'
              }`}
            >
              分润方列表 ({beneficiaries.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'simulator'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-100'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>收益测算预览</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
          {savedSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                商户门店分润配置已成功保存并实时生效！银盛资金分账路由表已同步更新。
              </span>
            </div>
          )}

          {activeTab === 'beneficiaries' ? (
            <div className="space-y-4">
              {/* Beneficiary Header Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <span>当前商户门店收益分润方</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700">
                      已配置 {beneficiaries.length} 方
                    </span>
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    每笔交易结算时，银盛自动按以下各分润方设置分别划拨对应收益
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="重置为系统标准三级分润模版"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>恢复标准模版</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingBeneficiary(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>添加分润方</span>
                  </button>
                </div>
              </div>

              {/* Add Beneficiary Popover Modal */}
              {isAddingBeneficiary && (
                <div className="p-4 bg-orange-50/90 border-2 border-dashed border-orange-300 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-orange-950 text-xs flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-orange-600" />
                      <span>选择并添加新的分润方（各级代理 / 招商合伙人）</span>
                    </h5>
                    <button
                      type="button"
                      onClick={() => setIsAddingBeneficiary(false)}
                      className="text-gray-400 hover:text-gray-600 text-xs"
                    >
                      取消
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">
                        从现有代理商库选择：
                      </label>
                      <select
                        value={selectedAgentId}
                        onChange={e => {
                          const val = e.target.value;
                          setSelectedAgentId(val);
                          const matched = accounts.find(a => a.id === val);
                          if (matched) {
                            setCustomRoleName(matched.levelName);
                            setCustomRoleType(matched.role);
                          }
                        }}
                        className="w-full px-3 py-2 bg-white border border-orange-200 rounded-lg text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="">-- 选择系统内代理商账户 --</option>
                        {availableAgents.map(ag => (
                          <option key={ag.id} value={ag.id}>
                            {ag.name} ({ag.levelName} - {ag.region})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-1">
                        分润方角色类型：
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={customRoleName}
                          onChange={e => setCustomRoleName(e.target.value)}
                          placeholder="例如: 城市总代 / 区域招商"
                          className="flex-1 px-3 py-2 bg-white border border-orange-200 rounded-lg text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddBeneficiary}
                          className="px-4 py-2 bg-orange-600 text-white rounded-lg text-xs font-bold hover:bg-orange-700 shrink-0 shadow-2xs"
                        >
                          确认添加
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Beneficiaries List */}
              <div className="space-y-4">
                {beneficiaries.map((beneficiary, idx) => (
                  <div
                    key={beneficiary.id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden transition-all hover:border-orange-300"
                  >
                    {/* Beneficiary Header */}
                    <div className="px-5 py-3.5 bg-slate-50 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-orange-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900 text-sm">
                              {beneficiary.accountName}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200">
                              {beneficiary.roleName}
                            </span>
                            <span className="text-[11px] text-gray-400 font-mono">
                              ID: {beneficiary.accountId}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Remove Button */}
                      {beneficiaries.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBeneficiary(beneficiary.id)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors self-end sm:self-center cursor-pointer"
                          title="移除该分润方"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>删除分润方</span>
                        </button>
                      )}
                    </div>

                    {/* 3 Business Settings Grid */}
                    <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* 1. 到店业务 */}
                      <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold text-orange-950">
                            <Utensils className="w-4 h-4 text-orange-600" />
                            <span>1. 到店业务</span>
                          </div>
                          <span className="text-[10px] font-semibold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded">
                            保底结算
                          </span>
                        </div>

                        {/* Mode Selector: 3 options */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润计算方式：
                          </label>
                          <div className="grid grid-cols-3 gap-1 bg-white p-0.5 rounded-lg border border-orange-200">
                            <button
                              type="button"
                              onClick={() =>
                                updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                  calcMode: 'PERCENTAGE',
                                })
                              }
                              className={`py-1 text-[11px] font-bold rounded transition-colors ${
                                beneficiary.dineIn.calcMode === 'PERCENTAGE'
                                  ? 'bg-orange-500 text-white shadow-2xs'
                                  : 'text-gray-600 hover:bg-orange-50'
                              }`}
                            >
                              按比例
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                  calcMode: 'ORDER_FIXED',
                                })
                              }
                              className={`py-1 text-[11px] font-bold rounded transition-colors ${
                                beneficiary.dineIn.calcMode === 'ORDER_FIXED'
                                  ? 'bg-orange-500 text-white shadow-2xs'
                                  : 'text-gray-600 hover:bg-orange-50'
                              }`}
                            >
                              按订单
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                  calcMode: 'PORTION_FIXED',
                                })
                              }
                              className={`py-1 text-[11px] font-bold rounded transition-colors ${
                                beneficiary.dineIn.calcMode === 'PORTION_FIXED'
                                  ? 'bg-orange-500 text-white shadow-2xs'
                                  : 'text-gray-600 hover:bg-orange-50'
                              }`}
                            >
                              按份数
                            </button>
                          </div>
                        </div>

                        {/* Value Input with Unit */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润数额：
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              step={beneficiary.dineIn.calcMode === 'PERCENTAGE' ? '0.1' : '0.01'}
                              value={beneficiary.dineIn.value}
                              onChange={e =>
                                updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                  value: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold text-gray-900 pr-16 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-500">
                              {beneficiary.dineIn.calcMode === 'PERCENTAGE'
                                ? '%'
                                : beneficiary.dineIn.calcMode === 'ORDER_FIXED'
                                ? '元/单'
                                : '元/份'}
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润说明：
                          </label>
                          <input
                            type="text"
                            value={beneficiary.dineIn.desc || ''}
                            onChange={e =>
                              updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                desc: e.target.value,
                              })
                            }
                            placeholder="如: 到店抽奖订单保底收益"
                            className="w-full px-2.5 py-1 text-[11px] bg-white border border-gray-200 rounded-lg text-gray-700"
                          />
                        </div>
                      </div>

                      {/* 2. 外卖业务 */}
                      <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold text-amber-950">
                            <Bike className="w-4 h-4 text-amber-600" />
                            <span>2. 外卖业务</span>
                          </div>
                          <span className="text-[10px] font-semibold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded">
                            保底结算
                          </span>
                        </div>

                        {/* Mode Selector: 3 options */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润计算方式：
                          </label>
                          <div className="grid grid-cols-3 gap-1 bg-white p-0.5 rounded-lg border border-amber-200">
                            <button
                              type="button"
                              onClick={() =>
                                updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                  calcMode: 'PERCENTAGE',
                                })
                              }
                              className={`py-1 text-[11px] font-bold rounded transition-colors ${
                                beneficiary.takeaway.calcMode === 'PERCENTAGE'
                                  ? 'bg-amber-500 text-white shadow-2xs'
                                  : 'text-gray-600 hover:bg-amber-50'
                              }`}
                            >
                              按比例
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                  calcMode: 'ORDER_FIXED',
                                })
                              }
                              className={`py-1 text-[11px] font-bold rounded transition-colors ${
                                beneficiary.takeaway.calcMode === 'ORDER_FIXED'
                                  ? 'bg-amber-500 text-white shadow-2xs'
                                  : 'text-gray-600 hover:bg-amber-50'
                              }`}
                            >
                              按订单
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                  calcMode: 'PORTION_FIXED',
                                })
                              }
                              className={`py-1 text-[11px] font-bold rounded transition-colors ${
                                beneficiary.takeaway.calcMode === 'PORTION_FIXED'
                                  ? 'bg-amber-500 text-white shadow-2xs'
                                  : 'text-gray-600 hover:bg-amber-50'
                              }`}
                            >
                              按份数
                            </button>
                          </div>
                        </div>

                        {/* Value Input with Unit */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润数额：
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              step={beneficiary.takeaway.calcMode === 'PERCENTAGE' ? '0.1' : '0.01'}
                              value={beneficiary.takeaway.value}
                              onChange={e =>
                                updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                  value: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold text-gray-900 pr-16 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-500">
                              {beneficiary.takeaway.calcMode === 'PERCENTAGE'
                                ? '%'
                                : beneficiary.takeaway.calcMode === 'ORDER_FIXED'
                                ? '元/单'
                                : '元/份'}
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润说明：
                          </label>
                          <input
                            type="text"
                            value={beneficiary.takeaway.desc || ''}
                            onChange={e =>
                              updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                desc: e.target.value,
                              })
                            }
                            placeholder="如: 外卖随餐抽奖份数分润"
                            className="w-full px-2.5 py-1 text-[11px] bg-white border border-gray-200 rounded-lg text-gray-700"
                          />
                        </div>
                      </div>

                      {/* 3. 收银机业务 (Strictly PERCENTAGE only) */}
                      <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold text-blue-950">
                            <Monitor className="w-4 h-4 text-blue-600" />
                            <span>3. 收银机业务</span>
                          </div>
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                            溢价分成
                          </span>
                        </div>

                        {/* Mode indicator: strictly percentage */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润计算方式：
                          </label>
                          <div className="bg-blue-100/70 border border-blue-200 px-3 py-1.5 rounded-lg flex items-center justify-between">
                            <span className="text-[11px] font-bold text-blue-900">
                              按比例 (%)
                            </span>
                            <span className="text-[10px] font-semibold text-blue-700 bg-white px-1.5 py-0.5 rounded shadow-2xs">
                              限定规则: 仅限按比例
                            </span>
                          </div>
                        </div>

                        {/* Value Input */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            溢价分成比例：
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              step="0.1"
                              value={beneficiary.cashier.value}
                              onChange={e =>
                                updateBeneficiaryField(beneficiary.id, 'cashier', {
                                  value: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold text-gray-900 pr-10 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">
                              %
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            分润说明：
                          </label>
                          <input
                            type="text"
                            value={beneficiary.cashier.desc || ''}
                            onChange={e =>
                              updateBeneficiaryField(beneficiary.id, 'cashier', {
                                desc: e.target.value,
                              })
                            }
                            placeholder="如: 平台收银溢价分成"
                            className="w-full px-2.5 py-1 text-[11px] bg-white border border-gray-200 rounded-lg text-gray-700"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Simulator Tab */
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Calculator className="w-5 h-5 text-orange-600" />
                  <h4 className="font-bold text-gray-900 text-sm">
                    三大业务线实时交易分账收益测算器
                  </h4>
                  <span className="text-xs text-gray-500 ml-auto">
                    输入模拟订单量与流水，系统将实时计算各分润方收益
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-200">
                    <label className="block font-bold text-orange-950 mb-1">到店抽奖单量 (单)：</label>
                    <input
                      type="number"
                      value={simDineInOrders}
                      onChange={e => setSimDineInOrders(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                  <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-200">
                    <label className="block font-bold text-orange-950 mb-1">到店流水GMV (元)：</label>
                    <input
                      type="number"
                      value={simDineInGMV}
                      onChange={e => setSimDineInGMV(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                  <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200">
                    <label className="block font-bold text-amber-950 mb-1">外卖抽奖份数 (份)：</label>
                    <input
                      type="number"
                      value={simTakeawayPortions}
                      onChange={e => setSimTakeawayPortions(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200">
                    <label className="block font-bold text-blue-950 mb-1">收银扫码流水 (元)：</label>
                    <input
                      type="number"
                      value={simCashierGMV}
                      onChange={e => setSimCashierGMV(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                </div>

                {/* Calculation Results Table */}
                <div className="overflow-x-auto border border-gray-200 rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-gray-200">
                      <tr>
                        <th className="py-2.5 px-3">分润方名称</th>
                        <th className="py-2.5 px-3">代理层级</th>
                        <th className="py-2.5 px-3 text-right">到店业务收益</th>
                        <th className="py-2.5 px-3 text-right">外卖业务收益</th>
                        <th className="py-2.5 px-3 text-right">收银业务收益</th>
                        <th className="py-2.5 px-3 text-right font-black text-orange-600">
                          预估总收益合计
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {beneficiaries.map(b => {
                        const res = calculateBeneficiaryEarnings(b);
                        return (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-gray-900">
                              {b.accountName}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
                                {b.roleName}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-orange-700">
                              ¥{res.dineInAmt.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-amber-700">
                              ¥{res.takeawayAmt.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-blue-700">
                              ¥{res.cashierAmt.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-orange-600 text-sm">
                              ¥{res.total.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-gray-500">
            <span>
              已配置 <strong>{beneficiaries.length}</strong> 个分润方 · 最终收益由银盛支付对公商户分账引擎实时结算
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>保存商户分润方案</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
