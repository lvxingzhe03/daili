import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HolographicSplitRouteDrawer } from './HolographicSplitRouteDrawer';
import {
  Wallet,
  DollarSign,
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  Download,
  Filter,
  CheckCircle2,
  Clock,
  Zap,
  Building2,
  Percent,
  ShieldCheck,
  HelpCircle,
  Receipt,
  Eye,
  Route
} from 'lucide-react';

interface SettlementViewProps {
  onOpenWithdraw: () => void;
}

export const SettlementView: React.FC<SettlementViewProps> = ({ onOpenWithdraw }) => {
  const { currentUser, splitOrders, withdrawals, simulateOrder } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'withdrawals'>('orders');
  const [selectedHolographicOrder, setSelectedHolographicOrder] = useState<typeof splitOrders[0] | null>(null);
  const [isHolographicDrawerOpen, setIsHolographicDrawerOpen] = useState(false);

  const handleOpenHolographicRoute = (order: typeof splitOrders[0]) => {
    setSelectedHolographicOrder(order);
    setIsHolographicDrawerOpen(true);
  };

  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Get current role's split amount for an order
  const getCurrentRoleSplitAmount = (order: typeof splitOrders[0]) => {
    switch (currentUser.role) {
      case 'LEVEL_1':
        return order.level1Amount;
      case 'LEVEL_2':
        return order.level2Amount;
      case 'INVESTMENT_AGENT':
        return order.partnerAmount;
      case 'PARTNER':
        return order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
      default:
        return order.platformAmount;
    }
  };

  // Get current role split type tag/desc
  const getCurrentRoleSplitDesc = (order: typeof splitOrders[0]) => {
    if (order.id.endsWith('1') || order.id.endsWith('4') || order.id.endsWith('7')) {
      return '到店抽奖固定分润';
    } else if (order.id.endsWith('2') || order.id.endsWith('5') || order.id.endsWith('8')) {
      return '外卖抽奖份数分润';
    } else {
      return '智能收银机溢价分成';
    }
  };

  // For non-HQ, filter orders where current role has split revenue
  const roleFilteredOrders = splitOrders.filter(order => {
    if (currentUser.role === 'LEVEL_1') return order.level1Amount > 0;
    if (currentUser.role === 'LEVEL_2') return order.level2Amount > 0;
    if (currentUser.role === 'INVESTMENT_AGENT') return order.partnerAmount > 0;
    if (currentUser.role === 'PARTNER') return (order.channelPartnerAmount ?? 0) > 0 || order.partnerAmount > 0;
    return true;
  });

  const displayedOrders = isHQ
    ? splitOrders
    : (roleFilteredOrders.length > 0 ? roleFilteredOrders : splitOrders);

  // Withdrawals list: HQ sees all; agents see their own (or all if filtered is empty)
  const displayedWithdrawals = isHQ
    ? withdrawals
    : withdrawals.filter(w => w.userId === currentUser.id).length > 0
    ? withdrawals.filter(w => w.userId === currentUser.id)
    : withdrawals;

  return (
    <div className="space-y-4">
      {/* Top Banner with Financial Summary */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-semibold block">
                {isHQ ? '平台全网银盛分账归集与技术服务资金池' : `${currentUser.levelName} · 银盛特约账户可提现余额`}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                银盛资金存管 T+1
              </span>
            </div>
            <div className="text-3xl font-black text-gray-900 font-mono mt-1 flex items-baseline gap-2">
              ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-gray-400 font-sans font-normal">
                (已冻结划拨中: ¥{currentUser.frozenBalance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={simulateOrder}
              className="px-4 py-2.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs rounded-xl border border-orange-200 transition-all flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4 text-orange-600" />
              <span>点单分账模拟</span>
            </button>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              <Wallet className="w-4 h-4" />
              <span>申请结算提现</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="p-3.5 bg-gray-50/70 rounded-xl border border-gray-200">
            <span className="text-xs text-gray-500 font-medium">累计历史分润收益总额</span>
            <div className="text-xl font-bold font-mono text-gray-900 mt-0.5">
              ¥{currentUser.totalIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[10px] text-gray-400 mt-0.5 block">银盛特约商户结算已打款</span>
          </div>
          <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100">
            <span className="text-xs text-blue-900 font-medium">
              {isHQ ? '本月全网餐饮有效GMV流水' : '本月所辖门店有效交易流水 (GMV)'}
            </span>
            <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">
              ¥{currentUser.monthGMV.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="text-[10px] text-blue-500 mt-0.5 block">堂食桌贴抽奖 + 外卖抽奖 + 收银</span>
          </div>
          <div className="p-3.5 bg-orange-50/50 rounded-xl border border-orange-100">
            <span className="text-xs text-orange-900 font-medium">当前执行分润与费率规则</span>
            <div className="text-base font-bold text-orange-700 mt-1 truncate">
              {currentUser.businessSplitRules ? (
                <span>
                  到店¥{currentUser.businessSplitRules.dineIn.value} · 外卖¥{currentUser.businessSplitRules.takeaway.value} · 收银{currentUser.businessSplitRules.cashier.value}%
                </span>
              ) : (
                <span className="font-mono">{(currentUser.commissionRate * 100).toFixed(2)}% GMV</span>
              )}
            </div>
            <span className="text-[10px] text-orange-600 mt-0.5 block">银盛支付多级分账自动结算协议</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'orders'
              ? 'bg-orange-600 text-white shadow-2xs'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {isHQ ? '全网订单多级分账拆账总明细' : `当前层级分账明细 (${displayedOrders.length})`}
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('withdrawals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'withdrawals'
              ? 'bg-orange-600 text-white shadow-2xs'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          收益提现打款记录 ({withdrawals.length})
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeSubTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-xs flex items-center gap-2">
                <Receipt className="w-4 h-4 text-orange-600" />
                <span>
                  {isHQ
                    ? '平台全网多级分账拆账明细列表 (总部全景视图)'
                    : `【${currentUser.levelName}】分账明细列表 (当前层级及下级代理/终端门店全链明细)`}
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {isHQ
                  ? '包含平台毛收入及下属一级代理商 (城市合伙人)、二级代理商 (区域服务商)、招商代理 (专业拓店合伙人)、合作伙伴 (渠道BD/转介绍) 的全链路拆账 · 点击行可查看资金分账全息路由'
                  : `展示当前【${currentUser.levelName}】分账所得及所辖下级代理与终端门店的分账金额明细`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isHQ && (
                <span className="text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 font-medium flex items-center gap-1">
                  <Route className="w-3.5 h-3.5 text-blue-600" />
                  点击明细可滑出账单详情与全息资金路由
                </span>
              )}
              <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                银盛资金存管 T+1 自动清算
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                {isHQ ? (
                  /* Headquarters Full Table Header: All neutral gray except 平台毛收入 in orange */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold">
                    <th className="py-3 px-4 whitespace-nowrap">支付号/分账时间</th>
                    <th className="py-3 px-3 whitespace-nowrap">就餐门店</th>
                    <th className="py-3 px-3 whitespace-nowrap">订单总额 (GMV)</th>
                    <th className="py-3 px-3 text-orange-600 font-bold bg-orange-50/70 border-x border-orange-100 whitespace-nowrap">平台毛收入</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">一级代理商 (城市合伙人)</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">二级代理商 (区域服务商)</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">招商代理 (专业拓店合伙人)</th>
                    <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">合作伙伴 (渠道BD/转介绍)</th>
                    <th className="py-3 px-4 text-gray-500 font-semibold whitespace-nowrap">终端门店</th>
                    <th className="py-3 px-3 whitespace-nowrap">结算状态</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">操作</th>
                  </tr>
                ) : (
                  /* Non-Headquarters Role-Specific Table Header with Subordinate Chain in neutral gray & Current Level in orange */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold">
                    <th className="py-3 px-4 whitespace-nowrap">支付号/分账时间</th>
                    <th className="py-3 px-3 whitespace-nowrap">就餐餐饮门店</th>
                    <th className="py-3 px-3 whitespace-nowrap">订单总额 (GMV)</th>
                    <th className="py-3 px-4 bg-orange-100/70 text-orange-950 font-bold border-x border-orange-200 whitespace-nowrap">
                      当前层级{currentUser.levelName}
                    </th>

                    {/* 下级各层级代理分账金额 (统一为灰色) */}
                    {currentUser.role === 'LEVEL_1' && (
                      <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">
                        二级代理商 (区域服务商)
                      </th>
                    )}
                    {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                      <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">
                        招商代理 (专业拓店合伙人)
                      </th>
                    )}
                    {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                      <th className="py-3 px-3 text-gray-500 font-semibold whitespace-nowrap">
                        合作伙伴 (渠道BD/转介绍)
                      </th>
                    )}

                    {/* 终端门店分账金额 (统一为灰色) */}
                    <th className="py-3 px-4 text-gray-500 font-semibold whitespace-nowrap">
                      终端门店
                    </th>

                    <th className="py-3 px-3 whitespace-nowrap">业务分润来源</th>
                    <th className="py-3 px-4 whitespace-nowrap">结算状态</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-gray-100">
                {displayedOrders.map(order => {
                  const currentSplitVal = getCurrentRoleSplitAmount(order);
                  const splitSourceDesc = getCurrentRoleSplitDesc(order);

                  return (
                    <tr
                      key={order.id}
                      onClick={() => isHQ && handleOpenHolographicRoute(order)}
                      className={`transition-colors ${
                        isHQ
                          ? 'hover:bg-gray-50 cursor-pointer group'
                          : 'hover:bg-gray-50/80'
                      }`}
                      title={isHQ ? '点击查看该订单资金分账全息路由追踪' : undefined}
                    >
                      {isHQ ? (
                        /* Headquarters Row: Only 平台毛收入 in orange, all others gray */
                        <>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-mono font-medium text-gray-700 block">
                              {order.orderNo}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono block" title={`分账结算时间: ${order.splitTime || order.createdAt}`}>
                              {order.splitTime || order.createdAt}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-medium text-gray-700 block truncate max-w-[150px]" title={order.storeName}>
                              {order.storeName}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-gray-600 font-medium whitespace-nowrap">
                            ¥{order.orderAmount.toFixed(2)}
                          </td>
                          {/* 平台毛收入 (合并总技术服务费与平台技术服务费) - 唯一橘色突出 */}
                          <td className="py-3.5 px-3 font-mono text-orange-600 font-black text-sm bg-orange-50/40 border-x border-orange-100 whitespace-nowrap">
                            ¥{order.serviceFee.toFixed(2)}
                          </td>
                          {/* 一级代理商 (城市合伙人) - 灰色 */}
                          <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.level1Amount.toFixed(2)}
                          </td>
                          {/* 二级代理商 (区域服务商) - 灰色 */}
                          <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.level2Amount.toFixed(2)}
                          </td>
                          {/* 招商代理 (专业拓店合伙人) - 灰色 */}
                          <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.partnerAmount.toFixed(2)}
                          </td>
                          {/* 合作伙伴 (渠道BD/转介绍) - 灰色 */}
                          <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                          </td>
                          {/* 终端门店 - 灰色 */}
                          <td className="py-3.5 px-4 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.storePayoutAmount.toFixed(2)}
                          </td>
                          {/* 结算状态 - 灰色 */}
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shadow-2xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                              {order.splitChannel === '拼就乐已分账' ? '拼就乐已分账' : '银盛已分账'}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenHolographicRoute(order);
                              }}
                              className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 rounded-lg text-xs font-medium border border-gray-200 transition-all inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                              title="查看账单详情"
                            >
                              <Eye className="w-3.5 h-3.5 text-gray-500" />
                              <span>账单详情</span>
                            </button>
                          </td>
                        </>
                      ) : (
                        /* Non-Headquarters Role Row: Current Role in orange, subordinate layers in neutral gray */
                        <>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-mono font-medium text-gray-700 block">{order.orderNo}</span>
                            <span className="text-[10px] text-gray-400 font-mono block" title={`分账结算时间: ${order.splitTime || order.createdAt}`}>
                              {order.splitTime || order.createdAt}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-medium text-gray-700 block truncate max-w-[150px]" title={order.storeName}>
                              {order.storeName}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.orderAmount.toFixed(2)}
                          </td>

                          {/* 当前层级分账所得 - 保留当前颜色 */}
                          <td className="py-3.5 px-4 bg-orange-50/50 border-x border-orange-200 whitespace-nowrap">
                            <div className="font-mono font-black text-sm text-orange-600">
                              +¥{currentSplitVal.toFixed(2)}
                            </div>
                            <span className="text-[10px] text-orange-700/80">
                              {currentUser.role === 'LEVEL_1'
                                ? '城市合伙分成'
                                : currentUser.role === 'LEVEL_2'
                                ? '区域服务分成'
                                : currentUser.role === 'INVESTMENT_AGENT'
                                ? '拓店合伙分成'
                                : '渠道BD合作分成'}
                            </span>
                          </td>

                          {/* 下级各层级代理分账金额 (全部统一为灰色) */}
                          {currentUser.role === 'LEVEL_1' && (
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.level2Amount.toFixed(2)}
                            </td>
                          )}

                          {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{order.partnerAmount.toFixed(2)}
                            </td>
                          )}

                          {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                            <td className="py-3.5 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                              ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                            </td>
                          )}

                          {/* 终端门店分账金额 - 全部统一为灰色 */}
                          <td className="py-3.5 px-4 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.storePayoutAmount.toFixed(2)}
                          </td>

                          {/* 业务分润来源 - 灰色 */}
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-gray-100 text-gray-600 border border-gray-200">
                              {splitSourceDesc}
                            </span>
                          </td>

                          {/* 结算状态 - 灰色 */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1 shadow-2xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                              {order.splitChannel === '拼就乐已分账' ? '拼就乐已分账' : '银盛已分账'}
                            </span>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Withdrawals */}
      {activeSubTab === 'withdrawals' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-xs flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-orange-600" />
                <span>提现打款历史记录 (银盛银行卡专线)</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                代理商分账钱包提现申请通过银盛资金存管专户直接打款划转至绑定银行卡
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-xs font-bold border border-orange-200 transition-colors"
            >
              发起新提现申请
            </button>
          </div>

          {displayedWithdrawals.length === 0 ? (
            <div className="text-center py-12 text-gray-400 space-y-2">
              <Wallet className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-xs">暂无提现申请记录，点击右上角可发起提现</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-gray-500 font-semibold">
                    <th className="py-3 px-4">申请时间 / 流水号</th>
                    {isHQ && <th className="py-3 px-3">提现主体 / 代理商</th>}
                    <th className="py-3 px-3">提现金额</th>
                    <th className="py-3 px-3">收款渠道</th>
                    <th className="py-3 px-3">打款银行卡/账户</th>
                    <th className="py-3 px-4">银盛结算打款状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {displayedWithdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="text-gray-900 font-medium">{w.createdAt}</div>
                        <div className="font-mono text-[10px] text-gray-400">单号: {w.id}</div>
                      </td>
                      {isHQ && (
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-gray-800">{w.userName}</div>
                          <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
                            {w.role === 'LEVEL_1' ? '一级代理商' : w.role === 'LEVEL_2' ? '二级代理商' : '招商/合作伙伴'}
                          </span>
                        </td>
                      )}
                      <td className="py-3.5 px-3 font-mono font-black text-gray-900 text-sm">
                        ¥{w.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="font-medium text-gray-700 bg-gray-50 px-2 py-1 rounded-md border border-gray-200 inline-block text-[11px]">
                          {w.channel}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-gray-600">
                        {w.accountNo}
                      </td>
                      <td className="py-3.5 px-4">
                        {w.status === 'completed' ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1 shadow-2xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            已划拨到账 (银盛清算完成)
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1 shadow-2xs">
                            <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                            银盛T+1处理中 (等待银行划转)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Holographic Split Route Slide-over Drawer (右侧弹窗模式) */}
      <HolographicSplitRouteDrawer
        isOpen={isHolographicDrawerOpen}
        onClose={() => setIsHolographicDrawerOpen(false)}
        order={selectedHolographicOrder}
      />
    </div>
  );
};
