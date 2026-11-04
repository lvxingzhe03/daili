import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { PCNavTab } from './Sidebar';
import { Tooltip as UiTooltip, TOOLTIP_TEXTS } from '../common/Tooltip';
import {
  Wallet,
  TrendingUp,
  Store,
  Speaker,
  Users,
  ArrowUpRight,
  Plus,
  Trophy,
  ChevronRight,
  ShieldCheck,
  Percent,
  Clock,
  ArrowDownRight,
  HelpCircle
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface DashboardViewProps {
  onNavigate: (tab: PCNavTab) => void;
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
  onOpenWithdraw: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenAddAgent,
  onOpenAddStore,
  onOpenWithdraw,
}) => {
  const {
    currentUser,
    userMetrics,
    stores,
    accessibleStores,
    accessibleSubAccounts,
    splitOrders,
    setStoreSortOrder
  } = useApp();

  // Top 6 stores by monthly revenue (本月流水)
  const top6Stores = useMemo(() => {
    const sourceList = accessibleStores.length >= 6 ? accessibleStores : (stores.length >= 6 ? stores : accessibleStores);
    return [...sourceList]
      .sort((a, b) => (b.monthlyGMV || 0) - (a.monthlyGMV || 0))
      .slice(0, 6);
  }, [accessibleStores, stores]);

  const maxRevenue = useMemo(() => {
    return Math.max(...top6Stores.map(s => s.monthlyGMV || 0), 1);
  }, [top6Stores]);

  // Mock trend data
  const trendData = [
    { date: '08-20', gmv: 32000, commission: 890, orders: 340 },
    { date: '08-21', gmv: 38500, commission: 1040, orders: 410 },
    { date: '08-22', gmv: 42000, commission: 1180, orders: 460 },
    { date: '08-23', gmv: 49000, commission: 1420, orders: 530 },
    { date: '08-24', gmv: 56000, commission: 1680, orders: 610 },
    { date: '08-25', gmv: 63000, commission: 1910, orders: 690 },
    { date: '08-26', gmv: userMetrics.todayGMV, commission: Math.round(userMetrics.todayGMV * currentUser.commissionRate), orders: userMetrics.todayOrders },
  ];

  return (
    <div className="space-y-4">
      {/* Top Banner / Welcome with Quick Actions */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 rounded-2xl p-5 text-white shadow-xs relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-white/20 backdrop-blur-md text-white border border-white/30">
                {currentUser.levelName}
              </span>
              <span className="text-xs text-orange-100 font-medium">
                {currentUser.region}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight">
              {currentUser.name}
            </h2>
            <p className="text-xs text-orange-100 whitespace-nowrap leading-relaxed">
              覆盖城市代理、区域代理及普通合作伙伴，实现代理关系管理、业务协同、收益分账与结算明细统一管理，让合作更高效，账目更清晰。
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="px-3.5 py-2 bg-white text-orange-700 hover:bg-orange-50 font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1.5"
            >
              <Wallet className="w-4 h-4" />
              <span>收益提现</span>
            </button>
            {currentUser.role !== 'HEADQUARTERS' && (
              <button
                type="button"
                onClick={onOpenAddStore}
                className="px-3.5 py-2 bg-orange-950/40 hover:bg-orange-950/60 text-white font-bold text-xs rounded-xl border border-white/20 backdrop-blur-md transition-all flex items-center gap-1.5"
              >
                <Store className="w-4 h-4" />
                <span>新增签约门店</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Balance */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <UiTooltip content={TOOLTIP_TEXTS.BALANCE}>
              <span className="text-xs font-semibold text-gray-500">可提现账户余额</span>
            </UiTooltip>
            <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-gray-900 font-mono tracking-tight">
              ¥{currentUser.balance.toLocaleString()}
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-500">
              <span>累计总收入: ¥{currentUser.totalIncome.toLocaleString()}</span>
              <span className="text-emerald-600 font-semibold flex items-center">
                +14.2% <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Monthly GMV */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <UiTooltip content={TOOLTIP_TEXTS.MONTH_GMV}>
              <span className="text-xs font-semibold text-gray-500">本月门店流水 (GMV)</span>
            </UiTooltip>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-gray-900 font-mono tracking-tight">
              ¥{userMetrics.monthGMV.toLocaleString()}
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-500">
              <span>上月门店流水: ¥{Math.round(userMetrics.monthGMV * 0.91).toLocaleString()}</span>
              <span className="text-emerald-600 font-semibold flex items-center">
                +9.8% <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Stores & Devices */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <UiTooltip content={TOOLTIP_TEXTS.STORES_DEVICES}>
              <span className="text-xs font-semibold text-gray-500">入驻门店与硬件</span>
            </UiTooltip>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Speaker className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-gray-900 font-mono tracking-tight">
                {userMetrics.storesCount}
              </span>
              <span className="text-xs text-gray-500 font-medium">家门店</span>
              <span className="text-gray-300">/</span>
              <span className="text-lg font-bold text-orange-600 font-mono">
                {userMetrics.devicesCount}
              </span>
              <span className="text-xs text-gray-500 font-medium">台硬件</span>
            </div>
            <div className="text-[11px] text-gray-500">
              <span>成功入驻商户及智能硬件</span>
            </div>
          </div>
        </div>

        {/* Card 4: Sub Agents */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <UiTooltip content={TOOLTIP_TEXTS.SUB_AGENTS}>
              <span className="text-xs font-semibold text-gray-500">旗下代理数量</span>
            </UiTooltip>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-gray-900 font-mono tracking-tight">
              {userMetrics.subAgentsCount}
              <span className="text-xs font-normal text-gray-500 ml-1">家代理商</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-500 gap-1">
              <span className="truncate" title="所有层级的代理数量，包含BD">所有层级的代理数量，包含BD</span>
              <button
                type="button"
                onClick={() => onNavigate('hierarchy')}
                className="text-orange-600 font-semibold hover:underline flex items-center shrink-0"
              >
                查看架构 <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main GMV & Split Trend */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-sm">
                近7日扫码流水与分润收益趋势
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                基于线下门店智能桌牌音箱实时收款数据
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                <span className="text-gray-600 font-medium">GMV流水 (元)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-gray-600 font-medium">代理分润所得 (元)</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorGmv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCommission" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="gmv" stroke="#f97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorGmv)" />
                <Area type="monotone" dataKey="commission" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCommission)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: Store Revenue Ranking (TOP6) */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                <span>门店营收排行</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 font-bold border border-amber-200/60">
                  TOP 6
                </span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                按线下门店本月流水排序
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStoreSortOrder('desc');
                onNavigate('stores');
              }}
              className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              全部门店 <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* TOP 6 List - Clean compact spacing without scrollbar */}
          <div className="space-y-1.5 flex-1 mt-2">
            {top6Stores.map((store, index) => {
              const rank = index + 1;
              const gmv = store.monthlyGMV || 0;
              const percentage = Math.min(100, Math.round((gmv / maxRevenue) * 100));

              return (
                <div
                  key={store.id}
                  className="p-1.5 rounded-lg hover:bg-orange-50/40 transition-colors flex items-center gap-2 text-xs"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      rank === 1
                        ? 'bg-amber-500 text-white shadow-xs'
                        : rank === 2
                        ? 'bg-slate-400 text-white shadow-xs'
                        : rank === 3
                        ? 'bg-amber-700 text-white shadow-xs'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {rank}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="font-medium text-gray-800 truncate text-[11.5px]"
                        title={store.storeName}
                      >
                        {store.storeName}
                      </span>
                      <span className="font-bold text-gray-900 font-mono shrink-0 text-[11.5px]">
                        ¥{gmv.toLocaleString()}
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          rank === 1
                            ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                            : rank === 2
                            ? 'bg-gradient-to-r from-slate-400 to-slate-500'
                            : rank === 3
                            ? 'bg-gradient-to-r from-amber-600 to-amber-700'
                            : 'bg-orange-400/80'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Split Orders Table */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              最新门店分账流水记录 (T+1)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              银盛特约商户结算通道 T+1 自动清算划付 · 严格按当前账户权限隔离展示
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settlement')}
            className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1"
          >
            查看全部结算明细 <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              {currentUser.role === 'HEADQUARTERS' ? (
                /* 平台总部查看全量各方分账明细: 统一为灰色，仅平台毛收入保留橘色 */
                <tr className="border-b border-gray-100 bg-gray-50/70 text-gray-500 font-semibold whitespace-nowrap">
                  <th className="py-2.5 px-3 rounded-l-lg">支付号/分账时间</th>
                  <th className="py-2.5 px-3">就餐门店</th>
                  <th className="py-2.5 px-3">订单金额 (GMV)</th>
                  <th className="py-2.5 px-3 text-orange-600 font-bold bg-orange-50/70 border-x border-orange-100 whitespace-nowrap">
                    <UiTooltip content={TOOLTIP_TEXTS.PLATFORM_GROSS_REVENUE} position="bottom">
                      <span>平台毛收入</span>
                    </UiTooltip>
                  </th>
                  <th className="py-2.5 px-3 text-gray-500 font-semibold">一级代理 (城市代理商)</th>
                  <th className="py-2.5 px-3 text-gray-500 font-semibold">二级代理 (区域代理商)</th>
                  <th className="py-2.5 px-3 text-gray-500 font-semibold">普通代理 (专业拓店合伙人)</th>
                  <th className="py-2.5 px-3 text-gray-500 font-semibold">个人创业者 (BD)</th>
                  <th className="py-2.5 px-3 text-gray-500 font-semibold">终端门店</th>
                  <th className="py-2.5 px-3 rounded-r-lg">结算状态</th>
                </tr>
              ) : (
                /* 非平台方角色：展示当前层级分账所得（保留颜色）及所辖下级各代理、终端门店明细（统一灰色） */
                <tr className="border-b border-gray-100 bg-gray-50/70 text-gray-500 font-semibold whitespace-nowrap">
                  <th className="py-2.5 px-3 rounded-l-lg">支付号/分账时间</th>
                  <th className="py-2.5 px-3">就餐门店</th>
                  <th className="py-2.5 px-3">订单金额 (GMV)</th>
                  <th className="py-2.5 px-3 text-orange-950 font-bold bg-orange-100/70 border-x border-orange-200">
                    当前层级{currentUser.levelName}
                  </th>
                  {currentUser.role === 'LEVEL_1' && (
                    <th className="py-2.5 px-3 text-gray-500 font-semibold">二级代理 (区域代理商)</th>
                  )}
                  {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                    <th className="py-2.5 px-3 text-gray-500 font-semibold">普通代理 (专业拓店合伙人)</th>
                  )}
                  {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                    <th className="py-2.5 px-3 text-gray-500 font-semibold">个人创业者 (BD)</th>
                  )}
                  <th className="py-2.5 px-3 text-gray-500 font-semibold">终端门店</th>
                  <th className="py-2.5 px-3 rounded-r-lg">结算状态</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-gray-100">
              {splitOrders.slice(0, 5).map(order => {
                const myAmount =
                  currentUser.role === 'LEVEL_1'
                    ? order.level1Amount
                    : currentUser.role === 'LEVEL_2'
                    ? order.level2Amount
                    : currentUser.role === 'INVESTMENT_AGENT'
                    ? order.partnerAmount
                    : order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);

                return (
                  <tr key={order.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono font-medium text-gray-700 block">{order.orderNo}</span>
                      <span className="text-[10px] text-gray-400 font-mono block">{order.splitTime || order.createdAt}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-medium text-gray-700 block truncate max-w-[140px]">{order.storeName}</span>
                    </td>
                    <td className="py-3 px-3 font-mono font-medium text-gray-600 whitespace-nowrap">
                      ¥{order.orderAmount.toFixed(2)}
                    </td>

                    {currentUser.role === 'HEADQUARTERS' ? (
                      <>
                        {(() => {
                          const channelFee = order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0);
                          const totalAgentSplit = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelFee).toFixed(2);
                          const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
                          const platformGrossRevenue = Math.max(0, +(order.orderAmount - order.storePayoutAmount - totalAgentSplit - entryFee).toFixed(2));
                          return (
                            <td className="py-3 px-3 bg-orange-50/40 border-x border-orange-100 whitespace-nowrap">
                              <div className="font-mono text-orange-600 font-black text-sm">
                                ¥{platformGrossRevenue.toFixed(2)}
                              </div>
                            </td>
                          );
                        })()}
                        <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                          ¥{order.level1Amount.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                          ¥{order.level2Amount.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                          ¥{order.partnerAmount.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                          ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                        </td>
                        <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                          ¥{order.storePayoutAmount.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                            {order.splitChannel === '拼就乐已分账' ? '拼就乐已分账' : '银盛已分账'}
                          </span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 px-3 font-mono text-orange-600 font-black text-sm bg-orange-50/50 border-x border-orange-200 whitespace-nowrap">
                          +¥{myAmount.toFixed(2)}
                        </td>
                        {currentUser.role === 'LEVEL_1' && (
                          <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.level2Amount.toFixed(2)}
                          </td>
                        )}
                        {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
                          <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{order.partnerAmount.toFixed(2)}
                          </td>
                        )}
                        {(currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2' || currentUser.role === 'INVESTMENT_AGENT') && (
                          <td className="py-3 px-3 font-mono text-gray-500 font-medium whitespace-nowrap">
                            ¥{(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2)}
                          </td>
                        )}
                        <td className="py-3 px-3 font-mono font-medium text-gray-500 whitespace-nowrap">
                          ¥{order.storePayoutAmount.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200 inline-flex items-center gap-1">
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
    </div>
  );
};
