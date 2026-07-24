import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Wallet,
  ArrowUpRight,
  Clock,
  CheckCircle,
  FileSpreadsheet,
  Building2,
  DollarSign,
  Download
} from 'lucide-react';

interface SettlementViewProps {
  onOpenWithdraw: () => void;
}

export const SettlementView: React.FC<SettlementViewProps> = ({ onOpenWithdraw }) => {
  const { currentUser, accessibleOrders, withdrawals, userMetrics } = useApp();
  const [activeTab, setActiveTab] = useState<'orders' | 'withdrawals'>('orders');

  return (
    <div className="space-y-6">
      {/* Wallet Balance Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs text-amber-400 font-semibold tracking-wide uppercase">
            拼就乐 代理分润智能结算中心
          </div>
          <div className="mt-2 flex items-baseline gap-4">
            <div>
              <span className="text-xs text-gray-400">当前可提现余额 (元)</span>
              <div className="text-3xl font-black text-amber-400 mt-0.5">
                ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="pl-6 border-l border-gray-700">
              <span className="text-xs text-gray-400">已到账累计收益</span>
              <div className="text-xl font-bold text-white mt-0.5">
                ¥{userMetrics.totalRevenue.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenWithdraw}
            className="px-5 py-2.5 text-xs font-bold text-gray-900 bg-amber-400 hover:bg-amber-300 rounded-xl transition-all shadow-md flex items-center gap-2"
          >
            <DollarSign className="w-4 h-4" />
            申请收益提现
          </button>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-xs font-bold transition-all relative ${
              activeTab === 'orders'
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4" />
              订单实时分润账单 ({accessibleOrders.length})
            </span>
          </button>
          <button
            onClick={() => setActiveTab('withdrawals')}
            className={`pb-3 text-xs font-bold transition-all relative ${
              activeTab === 'withdrawals'
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4" />
              收益提现记录 ({withdrawals.length})
            </span>
          </button>
        </div>

        <button className="text-xs text-gray-500 hover:text-orange-600 flex items-center gap-1 pb-3 font-medium">
          <Download className="w-3.5 h-3.5" /> 导出Excel报表
        </button>
      </div>

      {/* Content Tab 1: Orders Settlement */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3">订单编号 / 状态</th>
                  <th className="px-5 py-3">交易门店</th>
                  <th className="px-5 py-3 text-right">订单金额 (GMV)</th>
                  <th className="px-5 py-3 text-right">平台技术服务费</th>
                  <th className="px-5 py-3 text-right">一级合伙人分润</th>
                  <th className="px-5 py-3 text-right">二级服务商分润</th>
                  <th className="px-5 py-3 text-right">BD/转介绍奖励</th>
                  <th className="px-5 py-3 text-right">门店应收净额</th>
                  <th className="px-5 py-3 text-center">结算时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {accessibleOrders.map(ord => (
                  <tr key={ord.id} className="hover:bg-orange-50/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-mono font-bold text-gray-900">{ord.orderNo}</div>
                      <span className="inline-block mt-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                        实时自动拆账已到账
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-gray-800">{ord.storeName}</td>
                    <td className="px-5 py-3.5 text-right font-black text-gray-900">
                      ¥{ord.orderAmount.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-gray-500">
                      ¥{ord.platformFee.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-orange-600">
                      +¥{ord.level1Commission.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-blue-600">
                      +¥{ord.level2Commission.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-600">
                      +¥{(ord.partnerCommission + ord.referralBonus).toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-purple-700">
                      ¥{ord.storeNetIncome.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-center text-gray-400 font-mono text-[11px]">
                      {ord.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Content Tab 2: Withdrawal History */}
      {activeTab === 'withdrawals' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3">提现单号</th>
                  <th className="px-5 py-3">申请人/角色</th>
                  <th className="px-5 py-3 text-right">提现金额</th>
                  <th className="px-5 py-3">收款打款通道</th>
                  <th className="px-5 py-3">账号信息</th>
                  <th className="px-5 py-3 text-center">审核状态</th>
                  <th className="px-5 py-3 text-center">申请时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {withdrawals.map(wth => (
                  <tr key={wth.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-gray-800">{wth.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-gray-900">{wth.accountName}</div>
                      <div className="text-[10px] text-gray-400">{wth.role}</div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-black text-orange-600 text-sm">
                      ¥{wth.amount.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 font-medium">{wth.method}</td>
                    <td className="px-5 py-3.5 font-mono text-gray-600">{wth.accountNo}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          wth.status === '已到账'
                            ? 'bg-emerald-100 text-emerald-800'
                            : wth.status === '审核中'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {wth.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center text-gray-400 font-mono text-[11px]">
                      {wth.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
