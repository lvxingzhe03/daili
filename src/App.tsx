import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/TopBar';
import { Sidebar, PCNavTab } from './components/pc/Sidebar';
import { DashboardView } from './components/pc/DashboardView';
import { HierarchyView } from './components/pc/HierarchyView';
import { StoresView } from './components/pc/StoresView';
import { SettlementView } from './components/pc/SettlementView';
import { RecruitmentPolicyView } from './components/pc/RecruitmentPolicyView';
import { LevelSettingsView } from './components/pc/LevelSettingsView';
import { PlatformAuditView } from './components/pc/PlatformAuditView';
import { MySubmittedAuditsView } from './components/pc/MySubmittedAuditsView';
import { SystemLogsView } from './components/pc/SystemLogsView';
import { MobileAppView } from './components/mobile/MobileAppView';
import { AddStoreModal } from './components/modals/AddStoreModal';
import { AddAgentModal } from './components/modals/AddAgentModal';
import { WithdrawModal } from './components/modals/WithdrawModal';
import { UserAccount } from './types';
import { AgentLoginPage } from './components/auth/AgentLoginPage';

const MainLayout: React.FC = () => {
  const { viewMode, currentUser, isAuthenticated } = useApp();
  const [activeTab, setActiveTab] = useState<PCNavTab>('dashboard');

  // If switched to an agent role, automatically redirect away from admin-only tabs
  useEffect(() => {
    if (currentUser.role !== 'HEADQUARTERS') {
      if (activeTab === 'settings' || activeTab === 'audit' || activeTab === 'system-logs') {
        setActiveTab('dashboard');
      }
    }
  }, [currentUser.role, activeTab]);

  // Global Modals State
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [presetAgentForStore, setPresetAgentForStore] = useState<UserAccount | undefined>(undefined);
  const [presetParentForAgent, setPresetParentForAgent] = useState<UserAccount | undefined>(undefined);

  const handleOpenAddStore = (agent?: UserAccount) => {
    setPresetAgentForStore(agent);
    setIsAddStoreOpen(true);
  };

  const handleOpenAddAgent = (parent?: UserAccount) => {
    // 若未显式传入指定上级，且当前视角为非总部代理（如二级代理/一级代理），自动将当前代理商作为直属上级
    const effectiveParent = parent || (currentUser.role !== 'HEADQUARTERS' ? currentUser : undefined);
    setPresetParentForAgent(effectiveParent);
    setIsAddAgentOpen(true);
  };

  // If user is not yet logged in, show the high-fidelity Agent Login Page
  if (!isAuthenticated) {
    return <AgentLoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Top Bar with Role Switcher & View Switcher */}
      <TopBar
        onOpenAddAgent={() => handleOpenAddAgent()}
        onOpenAddStore={() => handleOpenAddStore()}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {viewMode === 'PC' ? (
          <>
            {/* Left Sidebar */}
            <Sidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onOpenAddAgent={() => handleOpenAddAgent()}
              onOpenAddStore={() => handleOpenAddStore()}
            />

            {/* PC Main Views - Compact, balanced spacing without oversized right voids */}
            <main className="flex-1 p-4 sm:p-5 w-full min-w-0 overflow-y-auto bg-slate-50/70">
              <div className="w-full mx-auto">
                {activeTab === 'dashboard' && (
                  <DashboardView
                    onNavigate={setActiveTab}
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
                {activeTab === 'audit' && <PlatformAuditView />}
                {activeTab === 'my-audits' && (
                  <MySubmittedAuditsView
                    onOpenAddAgent={() => handleOpenAddAgent()}
                    onOpenAddStore={() => handleOpenAddStore()}
                  />
                )}
                {activeTab === 'system-logs' && <SystemLogsView />}
              </div>
            </main>
          </>
        ) : (
          /* Mobile View Simulator */
          <main className="flex-1 p-3 sm:p-4 flex items-center justify-center overflow-y-auto bg-gradient-to-b from-slate-100 to-slate-200/70">
            <MobileAppView
              onOpenAddStore={handleOpenAddStore}
              onOpenAddAgent={handleOpenAddAgent}
              onOpenWithdraw={() => setIsWithdrawOpen(true)}
              isAddStoreOpen={isAddStoreOpen}
              onCloseAddStore={() => setIsAddStoreOpen(false)}
              presetAgentForStore={presetAgentForStore}
              isAddAgentOpen={isAddAgentOpen}
              onCloseAddAgent={() => setIsAddAgentOpen(false)}
              presetParentForAgent={presetParentForAgent}
              isWithdrawOpen={isWithdrawOpen}
              onCloseWithdraw={() => setIsWithdrawOpen(false)}
            />
          </main>
        )}
      </div>

      {/* PC Modals (Mobile modals are rendered inside MobileAppView's phone screen container) */}
      {viewMode === 'PC' && (
        <>
          <AddStoreModal
            isOpen={isAddStoreOpen}
            onClose={() => setIsAddStoreOpen(false)}
            presetAgent={presetAgentForStore}
          />

          <AddAgentModal
            isOpen={isAddAgentOpen}
            onClose={() => setIsAddAgentOpen(false)}
            presetParent={presetParentForAgent}
          />

          <WithdrawModal
            isOpen={isWithdrawOpen}
            onClose={() => setIsWithdrawOpen(false)}
          />
        </>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
