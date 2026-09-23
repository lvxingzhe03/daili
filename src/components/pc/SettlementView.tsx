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
      case 'PARTNER':
        return order.partnerAmount;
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
  const displayedOrders = isHQ
    ? splitOrders
    : splitOrders.filter(order => getCurrentRoleSplitAmount(order) > 0);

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
                    : `【${currentUser.levelName}】专属分账明细列表 (仅展示当前登录层级分账所得)`}
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {isHQ
                  ? '包含平台技术服务费及下属一级城市合伙、二级服务商、招商合伙人的全链路拆账 · 点击行可查看资金分账全息路由'
                  : '根据权限与财务隔离要求，列表仅展示当前层级账号实际分账进账金额与银盛清算明细'}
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
                  /* Headquarters Full Table Header */
                  <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-500 font-semibold">
                    <th className="py-3 px-4">订单号 / 时间</th>
                    <th className="py-3 px-3">就餐门店</th>
                    <th className="py-3 px-3">订单总额 (GMV)</th>
                    <th className="py-3 px-3">总技术服务费</th>
                    <th className="py-3 px-3">平台技术服务费</th>
                    <th className="py-3 px-3 text-orange-700">一级城市合伙</th>
                    <th className="py-3 px-3 text-blue-700">二级服务商</th>
                    <th className="py-3 px-3 text-emerald-700">招商/拓展合伙</th>
                    <th className="py-3 px-4 text-emerald-800">商户实际到账</th>
                    <th className="py-3 px-3">银盛结算状态</th>
                    <th className="py-3 px-3 text-center">操作</th>
                  </tr>
                ) : (
                  /* Non-Headquarters Role-Specific Table Header (ONLY CURRENT LEVEL SPLIT AMOUNT!) */
                  <tr className="border-b border-gray-100 bg-orange-50/40 text-gray-600 font-semibold">
                    <th className="py-3 px-4">订单编号 / 下单时间</th>
                    <th className="py-3 px-3">就餐餐饮门店</th>
                    <th className="py-3 px-3">订单总额 (GMV)</th>
                    <th className="py-3 px-3">门店扣点服务费</th>
                    <th className="py-3 px-4 bg-orange-100/70 text-orange-950 font-bold border-x border-orange-200">
                      当前层级分账所得 ({currentUser.levelName})
                    </th>
                    <th className="py-3 px-3">业务分润来源</th>
                    <th className="py-3 px-3">银盛特约商户清算</th>
                    <th className="py-3 px-4">分账入账状态</th>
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
                          ? 'hover:bg-blue-50/60 cursor-pointer group'
                          : 'hover:bg-gray-50/80'
                      }`}
                      title={isHQ ? '点击查看该订单资金分账全息路由追踪' : undefined}
                    >
                      {isHQ ? (
                        /* Headquarters Row */
                        <>
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-gray-900 group-hover:text-blue-700 transition-colors block">
                              {order.orderNo}
                            </span>
                            <span className="text-[10px] text-gray-400">{order.createdAt}</span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-bold text-gray-800">{order.storeName}</span>
                          </td>
                          <td className="py-3.5 px-3 font-mono font-black text-gray-900">
                            ¥{order.orderAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-purple-700 font-bold">
                            ¥{order.serviceFee.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-purple-600">
                            ¥{order.platformAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-orange-600 font-bold">
                            ¥{order.level1Amount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-blue-600 font-bold">
                            ¥{order.level2Amount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-emerald-600 font-bold">
                            ¥{order.partnerAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                            ¥{order.storePayoutAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              银盛已分账
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenHolographicRoute(order);
                              }}
                              className="px-2.5 py-1 bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white rounded-lg text-xs font-bold border border-blue-200 group-hover:border-blue-600 transition-all inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                              title="查看账单详情"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>账单详情</span>
                            </button>
                          </td>
                        </>
                      ) : (
                        /* Non-Headquarters Role Row (STRICTLY ONLY SHOW CURRENT LEVEL'S SPLIT AMOUNT) */
                        <>
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-gray-900 block">{order.orderNo}</span>
                            <span className="text-[10px] text-gray-400">{order.createdAt}</span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-bold text-gray-800">{order.storeName}</span>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-gray-700 font-semibold">
                            ¥{order.orderAmount.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-3 font-mono text-gray-500">
                            ¥{order.serviceFee.toFixed(2)}
                          </td>
                          {/* ONLY Current Role Split Amount */}
                          <td className="py-3.5 px-4 bg-orange-50/50 border-x border-orange-200">
                            <div className="font-mono font-black text-sm text-orange-600">
                              +¥{currentSplitVal.toFixed(2)}
                            </div>
                            <span className="text-[10px] text-orange-700/80">
                              {currentUser.role === 'LEVEL_1' ? '城市合伙分成' : currentUser.role === 'LEVEL_2' ? '区域服务分成' : '拓店合伙提成'}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-gray-100 text-gray-700 border border-gray-200">
                              {splitSourceDesc}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="text-gray-600 font-mono text-[11px] block">
                              {currentUser.yinshengMerchantNo || 'YS888800138001'}
                            </span>
                            <span className="text-[10px] text-gray-400">银盛分账特约商户</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-max">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              已清算打入钱包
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

          {withdrawals.length === 0 ? (
            <div className="text-center py-12 text-gray-400 space-y-2">
              <Wallet className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-xs">暂无提现申请记录，点击右上角可发起提现</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-gray-500 font-semibold">
                    <th className="py-3 px-4">申请时间</th>
                    <th className="py-3 px-3">提现金额</th>
                    <th className="py-3 px-3">收款渠道</th>
                    <th className="py-3 px-3">打款银行卡/账户</th>
                    <th className="py-3 px-4">银盛结算打款状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {withdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-500">{w.createdAt}</td>
                      <td className="py-3 px-3 font-mono font-black text-gray-900">
                        ¥{w.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-medium text-gray-700">{w.channel}</td>
                      <td className="py-3 px-3 font-mono text-gray-600">{w.accountNo}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {w.status === 'pending' ? '银盛T+1系统处理中' : '已划拨到账'}
                        </span>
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
