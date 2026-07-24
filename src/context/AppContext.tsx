import React, { createContext, useContext, useState, useMemo } from 'react';
import { UserAccount, MerchantStore, OrderSettlement, WithdrawalRecord } from '../types';
import { INITIAL_ACCOUNTS, INITIAL_STORES, INITIAL_ORDERS, INITIAL_WITHDRAWALS } from '../data/mockData';
import {
  getAccessibleAccounts,
  getAccessibleStores,
  getAccessibleOrders,
  calculateUserRevenue
} from '../utils/permissionUtils';

interface AppContextType {
  currentUser: UserAccount;
  accounts: UserAccount[];
  stores: MerchantStore[];
  orders: OrderSettlement[];
  withdrawals: WithdrawalRecord[];
  viewMode: 'PC' | 'MOBILE';
  
  // Computed Permission Isolated Datasets
  accessibleAccounts: UserAccount[];
  accessibleStores: MerchantStore[];
  accessibleOrders: OrderSettlement[];
  userMetrics: {
    todayRevenue: number;
    totalRevenue: number;
    accessibleGMV: number;
    totalDevicesCount: number;
    subAgentsCount: number;
    storesCount: number;
  };

  // Actions
  setViewMode: (mode: 'PC' | 'MOBILE') => void;
  switchUser: (userId: string) => void;
  addAccount: (account: Omit<UserAccount, 'id' | 'createdAt' | 'balance' | 'totalEarned' | 'totalOrders' | 'totalGMV' | 'storesCount' | 'subAgentsCount' | 'partnersCount'>) => void;
  addStore: (store: Omit<MerchantStore, 'id' | 'createdAt' | 'totalGMV'>) => void;
  requestWithdrawal: (amount: number, method: '微信零钱' | '支付宝' | '对公银行卡', accountNo: string) => void;
  updateCommissionRate: (userId: string, newRate: number) => void;
  deleteAccount: (userId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<UserAccount[]>(INITIAL_ACCOUNTS);
  const [stores, setStores] = useState<MerchantStore[]>(INITIAL_STORES);
  const [orders, setOrders] = useState<OrderSettlement[]>(INITIAL_ORDERS);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>(INITIAL_WITHDRAWALS);
  const [currentUserId, setCurrentUserId] = useState<string>('usr_platform'); // Default super admin
  const [viewMode, setViewMode] = useState<'PC' | 'MOBILE'>('PC');

  const currentUser = useMemo(() => {
    return accounts.find(a => a.id === currentUserId) || accounts[0];
  }, [accounts, currentUserId]);

  const accessibleAccounts = useMemo(() => {
    return getAccessibleAccounts(currentUser, accounts);
  }, [currentUser, accounts]);

  const accessibleStores = useMemo(() => {
    return getAccessibleStores(currentUser, stores);
  }, [currentUser, stores]);

  const accessibleOrders = useMemo(() => {
    return getAccessibleOrders(currentUser, orders, accessibleStores);
  }, [currentUser, orders, accessibleStores]);

  const userMetrics = useMemo(() => {
    const rev = calculateUserRevenue(currentUser, accessibleOrders);
    const accessibleGMV = accessibleStores.reduce((sum, s) => sum + s.totalGMV, 0);
    const totalDevicesCount = accessibleStores.reduce((sum, s) => sum + s.deviceCount, 0);
    
    // Sub-agents count (excluding self)
    const directSubAccounts = accessibleAccounts.filter(a => a.id !== currentUser.id);

    return {
      todayRevenue: rev.todayRevenue,
      totalRevenue: rev.totalRevenue,
      accessibleGMV: currentUser.role === 'PLATFORM' ? currentUser.totalGMV : accessibleGMV,
      totalDevicesCount,
      subAgentsCount: directSubAccounts.length,
      storesCount: accessibleStores.length
    };
  }, [currentUser, accessibleAccounts, accessibleStores, accessibleOrders]);

  const switchUser = (userId: string) => {
    setCurrentUserId(userId);
  };

  const addAccount = (accountData: Omit<UserAccount, 'id' | 'createdAt' | 'balance' | 'totalEarned' | 'totalOrders' | 'totalGMV' | 'storesCount' | 'subAgentsCount' | 'partnersCount'>) => {
    const newId = `usr_${accountData.role.toLowerCase()}_${Date.now().toString().slice(-4)}`;
    const newAcc: UserAccount = {
      ...accountData,
      id: newId,
      balance: 0,
      totalEarned: 0,
      totalOrders: 0,
      totalGMV: 0,
      storesCount: 0,
      subAgentsCount: 0,
      partnersCount: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setAccounts(prev => [newAcc, ...prev]);
  };

  const addStore = (storeData: Omit<MerchantStore, 'id' | 'createdAt' | 'totalGMV'>) => {
    const newId = `str_${Date.now().toString().slice(-4)}`;
    const newStore: MerchantStore = {
      ...storeData,
      id: newId,
      totalGMV: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setStores(prev => [newStore, ...prev]);

    // Update stores count for parent accounts
    setAccounts(prev =>
      prev.map(acc => {
        if (
          acc.id === storeData.level1AgentId ||
          acc.id === storeData.level2AgentId ||
          acc.id === storeData.partnerId
        ) {
          return { ...acc, storesCount: acc.storesCount + 1 };
        }
        return acc;
      })
    );
  };

  const requestWithdrawal = (
    amount: number,
    method: '微信零钱' | '支付宝' | '对公银行卡',
    accountNo: string
  ) => {
    const record: WithdrawalRecord = {
      id: `wth_${Date.now().toString().slice(-5)}`,
      accountId: currentUser.id,
      accountName: currentUser.name,
      role: currentUser.role,
      amount,
      fee: 0,
      netAmount: amount,
      method,
      accountNo,
      status: '审核中',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

    setWithdrawals(prev => [record, ...prev]);

    // Deduct from current user balance
    setAccounts(prev =>
      prev.map(acc => {
        if (acc.id === currentUser.id) {
          return { ...acc, balance: Math.max(0, acc.balance - amount) };
        }
        return acc;
      })
    );
  };

  const updateCommissionRate = (userId: string, newRate: number) => {
    setAccounts(prev =>
      prev.map(acc => (acc.id === userId ? { ...acc, commissionRate: newRate } : acc))
    );
  };

  const deleteAccount = (userId: string) => {
    setAccounts(prev => prev.filter(acc => acc.id !== userId));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        accounts,
        stores,
        orders,
        withdrawals,
        viewMode,
        accessibleAccounts,
        accessibleStores,
        accessibleOrders,
        userMetrics,
        setViewMode,
        switchUser,
        addAccount,
        addStore,
        requestWithdrawal,
        updateCommissionRate,
        deleteAccount
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
