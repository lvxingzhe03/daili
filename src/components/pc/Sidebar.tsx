import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Network,
  Store,
  Wallet,
  Calculator,
  Sliders,
  ShieldCheck,
  Building,
  UserPlus,
  PlusCircle,
  ScrollText,
  Settings,
  ClipboardCheck
} from 'lucide-react';

export type PCNavTab =
  | 'dashboard'
  | 'hierarchy'
  | 'stores'
  | 'settlement'
  | 'policy'
  | 'settings'
  | 'audit'
  | 'my-audits'
  | 'system-logs';

interface SidebarProps {
  activeTab: PCNavTab;
  setActiveTab: (tab: PCNavTab) => void;
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddAgent,
  onOpenAddStore,
}) => {
  const { currentUser, accessibleSubAccounts, accessibleStores, deletionRequests, systemLogs, unifiedAudits } = useApp();

  const pendingAuditCount = deletionRequests.filter(
    r => r.status === 'pending_platform_approval'
  ).length;

  const myPendingAuditCount = unifiedAudits.filter(
    a => a.status === 'pending' && (currentUser.role === 'HEADQUARTERS' || a.applicantId === currentUser.id)
  ).length;

  const pendingAnomalyCount = systemLogs.filter(
    l => l.logType === 'ANOMALY' && l.status === 'FLAGGED'
  ).length;

  const navItems = [
    { id: 'dashboard', label: '数据概览中心', icon: LayoutDashboard, badge: null },
    {
      id: 'hierarchy',
      label: '代理与层级架构',
      icon: Network,
      badge: `${accessibleSubAccounts.length}人`,
    },
    {
      id: 'stores',
      label: '本地生活商户门店',
      icon: Store,
      badge: `${accessibleStores.length}家`,
    },
    { id: 'settlement', label: '分账与结算明细', icon: Wallet, badge: null },
    { id: 'policy', label: '招商政策测算器', icon: Calculator, badge: '测算' },
    // 仅平台管理员 (HEADQUARTERS) 可见的管理菜单
    ...(currentUser.role === 'HEADQUARTERS'
      ? [
          {
            id: 'settings',
            label: '系统设置',
            icon: Settings,
            badge: '管理员',
          },
          {
            id: 'audit',
            label: '平台风控审核中心',
            icon: ShieldCheck,
            badge: pendingAuditCount > 0 ? `${pendingAuditCount}条待审` : null,
            highlightBadge: pendingAuditCount > 0,
          },
          {
            id: 'system-logs',
            label: '系统日志',
            icon: ScrollText,
            badge: pendingAnomalyCount > 0 ? `${pendingAnomalyCount}条异常` : null,
            highlightBadge: pendingAnomalyCount > 0,
          },
        ]
      : []),
  ];

  return (
    <aside className="w-56 lg:w-60 bg-white border-r border-gray-200 flex flex-col py-4 px-2.5 min-h-[calc(100vh-56px)] flex-shrink-0 select-none">
      {/* Quick Action Buttons */}
      <div className="space-y-2 mb-4 px-1">
        {currentUser.role !== 'HEADQUARTERS' && (
          <button
            type="button"
            onClick={onOpenAddStore}
            className="w-full py-2.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>新门店入驻签约</span>
          </button>
        )}

        {(currentUser.role === 'HEADQUARTERS' || currentUser.role === 'LEVEL_1' || currentUser.role === 'LEVEL_2') && (
          <button
            type="button"
            onClick={onOpenAddAgent}
            className={
              currentUser.role === 'HEADQUARTERS'
                ? "w-full py-2.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                : "w-full py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            }
          >
            <UserPlus className="w-4 h-4" />
            <span>开设下级代理/招商</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab('my-audits')}
          className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors relative ${
            activeTab === 'my-audits'
              ? 'bg-orange-100 text-orange-800 border border-orange-300'
              : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>我提交的审核</span>
          {myPendingAuditCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-orange-200/80 text-orange-800">
              {myPendingAuditCount}
            </span>
          )}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="space-y-1 flex-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id as PCNavTab)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-orange-50 text-orange-700 font-bold border border-orange-200/80 shadow-2xs'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-orange-600' : 'text-gray-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    item.highlightBadge
                      ? 'bg-red-500 text-white animate-pulse'
                      : isActive
                      ? 'bg-orange-200/80 text-orange-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* System Policy Box */}
      <div className="mt-auto p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-orange-200 text-[11px] text-orange-950 space-y-1">
        <div className="font-bold flex items-center gap-1.5 text-orange-800">
          <Building className="w-3.5 h-3.5" />
          <span>拼就乐 · 线下本地生活</span>
        </div>
        <p className="text-orange-800/90 text-[10px] leading-relaxed">
          全链路分账扣点与智能桌牌收款播报，0元免押金铺设，交易T+1自动划账。
        </p>
      </div>
    </aside>
  );
};
