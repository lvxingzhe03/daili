import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, BusinessSplitRules } from '../../types';
import {
  X,
  Percent,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Building,
  Store,
  Utensils,
  Bike,
  Monitor,
  Check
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
  const { updateStoreSplitConfig } = useApp();

  if (!isOpen || !store) return null;

  const [activeSubTab, setActiveSubTab] = useState<'business' | 'chain'>('business');

  // Business Line Splits
  const [dineInMode, setDineInMode] = useState<'ORDER_FIXED' | 'PERCENTAGE'>(
    store.businessSplitRules?.dineIn.calcMode || 'ORDER_FIXED'
  );
  const [dineInVal, setDineInVal] = useState<number>(
    store.businessSplitRules?.dineIn.value || 1
  );
  const [dineInDesc, setDineInDesc] = useState<string>(
    store.businessSplitRules?.dineIn.desc || '默认仅从到店抽奖订单固定分润'
  );

  const [takeawayMode, setTakeawayMode] = useState<'PORTION_FIXED' | 'ORDER_FIXED' | 'PERCENTAGE'>(
    store.businessSplitRules?.takeaway.calcMode || 'PORTION_FIXED'
  );
  const [takeawayVal, setTakeawayVal] = useState<number>(
    store.businessSplitRules?.takeaway.value || 1
  );
  const [takeawayDesc, setTakeawayDesc] = useState<string>(
    store.businessSplitRules?.takeaway.desc || '默认仅从外卖抽奖商品份数固定分润'
  );

  const [cashierMode, setCashierMode] = useState<'PERCENTAGE' | 'ORDER_FIXED'>(
    store.businessSplitRules?.cashier.calcMode || 'PERCENTAGE'
  );
  const [cashierVal, setCashierVal] = useState<number>(
    store.businessSplitRules?.cashier.value || 50
  );
  const [cashierDesc, setCashierDesc] = useState<string>(
    store.businessSplitRules?.cashier.desc || '从平台收银业务溢价中按比例分润 50%（扣除费率后）'
  );

  // Overall Commission rate & chain shares
  const [commissionRate, setCommissionRate] = useState<number>(store.commissionRate || 0.03);
  const [platformRate, setPlatformRate] = useState<number>(store.platformRate || 0.005);
  const [level1Rate, setLevel1Rate] = useState<number>(store.level1Rate || 0.015);
  const [level2Rate, setLevel2Rate] = useState<number>(store.level2Rate || 0.006);
  const [partnerRate, setPartnerRate] = useState<number>(store.partnerRate || 0.004);

  const [saved, setSaved] = useState(false);

  const handleApplyPreset = (total: number, p: number, l1: number, l2: number, part: number) => {
    setCommissionRate(total);
    setPlatformRate(p);
    setLevel1Rate(l1);
    setLevel2Rate(l2);
    setPartnerRate(part);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedRules: BusinessSplitRules = {
      dineIn: {
        settlementType: 'GUARANTEED',
        calcMode: dineInMode,
        value: dineInVal,
        desc: dineInDesc,
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        calcMode: takeawayMode,
        value: takeawayVal,
        desc: takeawayDesc,
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: cashierMode,
        value: cashierVal,
        desc: cashierDesc,
      },
    };

    updateStoreSplitConfig(store.id, {
      commissionRate,
      platformRate,
      level1Rate,
      level2Rate,
      partnerRate,
      businessSplitRules: updatedRules,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  // Demo calculation
  const demoOrder = 100;
  const demoTotalFee = +(demoOrder * commissionRate).toFixed(2);
  const demoPlatform = +(demoOrder * platformRate).toFixed(2);
  const demoL1 = +(demoOrder * level1Rate).toFixed(2);
  const demoL2 = +(demoOrder * level2Rate).toFixed(2);
  const demoPartner = +(demoOrder * partnerRate).toFixed(2);
  const demoMerchant = +(demoOrder - demoTotalFee).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-gray-100 pb-3.5 mb-4">
          <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-base">
              门店系统业务套件 · 分账扣点与费率配置
            </h3>
            <p className="text-xs text-gray-500">
              当前门店：<strong className="text-gray-900 font-semibold">{store.storeName}</strong>
            </p>
          </div>
        </div>

        {saved ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h4 className="font-bold text-gray-900 text-base">分账扣点费率已更新</h4>
            <p className="text-xs text-gray-500">新费率将在该门店下一笔扫码订单中实时生效</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            {/* Store Quick Info */}
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 grid grid-cols-3 gap-2 text-[11px]">
              <div>
                <span className="text-gray-500 block">一级代理商</span>
                <strong className="text-gray-800">{store.level1AgentName}</strong>
              </div>
              <div>
                <span className="text-gray-500 block">二级服务商</span>
                <strong className="text-gray-800">{store.level2AgentName || '直辖'}</strong>
              </div>
              <div>
                <span className="text-gray-500 block">招商/拓展合伙人</span>
                <strong className="text-gray-800">{store.partnerName || '无'}</strong>
              </div>
            </div>

            {/* Toggle Tabs */}
            <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setActiveSubTab('business')}
                className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${
                  activeSubTab === 'business'
                    ? 'bg-white text-orange-600 shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                三大业务线分润设置 (到店/外卖/收银机)
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('chain')}
                className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all ${
                  activeSubTab === 'chain'
                    ? 'bg-white text-orange-600 shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                多层级流水抽成比例 (平台/代理/服务商)
              </button>
            </div>

            {/* SubTab 1: 三大业务线分润 (Matching Snipaste_2026-08-26_16-24-01.png) */}
            {activeSubTab === 'business' && (
              <div className="space-y-3">
                {/* 1. 到店业务 */}
                <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
                      <Utensils className="w-4 h-4 text-emerald-600" />
                      <span>1. 到店业务</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      保底价结算
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={dineInMode}
                      onChange={e => setDineInMode(e.target.value as any)}
                      className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                    >
                      <option value="ORDER_FIXED">按订单 (元/单)</option>
                      <option value="PERCENTAGE">按比例 (%)</option>
                    </select>

                    <div className="flex items-center gap-1 flex-1">
                      <input
                        type="number"
                        step="0.1"
                        value={dineInVal}
                        onChange={e => setDineInVal(Number(e.target.value))}
                        className="w-full px-2 py-1.5 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-700 bg-white text-center"
                      />
                      <span className="text-xs font-bold text-gray-600">
                        {dineInMode === 'ORDER_FIXED' ? '元' : '%'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-500 leading-tight">
                    {dineInDesc}
                  </p>
                </div>

                {/* 2. 外卖业务 */}
                <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
                      <Bike className="w-4 h-4 text-emerald-600" />
                      <span>2. 外卖业务</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      保底价结算
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={takeawayMode}
                      onChange={e => setTakeawayMode(e.target.value as any)}
                      className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                    >
                      <option value="PORTION_FIXED">按份数 (元/份)</option>
                      <option value="ORDER_FIXED">按订单 (元/单)</option>
                      <option value="PERCENTAGE">按比例 (%)</option>
                    </select>

                    <div className="flex items-center gap-1 flex-1">
                      <input
                        type="number"
                        step="0.1"
                        value={takeawayVal}
                        onChange={e => setTakeawayVal(Number(e.target.value))}
                        className="w-full px-2 py-1.5 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-700 bg-white text-center"
                      />
                      <span className="text-xs font-bold text-gray-600">
                        {takeawayMode === 'PORTION_FIXED' ? '元' : takeawayMode === 'ORDER_FIXED' ? '元' : '%'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-500 leading-tight">
                    {takeawayDesc}
                  </p>
                </div>

                {/* 3. 收银机业务 */}
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
                      <Monitor className="w-4 h-4 text-blue-600" />
                      <span>3. 收银机业务</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                      扣点溢价分润
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={cashierMode}
                      onChange={e => setCashierMode(e.target.value as any)}
                      className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                    >
                      <option value="PERCENTAGE">按比例 (%)</option>
                      <option value="ORDER_FIXED">按订单 (元/单)</option>
                    </select>

                    <div className="flex items-center gap-1 flex-1">
                      <input
                        type="number"
                        step="1"
                        value={cashierVal}
                        onChange={e => setCashierVal(Number(e.target.value))}
                        className="w-full px-2 py-1.5 border border-blue-300 rounded-lg text-xs font-bold text-blue-700 bg-white text-center"
                      />
                      <span className="text-xs font-bold text-gray-600">
                        {cashierMode === 'PERCENTAGE' ? '%' : '元'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-500 leading-tight">
                    {cashierDesc}
                  </p>
                </div>
              </div>
            )}

            {/* SubTab 2: 全链路比例配置 */}
            {activeSubTab === 'chain' && (
              <div className="space-y-3">
                {/* Presets */}
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700 block">快捷选择标准行业扣点方案</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(0.025, 0.005, 0.012, 0.005, 0.003)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        commissionRate === 0.025
                          ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-bold">2.5% 生鲜快餐型</div>
                      <div className="text-[10px] text-gray-500">薄利多销标准</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApplyPreset(0.03, 0.005, 0.015, 0.006, 0.004)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        commissionRate === 0.03
                          ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-bold">3.0% 茶饮正餐型</div>
                      <div className="text-[10px] text-gray-500">平台推荐主流</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApplyPreset(0.035, 0.005, 0.018, 0.008, 0.004)}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        commissionRate === 0.035
                          ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-bold">3.5% 烧烤酒馆型</div>
                      <div className="text-[10px] text-gray-500">高频社交餐饮</div>
                    </button>
                  </div>
                </div>

                {/* Sub-rate inputs */}
                <div className="space-y-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">门店综合技术服务扣点</span>
                    <span className="font-mono text-sm font-black text-orange-600">
                      {(commissionRate * 100).toFixed(2)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="bg-white p-2 rounded-lg border border-gray-200">
                      <span className="text-gray-500 block text-[10px]">平台技术通道费</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <input
                          type="number"
                          step="0.001"
                          value={platformRate}
                          onChange={e => setPlatformRate(Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 border border-purple-300 rounded font-bold text-purple-700"
                        />
                        <span className="font-bold text-gray-600">({(platformRate * 100).toFixed(1)}%)</span>
                      </div>
                    </div>

                    <div className="bg-white p-2 rounded-lg border border-gray-200">
                      <span className="text-gray-500 block text-[10px]">一级代理商分润</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <input
                          type="number"
                          step="0.001"
                          value={level1Rate}
                          onChange={e => setLevel1Rate(Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 border border-orange-300 rounded font-bold text-orange-700"
                        />
                        <span className="font-bold text-gray-600">({(level1Rate * 100).toFixed(1)}%)</span>
                      </div>
                    </div>

                    <div className="bg-white p-2 rounded-lg border border-gray-200">
                      <span className="text-gray-500 block text-[10px]">二级服务商分润</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <input
                          type="number"
                          step="0.001"
                          value={level2Rate}
                          onChange={e => setLevel2Rate(Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 border border-blue-300 rounded font-bold text-blue-700"
                        />
                        <span className="font-bold text-gray-600">({(level2Rate * 100).toFixed(1)}%)</span>
                      </div>
                    </div>

                    <div className="bg-white p-2 rounded-lg border border-gray-200">
                      <span className="text-gray-500 block text-[10px]">招商/合作伙伴分润</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <input
                          type="number"
                          step="0.001"
                          value={partnerRate}
                          onChange={e => setPartnerRate(Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 border border-emerald-300 rounded font-bold text-emerald-700"
                        />
                        <span className="font-bold text-gray-600">({(partnerRate * 100).toFixed(1)}%)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Validation & Preview */}
                <div className="bg-slate-900 text-white p-3 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-xs border-b border-slate-700 pb-1">
                    <span className="text-slate-300 font-semibold">
                      模拟订单 ¥100 拆账验证：
                    </span>
                    <span className="text-amber-400 font-mono font-bold">
                      总扣点 ¥{demoTotalFee}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 text-[11px] gap-2 pt-1">
                    <div>
                      <span className="text-slate-400 block text-[10px]">商户实际到账</span>
                      <strong className="text-emerald-400 font-mono">¥{demoMerchant}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">平台技术费</span>
                      <strong className="text-purple-300 font-mono">¥{demoPlatform}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">一级代理</span>
                      <strong className="text-orange-400 font-mono">¥{demoL1}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">二级服务商</span>
                      <strong className="text-blue-400 font-mono">¥{demoL2}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">招商/伙伴</span>
                      <strong className="text-amber-300 font-mono">¥{demoPartner}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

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
                保存分账配置
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
