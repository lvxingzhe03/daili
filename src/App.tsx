import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { UserAccount } from './types';
import { TopBar } from './components/TopBar';
import { Sidebar, PCNavTab } from './components/pc/Sidebar';
import { DashboardView } from './components/pc/DashboardView';
import { HierarchyView } from './components/pc/HierarchyView';
import { StoresView } from './components/pc/StoresView';
import { SettlementView } from './components/pc/SettlementView';
import { RecruitmentPolicyView } from './components/pc/RecruitmentPolicyView';
import { LevelSettingsView } from './components/pc/LevelSettingsView';
import { MobileFrame } from './components/mobile/MobileFrame';
import { AddAgentModal } from './components/modals/AddAgentModal';
import { AddStoreModal } from './components/modals/AddStoreModal';
import { WithdrawModal } from './components/modals/WithdrawModal';

const MainAppContent: React.FC = () => {
  const { viewMode } = useApp();
  const [activeTab, setActiveTab] = useState<PCNavTab>('dashboard');

  // Modal States
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false);
  const [presetParentAgent, setPresetParentAgent] = useState<UserAccount | undefined>();

  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [presetStoreAgent, setPresetStoreAgent] = useState<UserAccount | undefined>();

  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);

  const handleOpenAddAgent = (parentAcc?: UserAccount) => {
    setPresetParentAgent(parentAcc);
    setIsAddAgentOpen(true);
  };

  const handleOpenAddStore = (agentAcc?: UserAccount) => {
    setPresetStoreAgent(agentAcc);
    setIsAddStoreOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50/80 text-gray-900 font-sans antialiased flex flex-col">
      {/* Universal Header with Role Simulator and Dual-View Switcher */}
      <TopBar
        onOpenAddAgent={() => handleOpenAddAgent()}
        onOpenAddStore={() => handleOpenAddStore()}
      />

      {/* Main Mode View */}
      {viewMode === 'PC' ? (
        <div className="flex-1 max-w-7xl w-full mx-auto flex">
          {/* Left Sidebar */}
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* Right Content Area */}
          <main className="flex-1 p-6 overflow-x-hidden">
            {activeTab === 'dashboard' && (
              <DashboardView
                onNavigate={(tab) => setActiveTab(tab)}
                onOpenAddAgent={() => handleOpenAddAgent()}
                onOpenAddStore={() => handleOpenAddStore()}
                onOpenWithdraw={() => setIsWithdrawOpen(true)}
              />
            )}
            {activeTab === 'hierarchy' && (
              <HierarchyView
                onOpenAddAgent={handleOpenAddAgent}
                onOpenAddStore={handleOpenAddStore}
              />
            )}
            {activeTab === 'stores' && (
              <StoresView onOpenAddStore={() => handleOpenAddStore()} />
            )}
            {activeTab === 'settlement' && (
              <SettlementView onOpenWithdraw={() => setIsWithdrawOpen(true)} />
            )}
            {activeTab === 'policy' && <RecruitmentPolicyView />}
            {activeTab === 'settings' && <LevelSettingsView />}
          </main>
        </div>
      ) : (
        /* Mobile Simulator Mode */
        <main className="flex-1 flex items-center justify-center bg-slate-950 p-4">
          <MobileFrame
            onOpenAddAgent={() => handleOpenAddAgent()}
            onOpenAddStore={() => handleOpenAddStore()}
            onOpenWithdraw={() => setIsWithdrawOpen(true)}
          />
        </main>
      )}

      {/* Global Modals */}
      <AddAgentModal
        isOpen={isAddAgentOpen}
        onClose={() => setIsAddAgentOpen(false)}
        presetParent={presetParentAgent}
      />
      <AddStoreModal
        isOpen={isAddStoreOpen}
        onClose={() => setIsAddStoreOpen(false)}
        presetAgent={presetStoreAgent}
      />
      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
