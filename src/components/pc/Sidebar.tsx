import React from 'react';
import {
  LayoutDashboard,
  Network,
  Store,
  Wallet,
  Calculator,
  Sliders,
  Award,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export type PCNavTab = 'dashboard' | 'hierarchy' | 'stores' | 'settlement' | 'policy' | 'settings';

interface SidebarProps {
  activeTab: PCNavTab;
  setActiveTab: (tab: PCNavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, accessibleStores, userMetrics } = useApp();

  const navItems = [
    { id: 'dashboard', label: '概览仪表盘', icon: LayoutDashboard, badge: null },
    { id: 'hierarchy', label: '代理与层级', icon: Network, badge: `${userMetrics.subAgentsCount}人` },
    { id: 'stores', label: '商户门店管理', icon: Store, badge: `${accessibleStores.length}家` },
    { id: 'settlement', label: '收益与结算明细', icon: Wallet, badge: null },
    { id: 'policy', label: '招商政策测算器', icon: Calculator, badge: '推荐' },
    { id: 'settings', label: '级别与规则配置', icon: Sliders, badge: null }
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between min-h-[calc(100vh-4rem)] p-4">
      {/* User Quick Info Box */}
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-3.5 rounded-2xl border border-orange-100 shadow-2xs">
          <div className="flex items-center gap-3">
            <img
              src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={currentUser.name}
              className="w-11 h-11 rounded-xl object-cover border-2 border-white shadow-xs"
            />
            <div className="overflow-hidden">
              <h3 className="font-bold text-gray-900 text-sm truncate">{currentUser.name}</h3>
              <p className="text-xs text-orange-700 font-medium truncate">{currentUser.levelName}</p>
              <div className="text-[11px] text-gray-500 mt-0.5 truncate">{currentUser.region}</div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-orange-200/60 grid grid-cols-2 gap-2 text-center">
            <div className="bg-white/80 rounded-lg p-1.5 border border-orange-100">
              <div className="text-[10px] text-gray-500">我的分润比例</div>
              <div className="text-xs font-bold text-orange-600">
                {(currentUser.commissionRate * 100).toFixed(0)}%
              </div>
            </div>
            <div className="bg-white/80 rounded-lg p-1.5 border border-orange-100">
              <div className="text-[10px] text-gray-500">可提现余额</div>
              <div className="text-xs font-bold text-gray-900">
                ¥{currentUser.balance.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          <div className="text-[11px] font-semibold text-gray-400 px-3 uppercase tracking-wider mb-2">
            核心功能模块
          </div>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as PCNavTab)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-orange-600 text-white shadow-sm font-semibold'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-orange-500 text-white'
                        : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Contact Support Info */}
      <div className="pt-4 border-t border-gray-200">
        <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs">
          <div className="flex items-center justify-between text-gray-700 font-semibold mb-1">
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              拼就乐总部招商办
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <p className="text-[11px] text-gray-500">如有加盟疑虑或渠道报备，请联系总部专员: 400-888-9999</p>
        </div>
      </div>
    </aside>
  );
};
