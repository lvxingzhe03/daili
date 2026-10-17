import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, BusinessSplitRules } from '../../types';
import {
  X,
  Sliders,
  Utensils,
  Bike,
  Monitor,
  CheckCircle2,
  AlertCircle,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap,
  HelpCircle,
  Percent
} from 'lucide-react';

interface AgentSplitRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: UserAccount | null;
  onOpenYinshengOnboard?: (agent: UserAccount) => void;
}

export const AgentSplitRuleModal: React.FC<AgentSplitRuleModalProps> = ({
  isOpen,
  onClose,
  agent,
  onOpenYinshengOnboard,
}) => {
  const { updateAgentSplitRules, updateAccountCommission, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  // Dine-in
  const [dineInMode, setDineInMode] = useState<'ORDER_FIXED' | 'PERCENTAGE'>('ORDER_FIXED');
  const [dineInVal, setDineInVal] = useState<number>(1);
  const [dineInDesc, setDineInDesc] = useState<string>('默认仅从到店抽奖订单固定分润');

  // Takeaway
  const [takeawayMode, setTakeawayMode] = useState<'PORTION_FIXED' | 'ORDER_FIXED' | 'PERCENTAGE'>('PORTION_FIXED');
  const [takeawayVal, setTakeawayVal] = useState<number>(1);
  const [takeawayDesc, setTakeawayDesc] = useState<string>('默认仅从外卖抽奖商品份数固定分润');

  // Cashier
  const [cashierMode, setCashierMode] = useState<'PERCENTAGE' | 'ORDER_FIXED'>('PERCENTAGE');
  const [cashierVal, setCashierVal] = useState<number>(50);
  const [cashierDesc, setCashierDesc] = useState<string>('从平台收银业务溢价中按比例分润 50%（扣除费率后）');

  // Overall GMV rate for legacy metrics
  const [gmvRate, setGmvRate] = useState<number>(0.018);

  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (agent) {
      const rules = agent.businessSplitRules;
      if (rules) {
        setDineInMode(rules.dineIn.calcMode as any || 'ORDER_FIXED');
        setDineInVal(rules.dineIn.value || 1);
        setDineInDesc(rules.dineIn.desc || '默认仅从到店抽奖订单固定分润');

        setTakeawayMode(rules.takeaway.calcMode as any || 'PORTION_FIXED');
        setTakeawayVal(rules.takeaway.value || 1);
        setTakeawayDesc(rules.takeaway.desc || '默认仅从外卖抽奖商品份数固定分润');

        setCashierMode(rules.cashier.calcMode as any || 'PERCENTAGE');
        setCashierVal(rules.cashier.value || 50);
        setCashierDesc(rules.cashier.desc || '从平台收银业务溢价中按比例分润 50%（扣除费率后）');
      } else {
        // Defaults by role
        if (agent.role === 'LEVEL_1') {
          setDineInVal(1.5);
          setTakeawayVal(1.5);
          setCashierVal(60);
        } else if (agent.role === 'LEVEL_2') {
          setDineInVal(0.8);
          setTakeawayVal(0.8);
          setCashierVal(40);
        } else if (agent.role === 'INVESTMENT_AGENT') {
          setDineInVal(0.5);
          setTakeawayVal(0.5);
          setCashierVal(30);
        } else {
          setDineInVal(0.3);
          setTakeawayVal(0.3);
          setCashierVal(20);
        }
      }
      setGmvRate(agent.commissionRate || 0.018);
      setSavedSuccess(false);
    }
  }, [agent]);

  if (!isOpen || !agent) return null;

  const isYinshengPassed = agent.yinshengStatus === 'PASSED';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isYinshengPassed) return;

    const newRules: BusinessSplitRules = {
      dineIn: {
        settlementType: 'GUARANTEED',
        calcMode: dineInMode,
        value: Number(dineInVal),
        desc: dineInDesc,
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        calcMode: takeawayMode,
        value: Number(takeawayVal),
        desc: takeawayDesc,
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: 'PERCENTAGE',
        value: Number(cashierVal),
        desc: cashierDesc,
      },
    };

    updateAgentSplitRules(agent.id, newRules);
    updateAccountCommission(agent.id, gmvRate, cashierVal / 100);

    setSavedSuccess(true);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 flex flex-col ${
        isMobile
          ? 'w-full max-w-full p-3.5 max-h-[92%] text-xs'
          : 'max-w-2xl w-full p-6 max-h-[92vh]'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="p-2 sm:p-2.5 bg-orange-100 text-orange-600 rounded-xl shrink-0">
              <Sliders className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h3 className="font-bold text-gray-900 text-sm sm:text-base">业务套件分润规则设置</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 border border-orange-200">
                  {agent.levelName}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                对象：<strong className="text-gray-900 font-semibold">{agent.name}</strong> · 所属区域：{agent.region}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Yinsheng Gate Check */}
        {!isYinshengPassed ? (
          <div className="flex-1 flex flex-col items-center justify-center py-8 px-4 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-100 border-4 border-amber-200 flex items-center justify-center text-amber-600">
              <Lock className="w-8 h-8" />
            </div>
            <div className="max-w-md space-y-2">
              <h4 className="font-bold text-gray-900 text-base">银盛支付进件未通过 · 分润规则已被锁定</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                按照央行及银盛支付三方分账资金监管要求，各层级代理商在添加入系统后，<strong>必须申请并通过“银盛进件/分账”审核</strong>，生成合规特约商户号并签署资金划拨协议后，才允许配置与生效各业务分润规则。
              </p>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-left text-xs text-amber-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>当前银盛状态：{agent.yinshengStatus === 'AUDITING' ? '银盛支付审核中' : '未提交进件申请'}</span>
                </div>
                <p className="text-[11px] text-amber-700">
                  请先前往银盛进件中心完成主体资质认证与绑定银行卡结算账户。
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                稍后再说
              </button>
              {onOpenYinshengOnboard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenYinshengOnboard(agent);
                  }}
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>前往“银盛进件/分账”并审核通过</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* When Yinsheng is passed, render full split rules matching AddAgentModal */
          <form onSubmit={handleSave} className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
            {/* Yinsheng Passed Badge */}
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-emerald-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-xs">银盛特约商户进件已生效</span>
                <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 font-bold">
                  {agent.yinshengMerchantNo || 'YS2026091488102'}
                </span>
              </div>
              <span className="text-[11px] text-emerald-700 font-medium">已开通资金自动分账</span>
            </div>

            {savedSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>分润规则保存成功！银盛结算系统已实时同步生效。</span>
              </div>
            )}

            {/* 1. 到店业务 */}
            <div className="p-4 bg-orange-50/40 rounded-xl border border-orange-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-gray-900 text-xs">
                  <div className="p-1.5 bg-orange-100 text-orange-600 rounded-lg">
                    <Utensils className="w-4 h-4" />
                  </div>
                  <span>1. 到店业务分润规则 (保底价结算)</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-100 text-orange-800 rounded-md">
                  堂食桌贴 · 趣味抽奖
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 text-[11px] mb-1 font-medium">计算模式</label>
                  <select
                    value={dineInMode}
                    onChange={e => setDineInMode(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                  >
                    <option value="ORDER_FIXED">就餐抽奖订单固定分润 (元/单)</option>
                    <option value="PERCENTAGE">提成比例分成 (GMV %)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 text-[11px] mb-1 font-medium">分润数值</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step={dineInMode === 'ORDER_FIXED' ? '0.1' : '0.01'}
                      min="0.1"
                      required
                      value={dineInVal}
                      onChange={e => setDineInVal(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-orange-600"
                    />
                    <span className="text-gray-500 font-bold shrink-0">
                      {dineInMode === 'ORDER_FIXED' ? '元/单' : '%'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1 font-medium">分润结算说明文案</label>
                <input
                  type="text"
                  value={dineInDesc}
                  onChange={e => setDineInDesc(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                  placeholder="如：默认仅从到店抽奖订单固定分润"
                />
              </div>
            </div>

            {/* 2. 外卖业务 */}
            <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-gray-900 text-xs">
                  <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
                    <Bike className="w-4 h-4" />
                  </div>
                  <span>2. 外卖业务分润规则 (保底价结算)</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md">
                  美团/饿了么抽奖套件
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 text-[11px] mb-1 font-medium">计算模式</label>
                  <select
                    value={takeawayMode}
                    onChange={e => setTakeawayMode(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                  >
                    <option value="PORTION_FIXED">外卖抽奖商品份数固定 (元/份)</option>
                    <option value="ORDER_FIXED">外卖抽奖订单笔数固定 (元/单)</option>
                    <option value="PERCENTAGE">提成比例分成 (GMV %)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 text-[11px] mb-1 font-medium">分润数值</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step={takeawayMode === 'PERCENTAGE' ? '0.01' : '0.1'}
                      min="0.1"
                      required
                      value={takeawayVal}
                      onChange={e => setTakeawayVal(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-blue-600"
                    />
                    <span className="text-gray-500 font-bold shrink-0">
                      {takeawayMode === 'PORTION_FIXED' ? '元/份' : takeawayMode === 'ORDER_FIXED' ? '元/单' : '%'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1 font-medium">分润结算说明文案</label>
                <input
                  type="text"
                  value={takeawayDesc}
                  onChange={e => setTakeawayDesc(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                  placeholder="如：默认仅从外卖抽奖商品份数固定分润"
                />
              </div>
            </div>

            {/* 3. 收银机业务 */}
            <div className="p-4 bg-purple-50/40 rounded-xl border border-purple-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-gray-900 text-xs">
                  <div className="p-1.5 bg-purple-100 text-purple-600 rounded-lg">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <span>3. 收银机业务分润规则 (扣点溢价分润)</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded-md">
                  智能播报音箱 · 扫码收银
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 text-[11px] mb-1 font-medium">结算类型</label>
                  <select
                    value={cashierMode}
                    onChange={e => setCashierMode(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                  >
                    <option value="PERCENTAGE">从平台收银业务溢价中按比例分成 (%)</option>
                    <option value="ORDER_FIXED">单笔扫码订单固定分润 (元/单)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 text-[11px] mb-1 font-medium">分成比例 / 数值</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step={cashierMode === 'PERCENTAGE' ? '1' : '0.01'}
                      min="1"
                      max={cashierMode === 'PERCENTAGE' ? 100 : 50}
                      required
                      value={cashierVal}
                      onChange={e => setCashierVal(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-purple-600"
                    />
                    <span className="text-gray-500 font-bold shrink-0">
                      {cashierMode === 'PERCENTAGE' ? '%' : '元/单'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 text-[11px] mb-1 font-medium">分润结算说明文案</label>
                <input
                  type="text"
                  value={cashierDesc}
                  onChange={e => setCashierDesc(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs"
                  placeholder="如：从平台收银业务溢价中按比例分润 50%（扣除费率后）"
                />
              </div>
            </div>

            {/* Bottom buttons */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors"
              >
                保存业务套件分润规则
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
