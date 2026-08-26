import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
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
  Percent
} from 'lucide-react';

interface SettlementViewProps {
  onOpenWithdraw: () => void;
}

export const SettlementView: React.FC<SettlementViewProps> = ({ onOpenWithdraw }) => {
  const { currentUser, splitOrders, withdrawals, simulateOrder } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'withdrawals'>('orders');

  return (
    <div className="space-y-6">
      {/* Top Banner with Financial Summary */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div>
            <span className="text-xs text-gray-500 font-semibold block">账户可结算提现余额</span>
            <div className="text-3xl font-black text-gray-900 font-mono mt-1 flex items-baseline gap-2">
              ¥{currentUser.balance.toLocaleString()}
              <span className="text-xs text-gray-400 font-sans font-normal">
                (已冻结处理中: ¥{currentUser.frozenBalance.toLocaleString()})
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
          <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
            <span className="text-xs text-gray-500">累计历史收益总额</span>
            <div className="text-xl font-bold font-mono text-gray-900 mt-0.5">
              ¥{currentUser.totalIncome.toLocaleString()}
            </div>
          </div>
          <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
            <span className="text-xs text-gray-500">本月有效扫码流水 (GMV)</span>
            <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">
              ¥{currentUser.monthGMV.toLocaleString()}
            </div>
          </div>
          <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200">
            <span className="text-xs text-gray-500">当前执行分润费率</span>
            <div className="text-xl font-bold font-mono text-orange-600 mt-0.5">
              {(currentUser.commissionRate * 100).toFixed(2)}%
            </div>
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
          实时扫码订单分账拆账明细 ({splitOrders.length})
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
          代理收益提现打款流水 ({withdrawals.length})
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeSubTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-xs flex items-center gap-2">
              <Percent className="w-4 h-4 text-orange-600" />
              订单实时多级分账流水记录
            </h3>
            <span className="text-xs text-gray-500">T+1系统自动化划转分账</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 text-gray-500 font-semibold">
                  <th className="py-3 px-4">订单号 / 时间</th>
                  <th className="py-3 px-3">就餐门店</th>
                  <th className="py-3 px-3">订单总额 (GMV)</th>
                  <th className="py-3 px-3">总扣点服务费</th>
                  <th className="py-3 px-3">平台技术费</th>
                  <th className="py-3 px-3">一级城市合伙</th>
                  <th className="py-3 px-3">二级服务商</th>
                  <th className="py-3 px-3">招商/拓展合伙</th>
                  <th className="py-3 px-4">商户实际到账</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {splitOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-gray-900 block">{order.orderNo}</span>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Withdrawals */}
      {activeSubTab === 'withdrawals' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-xs flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-orange-600" />
              提现打款历史
            </h3>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              发起新提现申请
            </button>
          </div>

          {withdrawals.length === 0 ? (
            <div className="text-center py-12 text-gray-400 space-y-2">
              <Wallet className="w-10 h-10 mx-auto text-gray-300" />
              <p className="text-xs">暂无提现申请记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-gray-500 font-semibold">
                    <th className="py-3 px-4">申请时间</th>
                    <th className="py-3 px-3">提现金额</th>
                    <th className="py-3 px-3">收款通道</th>
                    <th className="py-3 px-3">收款账号</th>
                    <th className="py-3 px-4">审核状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {withdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-500">{w.createdAt}</td>
                      <td className="py-3 px-3 font-mono font-black text-gray-900">
                        ¥{w.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3">{w.channel}</td>
                      <td className="py-3 px-3 font-mono text-gray-600">{w.accountNo}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {w.status === 'pending' ? 'T+1系统处理中' : '已打款'}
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
    </div>
  );
};
