import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, StoreBeneficiarySplit, UserRole, OrderScopeType } from '../../types';
import { defaultStoreBeneficiaries } from '../../data/mockData';
import {
  X,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Utensils,
  Bike,
  Monitor,
  Plus,
  Trash2,
  Calculator,
  UserPlus,
  RotateCcw,
  Check,
  ShieldCheck,
  Users,
  ChevronRight,
  Eye,
  Info,
  Clock,
  FileText,
  ShieldAlert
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
  const { updateStoreSplitConfig, accounts, viewMode, addUnifiedAudit, unifiedAudits, currentUser } = useApp();
  const isMobile = viewMode === 'MOBILE';

  const [beneficiaries, setBeneficiaries] = useState<StoreBeneficiarySplit[]>([]);
  const [activeTab, setActiveTab] = useState<'beneficiaries' | 'simulator'>('beneficiaries');
  // Sub-tab: 'ALL' to view all parties, or specific party id
  const [selectedPartyId, setSelectedPartyId] = useState<string>('ALL');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Deletion audit state
  const [deleteAuditTarget, setDeleteAuditTarget] = useState<StoreBeneficiarySplit | null>(null);
  const [deleteReason, setDeleteReason] = useState<string>('合作协议到期终止');
  const [auditSubmitSuccess, setAuditSubmitSuccess] = useState<string | null>(null);

  // New beneficiary form state
  const [isAddingBeneficiary, setIsAddingBeneficiary] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [customRoleName, setCustomRoleName] = useState<string>('二级代理商');
  const [customRoleType, setCustomRoleType] = useState<UserRole>('LEVEL_2');

  // Simulator state
  const [simDineInOrders, setSimDineInOrders] = useState<number>(50);
  const [simDineInGMV, setSimDineInGMV] = useState<number>(3000);
  const [simDineInDirectGMV, setSimDineInDirectGMV] = useState<number>(2000);
  const [simTakeawayPortions, setSimTakeawayPortions] = useState<number>(80);
  const [simTakeawayDirectGMV, setSimTakeawayDirectGMV] = useState<number>(1500);
  const [simCashierGMV, setSimCashierGMV] = useState<number>(5000);

  // Synchronize beneficiaries when store or modal open state changes
  useEffect(() => {
    if (isOpen && store) {
      const initialBeneficiaries: StoreBeneficiarySplit[] =
        store.splitBeneficiaries && store.splitBeneficiaries.length > 0
          ? store.splitBeneficiaries
          : defaultStoreBeneficiaries;
      setBeneficiaries(initialBeneficiaries);
      setSelectedPartyId('ALL');
      setSavedSuccess(false);
      setIsAddingBeneficiary(false);
      setSelectedAgentId('');
    }
  }, [isOpen, store]);

  if (!isOpen || !store) return null;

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
        orderScope: 'LOTTERY_ONLY',
        calcMode: 'ORDER_FIXED',
        value: 1.0,
        desc: '从平台到店业务毛利池中按订单分润',
        directCalcMode: 'PERCENTAGE',
        directValue: 5.0,
        directDesc: '到店直购分润',
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        orderScope: 'LOTTERY_ONLY',
        calcMode: 'ORDER_FIXED',
        value: 1.0,
        desc: '从平台外卖业务毛利池中按订单分润',
        directCalcMode: 'PERCENTAGE',
        directValue: 5.0,
        directDesc: '外卖直购分润',
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: 'PERCENTAGE',
        value: 20,
        desc: '从收银机点单业务溢价中按比例分润 20% (扣除费率后)',
      },
    };

    setBeneficiaries(prev => [...prev, newBeneficiary]);
    setSelectedPartyId(newBeneficiary.id);
    setIsAddingBeneficiary(false);
    setSelectedAgentId('');
  };

  // Check if a beneficiary has a pending deletion audit
  const isBeneficiaryPendingAudit = (beneficiaryId: string) => {
    if (!store) return false;
    return unifiedAudits.some(
      a =>
        a.category === 'SPLIT_AUDIT' &&
        a.status === 'pending' &&
        a.dataPayload?.storeId === store.id &&
        a.dataPayload?.beneficiaryId === beneficiaryId
    );
  };

  // Submit deletion request to platform risk & audit center
  const handleSubmitDeleteAudit = () => {
    if (!deleteAuditTarget || !store) return;
    const partyIdx = beneficiaries.findIndex(b => b.id === deleteAuditTarget.id) + 1;
    const reasonText = deleteReason.trim() || '合作协议到期终止';

    addUnifiedAudit({
      category: 'SPLIT_AUDIT',
      title: `申请移除门店分润方: ${deleteAuditTarget.accountName} (${deleteAuditTarget.roleName})`,
      targetId: store.id,
      targetName: store.storeName,
      targetDetail: `申请移除门店【${store.storeName}】的第 ${partyIdx} 分润方【${deleteAuditTarget.accountName}】(${deleteAuditTarget.roleName}, 账号ID: ${deleteAuditTarget.accountId})。申请原因：${reasonText}`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: '分润方移除申请',
      dataPayload: {
        storeId: store.id,
        storeName: store.storeName,
        beneficiaryId: deleteAuditTarget.id,
        beneficiaryName: deleteAuditTarget.accountName,
        roleName: deleteAuditTarget.roleName,
        accountId: deleteAuditTarget.accountId,
        partyIndex: partyIdx,
        reason: reasonText,
      },
    });

    setAuditSubmitSuccess(
      `已成功提交删除第 ${partyIdx} 分润方【${deleteAuditTarget.accountName}】的审核申请至【平台风控审批中心】。审核通过后将正式生效移除。`
    );
    setDeleteAuditTarget(null);
    setDeleteReason('合作协议到期终止');
  };

  // Update a specific beneficiary's business rule
  const updateBeneficiaryField = (
    beneficiaryId: string,
    business: 'dineIn' | 'takeaway' | 'cashier',
    updates: {
      orderScope?: OrderScopeType;
      calcMode?: 'PERCENTAGE' | 'ORDER_FIXED' | 'PORTION_FIXED';
      value?: number;
      desc?: string;
      directCalcMode?: 'PERCENTAGE';
      directValue?: number;
      directDesc?: string;
    }
  ) => {
    setBeneficiaries(prev =>
      prev.map(b => {
        if (b.id === beneficiaryId) {
          if (business === 'cashier') {
            return {
              ...b,
              cashier: {
                ...b.cashier,
                calcMode: 'PERCENTAGE' as const,
                ...(updates.value !== undefined ? { value: updates.value } : {}),
                ...(updates.desc !== undefined ? { desc: updates.desc } : {}),
              },
            };
          }
          return {
            ...b,
            [business]: {
              ...b[business],
              ...updates,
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
    setSelectedPartyId('ALL');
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
    let dineInLotteryAmt = 0;
    if (b.dineIn.calcMode === 'ORDER_FIXED') {
      dineInLotteryAmt = simDineInOrders * b.dineIn.value;
    } else if (b.dineIn.calcMode === 'PORTION_FIXED') {
      dineInLotteryAmt = simDineInOrders * b.dineIn.value;
    } else {
      dineInLotteryAmt = (simDineInGMV * b.dineIn.value) / 100;
    }
    let dineInDirectAmt = 0;
    if (b.dineIn.orderScope === 'LOTTERY_AND_DIRECT') {
      dineInDirectAmt = (simDineInDirectGMV * (b.dineIn.directValue ?? 0)) / 100;
    }
    const dineInAmt = dineInLotteryAmt + dineInDirectAmt;

    let takeawayLotteryAmt = 0;
    if (b.takeaway.calcMode === 'PORTION_FIXED') {
      takeawayLotteryAmt = simTakeawayPortions * b.takeaway.value;
    } else if (b.takeaway.calcMode === 'ORDER_FIXED') {
      takeawayLotteryAmt = Math.round(simTakeawayPortions / 2) * b.takeaway.value;
    } else {
      takeawayLotteryAmt = (simTakeawayPortions * 35 * b.takeaway.value) / 100;
    }
    let takeawayDirectAmt = 0;
    if (b.takeaway.orderScope === 'LOTTERY_AND_DIRECT') {
      takeawayDirectAmt = (simTakeawayDirectGMV * (b.takeaway.directValue ?? 0)) / 100;
    }
    const takeawayAmt = takeawayLotteryAmt + takeawayDirectAmt;

    const cashierProfitPool = simCashierGMV * 0.006;
    const cashierAmt = (cashierProfitPool * b.cashier.value) / 100;

    const total = dineInAmt + takeawayAmt + cashierAmt;
    return {
      dineInAmt: +dineInAmt.toFixed(2),
      dineInLotteryAmt: +dineInLotteryAmt.toFixed(2),
      dineInDirectAmt: +dineInDirectAmt.toFixed(2),
      takeawayAmt: +takeawayAmt.toFixed(2),
      takeawayLotteryAmt: +takeawayLotteryAmt.toFixed(2),
      takeawayDirectAmt: +takeawayDirectAmt.toFixed(2),
      cashierAmt: +cashierAmt.toFixed(2),
      total: +total.toFixed(2),
    };
  };

  // Helper to format rule summary text
  const formatRuleSummary = (b: StoreBeneficiarySplit) => {
    const dineInText =
      b.dineIn.calcMode === 'PERCENTAGE'
        ? `${b.dineIn.value}%`
        : b.dineIn.calcMode === 'ORDER_FIXED'
        ? `¥${b.dineIn.value}/单`
        : `¥${b.dineIn.value}/份`;
    const dineInDirect =
      b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? `+直购${b.dineIn.directValue}%` : '';

    const takeawayText =
      b.takeaway.calcMode === 'PERCENTAGE'
        ? `${b.takeaway.value}%`
        : b.takeaway.calcMode === 'ORDER_FIXED'
        ? `¥${b.takeaway.value}/单`
        : `¥${b.takeaway.value}/份`;
    const takeawayDirect =
      b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? `+直购${b.takeaway.directValue}%` : '';

    const cashierText = `${b.cashier.value}%`;

    return {
      dineIn: `${dineInText} ${dineInDirect}`.trim(),
      takeaway: `${takeawayText} ${takeawayDirect}`.trim(),
      cashier: cashierText,
    };
  };

  // Filtered beneficiaries to display based on party tab selection
  const displayedBeneficiaries =
    selectedPartyId === 'ALL'
      ? beneficiaries
      : beneficiaries.filter(b => b.id === selectedPartyId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div
        className={`bg-white rounded-2xl sm:rounded-xl shadow-xl border border-slate-200 my-2 sm:my-4 flex flex-col overflow-hidden text-slate-800 transition-all ${
          isMobile
            ? 'max-w-[390px] w-[calc(100%-16px)] max-h-[82vh] text-xs'
            : 'w-full max-w-5xl max-h-[92vh]'
        }`}
      >
        {/* Clean, Refined Header */}
        <div className="p-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
              <Sliders className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                  【{store.storeName}】商户分润
                </h3>
                {store.yinshengStatus === 'PASSED' && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] sm:text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    银盛已激活
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 truncate">
                按到店、外卖、收银独立配置分成 · 银盛结算实时划拨
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 ml-2">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 重点突出分润方总览：Prominent Beneficiary Architecture Bar */}
        <div className="bg-slate-50 p-3 sm:px-6 sm:py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-orange-600 text-white font-black text-xs shrink-0 shadow-xs">
              {beneficiaries.length}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1 flex-wrap">
                <span>当前共配置</span>
                <span className="text-orange-600 font-extrabold">{beneficiaries.length}</span>
                <span>方分润主体</span>
                <span className="text-[10px] font-normal text-slate-400 truncate">
                  ({beneficiaries.map(b => b.roleName).join(' + ')})
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                每笔订单交易资金将由支付通道按规则直接划拨
              </p>
            </div>
          </div>

          {/* Top View Mode Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-white p-0.5 rounded-lg border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('beneficiaries')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  activeTab === 'beneficiaries'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                分润规则配置
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('simulator')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'simulator'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>测算收益</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetDefault}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-medium flex items-center gap-1 transition-colors"
              title="重置为系统预设标准三级分润"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">恢复模版</span>
            </button>
          </div>
        </div>

        {/* Beneficiary Party Selector (全新胶囊分段形式，彻底杜绝滚动条) */}
        {activeTab === 'beneficiaries' && (
          <div className="bg-white px-6 py-2.5 border-b border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200/70">
                {/* 全部总览 */}
                <button
                  type="button"
                  onClick={() => setSelectedPartyId('ALL')}
                  className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedPartyId === 'ALL'
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>全部总览</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedPartyId === 'ALL'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {beneficiaries.length}方
                  </span>
                </button>

                {/* 各分润方胶囊选项卡 */}
                {beneficiaries.map((b, idx) => {
                  const isActive = selectedPartyId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedPartyId(b.id)}
                      title={`${b.accountName} (${b.roleName})`}
                      className={`px-2.5 py-1.5 text-xs rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                        isActive
                          ? 'bg-white text-orange-600 shadow-xs font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-0.5">
                        <span>第</span>
                        <span
                          className={`w-4 h-4 rounded text-white text-[10px] font-bold inline-flex items-center justify-center mx-0.5 ${
                            isActive ? 'bg-orange-600' : 'bg-slate-900'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span>方:</span>
                      </span>
                      <span className="font-semibold">{b.roleName}</span>
                    </button>
                  );
                })}
              </div>

              {/* 添加分润方操作 */}
              <button
                type="button"
                onClick={() => setIsAddingBeneficiary(true)}
                className="px-3 py-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg border border-dashed border-orange-300 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加分润方</span>
              </button>
            </div>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/60">
          {savedSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>商户分润方案已成功保存并实时生效，银盛资金分账路由表已同步更新。</span>
            </div>
          )}

          {auditSubmitSuccess && (
            <div className="p-3.5 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 animate-in fade-in">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{auditSubmitSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => setAuditSubmitSuccess(null)}
                className="text-blue-500 hover:text-blue-700 text-xs ml-2 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {activeTab === 'beneficiaries' ? (
            <div className="space-y-5">
              {/* Add Beneficiary Panel (Clean & Uncluttered) */}
              {isAddingBeneficiary && (
                <div className="p-4 bg-white border border-orange-200 rounded-xl shadow-xs space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-orange-600" />
                      <h5 className="font-bold text-slate-900 text-xs">
                        添加第 {beneficiaries.length + 1} 方分润主体
                      </h5>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingBeneficiary(false)}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      取消
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-600 font-medium mb-1">
                        从系统现有代理商账户快速关联：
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
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                      >
                        <option value="">-- 自定义合作方 / 选择系统代理 --</option>
                        {availableAgents.map(ag => (
                          <option key={ag.id} value={ag.id}>
                            {ag.name} ({ag.levelName} - {ag.region})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-600 font-medium mb-1">分润主体角色名称：</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={customRoleName}
                          onChange={e => setCustomRoleName(e.target.value)}
                          placeholder="例如: 城市合伙人 / 区域招商服务商"
                          className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddBeneficiary}
                          className="px-4 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-semibold hover:bg-orange-700 shrink-0 shadow-xs"
                        >
                          确认添加
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Multi-Party Quick Summary Table (Visible when in ALL view) */}
              {selectedPartyId === 'ALL' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-600" />
                      <span className="font-bold text-xs text-slate-800">
                        {beneficiaries.length} 方分润规则速览对比
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      点击下方卡片可单独调整各方参数
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50/70 text-slate-600 border-b border-slate-200 font-semibold">
                        <tr>
                          <th className="py-2.5 px-4">分润方</th>
                          <th className="py-2.5 px-3">主体账号 / 角色</th>
                          <th className="py-2.5 px-3">到店业务分润</th>
                          <th className="py-2.5 px-3">外卖业务分润</th>
                          <th className="py-2.5 px-3">收银业务分润</th>
                          <th className="py-2.5 px-3 text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {beneficiaries.map((b, idx) => {
                          const summary = formatRuleSummary(b);
                          return (
                            <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-2.5 px-4 font-bold text-slate-900">
                                <span className="inline-flex items-center gap-1">
                                  <span>第</span>
                                  <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold inline-flex items-center justify-center">
                                    {idx + 1}
                                  </span>
                                  <span>方</span>
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-bold text-slate-900">{b.accountName}</div>
                                <div className="text-[11px] text-slate-500">{b.roleName}</div>
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800">
                                <div>{summary.dineIn}</div>
                                <div className="text-[10px] text-slate-400">
                                  {b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? '抽奖+直购' : '仅抽奖'}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800">
                                <div>{summary.takeaway}</div>
                                <div className="text-[10px] text-slate-400">
                                  {b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? '抽奖+直购' : '仅抽奖'}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-800">
                                <div>{summary.cashier}</div>
                                <div className="text-[10px] text-slate-400">溢价分成</div>
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPartyId(b.id)}
                                  className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                                >
                                  调整配置
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Clean, Non-Fancy Beneficiary Detail Cards */}
              <div className="space-y-4">
                {displayedBeneficiaries.map(beneficiary => {
                  const globalIdx = beneficiaries.findIndex(b => b.id === beneficiary.id);
                  return (
                    <div
                      key={beneficiary.id}
                      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
                    >
                      {/* Clean Card Header: Clear Party Title */}
                      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-slate-900 text-sm inline-flex items-center gap-1">
                                <span>第</span>
                                <span className="w-5 h-5 rounded bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center shadow-xs">
                                  {globalIdx + 1}
                                </span>
                                <span>方分润主体：{beneficiary.accountName}</span>
                              </span>
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-200/80 text-slate-700">
                                {beneficiary.roleName}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">
                                ID: {beneficiary.accountId}
                              </span>
                            </div>
                          </div>
                        </div>

                        {beneficiaries.length > 1 && (
                          isBeneficiaryPendingAudit(beneficiary.id) ? (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold self-end sm:self-center">
                              <Clock className="w-3.5 h-3.5 animate-spin text-amber-600" />
                              <span>删除审核中 (待平台审批)</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteAuditTarget(beneficiary);
                                setDeleteReason('合作协议到期终止');
                              }}
                              className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200/70 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1.5 self-end sm:self-center font-semibold cursor-pointer"
                              title="提交删除审批至平台风控审批中心"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>申请删除此分润方</span>
                            </button>
                          )
                        )}
                      </div>

                      {/* Integrated 3-Business Setting Panel (Matching user mockup: 到店, 外卖, 收银机 side-by-side) */}
                      <div className="p-4 sm:p-5">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
                          {/* 1. 到店业务 */}
                          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
                            {/* Header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Utensils className="w-4 h-4 text-purple-600 shrink-0" />
                                <span className="font-bold text-slate-800 text-sm">到店业务</span>
                              </div>
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                                保底价结算
                              </span>
                            </div>

                            {/* Dropdown mode + Input with suffix */}
                            <div className="flex items-center gap-2">
                              <select
                                value={beneficiary.dineIn.calcMode}
                                onChange={e =>
                                  updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                    calcMode: e.target.value as any,
                                  })
                                }
                                className="flex-1 min-w-0 px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-semibold text-slate-800 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none cursor-pointer"
                              >
                                <option value="ORDER_FIXED">按订单 (元/单)</option>
                                <option value="PORTION_FIXED">按份数 (元/份)</option>
                                <option value="PERCENTAGE">按比例 (%)</option>
                              </select>
                              <div className="relative w-24 shrink-0">
                                <input
                                  type="number"
                                  step={beneficiary.dineIn.calcMode === 'PERCENTAGE' ? '0.1' : '0.01'}
                                  value={beneficiary.dineIn.value}
                                  onChange={e =>
                                    updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                      value: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-full pl-2 pr-7 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-bold text-slate-900 text-right focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none font-medium">
                                  {beneficiary.dineIn.calcMode === 'PERCENTAGE'
                                    ? '%'
                                    : beneficiary.dineIn.calcMode === 'ORDER_FIXED'
                                    ? '元'
                                    : '元/份'}
                                </span>
                              </div>
                            </div>

                            {/* Description footnote */}
                            <div className="text-xs text-slate-400 min-h-[1.25rem]">
                              {beneficiary.dineIn.calcMode === 'ORDER_FIXED'
                                ? `从平台到店业务毛利池中按订单分润 ${beneficiary.dineIn.value} 元/单`
                                : beneficiary.dineIn.calcMode === 'PORTION_FIXED'
                                ? `从平台到店业务毛利池中按份数分润 ${beneficiary.dineIn.value} 元/份`
                                : `从平台到店业务毛利池中按比例分润 ${beneficiary.dineIn.value}%`}
                            </div>

                            {/* Optional Direct Purchase Scope */}
                            <div className="pt-2 border-t border-slate-100 text-[11px]">
                              {beneficiary.dineIn.orderScope === 'LOTTERY_AND_DIRECT' ? (
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1 text-slate-600">
                                    <span>直购分润:</span>
                                    <input
                                      type="number"
                                      step="0.1"
                                      value={beneficiary.dineIn.directValue ?? 5}
                                      onChange={e =>
                                        updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                          directValue: parseFloat(e.target.value) || 0,
                                          directCalcMode: 'PERCENTAGE',
                                        })
                                      }
                                      className="w-12 px-1 py-0.5 border border-slate-200 rounded text-center font-bold text-slate-800 text-xs"
                                    />
                                    <span>%</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                        orderScope: 'LOTTERY_ONLY',
                                      })
                                    }
                                    className="text-slate-400 hover:text-red-500 cursor-pointer"
                                  >
                                    仅抽奖
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between text-slate-400">
                                  <span>范围: 仅抽奖订单</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBeneficiaryField(beneficiary.id, 'dineIn', {
                                        orderScope: 'LOTTERY_AND_DIRECT',
                                        directCalcMode: 'PERCENTAGE',
                                        directValue: beneficiary.dineIn.directValue ?? 5,
                                        directDesc: '到店直购分润',
                                      })
                                    }
                                    className="text-orange-600 hover:underline cursor-pointer"
                                  >
                                    + 直购分润
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* 2. 外卖业务 */}
                          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
                            {/* Header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Bike className="w-4 h-4 text-pink-600 shrink-0" />
                                <span className="font-bold text-slate-800 text-sm">外卖业务</span>
                              </div>
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                                保底价结算
                              </span>
                            </div>

                            {/* Dropdown mode + Input with suffix */}
                            <div className="flex items-center gap-2">
                              <select
                                value={beneficiary.takeaway.calcMode}
                                onChange={e =>
                                  updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                    calcMode: e.target.value as any,
                                  })
                                }
                                className="flex-1 min-w-0 px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-semibold text-slate-800 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none cursor-pointer"
                              >
                                <option value="ORDER_FIXED">按订单 (元/单)</option>
                                <option value="PORTION_FIXED">按份数 (元/份)</option>
                                <option value="PERCENTAGE">按比例 (%)</option>
                              </select>
                              <div className="relative w-24 shrink-0">
                                <input
                                  type="number"
                                  step={beneficiary.takeaway.calcMode === 'PERCENTAGE' ? '0.1' : '0.01'}
                                  value={beneficiary.takeaway.value}
                                  onChange={e =>
                                    updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                      value: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-full pl-2 pr-7 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-bold text-slate-900 text-right focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none font-medium">
                                  {beneficiary.takeaway.calcMode === 'PERCENTAGE'
                                    ? '%'
                                    : beneficiary.takeaway.calcMode === 'ORDER_FIXED'
                                    ? '元'
                                    : '元/份'}
                                </span>
                              </div>
                            </div>

                            {/* Description footnote */}
                            <div className="text-xs text-slate-400 min-h-[1.25rem]">
                              {beneficiary.takeaway.calcMode === 'ORDER_FIXED'
                                ? `从平台外卖业务毛利池中按订单分润 ${beneficiary.takeaway.value} 元/单`
                                : beneficiary.takeaway.calcMode === 'PORTION_FIXED'
                                ? `从平台外卖业务毛利池中按份数分润 ${beneficiary.takeaway.value} 元/份`
                                : `从平台外卖业务毛利池中按比例分润 ${beneficiary.takeaway.value}%`}
                            </div>

                            {/* Optional Direct Purchase Scope */}
                            <div className="pt-2 border-t border-slate-100 text-[11px]">
                              {beneficiary.takeaway.orderScope === 'LOTTERY_AND_DIRECT' ? (
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1 text-slate-600">
                                    <span>直购分润:</span>
                                    <input
                                      type="number"
                                      step="0.1"
                                      value={beneficiary.takeaway.directValue ?? 5}
                                      onChange={e =>
                                        updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                          directValue: parseFloat(e.target.value) || 0,
                                          directCalcMode: 'PERCENTAGE',
                                        })
                                      }
                                      className="w-12 px-1 py-0.5 border border-slate-200 rounded text-center font-bold text-slate-800 text-xs"
                                    />
                                    <span>%</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                        orderScope: 'LOTTERY_ONLY',
                                      })
                                    }
                                    className="text-slate-400 hover:text-red-500 cursor-pointer"
                                  >
                                    仅抽奖
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between text-slate-400">
                                  <span>范围: 仅抽奖订单</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateBeneficiaryField(beneficiary.id, 'takeaway', {
                                        orderScope: 'LOTTERY_AND_DIRECT',
                                        directCalcMode: 'PERCENTAGE',
                                        directValue: beneficiary.takeaway.directValue ?? 5,
                                        directDesc: '外卖直购分润',
                                      })
                                    }
                                    className="text-orange-600 hover:underline cursor-pointer"
                                  >
                                    + 直购分润
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* 3. 收银机业务 */}
                          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
                            {/* Header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Monitor className="w-4 h-4 text-sky-600 shrink-0" />
                                <span className="font-bold text-slate-800 text-sm">收银机业务</span>
                              </div>
                              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                扣点溢价分润
                              </span>
                            </div>

                            {/* Dropdown mode + Input with suffix */}
                            <div className="flex items-center gap-2">
                              <div className="flex-1 min-w-0 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 flex items-center justify-between">
                                <span>按比例 (%)</span>
                                <span className="text-[10px] text-slate-400">银盛限定</span>
                              </div>
                              <div className="relative w-24 shrink-0">
                                <input
                                  type="number"
                                  step="0.1"
                                  value={beneficiary.cashier.value}
                                  onChange={e =>
                                    updateBeneficiaryField(beneficiary.id, 'cashier', {
                                      value: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-full pl-2 pr-7 py-2 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-bold text-slate-900 text-right focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none font-medium">
                                  %
                                </span>
                              </div>
                            </div>

                            {/* Description footnote */}
                            <div className="text-xs text-slate-400 min-h-[1.25rem]">
                              从收银机点单业务溢价中按比例分润 {beneficiary.cashier.value}% (扣除费率后)
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Simulator Tab (Clean & Refined) */
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-orange-600" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    {beneficiaries.length} 方收益测算模拟器
                  </h4>
                </div>
                <span className="text-xs text-slate-400">输入预估单量与流水，实时计算每方预期收益</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">到店抽奖单量：</label>
                  <input
                    type="number"
                    value={simDineInOrders}
                    onChange={e => setSimDineInOrders(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                  <span className="text-[10px] text-slate-400">单</span>
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">到店抽奖GMV：</label>
                  <input
                    type="number"
                    value={simDineInGMV}
                    onChange={e => setSimDineInGMV(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                  <span className="text-[10px] text-slate-400">元</span>
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">到店直购GMV：</label>
                  <input
                    type="number"
                    value={simDineInDirectGMV}
                    onChange={e => setSimDineInDirectGMV(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                  <span className="text-[10px] text-slate-400">元</span>
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">外卖抽奖份数：</label>
                  <input
                    type="number"
                    value={simTakeawayPortions}
                    onChange={e => setSimTakeawayPortions(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                  <span className="text-[10px] text-slate-400">份</span>
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">外卖直购GMV：</label>
                  <input
                    type="number"
                    value={simTakeawayDirectGMV}
                    onChange={e => setSimTakeawayDirectGMV(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                  <span className="text-[10px] text-slate-400">元</span>
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">收银扫码流水：</label>
                  <input
                    type="number"
                    value={simCashierGMV}
                    onChange={e => setSimCashierGMV(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                  />
                  <span className="text-[10px] text-slate-400">元</span>
                </div>
              </div>

              {/* Clean Results Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">分润方主体 (共 {beneficiaries.length} 方)</th>
                      <th className="py-2.5 px-3">主体角色</th>
                      <th className="py-2.5 px-3 text-right">到店收益</th>
                      <th className="py-2.5 px-3 text-right">外卖收益</th>
                      <th className="py-2.5 px-3 text-right">收银收益</th>
                      <th className="py-2.5 px-4 text-right font-bold text-orange-600">
                        预估总收益
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {beneficiaries.map((b, idx) => {
                      const res = calculateBeneficiaryEarnings(b);
                      return (
                        <tr key={b.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 font-bold text-slate-900">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-4 h-4 rounded-full bg-slate-800 text-white text-[10px] font-bold flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span>{b.accountName}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-500">{b.roleName}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            ¥{res.dineInAmt.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            ¥{res.takeawayAmt.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            ¥{res.cashierAmt.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold text-orange-600 text-sm">
                            ¥{res.total.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Clean Footer */}
        <div className="p-3 sm:px-6 sm:py-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
            <span>当前已配置</span>
            <strong className="text-slate-900 font-bold">{beneficiaries.length}</strong>
            <span>个分润方 · 银盛支付多方实时分账结算</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors text-center"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-initial px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>保存分润方案</span>
            </button>
          </div>
        </div>
      </div>

      {/* 申请删除分润方 (需提交平台审核) 弹窗 */}
      {deleteAuditTarget && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    申请删除门店分润方 (需平台审核)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    门店分润主体变更关联资金结算路由，必须提交平台审批
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteAuditTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs">
              {/* Compliance notice */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <span className="font-bold">风控合规提示：</span>
                  门店分润主体已在银盛支付系统建立资金结算分账绑定。为保障资金安全与合伙人正当权益，不能直接删除分润方，提交后将进入【平台风控审批中心】由平台复核，审核通过后方可正式从分润名单中移除。
                </div>
              </div>

              {/* Target info */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>涉及商户门店</span>
                  <span className="font-bold text-slate-800">{store?.storeName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>待删除分润主体</span>
                  <span className="font-extrabold text-slate-900 flex items-center gap-1">
                    <span>第</span>
                    <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold inline-flex items-center justify-center">
                      {beneficiaries.findIndex(b => b.id === deleteAuditTarget.id) + 1}
                    </span>
                    <span>方：{deleteAuditTarget.accountName}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>角色 / 账号ID</span>
                  <span className="text-slate-700">
                    {deleteAuditTarget.roleName} ({deleteAuditTarget.accountId})
                  </span>
                </div>
              </div>

              {/* Reason input */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-800 text-xs">
                  申请删除原因说明 <span className="text-red-500">*</span>
                </label>
                {/* Quick tags */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['合作协议到期终止', '商户经营主体变更', '合伙人份额重组转让', '服务区域调整'].map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setDeleteReason(tag)}
                      className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                        deleteReason === tag
                          ? 'bg-orange-100 text-orange-800 border border-orange-300 font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-transparent'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <textarea
                  value={deleteReason}
                  onChange={e => setDeleteReason(e.target.value)}
                  rows={3}
                  placeholder="请输入申请删除该分润方的具体原因，以便平台合规复核..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none leading-relaxed"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteAuditTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSubmitDeleteAudit}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>确认提交平台审核</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
