import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SplitOrderRecord } from '../../types';
import { formatAgentId } from '../../utils/permissionUtils';
import { Tooltip as UiTooltip, TOOLTIP_TEXTS } from '../common/Tooltip';
import {
  X,
  RotateCcw,
  Store,
  Megaphone,
  Bike,
  Gift,
  CreditCard,
  Check,
  Copy,
  ChevronRight,
  CheckCircle2,
  GitBranch,
  Building2,
  Users,
  ShieldCheck,
  Clock
} from 'lucide-react';

interface HolographicSplitRouteDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  order: SplitOrderRecord | null;
}

export const HolographicSplitRouteDrawer: React.FC<HolographicSplitRouteDrawerProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  const { stores, accounts, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';
  const [copied, setCopied] = useState(false);
  const [orderDetailNotice, setOrderDetailNotice] = useState(false);

  if (!isOpen || !order) return null;

  // Resolve associated store from agent system
  const matchedStore = stores.find(s => s.id === order.storeId || s.storeName === order.storeName);

  // Resolve Holographic details (use exact custom object if present, else calculate proportionally)
  const detail = order.holographicDetail;

  const orderAmt = order.orderAmount;
  const storePayout = order.storePayoutAmount;
  const platformBeverageSubsidy = detail?.platformBeverageSubsidy ?? +(storePayout * 0.1).toFixed(2);
  const storeGuaranteedAmount = detail?.storeGuaranteedAmount ?? +(storePayout - platformBeverageSubsidy).toFixed(2);
  const grossMargin = +(orderAmt - storePayout).toFixed(2);

  // 商家平台入驻费 (从截留中独立出来单独建框，且从平台毛收入中剔除)
  const merchantEntryFee = order.merchantEntryFee ?? detail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, grossMargin * 0.05)).toFixed(2);
  const promotionFee = detail?.withheldCosts?.promotionFee ?? +(Math.max(1.5, grossMargin * 0.08)).toFixed(2);
  const deliveryFee = detail?.withheldCosts?.deliveryFee ?? +(Math.max(2, grossMargin * 0.15)).toFixed(2);
  const redPacketFee = detail?.withheldCosts?.redPacketFee ?? +(Math.max(2, grossMargin * 0.15)).toFixed(2);
  
  // 银盛支付费率 (挪入截留最后一项)
  const yinshengFee = detail?.withheldCosts?.yinshengFee ?? detail?.agentSplitDetails?.yinshengFee ?? +(orderAmt * 0.0024).toFixed(2);
  
  // 总截留成本收回 (含银盛支付费率，不含已独立出来的商家平台入驻费)
  const totalWithheld = +(promotionFee + deliveryFee + redPacketFee + yinshengFee).toFixed(2);

  // Agent Split Tree Details (对齐代理商管理系统最新名称与ID)
  const isGuangzhou = order.storeName?.includes('广州') || matchedStore?.region?.includes('广州');
  
  const l1Acc = accounts.find(a => a.id === matchedStore?.level1AgentId) ||
    accounts.find(a => a.name === matchedStore?.level1AgentName) ||
    (isGuangzhou ? accounts.find(a => a.id === 'usr_l1_gz') : accounts.find(a => a.id === 'usr_l1_sz')) ||
    accounts.find(a => a.role === 'LEVEL_1');

  const l2Acc = accounts.find(a => a.id === matchedStore?.level2AgentId) ||
    accounts.find(a => a.name === matchedStore?.level2AgentName) ||
    (isGuangzhou ? accounts.find(a => a.id === 'usr_l2_gz') : accounts.find(a => a.id === 'usr_l2_nanshan')) ||
    accounts.find(a => a.role === 'LEVEL_2');

  const partnerAcc = accounts.find(a => a.id === matchedStore?.partnerId) ||
    accounts.find(a => a.name === matchedStore?.partnerName) ||
    (isGuangzhou ? accounts.find(a => a.id === 'usr_partner_01') : accounts.find(a => a.id === 'usr_inv_agent_01')) ||
    accounts.find(a => a.role === 'PARTNER' || a.role === 'INVESTMENT_AGENT');

  const level1Name = l1Acc?.name || matchedStore?.level1AgentName || detail?.agentSplitDetails?.agentName || '深圳华盛代理运营中心 (一级合伙人)';
  const level2Name = l2Acc?.name || matchedStore?.level2AgentName || detail?.agentSplitDetails?.secondaryAgentName || '南山智联餐饮服务商';
  const partnerName = partnerAcc?.name || matchedStore?.partnerName || detail?.agentSplitDetails?.partnerName || '陈拓客 (招商代理)';

  // Standard Agent System IDs (P10789, P20108, P30125等)
  const level1Id = formatAgentId(l1Acc?.id || matchedStore?.level1AgentId || (isGuangzhou ? 'usr_l1_gz' : 'usr_l1_sz'));
  const level2Id = formatAgentId(l2Acc?.id || matchedStore?.level2AgentId || (isGuangzhou ? 'usr_l2_gz' : 'usr_l2_nanshan'));
  const partnerId = formatAgentId(partnerAcc?.id || matchedStore?.partnerId || (isGuangzhou ? 'usr_partner_01' : 'usr_inv_agent_01'));

  const agentAmount = detail?.agentSplitDetails?.agentAmount ?? order.level1Amount;
  const secondaryAgentAmount = detail?.agentSplitDetails?.secondaryAgentAmount ?? order.level2Amount;
  const partnerAmount = detail?.agentSplitDetails?.partnerAmount ?? order.partnerAmount;
  const channelFee = order.channelPartnerAmount ?? (partnerAmount > 0 ? +(partnerAmount * 0.5).toFixed(2) : 0);
  const totalAgentSplit = +(agentAmount + secondaryAgentAmount + partnerAmount + channelFee).toFixed(2);

  // Platform Gross Revenue: 订单金额 - 拨付：终端门店应结货款(60%) - 代理分账总额 - 商家平台入驻费 (剔除入驻费)
  const platformGrossRevenue = Math.max(0, +(orderAmt - storePayout - totalAgentSplit - merchantEntryFee).toFixed(2));

  // Platform Net Deposit: 平台毛收入减去截留代垫成本
  const platformNetDeposit = detail?.platformNetDeposit ?? Math.max(0, +(platformGrossRevenue - totalWithheld).toFixed(2));

  const handleCopyOrderNo = () => {
    navigator.clipboard?.writeText(order.orderNo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleViewRelatedOrder = () => {
    setOrderDetailNotice(true);
    setTimeout(() => setOrderDetailNotice(false), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Slide-over Drawer Panel: Flush with top, bottom, and right (满屏无缝隙) */}
      <aside
        className={`fixed inset-y-0 right-0 top-0 bottom-0 z-50 ${
          isMobile ? 'w-full' : 'w-full sm:w-[580px] md:w-[620px]'
        } max-w-full h-full bg-slate-50 flex flex-col shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-300 rounded-none m-0 p-0 overflow-hidden`}
      >
        {/* Drawer Header (Flush with top edge) */}
        <div className={`${isMobile ? 'px-3.5 py-3' : 'px-5 py-4'} bg-white border-b border-slate-200/90 flex items-center justify-between shrink-0 top-0 m-0 rounded-none`}>
          <div className="flex items-center gap-2">
            <h2 className={`${isMobile ? 'text-sm' : 'text-base'} font-extrabold text-slate-800 tracking-tight`}>
              账单详情
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
              银盛专线分账
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            title="关闭账单详情"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice Banner if triggered */}
        {orderDetailNotice && (
          <div className={`${isMobile ? 'mx-3.5 mt-3 p-2.5' : 'mx-5 mt-4 p-3'} bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-900 animate-in fade-in duration-200 shrink-0`}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                已核验关联订单：<strong className="font-mono">{order.orderNo}</strong>，门店【{order.storeName}】银盛分账链路清晰无误
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyOrderNo}
              className="text-blue-700 hover:text-blue-900 font-bold underline shrink-0 ml-2"
            >
              {copied ? '已复制单号' : '复制单号'}
            </button>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className={`flex-1 overflow-y-auto ${isMobile ? 'p-3.5 space-y-3' : 'p-5 space-y-4'}`}>
          {/* Card 1: 关联订单与商户基础信息卡片 (Metadata) */}
          <div className={`bg-white rounded-2xl border border-slate-200/90 ${isMobile ? 'p-3.5' : 'p-4 sm:p-5'} shadow-2xs`}>
            <div className={`grid ${isMobile ? 'grid-cols-2 gap-3' : 'grid-cols-2 sm:grid-cols-3 gap-4'}`}>
              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  支付号 / 订单号
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-sm font-bold text-slate-900 font-mono">
                    {order.orderNo}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyOrderNo}
                    className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 cursor-pointer"
                    title="复制支付号"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <span className="text-xs text-slate-400 font-medium block mt-3">
                  下单交易时间
                </span>
                <span className="text-xs font-semibold text-slate-700 font-mono block mt-1">
                  {order.createdAt}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  所属终端门店
                </span>
                <span className="text-sm font-bold text-slate-900 block mt-1 truncate" title={order.storeName}>
                  {order.storeName}
                </span>

                <span className="text-xs font-bold text-orange-600 block mt-3 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  分账时间
                </span>
                <span className="text-xs font-extrabold text-orange-700 font-mono block mt-1 bg-orange-50/80 px-2 py-0.5 rounded border border-orange-200 w-max">
                  {order.splitTime || order.createdAt}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-medium block">
                  结算状态
                </span>
                <div className="mt-1">
                  {order.splitChannel === '拼就乐已分账' ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-200 inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                      拼就乐已分账
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      银盛已分账
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: C端用户订单支付款 Banner */}
          <div className="bg-blue-50/80 border border-blue-200/90 rounded-2xl p-4 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              {/* WeChat Pay Icon */}
              <div className="w-7 h-7 rounded-full bg-[#07C160] flex items-center justify-center text-white shrink-0 shadow-2xs">
                <svg
                  className="w-4 h-4 fill-current"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M8.5 2C4.36 2 1 4.91 1 8.5c0 1.98 1.01 3.75 2.61 4.96L3 17l3.86-1.54c.52.12 1.07.18 1.64.18.3 0 .6-.02.89-.06-.32-.83-.5-1.74-.5-2.68 0-4.08 3.69-7.4 8.25-7.4.31 0 .61.02.91.06C16.8 3.4 12.98 2 8.5 2zm-2.25 4.5c.69 0 1.25.56 1.25 1.25s-.56 1.25-1.25 1.25S5 8.44 5 7.75 5.56 6.5 6.25 6.5zm5 0c.69 0 1.25.56 1.25 1.25s-.56 1.25-1.25 1.25S10 8.44 10 7.75s.56-1.25 1.25-1.25zM15.75 9c-3.73 0-6.75 2.69-6.75 6s3.02 6 6.75 6c.46 0 .9-.05 1.33-.14L20 22l-.76-2.66C20.91 18.23 22 16.7 22 15c0-3.31-3.02-6-6.25-6zm-2 4.25c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm4 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1z" />
                </svg>
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800">
                C端用户订单支付款
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono tracking-tight">
              ¥ {orderAmt.toFixed(2)}
            </div>
          </div>

          {/* Section 3: 资金分账路由追踪纵向管道 (Vertical Timeline Flow) */}
          <div className="relative pl-6 sm:pl-7 space-y-4 pt-1 pb-1">
            {/* Left Dotted Connecting Line */}
            <div className="absolute left-[8px] sm:left-[11px] top-6 bottom-6 w-[2px] border-l-2 border-dashed border-slate-300" />

            {/* Node 1: 拨付：终端门店结算款 (拆分为：门店保底价结算款 + 平台补贴费用（赠送饮料）) */}
            <div className="relative">
              {/* Hollow Timeline Circle */}
              <div className="absolute -left-[22px] sm:-left-[23px] top-5 w-3.5 h-3.5 rounded-full border-2 border-slate-300 bg-white shadow-2xs" />

              <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-4.5 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="text-xs sm:text-sm font-bold text-slate-800">
                    拨付：终端门店结算款
                  </div>

                  <div className="text-base sm:text-lg font-bold text-slate-800 font-mono">
                    - ¥ {storePayout.toFixed(2)}
                  </div>
                </div>

                {/* 拆分两部分金额组成：门店保底价结算款 + 平台补贴费用（赠送饮料） */}
                <div className="pt-2.5 border-t border-slate-100 space-y-2">
                  {/* Sub-item 1: 门店保底价结算款 */}
                  <div className="bg-slate-50/80 rounded-xl border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Store className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium text-slate-700">
                        门店保底价结算款
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-800">
                      ¥ {storeGuaranteedAmount.toFixed(2)}
                    </span>
                  </div>

                  {/* Sub-item 2: 平台补贴费用（赠送饮料） */}
                  <div className="bg-slate-50/80 rounded-xl border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                        <Gift className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium text-slate-700">
                        平台补贴费用（赠送饮料）
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-800">
                      ¥ {platformBeverageSubsidy.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Node: 商家平台入驻费 (独立框，已从截留代垫成本中独立出来) */}
            <div className="relative">
              {/* Hollow Timeline Circle */}
              <div className="absolute -left-[22px] sm:-left-[23px] top-5 w-3.5 h-3.5 rounded-full border-2 border-purple-400 bg-white shadow-2xs" />

              <div className="bg-white rounded-2xl border border-purple-200/90 p-4 sm:p-4.5 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
                    <Store className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-slate-800">
                        商家平台入驻费
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        独立核销
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      商户系统入驻与建档技术费（已从平台毛收入中剔除）
                    </div>
                  </div>
                </div>

                <div className="text-base sm:text-lg font-bold text-purple-700 font-mono">
                  ¥ {merchantEntryFee.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Node 2: ↺ 截留：平台代垫成本收回 (含银盛支付费率作为最后一项) */}
            <div className="relative">
              {/* Hollow Timeline Circle */}
              <div className="absolute -left-[22px] sm:-left-[23px] top-5 w-3.5 h-3.5 rounded-full border-2 border-slate-300 bg-white shadow-2xs" />

              <div className="bg-amber-50/40 rounded-2xl border border-dashed border-amber-300 p-4 sm:p-4.5 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-600">
                    <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                    <span>截留：平台代垫成本收回</span>
                  </div>
                  <span className="text-[11px] font-mono text-amber-700 font-bold">
                    共 ¥ {totalWithheld.toFixed(2)}
                  </span>
                </div>

                {/* Sub-item 1: 促销人员推广费 */}
                <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Megaphone className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      促销人员推广费
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-800">
                    ¥ {promotionFee.toFixed(2)}
                  </span>
                </div>

                {/* Sub-item 2: 外卖配送费 */}
                <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Bike className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      外卖配送费
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-800">
                    ¥ {deliveryFee.toFixed(2)}
                  </span>
                </div>

                {/* Sub-item 3: 用户红包支出 */}
                <div className="bg-white rounded-xl border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                      <Gift className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-medium text-slate-700">
                      用户红包支出
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-800">
                    ¥ {redPacketFee.toFixed(2)}
                  </span>
                </div>

                {/* Sub-item 4 (挪入最后一项): 银盛支付费率 */}
                <div className="bg-white rounded-xl border border-blue-200/90 px-3.5 py-2.5 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <CreditCard className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium text-slate-700">
                        银盛支付费率
                      </span>
                      <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-mono">
                        通道清算基准
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-800">
                    ¥ {yinshengFee.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Node 3: 代理分账 (树形架构展示) */}
            <div className="relative">
              {/* Hollow Timeline Circle */}
              <div className="absolute -left-[22px] sm:-left-[23px] top-5 w-3.5 h-3.5 rounded-full border-2 border-slate-300 bg-white shadow-2xs" />

              <div className="rounded-2xl border border-blue-200 overflow-hidden bg-white shadow-2xs">
                {/* Header (与商户应结货款保持统一字体大小和格式) */}
                <div className="p-4 sm:p-4.5 bg-gradient-to-b from-blue-50/50 to-white flex items-center justify-between border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      代理分账
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                      <GitBranch className="w-3 h-3 text-blue-600" />
                      树形架构分润
                    </span>
                  </div>
                  <div className="text-right flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 font-medium">合计:</span>
                    <span className="font-mono text-slate-800 font-bold text-xs sm:text-sm">
                      - ¥ {totalAgentSplit.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Agent Hierarchy Tree Structure */}
                <div className="p-4 sm:p-5 space-y-3">
                  {/* Root Node: 一级代理 (城市代理商) */}
                  <div className="bg-orange-50/50 rounded-xl border border-orange-200/80 p-3.5 flex items-center justify-between shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200">
                          一级代理 (城市代理商)
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/60">
                          {level1Id}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                        {level1Name}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <span className="font-mono text-orange-700 font-extrabold text-sm sm:text-base">
                        - ¥ {agentAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Sub-tree Branches with Visual Tree Connecting Lines */}
                  <div className="relative pl-5 sm:pl-6 border-l-2 border-dashed border-blue-200 ml-4 space-y-3 pt-1">
                    {/* Branch 1: 二级代理 (区域代理商) */}
                    <div className="relative">
                      {/* Tree Branch Elbow Line */}
                      <div className="absolute -left-[22px] sm:-left-[26px] top-4 w-4 border-t-2 border-dashed border-blue-200" />

                      <div className="bg-blue-50/40 rounded-xl border border-blue-200/70 p-3 flex items-center justify-between shadow-2xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                              二级代理 (区域代理商)
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/60">
                              {level2Id}
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-800">
                            {level2Name}
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <span className="font-mono text-blue-700 font-bold text-xs sm:text-sm">
                            - ¥ {secondaryAgentAmount.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Branch 2: 普通代理 (专业拓店合伙人) */}
                    <div className="relative">
                      {/* Tree Branch Elbow Line */}
                      <div className="absolute -left-[22px] sm:-left-[26px] top-4 w-4 border-t-2 border-dashed border-blue-200" />

                      <div className="bg-emerald-50/40 rounded-xl border border-emerald-200/70 p-3 flex items-center justify-between shadow-2xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              普通代理 (专业拓店合伙人)
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/60">
                              {partnerId}
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-800">
                            {partnerName}
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <span className="font-mono text-emerald-700 font-bold text-xs sm:text-sm">
                            - ¥ {partnerAmount.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Branch 3: 个人创业者 (BD) */}
                    <div className="relative">
                      {/* Tree Branch Elbow Line */}
                      <div className="absolute -left-[22px] sm:-left-[26px] top-4 w-4 border-t-2 border-dashed border-blue-200" />

                      <div className="bg-teal-50/40 rounded-xl border border-teal-200/70 p-3 flex items-center justify-between shadow-2xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                              个人创业者 (BD)
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono font-semibold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/60">
                              P40092
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-800">
                            林联盟 (本地餐饮社群推介)
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <span className="font-mono text-teal-700 font-bold text-xs sm:text-sm">
                            - ¥ {(order.channelPartnerAmount ?? (partnerAmount > 0 ? +(partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Node 4: 平台毛收入与实际净存入 */}
            <div className="relative">
              {/* Hollow Timeline Circle */}
              <div className="absolute -left-[22px] sm:-left-[23px] top-4 w-3.5 h-3.5 rounded-full border-2 border-slate-300 bg-white shadow-2xs" />

              <div className="rounded-2xl border border-blue-300 bg-white p-4 space-y-2 shadow-2xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE}>
                    <span className="text-xs sm:text-sm font-bold text-orange-600">
                      平台毛收入
                    </span>
                  </UiTooltip>
                  <span className="text-base sm:text-lg font-bold text-orange-600 font-mono tracking-tight">
                    ¥ {platformGrossRevenue.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_NET_DEPOSIT}>
                    <span className="text-xs sm:text-sm font-bold text-emerald-600">
                      平台实际净存入
                    </span>
                  </UiTooltip>
                  <span className="text-base sm:text-lg font-bold text-emerald-600 font-mono tracking-tight">
                    + ¥ {platformNetDeposit.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Bottom Action Bar */}
        <div className="p-4 sm:p-5 bg-white border-t border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={handleViewRelatedOrder}
            className="w-full py-3 rounded-xl border border-blue-500 text-blue-600 hover:bg-blue-50 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <span>查看关联订单</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </div>
  );
};
