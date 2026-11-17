import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserAccount,
  StoreMerchant,
  SplitOrderRecord,
  WithdrawalRecord,
  DeletionAuditRequest,
  UserRole,
  BusinessSplitRules,
  PermissionKey,
  YinshengStatus,
  YinshengOnboardingData,
  StoreBeneficiarySplit,
  UnifiedAuditItem,
  AuditCategory,
  SystemLogItem,
  CustomMenuItem,
  AgentPolicyConfig,
  LevelRuleConfig,
  FeePaymentStatus,
  DeficitSplitPolicy,
  SubAccountPermissionPreset,
  DataPermissionScope,
  AgentReferralRecord,
} from '../types';
import {
  initialAccounts,
  initialStores,
  initialSplitOrders,
  initialDeletionRequests,
  initialUnifiedAudits,
  initialSystemLogs,
  initialWithdrawals,
  initialAgentReferrals,
} from '../data/mockData';
import { INITIAL_MENU_TREE } from '../data/defaultMenuTree';
import { INITIAL_LEVEL_RULE_CONFIGS, getDefaultAgentPolicy } from '../data/agentPolicyData';
import {
  getAccessibleSubAccounts,
  getAccessibleStores,
  hasUserPermission,
  generatePCodeId,
  generateStoreMCodeId,
  DEFAULT_SUB_ACCOUNT_PRESETS,
  DEFAULT_MASTER_ACCOUNT_PRESET,
} from '../utils/permissionUtils';

interface AppContextType {
  currentUser: UserAccount;
  setCurrentUser: (user: UserAccount) => void;
  accounts: UserAccount[];
  stores: StoreMerchant[];
  splitOrders: SplitOrderRecord[];
  withdrawals: WithdrawalRecord[];
  deletionRequests: DeletionAuditRequest[];
  unifiedAudits: UnifiedAuditItem[];
  viewMode: 'PC' | 'MOBILE';
  setViewMode: (mode: 'PC' | 'MOBILE') => void;
  switchUser: (userId: string) => void;

  // Authentication State & Actions
  isAuthenticated: boolean;
  login: (username: string, password: string, captcha?: string) => { success: boolean; error?: string };
  logout: () => void;

  // Agent & Account Operations
  addAccount: (accountData: Omit<UserAccount, 'id' | 'balance' | 'totalIncome' | 'frozenBalance' | 'monthGMV' | 'storeCount' | 'deviceCount' | 'joinDate' | 'status'> & { id?: string; status?: UserAccount['status'] }) => void;
  updateAccountCommission: (id: string, newRate: number, feeShareRate?: number) => void;
  updateAccountCredentials: (
    id: string,
    updates: {
      username?: string;
      password?: string;
      permissions?: string[];
      dataScope?: DataPermissionScope;
      status?: UserAccount['status'];
      operatorRoleName?: string;
      name?: string;
      phone?: string;
    }
  ) => void;
  addOperatorAccount: (operatorData: {
    name: string;
    phone: string;
    username: string;
    password: string;
    operatorRoleName: string;
    permissions: string[];
    dataScope?: DataPermissionScope;
    parentId?: string;
    parentName?: string;
    region?: string;
  }) => void;
  deleteOperatorAccount: (id: string) => void;
  resetAccountPassword: (id: string, customPass?: string) => string;
  toggleAccountStatus: (id: string) => void;
  hasPermission: (permissionKey: PermissionKey) => boolean;
  updateAgentHierarchy: (
    agentId: string,
    updates: {
      newName?: string;
      newPhone?: string;
      newAgencyDuration?: string;
      newRole: UserRole;
      newLevelName: string;
      newParentId?: string;
      newParentName?: string;
      newRegion?: string;
      newCommissionRate?: number;
      depositAmount?: number;
      agentPolicy?: AgentPolicyConfig;
      reason?: string;
    }
  ) => void;
  updateYinshengStatus: (id: string, status: YinshengStatus, merchantNo?: string, yinshengData?: YinshengOnboardingData) => void;
  updateStoreYinshengStatus: (storeId: string, status: YinshengStatus, merchantNo?: string, yinshengData?: YinshengOnboardingData) => void;
  updateAgentSplitRules: (id: string, rules: BusinessSplitRules) => void;

  // Store Operations (Matching Pinjiule Offline Merchant Onboard & Split config)
  addStore: (storeData: Omit<StoreMerchant, 'id' | 'joinedAt' | 'monthlyGMV' | 'totalOrders' | 'totalGMV'> & { id?: string }) => void;
  updateStore: (id: string, storeData: Partial<StoreMerchant>) => void;
  updateStoreSplitConfig: (id: string, config: {
    commissionRate?: number;
    platformRate?: number;
    level1Rate?: number;
    level2Rate?: number;
    partnerRate?: number;
    splitModel?: 'GMV_PERCENTAGE' | 'SERVICE_FEE_SHARE';
    businessSplitRules?: BusinessSplitRules;
    splitBeneficiaries?: StoreBeneficiarySplit[];
    deficitSplitPolicy?: DeficitSplitPolicy;
  }) => void;
  updateStoreSplitBeneficiaries: (storeId: string, beneficiaries: StoreBeneficiarySplit[]) => void;

  // Platform Risk Control Audit Center (4 Categories)
  auditUnifiedItem: (id: string, approved: boolean, auditComment?: string) => void;
  addUnifiedAudit: (item: Omit<UnifiedAuditItem, 'id' | 'createdAt' | 'status'>) => void;
  resubmitUnifiedAudit: (id: string, updatedData?: {
    title?: string;
    targetName?: string;
    targetDetail?: string;
    dataPayload?: any;
    resubmitNote?: string;
  }) => void;

  // Deletion & Platform Approval Flow
  requestDeletion: (targetType: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER' | 'STORE', targetId: string, targetName: string, targetDetail: string, reason: string) => { success: boolean; directDeleted: boolean };
  auditDeletionRequest: (requestId: string, approved: boolean, auditComment: string) => void;

  // Withdrawal & Orders
  requestWithdrawal: (amount: number, method: '银行卡' | '微信' | '支付宝', accountNo: string) => void;
  simulateOrder: () => void;

  // System Logs & Security Audit (系统日志: 追溯账号操作、拦截与异常状况)
  systemLogs: SystemLogItem[];
  addSystemLog: (item: Omit<SystemLogItem, 'id' | 'traceId' | 'timestamp'> & { timestamp?: string; traceId?: string }) => void;
  resolveAnomalyLog: (id: string, note?: string) => void;

  // Custom Menu Tree (后台自定义菜单)
  customMenuTree: CustomMenuItem[];
  setCustomMenuTree: React.Dispatch<React.SetStateAction<CustomMenuItem[]>>;
  updateMenuItem: (id: string, updates: Partial<CustomMenuItem>) => void;
  addMenuItem: (item: Omit<CustomMenuItem, 'id'>, targetParentId?: string) => void;
  deleteMenuItem: (id: string) => void;
  moveMenuItem: (id: string, direction: 'UP' | 'DOWN') => void;
  resetMenuTree: () => void;

  // Level & Policy Rule Configuration (系统设置 - 代理商层级与权限规则配置)
  levelConfigs: LevelRuleConfig[];
  setLevelConfigs: React.Dispatch<React.SetStateAction<LevelRuleConfig[]>>;
  updateLevelRuleConfig: (role: string, updates: Partial<LevelRuleConfig>) => void;
  addLevelRuleConfig: (newRule: LevelRuleConfig) => void;
  removeLevelRuleConfig: (role: string) => void;
  resetLevelConfigs: () => void;
  getAgentPolicyDefault: (
    role: UserRole | string,
    regionOrCity?: string,
    paymentStatus?: FeePaymentStatus
  ) => AgentPolicyConfig;

  // Master Account Permission Preset (系统设置 - 代理商账号权限预设管理 - 主账号权限预设管理)
  masterAccountPreset: SubAccountPermissionPreset;
  setMasterAccountPreset: React.Dispatch<React.SetStateAction<SubAccountPermissionPreset>>;
  updateMasterAccountPreset: (updates: Partial<SubAccountPermissionPreset>) => void;
  resetMasterAccountPreset: () => void;

  // Sub-Account Permission Presets (系统设置 - 代理商账号权限预设管理 - 子账号权限预设管理)
  subAccountPresets: SubAccountPermissionPreset[];
  setSubAccountPresets: React.Dispatch<React.SetStateAction<SubAccountPermissionPreset[]>>;
  addPermissionPreset: (preset: Omit<SubAccountPermissionPreset, 'id'>) => void;
  updatePermissionPreset: (id: string, updates: Partial<SubAccountPermissionPreset>) => void;
  deletePermissionPreset: (id: string) => void;
  resetPermissionPresets: () => void;

  // Agent Referral / Introduction Management (代理商转介绍/推荐管理)
  agentReferrals: AgentReferralRecord[];
  addAgentReferral: (record: Omit<AgentReferralRecord, 'id' | 'createdAt'>) => void;
  updateAgentReferralStatus: (id: string, status: 'SETTLED' | 'PENDING' | 'AUDITING') => void;
  deleteAgentReferral: (id: string) => void;

  // Filtered lists for current user view
  accessibleSubAccounts: UserAccount[];
  accessibleStores: StoreMerchant[];
  storeSortOrder: 'desc' | 'asc' | null;
  setStoreSortOrder: React.Dispatch<React.SetStateAction<'desc' | 'asc' | null>>;
  userMetrics: {
    balance: number;
    monthGMV: number;
    todayGMV: number;
    subAgentsCount: number;
    storesCount: number;
    devicesCount: number;
    todayOrders: number;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<UserAccount[]>(initialAccounts);
  const [stores, setStores] = useState<StoreMerchant[]>(initialStores);
  const [storeSortOrder, setStoreSortOrder] = useState<'desc' | 'asc' | null>('desc');
  const [splitOrders, setSplitOrders] = useState<SplitOrderRecord[]>(initialSplitOrders);
  const [deletionRequests, setDeletionRequests] = useState<DeletionAuditRequest[]>(initialDeletionRequests);
  const [unifiedAudits, setUnifiedAudits] = useState<UnifiedAuditItem[]>(initialUnifiedAudits);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>(initialWithdrawals);
  const [systemLogs, setSystemLogs] = useState<SystemLogItem[]>(initialSystemLogs);
  const [agentReferrals, setAgentReferrals] = useState<AgentReferralRecord[]>(() => {
    try {
      const saved = localStorage.getItem('pjl_agent_referrals_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse cached agent referrals:', e);
    }
    return initialAgentReferrals;
  });

  useEffect(() => {
    try {
      localStorage.setItem('pjl_agent_referrals_v1', JSON.stringify(agentReferrals));
    } catch (e) {
      console.error('Failed to save agent referrals:', e);
    }
  }, [agentReferrals]);
  const [customMenuTree, setCustomMenuTree] = useState<CustomMenuItem[]>(() => {
    try {
      const saved = localStorage.getItem('pjl_custom_menu_tree_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse cached custom menu tree:', e);
    }
    return INITIAL_MENU_TREE;
  });

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('pjl_custom_menu_tree_v1', JSON.stringify(customMenuTree));
    } catch (e) {
      console.error('Failed to save custom menu tree:', e);
    }
  }, [customMenuTree]);

  // Level & Policy Rule Configuration (系统设置 - 代理商层级与权限规则配置)
  const [levelConfigs, setLevelConfigs] = useState<LevelRuleConfig[]>(() => {
    try {
      const saved = localStorage.getItem('pjl_level_configs_v5');
      if (saved) {
        const parsed: LevelRuleConfig[] = JSON.parse(saved);
        // Ensure titles match latest standardized requirements
        return parsed.map(item => {
          if (item.role === 'LEVEL_1') return { ...item, title: '一级代理 (城市代理商)' };
          if (item.role === 'LEVEL_2') return { ...item, title: '二级代理 (区域代理商)' };
          if (item.role === 'INVESTMENT_AGENT') return { ...item, title: '普通代理 (专业拓店合伙人)' };
          if (item.role === 'PARTNER') return { ...item, title: '个人创业者 (BD)' };
          return item;
        });
      }
    } catch (e) {
      console.error('Failed to parse cached level configs:', e);
    }
    return INITIAL_LEVEL_RULE_CONFIGS;
  });

  // Sync level configs to local storage
  useEffect(() => {
    try {
      localStorage.setItem('pjl_level_configs_v5', JSON.stringify(levelConfigs));
    } catch (e) {
      console.error('Failed to save level configs:', e);
    }
  }, [levelConfigs]);

  const updateLevelRuleConfig = (role: string, updates: Partial<LevelRuleConfig>) => {
    setLevelConfigs(prev =>
      prev.map(c => (c.role === role ? { ...c, ...updates } : c))
    );
  };

  const addLevelRuleConfig = (newRule: LevelRuleConfig) => {
    setLevelConfigs(prev => [...prev, newRule]);
  };

  const removeLevelRuleConfig = (role: string) => {
    setLevelConfigs(prev => prev.filter(c => c.role !== role));
  };

  const resetLevelConfigs = () => {
    setLevelConfigs(INITIAL_LEVEL_RULE_CONFIGS);
  };

  // Master Account Permission Preset (系统设置 - 代理商账号权限预设管理 - 主账号权限预设管理 - 仅设 1 个核心预设)
  const [masterAccountPreset, setMasterAccountPreset] = useState<SubAccountPermissionPreset>(() => {
    try {
      const saved = localStorage.getItem('pjl_master_account_preset_v3');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse cached master account preset:', e);
    }
    return DEFAULT_MASTER_ACCOUNT_PRESET;
  });

  // Sync master account preset to local storage
  useEffect(() => {
    try {
      localStorage.setItem('pjl_master_account_preset_v3', JSON.stringify(masterAccountPreset));
    } catch (e) {
      console.error('Failed to save master account preset:', e);
    }
  }, [masterAccountPreset]);

  const updateMasterAccountPreset = (updates: Partial<SubAccountPermissionPreset>) => {
    setMasterAccountPreset(prev => ({ ...prev, ...updates }));
  };

  const resetMasterAccountPreset = () => {
    setMasterAccountPreset(DEFAULT_MASTER_ACCOUNT_PRESET);
  };

  // Sub-Account Permission Presets (系统设置 - 代理商账号权限预设管理 - 子账号权限预设管理)
  const [subAccountPresets, setSubAccountPresets] = useState<SubAccountPermissionPreset[]>(() => {
    try {
      const saved = localStorage.getItem('pjl_sub_account_presets_v2');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse cached sub account presets:', e);
    }
    return DEFAULT_SUB_ACCOUNT_PRESETS;
  });

  // Sync sub-account presets to local storage
  useEffect(() => {
    try {
      localStorage.setItem('pjl_sub_account_presets_v2', JSON.stringify(subAccountPresets));
    } catch (e) {
      console.error('Failed to save sub account presets:', e);
    }
  }, [subAccountPresets]);

  const addPermissionPreset = (preset: Omit<SubAccountPermissionPreset, 'id'>) => {
    const newId = `preset_custom_${Date.now()}`;
    const newPreset: SubAccountPermissionPreset = {
      ...preset,
      id: newId,
      isBuiltin: false,
    };
    setSubAccountPresets(prev => [...prev, newPreset]);
  };

  const updatePermissionPreset = (id: string, updates: Partial<SubAccountPermissionPreset>) => {
    setSubAccountPresets(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deletePermissionPreset = (id: string) => {
    setSubAccountPresets(prev => prev.filter(p => p.id !== id));
  };

  const resetPermissionPresets = () => {
    setSubAccountPresets(DEFAULT_SUB_ACCOUNT_PRESETS);
  };

  // Agent Referral CRUD
  const addAgentReferral = (record: Omit<AgentReferralRecord, 'id' | 'createdAt'>) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const newRecord: AgentReferralRecord = {
      ...record,
      id: `REF-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt,
    };
    setAgentReferrals(prev => [newRecord, ...prev]);

    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'SUCCESS',
      module: '代理与架构',
      action: '新增代理商转介绍记录',
      detail: `登记转介绍关系：推荐方【${record.referrerName} (${record.referrerPhone})】向【${record.receiverAgentName}】成功推荐代理商【${record.referredAgentName} (ID: ${record.referredAgentCode} / 手机: ${record.referredAgentPhone})】，核算推荐奖励 ¥${record.rewardAmount.toLocaleString()}`,
      ipAddress: '113.108.165.42',
      device: 'Chrome 128.0 / Web 管理端',
      status: 'SUCCESS',
    });
  };

  const updateAgentReferralStatus = (id: string, status: 'SETTLED' | 'PENDING' | 'AUDITING') => {
    setAgentReferrals(prev =>
      prev.map(r => (r.id === id ? { ...r, rewardStatus: status } : r))
    );
  };

  const deleteAgentReferral = (id: string) => {
    setAgentReferrals(prev => prev.filter(r => r.id !== id));
  };

  const getAgentPolicyDefault = (
    role: UserRole | string,
    regionOrCity?: string,
    paymentStatus?: FeePaymentStatus
  ): AgentPolicyConfig => {
    return getDefaultAgentPolicy(role, regionOrCity, paymentStatus, levelConfigs);
  };

  // Authentication Session State (Defaulting to Headquarters role upon login)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('pjl_auth_session') === 'true';
    } catch {
      return false;
    }
  });

  const [currentUserId, setCurrentUserId] = useState<string>('usr_hq_admin'); // Defaults to Headquarters admin per user requirement
  const [viewMode, setViewMode] = useState<'PC' | 'MOBILE'>('PC');

  const currentUser = accounts.find(a => a.id === currentUserId) || accounts[0];

  const switchUser = (userId: string) => {
    setCurrentUserId(userId);
  };

  const login = (username: string, password: string, captcha?: string): { success: boolean; error?: string } => {
    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    // Check platform admin (admin / admin) or pjl_admin / Pinjiule#Admin999
    if (
      (trimmedUser.toLowerCase() === 'admin' && (trimmedPass === 'admin' || trimmedPass === 'Pinjiule#Admin999')) ||
      (trimmedUser === 'pjl_admin' && (trimmedPass === 'Pinjiule#Admin999' || trimmedPass === 'admin'))
    ) {
      setCurrentUserId('usr_hq_admin');
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('pjl_auth_session', 'true');
      } catch (e) {
        console.error(e);
      }
      return { success: true };
    }

    // Also support any other agent account in accounts list
    const matchedAccount = accounts.find(
      a =>
        (a.username?.toLowerCase() === trimmedUser.toLowerCase() ||
          a.phone === trimmedUser ||
          a.id === trimmedUser) &&
        (a.password === trimmedPass || trimmedPass === 'admin' || trimmedPass === '123456')
    );

    if (matchedAccount) {
      setCurrentUserId(matchedAccount.id);
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('pjl_auth_session', 'true');
      } catch (e) {
        console.error(e);
      }
      return { success: true };
    }

    return {
      success: false,
      error: '账号或密码错误（默认平台管理员账号: admin / 密码: admin / 验证码: 123456）',
    };
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('pjl_auth_session');
    } catch (e) {
      console.error(e);
    }
  };

  const addAccount = (accountData: Omit<UserAccount, 'id' | 'balance' | 'totalIncome' | 'frozenBalance' | 'monthGMV' | 'storeCount' | 'deviceCount' | 'joinDate' | 'status'> & { id?: string; status?: UserAccount['status'] }) => {
    const newId = accountData.id || generatePCodeId(accounts.map(a => a.id));
    const newAcc: UserAccount = {
      ...accountData,
      id: newId,
      balance: 0,
      totalIncome: 0,
      frozenBalance: 0,
      monthGMV: 0,
      storeCount: 0,
      deviceCount: 0,
      joinDate: new Date().toISOString().split('T')[0],
      status: accountData.status || 'pending_audit',
      dataScope: accountData.dataScope || '全部',
      accountType: accountData.accountType || 'MAIN_AGENT',
      operatorRoleName: accountData.operatorRoleName || (accountData.role === 'INVESTMENT_AGENT' ? '招商拓店专员' : accountData.role === 'PARTNER' ? '渠道合作专员' : '服务商负责人'),
      username: accountData.username || `pjl_${accountData.role.toLowerCase()}_${newId.slice(-4)}`,
      password: accountData.password || `Pjl#${Math.floor(100000 + Math.random() * 900000)}`,
      createdById: currentUser.id,
      createdByName: currentUser.name,
      lastLoginAt: '尚未登录',
      loginCount: 0,
    };
    setAccounts(prev => [newAcc, ...prev]);
  };

  const updateAccountCommission = (id: string, newRate: number, feeShareRate?: number) => {
    setAccounts(prev => prev.map(a => {
      if (a.id === id) {
        return {
          ...a,
          commissionRate: newRate,
          serviceFeeShareRate: feeShareRate !== undefined ? feeShareRate : a.serviceFeeShareRate,
        };
      }
      return a;
    }));
  };

  const updateAccountCredentials = (
    id: string,
    updates: {
      username?: string;
      password?: string;
      permissions?: string[];
      dataScope?: DataPermissionScope;
      status?: UserAccount['status'];
      operatorRoleName?: string;
      name?: string;
      phone?: string;
    }
  ) => {
    setAccounts(prev => prev.map(a => {
      if (a.id === id) {
        return {
          ...a,
          ...updates,
        };
      }
      return a;
    }));
  };

  const addOperatorAccount = (operatorData: {
    name: string;
    phone: string;
    username: string;
    password: string;
    operatorRoleName: string;
    permissions: string[];
    dataScope?: DataPermissionScope;
    parentId?: string;
    parentName?: string;
    region?: string;
  }) => {
    const parent = accounts.find(a => a.id === (operatorData.parentId || currentUser.id)) || currentUser;
    const newId = `usr_op_${Date.now().toString().slice(-6)}`;
    const newOp: UserAccount = {
      id: newId,
      name: operatorData.name,
      phone: operatorData.phone,
      username: operatorData.username,
      password: operatorData.password,
      role: parent.role,
      levelName: `${parent.levelName} · 机构子账号`,
      region: operatorData.region || parent.region,
      parentId: parent.id,
      parentName: parent.name,
      createdById: currentUser.id,
      createdByName: currentUser.name,
      accountType: 'SUB_OPERATOR',
      operatorRoleName: operatorData.operatorRoleName,
      permissions: operatorData.permissions,
      dataScope: operatorData.dataScope || '全部',
      balance: 0,
      totalIncome: 0,
      frozenBalance: 0,
      monthGMV: 0,
      storeCount: 0,
      deviceCount: 0,
      commissionRate: parent.commissionRate,
      serviceFeeShareRate: parent.serviceFeeShareRate,
      businessSplitRules: parent.businessSplitRules,
      joinDate: new Date().toISOString().split('T')[0],
      status: 'active',
      lastLoginAt: '尚未登录',
      loginCount: 0,
    };
    setAccounts(prev => [newOp, ...prev]);
  };

  const resetAccountPassword = (id: string, customPass?: string): string => {
    const generated = customPass || `Pjl#${Math.floor(100000 + Math.random() * 900000)}`;
    setAccounts(prev => prev.map(a => (a.id === id ? { ...a, password: generated } : a)));
    return generated;
  };

  const deleteOperatorAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const toggleAccountStatus = (id: string) => {
    setAccounts(prev => prev.map(a => {
      if (a.id === id) {
        const nextStatus = a.status === 'disabled' ? 'active' : 'disabled';
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  const hasPermission = (permissionKey: PermissionKey): boolean => {
    return hasUserPermission(currentUser, permissionKey);
  };

  const updateAgentHierarchy = (
    agentId: string,
    updates: {
      newName?: string;
      newPhone?: string;
      newAgencyDuration?: string;
      newRole: UserRole;
      newLevelName: string;
      newParentId?: string;
      newParentName?: string;
      newRegion?: string;
      newCommissionRate?: number;
      depositAmount?: number;
      agentPolicy?: AgentPolicyConfig;
      reason?: string;
    }
  ) => {
    const targetAgent = accounts.find(a => a.id === agentId);
    if (!targetAgent) return;

    const oldLevelName = targetAgent.levelName;
    const finalName = updates.newName !== undefined && updates.newName.trim() ? updates.newName.trim() : targetAgent.name;

    // 1. Update the agent account and its sub-operators
    setAccounts(prev =>
      prev.map(a => {
        if (a.id === agentId) {
          const nextDuration = updates.newAgencyDuration !== undefined ? updates.newAgencyDuration : a.agencyDuration;
          const dateMatch = nextDuration?.match(/\d{4}-\d{2}-\d{2}/);
          const todayStr = new Date().toISOString().split('T')[0];
          const nextExpired = nextDuration?.includes('长期')
            ? false
            : dateMatch
            ? dateMatch[0] < todayStr
            : false;
          return {
            ...a,
            name: finalName,
            phone: updates.newPhone !== undefined && updates.newPhone.trim() ? updates.newPhone.trim() : a.phone,
            agencyDuration: nextDuration,
            isContractExpired: updates.newAgencyDuration !== undefined ? nextExpired : a.isContractExpired,
            role: updates.newRole,
            levelName: updates.newLevelName,
            parentId: updates.newParentId !== undefined ? updates.newParentId : a.parentId,
            parentName: updates.newParentName !== undefined ? updates.newParentName : a.parentName,
            region: updates.newRegion || a.region,
            commissionRate:
              updates.newCommissionRate !== undefined ? updates.newCommissionRate : a.commissionRate,
            depositAmount:
              updates.depositAmount !== undefined ? updates.depositAmount : a.depositAmount,
            agentPolicy:
              updates.agentPolicy !== undefined ? updates.agentPolicy : a.agentPolicy,
          };
        }
        // Sub-operators update prefix
        if (a.accountType === 'SUB_OPERATOR' && a.parentId === agentId) {
          return {
            ...a,
            role: updates.newRole,
            levelName: `${updates.newLevelName} · 机构子账号`,
            parentName: finalName,
          };
        }
        // If other accounts list this as parentName
        if (a.parentId === agentId && finalName !== targetAgent.name) {
          return {
            ...a,
            parentName: finalName,
          };
        }
        return a;
      })
    );

    // 2. Adjust stores binding chains if needed
    setStores(prev =>
      prev.map(s => {
        // If agent was promoted to Level 1
        if (updates.newRole === 'LEVEL_1') {
          if (s.level2AgentId === agentId) {
            return {
              ...s,
              level1AgentId: agentId,
              level1AgentName: targetAgent.name,
              level2AgentId: undefined,
              level2AgentName: undefined,
            };
          }
          if (s.partnerId === agentId) {
            return {
              ...s,
              level1AgentId: agentId,
              level1AgentName: targetAgent.name,
              partnerId: undefined,
              partnerName: undefined,
            };
          }
        }
        // If agent was downgraded to Level 2
        if (updates.newRole === 'LEVEL_2') {
          if (s.level1AgentId === agentId) {
            return {
              ...s,
              level1AgentId: updates.newParentId || s.level1AgentId,
              level1AgentName: updates.newParentName || s.level1AgentName,
              level2AgentId: agentId,
              level2AgentName: targetAgent.name,
            };
          }
        }
        // If agent was changed to Partner or Investment Agent
        if (updates.newRole === 'INVESTMENT_AGENT' || updates.newRole === 'PARTNER') {
          if (s.level1AgentId === agentId || s.level2AgentId === agentId) {
            return {
              ...s,
              level1AgentId: updates.newParentId || s.level1AgentId,
              level1AgentName: updates.newParentName || s.level1AgentName,
              partnerId: agentId,
              partnerName: targetAgent.name,
            };
          }
        }
        return s;
      })
    );

    // 3. Add to unified audit log for transparency
    const newAuditLog: UnifiedAuditItem = {
      id: `audit_tier_${Date.now()}`,
      category: 'AGENT_AUDIT',
      title: `代理商层级变更：${targetAgent.name}`,
      targetId: agentId,
      targetName: targetAgent.name,
      targetDetail: `原层级: ${oldLevelName} -> 新层级: ${updates.newLevelName} | 上级: ${updates.newParentName || '总部直管'} | 提成: ${((updates.newCommissionRate ?? targetAgent.commissionRate) * 100).toFixed(2)}%`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      status: 'approved',
      auditedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      auditorName: '拼就乐总部特权执行',
      tag: '层级调整',
      auditComment: updates.reason || '拼就乐平台总部超级权限调整并直接生效',
    };
    setUnifiedAudits(prev => [newAuditLog, ...prev]);
  };

  const updateYinshengStatus = (
    id: string,
    status: YinshengStatus,
    merchantNo?: string,
    yinshengData?: YinshengOnboardingData
  ) => {
    setAccounts(prev =>
      prev.map(a => {
        if (a.id === id) {
          const generatedMerchantNo =
            merchantNo || (status === 'PASSED' ? a.yinshengMerchantNo || `YS${Date.now().toString().slice(-10)}` : undefined);
          return {
            ...a,
            yinshengStatus: status,
            yinshengMerchantNo: generatedMerchantNo,
            yinshengData: yinshengData || a.yinshengData,
          };
        }
        return a;
      })
    );
  };

  const updateStoreYinshengStatus = (
    storeId: string,
    status: YinshengStatus,
    merchantNo?: string,
    yinshengData?: YinshengOnboardingData
  ) => {
    setStores(prev =>
      prev.map(s => {
        if (s.id === storeId) {
          const generatedMerchantNo =
            merchantNo || (status === 'PASSED' ? s.yinshengMerchantNo || `YS${Date.now().toString().slice(-10)}` : undefined);
          return {
            ...s,
            yinshengStatus: status,
            yinshengMerchantNo: generatedMerchantNo,
            yinshengData: yinshengData || s.yinshengData,
          };
        }
        return s;
      })
    );
  };

  const updateAgentSplitRules = (id: string, rules: BusinessSplitRules) => {
    setAccounts(prev =>
      prev.map(a => {
        if (a.id === id) {
          return {
            ...a,
            businessSplitRules: rules,
            serviceFeeShareRate: rules.cashier.value / 100,
          };
        }
        return a;
      })
    );
  };

  const addStore = (storeData: Omit<StoreMerchant, 'id' | 'joinedAt' | 'monthlyGMV' | 'totalOrders' | 'totalGMV'> & { id?: string }) => {
    const newStoreId = storeData.id || generateStoreMCodeId(stores.map(s => s.id));
    const newStore: StoreMerchant = {
      ...storeData,
      id: newStoreId,
      category: storeData.category || storeData.industry,
      monthlyGMV: (storeData.dailyAverageGMV || 2000) * 30,
      totalOrders: Math.floor((storeData.dailyAverageOrders || 80) * 15),
      totalGMV: (storeData.dailyAverageGMV || 2000) * 15,
      joinedAt: new Date().toISOString().split('T')[0],
      status: storeData.status || 'active',
    };

    setStores(prev => [newStore, ...prev]);

    // Update agent store and device count
    setAccounts(prev => prev.map(acc => {
      let extraStores = 0;
      let extraDevices = 0;
      if (acc.id === storeData.level1AgentId || acc.id === storeData.level2AgentId || acc.id === storeData.partnerId) {
        extraStores = 1;
        extraDevices = storeData.deviceCount || 10;
      }
      if (acc.role === 'HEADQUARTERS') {
        extraStores = 1;
        extraDevices = storeData.deviceCount || 10;
      }
      if (extraStores > 0) {
        return {
          ...acc,
          storeCount: acc.storeCount + extraStores,
          deviceCount: acc.deviceCount + extraDevices,
        };
      }
      return acc;
    }));
  };

  const updateStore = (id: string, storeData: Partial<StoreMerchant>) => {
    setStores(prev => prev.map(s => (s.id === id ? { ...s, ...storeData } : s)));
  };

  const updateStoreSplitConfig = (
    id: string,
    config: {
      commissionRate?: number;
      platformRate?: number;
      level1Rate?: number;
      level2Rate?: number;
      partnerRate?: number;
      splitModel?: 'GMV_PERCENTAGE' | 'SERVICE_FEE_SHARE';
      businessSplitRules?: BusinessSplitRules;
      splitBeneficiaries?: StoreBeneficiarySplit[];
      deficitSplitPolicy?: DeficitSplitPolicy;
    }
  ) => {
    setStores(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          ...config,
          splitModel: config.splitModel || s.splitModel || 'GMV_PERCENTAGE',
          businessSplitRules: config.businessSplitRules || s.businessSplitRules,
          splitBeneficiaries: config.splitBeneficiaries || s.splitBeneficiaries,
          deficitSplitPolicy: config.deficitSplitPolicy !== undefined ? config.deficitSplitPolicy : (s.deficitSplitPolicy || 'PRIORITY_UPPER'),
        };
      }
      return s;
    }));
  };

  const updateStoreSplitBeneficiaries = (storeId: string, beneficiaries: StoreBeneficiarySplit[]) => {
    setStores(prev => prev.map(s => {
      if (s.id === storeId) {
        return {
          ...s,
          splitBeneficiaries: beneficiaries,
        };
      }
      return s;
    }));
  };

  const auditUnifiedItem = (id: string, approved: boolean, auditComment?: string) => {
    const item = unifiedAudits.find(i => i.id === id);
    const commentText = auditComment || (approved ? '经平台审核，符合规范准予通过' : '未通过平台风控审核，予以驳回');
    const nowStr = new Date().toLocaleString('zh-CN', { hour12: false });

    setUnifiedAudits(prev => prev.map(it => {
      if (it.id === id) {
        return {
          ...it,
          status: approved ? 'approved' : 'rejected',
          auditComment: commentText,
          auditedAt: nowStr,
          auditorName: currentUser.username ? `${currentUser.name} (${currentUser.username})` : currentUser.name,
        };
      }
      return it;
    }));

    if (!item) return;

    if (item.category === 'STORE_UNBIND_AUDIT' && approved) {
      setStores(prev => prev.filter(s => s.id !== item.targetId));
      deleteAgentAndReassignStores(item.targetId);
    } else if (item.category === 'STORE_ONBOARD_AUDIT' && approved) {
      setStores(prev => prev.map(s => s.id === item.targetId ? { ...s, status: 'active', yinshengStatus: 'PASSED' } : s));
    } else if (item.category === 'AGENT_AUDIT') {
      const isRenewal = item.dataPayload?.subType === 'CONTRACT_RENEWAL';
      const isAgentUnbind = item.dataPayload?.subType === 'AGENT_UNBIND';
      if (isAgentUnbind) {
        if (approved) {
          deleteAgentAndReassignStores(item.targetId);
        } else {
          setAccounts(prev =>
            prev.map(a =>
              a.id === item.targetId || a.id === item.dataPayload?.agentCode || a.name === item.targetName
                ? { ...a, status: 'active', deletionRequestId: undefined }
                : a
            )
          );
        }
      } else {
        setAccounts(prev =>
          prev.map(a => {
            if (
              a.id === item.targetId ||
              a.id === item.dataPayload?.agentCode ||
              a.name === item.targetName
            ) {
              if (isRenewal) {
                if (approved) {
                  return {
                    ...a,
                    agencyDuration:
                      item.dataPayload?.newAgencyDuration ||
                      item.dataPayload?.agencyDuration ||
                      a.agencyDuration,
                    isContractExpired: false,
                    status: 'active',
                  };
                }
                return a;
              }
              return approved
                ? { ...a, status: 'active', yinshengStatus: 'PASSED' }
                : { ...a, status: 'rejected', yinshengStatus: 'REJECTED' };
            }
            return a;
          })
        );
      }
    } else if (item.category === 'SPLIT_AUDIT' && approved) {
      // If this split audit was for removing a beneficiary from a store
      if (item.dataPayload?.storeId && item.dataPayload?.beneficiaryId && item.tag === '分润方移除申请') {
        setStores(prev => prev.map(s => {
          if (s.id === item.dataPayload.storeId && s.splitBeneficiaries) {
            return {
              ...s,
              splitBeneficiaries: s.splitBeneficiaries.filter(b => b.id !== item.dataPayload.beneficiaryId),
            };
          }
          return s;
        }));
      } else if (item.dataPayload?.storeId && item.dataPayload?.splitBeneficiariesSnapshot) {
        setStores(prev => prev.map(s => {
          if (s.id === item.dataPayload.storeId) {
            return {
              ...s,
              splitBeneficiaries: item.dataPayload.splitBeneficiariesSnapshot,
              deficitSplitPolicy: item.dataPayload.deficitSplitPolicy || s.deficitSplitPolicy,
            };
          }
          return s;
        }));
      }
    }

    // Auto-record to system audit log
    const auditActionName = approved ? `审批通过: ${item.title}` : `驳回审批: ${item.title}`;
    const auditDetail = `风控专员【${currentUser.name}】对工单【${item.id}】执行审批操作，审批结论为【${approved ? '同意通过' : '驳回拒绝'}】。${auditComment ? `批复说明: ${auditComment}` : ''}`;
    
    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: approved ? 'SUCCESS' : 'WARNING',
      module: '平台风控审批',
      action: auditActionName,
      detail: auditDetail,
      ipAddress: '113.88.23.102 (内网风控网段)',
      device: 'Chrome 128 / macOS Sequoia',
      status: 'SUCCESS',
      riskScore: 0,
      metadata: { auditId: item.id, category: item.category, approved },
    });
  };

  const resubmitUnifiedAudit = (id: string, updatedData?: {
    title?: string;
    targetName?: string;
    targetDetail?: string;
    dataPayload?: any;
    resubmitNote?: string;
  }) => {
    const item = unifiedAudits.find(i => i.id === id);
    if (!item) return;
    const nowStr = new Date().toLocaleString('zh-CN', { hour12: false });
    const noteText = updatedData?.resubmitNote ? `【重新提交说明: ${updatedData.resubmitNote}】` : '【已修改并重新提交审核】';

    setUnifiedAudits(prev => prev.map(it => {
      if (it.id === id) {
        return {
          ...it,
          status: 'pending',
          title: updatedData?.title || it.title,
          targetName: updatedData?.targetName || it.targetName,
          targetDetail: updatedData?.targetDetail ? updatedData.targetDetail : it.targetDetail,
          dataPayload: updatedData?.dataPayload ? { ...it.dataPayload, ...updatedData.dataPayload } : it.dataPayload,
          auditComment: undefined,
          auditedAt: undefined,
          auditorName: undefined,
          createdAt: nowStr,
        };
      }
      return it;
    }));

    if (item.category === 'AGENT_AUDIT') {
      const isRenewal = item.dataPayload?.subType === 'CONTRACT_RENEWAL' || updatedData?.dataPayload?.subType === 'CONTRACT_RENEWAL';
      if (!isRenewal) {
        setAccounts(prev => prev.map(a => {
          if (a.id === item.targetId || a.id === item.dataPayload?.agentCode || a.name === item.targetName) {
            const payload = updatedData?.dataPayload || {};
            return {
              ...a,
              status: 'pending_audit',
              yinshengStatus: 'AUDITING',
              name: payload.name || updatedData?.targetName || a.name,
              phone: payload.phone || a.phone,
              region: payload.region || a.region,
              agencyDuration: payload.agencyDuration || a.agencyDuration,
              depositAmount: payload.depositAmount !== undefined ? payload.depositAmount : a.depositAmount,
            };
          }
          return a;
        }));
      }
    } else if (item.category === 'STORE_ONBOARD_AUDIT') {
      setStores(prev => prev.map(s => {
        if (s.id === item.targetId || s.storeName === item.targetName) {
          const payload = updatedData?.dataPayload || {};
          return {
            ...s,
            status: 'pending_audit',
            storeName: payload.storeName || updatedData?.targetName || s.storeName,
            category: payload.category || s.category,
            region: payload.region || s.region,
            address: payload.address || s.address,
            legalPerson: payload.legalPerson || s.legalPerson,
            phone: payload.contactPhone || payload.phone || s.phone,
            contactPhone: payload.contactPhone || s.contactPhone || s.phone,
            loginUsername: payload.loginUsername || s.loginUsername,
            loginPassword: payload.loginPassword || s.loginPassword,
            level1AgentId: payload.level1AgentId || s.level1AgentId,
            level1AgentName: payload.level1AgentName || s.level1AgentName,
            level2AgentId: payload.level2AgentId || s.level2AgentId,
            level2AgentName: payload.level2AgentName || s.level2AgentName,
            partnerId: payload.partnerId !== undefined ? payload.partnerId : s.partnerId,
            partnerName: payload.partnerName !== undefined ? payload.partnerName : s.partnerName,
          };
        }
        return s;
      }));
    }

    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'INFO',
      module: '平台风控审批',
      action: `重新编辑提交: ${item.title}`,
      detail: `申请人【${currentUser.name}】对被驳回的工单【${item.id}】重新编辑并提交审核。${noteText}`,
      ipAddress: '113.88.23.102',
      device: 'Chrome 128 / macOS',
      status: 'SUCCESS',
      riskScore: 0,
      metadata: { auditId: item.id, category: item.category },
    });
  };

  const addSystemLog = (item: Omit<SystemLogItem, 'id' | 'traceId' | 'timestamp'> & { timestamp?: string; traceId?: string }) => {
    const now = new Date();
    const timestamp = item.timestamp || now.toLocaleString('zh-CN', { hour12: false });
    const traceId = item.traceId || `TRC_${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newLog: SystemLogItem = {
      ...item,
      id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      traceId,
      timestamp,
    };
    setSystemLogs(prev => [newLog, ...prev]);
  };

  const resolveAnomalyLog = (id: string, note?: string) => {
    setSystemLogs(prev => prev.map(log => {
      if (log.id === id) {
        return {
          ...log,
          status: 'RESOLVED',
          detail: note ? `${log.detail}【处置说明: ${note}】` : `${log.detail}【已人工排查核实处置】`,
        };
      }
      return log;
    }));
  };

  // Custom Menu Tree CRUD operations
  const updateMenuItem = (id: string, updates: Partial<CustomMenuItem>) => {
    const updateInTree = (nodes: CustomMenuItem[]): CustomMenuItem[] => {
      return nodes.map(node => {
        if (node.id === id) {
          return { ...node, ...updates };
        }
        if (node.children && node.children.length > 0) {
          return { ...node, children: updateInTree(node.children) };
        }
        return node;
      });
    };
    setCustomMenuTree(prev => updateInTree(prev));

    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'INFO',
      module: '系统设置',
      action: '修改自定义菜单配置',
      detail: `更新菜单项【${updates.name || id}】，修改内容: ${JSON.stringify(updates)}`,
      ipAddress: '113.88.23.102 (内网管理端口)',
      device: 'Chrome 128 / macOS',
      status: 'SUCCESS',
      riskScore: 0,
    });
  };

  const addMenuItem = (item: Omit<CustomMenuItem, 'id'>, targetParentId?: string) => {
    const newId = `menu_${item.code || 'item'}_${Date.now().toString().slice(-4)}`;
    const newItem: CustomMenuItem = {
      ...item,
      id: newId,
      children: item.children || [],
    };

    if (!targetParentId) {
      setCustomMenuTree(prev => [...prev, newItem]);
    } else {
      const addToParent = (nodes: CustomMenuItem[]): CustomMenuItem[] => {
        return nodes.map(node => {
          if (node.id === targetParentId) {
            return {
              ...node,
              children: [...(node.children || []), newItem],
            };
          }
          if (node.children && node.children.length > 0) {
            return { ...node, children: addToParent(node.children) };
          }
          return node;
        });
      };
      setCustomMenuTree(prev => addToParent(prev));
    }

    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'INFO',
      module: '系统设置',
      action: '新增后台自定义菜单',
      detail: `在${targetParentId ? `父级【${targetParentId}】下` : '一级目录'}新增菜单【${newItem.name}】(${newItem.code})`,
      ipAddress: '113.88.23.102 (内网管理端口)',
      device: 'Chrome 128 / macOS',
      status: 'SUCCESS',
      riskScore: 0,
    });
  };

  const deleteMenuItem = (id: string) => {
    const removeFromTree = (nodes: CustomMenuItem[]): CustomMenuItem[] => {
      return nodes
        .filter(node => node.id !== id)
        .map(node => {
          if (node.children && node.children.length > 0) {
            return { ...node, children: removeFromTree(node.children) };
          }
          return node;
        });
    };
    setCustomMenuTree(prev => removeFromTree(prev));

    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'WARNING',
      module: '系统设置',
      action: '删除后台自定义菜单',
      detail: `移除了菜单节点【${id}】及其可能包含的子节点`,
      ipAddress: '113.88.23.102 (内网管理端口)',
      device: 'Chrome 128 / macOS',
      status: 'SUCCESS',
      riskScore: 10,
    });
  };

  const moveMenuItem = (id: string, direction: 'UP' | 'DOWN') => {
    const moveInList = (list: CustomMenuItem[]): CustomMenuItem[] => {
      const idx = list.findIndex(n => n.id === id);
      if (idx !== -1) {
        const targetIdx = direction === 'UP' ? idx - 1 : idx + 1;
        if (targetIdx >= 0 && targetIdx < list.length) {
          const newList = [...list];
          const temp = newList[idx];
          newList[idx] = newList[targetIdx];
          newList[targetIdx] = temp;
          // Re-assign sortOrder
          return newList.map((item, i) => ({ ...item, sortOrder: i + 1 }));
        }
        return list;
      }
      return list.map(item => {
        if (item.children && item.children.length > 0) {
          return { ...item, children: moveInList(item.children) };
        }
        return item;
      });
    };
    setCustomMenuTree(prev => moveInList(prev));
  };

  const resetMenuTree = () => {
    setCustomMenuTree(INITIAL_MENU_TREE);
    localStorage.removeItem('pjl_custom_menu_tree_v1');
    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'WARNING',
      module: '系统设置',
      action: '重置自定义菜单为默认',
      detail: '将全系统后台导航树形目录恢复为初始出厂预设',
      ipAddress: '113.88.23.102 (内网管理端口)',
      device: 'Chrome 128 / macOS',
      status: 'SUCCESS',
      riskScore: 5,
    });
  };

  const addUnifiedAudit = (item: Omit<UnifiedAuditItem, 'id' | 'createdAt' | 'status'>) => {
    const newItem: UnifiedAuditItem = {
      ...item,
      id: `audit_${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      status: 'pending',
    };
    setUnifiedAudits(prev => [newItem, ...prev]);

    // Auto-record to system audit log
    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'OPERATION',
      level: 'INFO',
      module: item.category === 'SPLIT_AUDIT' ? '分润与结算' : '平台风控审批',
      action: `提交审核: ${item.title}`,
      detail: `用户【${currentUser.name}】(${currentUser.levelName}) 提交审批事项【${item.title}】。说明: ${item.targetDetail || '无额外说明'}`,
      ipAddress: '113.88.23.102 (广东深圳南山电信)',
      device: 'Chrome 128 / macOS',
      status: 'SUCCESS',
      riskScore: 5,
      metadata: { auditId: newItem.id, category: item.category },
    });
  };

  // Business logic for Requirement 3:
  // 当删除代理商层级中某一级时，如果该级别下面有门店，则该级别下面所有门店自动归上级所有，如果所有级别都删除了，则门店归平台总部
  const deleteAgentAndReassignStores = (targetAgentId: string) => {
    const targetAgent = accounts.find(a => a.id === targetAgentId);
    const hqAccount = accounts.find(a => a.role === 'HEADQUARTERS') || {
      id: 'usr_hq_admin',
      name: '拼就乐总部运营中心',
      role: 'HEADQUARTERS' as const,
    };

    // Find direct upper parent that is not being deleted
    let fallbackParent: UserAccount = hqAccount as UserAccount;
    if (targetAgent?.parentId) {
      const parentAcc = accounts.find(a => a.id === targetAgent.parentId && a.id !== targetAgentId);
      if (parentAcc) {
        fallbackParent = parentAcc;
      }
    }

    // 1. Re-assign stores whose chain links to this deleted agent
    setStores(prevStores =>
      prevStores.map(store => {
        const wasPartner = store.partnerId === targetAgentId;
        const wasL2 = store.level2AgentId === targetAgentId;
        const wasL1 = store.level1AgentId === targetAgentId;

        if (!wasPartner && !wasL2 && !wasL1) {
          if (store.splitBeneficiaries?.some(b => b.accountId === targetAgentId)) {
            return {
              ...store,
              splitBeneficiaries: store.splitBeneficiaries.filter(b => b.accountId !== targetAgentId),
            };
          }
          return store;
        }

        const updated: StoreMerchant = { ...store };

        if (wasPartner) {
          updated.partnerId = undefined;
          updated.partnerName = undefined;
          if (fallbackParent.role === 'LEVEL_2') {
            updated.level2AgentId = fallbackParent.id;
            updated.level2AgentName = fallbackParent.name;
          } else if (fallbackParent.role === 'LEVEL_1') {
            updated.level2AgentId = undefined;
            updated.level2AgentName = undefined;
            updated.level1AgentId = fallbackParent.id;
            updated.level1AgentName = fallbackParent.name;
          } else {
            updated.level2AgentId = undefined;
            updated.level2AgentName = undefined;
            updated.level1AgentId = hqAccount.id;
            updated.level1AgentName = hqAccount.name;
          }
        }

        if (wasL2) {
          updated.level2AgentId = undefined;
          updated.level2AgentName = undefined;
          if (fallbackParent.role === 'LEVEL_1') {
            updated.level1AgentId = fallbackParent.id;
            updated.level1AgentName = fallbackParent.name;
          } else {
            updated.level1AgentId = hqAccount.id;
            updated.level1AgentName = hqAccount.name;
          }
        }

        if (wasL1) {
          // If level 1 is deleted, stores automatically belong to Platform Headquarters
          updated.level1AgentId = hqAccount.id;
          updated.level1AgentName = hqAccount.name;
          if (!updated.level2AgentId && !updated.partnerId) {
            updated.level2AgentId = undefined;
            updated.partnerId = undefined;
          }
        }

        // Clean up split beneficiaries
        if (updated.splitBeneficiaries) {
          updated.splitBeneficiaries = updated.splitBeneficiaries.filter(b => b.accountId !== targetAgentId);
        }

        return updated;
      })
    );

    // 2. Re-assign any child agents of targetAgent to fallbackParent
    setAccounts(prevAccounts =>
      prevAccounts
        .filter(a => a.id !== targetAgentId)
        .map(a => {
          if (a.parentId === targetAgentId) {
            return {
              ...a,
              parentId: fallbackParent.id,
              parentName: fallbackParent.name,
            };
          }
          return a;
        })
    );
  };

  // Deletion Request & Platform Approval Workflow
  const requestDeletion = (
    targetType: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER' | 'STORE',
    targetId: string,
    targetName: string,
    targetDetail: string,
    reason: string
  ) => {
    // If Headquarters initiates, HQ can directly execute or create approved log
    if (currentUser.role === 'HEADQUARTERS') {
      if (targetType === 'STORE') {
        setStores(prev => prev.filter(s => s.id !== targetId));
      } else {
        deleteAgentAndReassignStores(targetId);
      }
      return { success: true, directDeleted: true };
    }

    // Non-HQ roles submit an audit request to Pinjiule Platform HQ
    const newReqId = `del_req_${Date.now().toString().slice(-4)}`;
    const newReq: DeletionAuditRequest = {
      id: newReqId,
      targetType,
      targetId,
      targetName,
      targetDetail,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      reason,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      status: 'pending_platform_approval',
    };

    setDeletionRequests(prev => [newReq, ...prev]);

    // Mark the target as pending_deletion and sync to unifiedAudits
    if (targetType === 'STORE') {
      const targetStore = stores.find(s => s.id === targetId);
      setStores(prev => prev.map(s => s.id === targetId ? { ...s, status: 'pending_deletion', deletionRequestId: newReqId } : s));
      addUnifiedAudit({
        category: 'STORE_UNBIND_AUDIT',
        title: `门店解绑/注销审批：${targetName}`,
        targetId,
        targetName,
        targetDetail: `${targetDetail ? `${targetDetail} | ` : ''}解绑原因：${reason}`,
        applicantId: currentUser.id,
        applicantName: currentUser.name,
        applicantRole: currentUser.role,
        tag: '商户门店解绑 · 待风控核准',
        dataPayload: {
          storeId: targetId,
          storeCode: targetStore ? targetStore.id : targetId,
          storeName: targetName,
          unbindReason: reason,
        },
      });
    } else {
      const targetAcc = accounts.find(a => a.id === targetId);
      setAccounts(prev => prev.map(a => a.id === targetId ? { ...a, status: 'pending_deletion', deletionRequestId: newReqId } : a));
      addUnifiedAudit({
        category: 'AGENT_AUDIT',
        title: `代理商解绑/注销审批：${targetName}`,
        targetId,
        targetName,
        targetDetail: `${targetDetail ? `${targetDetail} | ` : ''}解绑/注销原因：${reason}`,
        applicantId: currentUser.id,
        applicantName: currentUser.name,
        applicantRole: currentUser.role,
        tag: '代理商解绑/注销 · 待风控核准',
        dataPayload: {
          subType: 'AGENT_UNBIND',
          agentCode: targetAcc?.id || targetId,
          role: targetAcc?.role || targetType,
          levelName: targetAcc?.levelName || targetType,
          mercName: targetAcc?.name || targetName,
          contactName: targetAcc?.name || targetName,
          phone: targetAcc?.phone || '',
          region: targetAcc?.region || '',
          parentId: targetAcc?.parentId || currentUser.id,
          parentName: targetAcc?.parentName || currentUser.name,
          agencyDuration: targetAcc?.agencyDuration || '1年',
          joinDate: targetAcc?.joinDate || '2026-01-01',
          storeCount: targetAcc?.storeCount || 0,
          unbindReason: reason,
        },
      });
    }

    return { success: true, directDeleted: false };
  };

  const auditDeletionRequest = (requestId: string, approved: boolean, auditComment: string) => {
    const req = deletionRequests.find(r => r.id === requestId);
    if (!req) return;

    setDeletionRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          status: approved ? 'approved' : 'rejected',
          auditComment,
          auditedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
        };
      }
      return r;
    }));

    if (approved) {
      if (req.targetType === 'STORE') {
        setStores(prev => prev.filter(s => s.id !== req.targetId));
      } else {
        deleteAgentAndReassignStores(req.targetId);
      }
    } else {
      // Revert status to active
      if (req.targetType === 'STORE') {
        setStores(prev => prev.map(s => s.id === req.targetId ? { ...s, status: 'active', deletionRequestId: undefined } : s));
      } else {
        setAccounts(prev => prev.map(a => a.id === req.targetId ? { ...a, status: 'active', deletionRequestId: undefined } : a));
      }
    }
  };

  const requestWithdrawal = (amount: number, channel: '银行卡' | '微信' | '支付宝', accountNo: string) => {
    const newRecord: WithdrawalRecord = {
      id: `wth_${Date.now().toString().slice(-4)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      role: currentUser.role,
      amount,
      channel,
      accountNo,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      status: 'pending',
    };

    setWithdrawals(prev => [newRecord, ...prev]);

    setAccounts(prev => prev.map(a => {
      if (a.id === currentUser.id) {
        return {
          ...a,
          balance: Math.max(0, a.balance - amount),
          frozenBalance: a.frozenBalance + amount,
        };
      }
      return a;
    }));
  };

  const simulateOrder = () => {
    const activeStores = stores.filter(s => s.status === 'active');
    if (activeStores.length === 0) return;
    const randomStore = activeStores[Math.floor(Math.random() * activeStores.length)];
    const orderAmt = Math.floor(Math.random() * 260) + 40;
    // 终端门店应结货款一般是订单金额的60%
    const merchantPayout = +(orderAmt * 0.60).toFixed(2);
    const fee = +(orderAmt - merchantPayout).toFixed(2); // 40%平台毛利池
    const l1Amt = +(orderAmt * 0.05).toFixed(2); // 一级代理商 5%
    const l2Amt = +(orderAmt * 0.02).toFixed(2); // 二级代理商 2%
    const partnerAmt = +(orderAmt * 0.015).toFixed(2); // 招商代理 1.5%
    const channelPartnerAmt = +(orderAmt * 0.0075).toFixed(2); // 合作伙伴 0.75%
    const totalAgentSplit = +(l1Amt + l2Amt + partnerAmt + channelPartnerAmt).toFixed(2);
    // 商家平台入驻费 (独立项，从平台毛收入中剔除)
    const merchantEntryFee = +(Math.max(1, fee * 0.05)).toFixed(2);
    // 平台毛收入 = 订单金额 - 终端门店应结货款(60%) - 代理分账总额 - 商家平台入驻费
    const platformAmt = Math.max(0, +(orderAmt - merchantPayout - totalAgentSplit - merchantEntryFee).toFixed(2));
    const randomSplitChannel = Math.random() > 0.4 ? '银盛已分账' : '拼就乐已分账';

    const now = new Date();
    const createdAtStr = now.toLocaleString('zh-CN', { hour12: false });
    const splitTimeStr = new Date(now.getTime() + 12000).toLocaleString('zh-CN', { hour12: false });

    const newOrder: SplitOrderRecord = {
      id: `ord_${Date.now().toString().slice(-4)}`,
      orderNo: `PJL-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
      storeId: randomStore.id,
      storeName: randomStore.storeName,
      orderAmount: orderAmt,
      serviceFee: fee,
      platformAmount: platformAmt,
      merchantEntryFee: merchantEntryFee,
      level1Amount: l1Amt,
      level2Amount: l2Amt,
      partnerAmount: partnerAmt,
      channelPartnerAmount: channelPartnerAmt,
      storePayoutAmount: merchantPayout,
      createdAt: createdAtStr,
      splitTime: splitTimeStr,
      settleStatus: 'settled',
      splitChannel: randomSplitChannel,
    };

    setSplitOrders(prev => [newOrder, ...prev.slice(0, 29)]);

    // Credit agents
    setAccounts(prev => prev.map(a => {
      let income = 0;
      if (a.id === randomStore.level1AgentId) income = l1Amt;
      else if (a.id === randomStore.level2AgentId) income = l2Amt;
      else if (a.id === randomStore.partnerId) income = partnerAmt;
      else if (a.role === 'HEADQUARTERS') income = platformAmt;

      if (income > 0) {
        return {
          ...a,
          balance: +(a.balance + income).toFixed(2),
          totalIncome: +(a.totalIncome + income).toFixed(2),
          monthGMV: a.monthGMV + orderAmt,
        };
      }
      return a;
    }));
  };

  const accessibleSubAccounts = getAccessibleSubAccounts(currentUser, accounts);
  const accessibleStores = getAccessibleStores(currentUser, stores, accounts);

  // Derived user metrics
  const userMetrics = {
    balance: currentUser.balance,
    monthGMV: currentUser.monthGMV,
    todayGMV: Math.round(currentUser.monthGMV / 30 * 1.15),
    subAgentsCount: accessibleSubAccounts.length,
    storesCount: accessibleStores.length,
    devicesCount: accessibleStores.reduce((acc, s) => acc + (s.deviceCount || 0), 0),
    todayOrders: accessibleStores.reduce((acc, s) => acc + (s.dailyAverageOrders || 0), 0),
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser: (u) => setCurrentUserId(u.id),
        accounts,
        stores,
        splitOrders,
        withdrawals,
        deletionRequests,
        viewMode,
        setViewMode,
        switchUser,
        addAccount,
        updateAccountCommission,
        updateAccountCredentials,
        addOperatorAccount,
        deleteOperatorAccount,
        resetAccountPassword,
        toggleAccountStatus,
        hasPermission,
        updateAgentHierarchy,
        updateYinshengStatus,
        updateStoreYinshengStatus,
        updateAgentSplitRules,
        addStore,
        updateStore,
        updateStoreSplitConfig,
        updateStoreSplitBeneficiaries,
        unifiedAudits,
        auditUnifiedItem,
        addUnifiedAudit,
        resubmitUnifiedAudit,
        requestDeletion,
        auditDeletionRequest,
        requestWithdrawal,
        simulateOrder,
        systemLogs,
        addSystemLog,
        resolveAnomalyLog,
        customMenuTree,
        setCustomMenuTree,
        updateMenuItem,
        addMenuItem,
        deleteMenuItem,
        moveMenuItem,
        resetMenuTree,
        levelConfigs,
        setLevelConfigs,
        updateLevelRuleConfig,
        addLevelRuleConfig,
        removeLevelRuleConfig,
        resetLevelConfigs,
        masterAccountPreset,
        setMasterAccountPreset,
        updateMasterAccountPreset,
        resetMasterAccountPreset,
        subAccountPresets,
        setSubAccountPresets,
        addPermissionPreset,
        updatePermissionPreset,
        deletePermissionPreset,
        resetPermissionPresets,
        agentReferrals,
        addAgentReferral,
        updateAgentReferralStatus,
        deleteAgentReferral,
        getAgentPolicyDefault,
        accessibleSubAccounts,
        accessibleStores,
        storeSortOrder,
        setStoreSortOrder,
        userMetrics,
        isAuthenticated,
        login,
        logout,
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
