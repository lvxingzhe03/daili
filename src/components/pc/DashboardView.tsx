import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  DollarSign,
  Store,
  Speaker,
  Users,
  ShieldCheck,
  ArrowUpRight,
  Plus,
  Building,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

interface DashboardViewProps {
  onNavigate: (tab: 'hierarchy' | 'stores' | 'settlement' | 'policy') => void;
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
  onOpenWithdraw: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenAddAgent,
  onOpenAddStore,
  onOpenWithdraw
}) => {
  const { currentUser, accessibleAccounts, accessibleStores, accessibleOrders, userMetrics } = useApp();

  // Chart Mock Trend Data based on accessible orders
  const revenueTrendData = [
    { day: '05-14', gmv: 32000, revenue: 2560 },
    { day: '05-15', gmv: 45000, revenue: 3600 },
    { day: '05-16', gmv: 38000, revenue: 3040 },
    { day: '05-17', gmv: 52000, revenue: 4160 },
    { day: '05-18', gmv: 68000, revenue: 5440 },
    { day: '05-19', gmv: 74000, revenue: 5920 },
    { day: '05-20', gmv: 89000, revenue: 7120 }
  ];

  const categoryDistribution = [
    { category: '饮品甜品', stores: 4, gmv: 415000 },
    { category: '特色烧烤', stores: 2, gmv: 340000 },
    { category: '火锅餐饮', stores: 3, gmv: 475000 },
    { category: '生鲜水果', stores: 2, gmv: 210000 }
  ];

  return (
    <div className="space-y-6">
      {/* Role & Data Isolation Notice Header Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-amber-200" />
              <span className="text-xs bg-white/20 backdrop-blur-md text-white font-medium px-2.5 py-0.5 rounded-full border border-white/30">
                数据隔离保护模式已生效
              </span>
            </div>
            <h2 className="text-xl font-bold">
              欢迎回来，{currentUser.name}
            </h2>
            <p className="text-xs text-orange-100 mt-1 max-w-2xl">
              您当前身份为 <strong className="text-white underline">{currentUser.levelName}</strong>。
              {currentUser.role === 'PLATFORM' && '您拥有全国最高级别权限，可查看全盘GMV、全局代理商与门店分润。'}
              {currentUser.role === 'LEVEL_1' && '您正在查看本一级代理辖区及下属服务商、BD与签约门店的透视数据。'}
              {currentUser.role === 'LEVEL_2' && '您正在查看本服务商辖区下的渠道BD与合作门店收益分润。'}
              {currentUser.role === 'PARTNER' && '您正在查看您个人拓展发展的连锁与独家门店订单分润。'}
              {currentUser.role === 'STORE' && '您正在查看本店的桌面喇叭餐牌订单与净收入账单。'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser.role !== 'STORE' && (
              <button
                onClick={onOpenAddAgent}
                className="px-3.5 py-2 text-xs font-semibold bg-white text-orange-700 hover:bg-orange-50 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                新增代理商
              </button>
            )}
            <button
              onClick={onOpenWithdraw}
              className="px-3.5 py-2 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-gray-900 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <DollarSign className="w-4 h-4" />
              收益提现
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Core Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Today Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">今日分润收益</span>
            <span className="p-2 bg-orange-50 text-orange-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-gray-900">
              ¥{userMetrics.todayRevenue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-xs font-bold text-emerald-600 flex items-center">
              +18.4% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <div className="text-[11px] text-gray-400 mt-2">
            我的分润比例: {(currentUser.commissionRate * 100).toFixed(0)}%
          </div>
        </div>

        {/* Metric 2: Total Revenue / Wallet Balance */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">累计已结算收益</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-gray-900">
              ¥{userMetrics.totalRevenue.toLocaleString()}
            </span>
            <button
              onClick={onOpenWithdraw}
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              提现
            </button>
          </div>
          <div className="text-[11px] text-gray-400 mt-2">
            当前可提现余额: <strong className="text-gray-700">¥{currentUser.balance.toLocaleString()}</strong>
          </div>
        </div>

        {/* Metric 3: Managed Stores GMV */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">管辖门店总GMV</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Store className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-gray-900">
              ¥{userMetrics.accessibleGMV.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-blue-600">
              {userMetrics.storesCount} 家门店
            </span>
          </div>
          <div className="text-[11px] text-gray-400 mt-2">
            已上线桌牌设备: <strong className="text-gray-700">{userMetrics.totalDevicesCount} 套</strong>
          </div>
        </div>

        {/* Metric 4: Downline Agents & Partners Count */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">下辖代理/BD人员</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-gray-900">
              {userMetrics.subAgentsCount} 人
            </span>
            <button
              onClick={() => onNavigate('hierarchy')}
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              查看架构树
            </button>
          </div>
          <div className="text-[11px] text-gray-400 mt-2">
            涵盖服务商与合伙人居间者
          </div>
        </div>
      </div>

      {/* Revenue Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Revenue & GMV Trend */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-sm">近7日GMV与收益分润趋势</h3>
              <p className="text-xs text-gray-500">平台订单流转计算后的实际到账分润</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> 对应分润
              </span>
              <span className="flex items-center gap-1 text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-300 inline-block" /> 门店GMV
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: any) => [`¥${Number(value).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="revenue" name="分润收益" stroke="#ea580c" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
          <div className="mb-4">
            <h3 className="font-bold text-gray-900 text-sm">辖区门店业态划分</h3>
            <p className="text-xs text-gray-500">餐饮细分品类及贡献GMV占比</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#334155' }} width={70} />
                <Tooltip formatter={(val: any) => [`¥${Number(val).toLocaleString()}`, '贡献GMV']} />
                <Bar dataKey="gmv" radius={[0, 8, 8, 0]} fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Downstream Accounts Penetration Quick Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Building className="w-4 h-4 text-orange-600" />
              直属与下辖代理商汇总 (可穿透视图)
            </h3>
            <p className="text-xs text-gray-500">按层级数据隔离计算，仅展示当前身份可管辖的代理与伙伴</p>
          </div>
          <button
            onClick={() => onNavigate('hierarchy')}
            className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline flex items-center gap-1"
          >
            管理完整层级树 <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="px-5 py-3">代理名称/负责人</th>
                <th className="px-5 py-3">角色等级</th>
                <th className="px-5 py-3">所属区域</th>
                <th className="px-5 py-3 text-center">分润比例</th>
                <th className="px-5 py-3 text-right">管辖门店</th>
                <th className="px-5 py-3 text-right">累计成交GMV</th>
                <th className="px-5 py-3 text-right">已赚分润</th>
                <th className="px-5 py-3 text-center">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {accessibleAccounts.map(acc => (
                <tr key={acc.id} className="hover:bg-orange-50/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs">
                        {acc.contactName.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">{acc.name}</div>
                        <div className="text-[11px] text-gray-400">{acc.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-800 border border-gray-200">
                      {acc.levelName}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-gray-600">{acc.region}</td>
                  <td className="px-5 py-3.5 text-center font-bold text-orange-600">
                    {(acc.commissionRate * 100).toFixed(0)}%
                  </td>
                  <td className="px-5 py-3.5 text-right font-medium">{acc.storesCount} 家</td>
                  <td className="px-5 py-3.5 text-right font-bold text-gray-900">
                    ¥{acc.totalGMV.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-emerald-600">
                    ¥{acc.totalEarned.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      正常运营
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
