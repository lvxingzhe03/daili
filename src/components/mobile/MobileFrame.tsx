import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MobileHome } from './MobileHome';
import { MobileTeam } from './MobileTeam';
import { MobileStores } from './MobileStores';
import { MobileWallet } from './MobileWallet';
import { MobileRecruitment } from './MobileRecruitment';
import {
  LayoutDashboard,
  Users,
  Store,
  Wallet,
  Calculator,
  Wifi,
  Battery,
  Signal
} from 'lucide-react';

interface MobileFrameProps {
  onOpenAddAgent: () => void;
  onOpenAddStore: () => void;
  onOpenWithdraw: () => void;
}

export type MobileTab = 'home' | 'team' | 'stores' | 'wallet' | 'recruitment';

export const MobileFrame: React.FC<MobileFrameProps> = ({
  onOpenAddAgent,
  onOpenAddStore,
  onOpenWithdraw
}) => {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<MobileTab>('home');

  const navItems = [
    { id: 'home', label: '概览', icon: LayoutDashboard },
    { id: 'team', label: '团队代理', icon: Users },
    { id: 'stores', label: '门店设备', icon: Store },
    { id: 'wallet', label: '收益钱包', icon: Wallet },
    { id: 'recruitment', label: '招商算账', icon: Calculator }
  ];

  return (
    <div className="py-6 flex items-center justify-center bg-gray-900/95 min-h-[calc(100vh-4rem)] p-4">
      {/* Phone Body Container */}
      <div className="w-full max-w-[390px] h-[780px] bg-slate-900 rounded-[48px] p-3 shadow-2xl border-4 border-slate-700 relative flex flex-col overflow-hidden">
        {/* Notch / Dynamic Island */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-full z-50 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800 mr-2" />
          <div className="w-2 h-2 rounded-full bg-blue-900/80" />
        </div>

        {/* Screen Viewport */}
        <div className="w-full h-full bg-gray-50 rounded-[38px] flex flex-col overflow-hidden relative pt-6">
          {/* Top Status Bar */}
          <div className="px-6 pt-1 pb-2 flex items-center justify-between text-[11px] text-gray-800 font-semibold shrink-0 bg-white/80 backdrop-blur-md z-40 border-b border-gray-100">
            <span>09:41</span>
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Active Screen Scrollable Body */}
          <div className="flex-1 overflow-y-auto pb-16">
            {activeTab === 'home' && (
              <MobileHome
                onNavigateTab={setActiveTab}
                onOpenAddAgent={onOpenAddAgent}
                onOpenAddStore={onOpenAddStore}
                onOpenWithdraw={onOpenWithdraw}
              />
            )}
            {activeTab === 'team' && (
              <MobileTeam onOpenAddAgent={onOpenAddAgent} />
            )}
            {activeTab === 'stores' && (
              <MobileStores onOpenAddStore={onOpenAddStore} />
            )}
            {activeTab === 'wallet' && (
              <MobileWallet onOpenWithdraw={onOpenWithdraw} />
            )}
            {activeTab === 'recruitment' && <MobileRecruitment />}
          </div>

          {/* Bottom Fixed Tab Navigation */}
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-3 py-2 flex items-center justify-around z-40">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as MobileTab)}
                  className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition-all ${
                    isActive ? 'text-orange-600 font-bold' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-orange-600' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
