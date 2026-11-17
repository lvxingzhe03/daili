import { UserAccount, StoreMerchant, UserRole, PermissionKey, PermissionDefinition, SubAccountPermissionPreset } from '../types';

export const ALL_PERMISSIONS: PermissionDefinition[] = [
  // 门店管理权限
  {
    key: 'store:create',
    name: '新店入驻签约录入',
    description: '可使用规范向导录入新合作实体商户，提交资质及硬件方案',
    category: 'store',
  },
  {
    key: 'store:edit',
    name: '修改门店资料资质',
    description: '可编辑签约门店的基本信息、法人资质与经营环境图片',
    category: 'store',
  },
  {
    key: 'store:split_config',
    name: '调整及设置分润',
    description: '可设置各方到店/外卖/收银机的分润方案',
    category: 'store',
  },
  {
    key: 'store:delete_request',
    name: '申请解绑/注销商户',
    description: '可向平台风控中心提交商户解绑、清退与设备回收申请',
    category: 'store',
  },

  // 下级渠道拓展权限
  {
    key: 'agent:create',
    name: '开设下级代理/招商',
    description: '可向下开设二级代理商、招商拓店专员或渠道合作伙伴',
    category: 'agent',
  },
  {
    key: 'agent:account_manage',
    name: '分配下级账号与权限',
    description: '可为下级代理分配登录账号、初始密码及精细化权限列表',
    category: 'agent',
  },
  {
    key: 'agent:delete_request',
    name: '发起解除下级合作',
    description: '可向下级代理商发起解绑、注销与清算审批申请',
    category: 'agent',
  },

  // 财务与结算权限
  {
    key: 'finance:view_orders',
    name: '查看分账流水明细',
    description: '可实时查看辖区内每一笔顾客点餐及业务线分账拆解明细',
    category: 'finance',
  },
  {
    key: 'finance:export_data',
    name: '导出对账与流水报表',
    description: '可导出经营流水、日汇总账单及商户交易结算表',
    category: 'finance',
  },
  {
    key: 'finance:withdraw',
    name: '发起余额提现申请',
    description: '可将账户可用佣金提现到对公账户、微信商户号或银行卡',
    category: 'finance',
  },
  {
    key: 'finance:audit_withdraw',
    name: '审核下级提现申请',
    description: '可对下级代理或直管商户的提现申请进行初审与打款核验',
    category: 'finance',
  },

  // 智能硬件权限
  {
    key: 'device:allocate',
    name: '免押调配智能桌牌音箱',
    description: '可根据签约门店桌数划拨免押智能桌牌播报音箱额度',
    category: 'hardware',
  },
  {
    key: 'device:view_status',
    name: '查询音箱SN与在线状态',
    description: '可查询设备SN、激活绑定情况、打印机及扫码台卡配置',
    category: 'hardware',
  },

  // 系统安全与操作员权限
  {
    key: 'security:operator_manage',
    name: '管理本机构员工子账号',
    description: '可创建本机构财务、运营或商务专员子账号并分配权限',
    category: 'security',
  },
  {
    key: 'security:audit_approval',
    name: '平台风控最终审批决策',
    description: '仅平台总部超管拥有，可最终审批解绑、清退与风险账户',
    category: 'security',
  },
];

export interface PermissionGroup {
  category: 'store' | 'agent' | 'finance' | 'hardware' | 'security';
  title: string;
  description: string;
  permissions: PermissionDefinition[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    category: 'store',
    title: '本地生活实体商户管理',
    description: '涵盖门店入驻签约、资料与环境照维护、业务分润配置及解绑',
    permissions: ALL_PERMISSIONS.filter(p => p.category === 'store'),
  },
  {
    category: 'agent',
    title: '下级渠道网络开拓与管理',
    description: '涵盖下级开设、登录账号密码分配与权限授权',
    permissions: ALL_PERMISSIONS.filter(p => p.category === 'agent'),
  },
  {
    category: 'finance',
    title: '资金、流水与财务结算',
    description: '涵盖全链路订单分账明细、提现申请打款、对账报表导出',
    permissions: ALL_PERMISSIONS.filter(p => p.category === 'finance'),
  },
  {
    category: 'hardware',
    title: '智能收款播报音箱硬件',
    description: '涵盖免押桌牌音箱调配、主控SN绑定、云打印机与物料追踪',
    permissions: ALL_PERMISSIONS.filter(p => p.category === 'hardware'),
  },
  {
    category: 'security',
    title: '组织机构账号与安全风控',
    description: '涵盖本机构员工/子账号授权、登录密码安全及重大事项审批',
    permissions: ALL_PERMISSIONS.filter(p => p.category === 'security'),
  },
];

// Default permissions map by Role
export const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, PermissionKey[]> = {
  HEADQUARTERS: [
    'store:create',
    'store:edit',
    'store:split_config',
    'store:delete_request',
    'agent:create',
    'agent:account_manage',
    'agent:delete_request',
    'finance:view_orders',
    'finance:export_data',
    'finance:withdraw',
    'finance:audit_withdraw',
    'device:allocate',
    'device:view_status',
    'security:operator_manage',
    'security:audit_approval',
  ],
  LEVEL_1: [
    'store:create',
    'store:split_config',
    'store:delete_request',
    'agent:create',
    'agent:account_manage',
    'agent:delete_request',
    'finance:view_orders',
    'finance:export_data',
    'finance:withdraw',
    'device:allocate',
    'device:view_status',
    'security:operator_manage',
  ],
  LEVEL_2: [
    'store:create',
    'store:split_config',
    'store:delete_request',
    'agent:create',
    'agent:account_manage',
    'finance:view_orders',
    'finance:export_data',
    'finance:withdraw',
    'device:allocate',
    'device:view_status',
    'security:operator_manage',
  ],
  INVESTMENT_AGENT: [
    'store:create',
    'finance:view_orders',
    'finance:withdraw',
    'device:view_status',
    'agent:create',
    'agent:account_manage',
    'security:operator_manage',
  ],
  PARTNER: [
    'store:create',
    'finance:view_orders',
    'finance:withdraw',
  ],
};

// Preset templates for quick selection
export const PERMISSION_PRESETS: SubAccountPermissionPreset[] = [
  {
    id: 'full_admin',
    name: '全功能总控管理员',
    desc: '拥有辖区内所有业务线、下级开拓、分润管理及账号分配完全权限',
    isBuiltin: true,
    permissions: [
      'store:create',
      'store:edit',
      'store:split_config',
      'store:delete_request',
      'agent:create',
      'agent:account_manage',
      'agent:delete_request',
      'finance:view_orders',
      'finance:export_data',
      'finance:withdraw',
      'device:allocate',
      'device:view_status',
      'security:operator_manage',
    ],
  },
  {
    id: 'bd_specialist',
    name: '招商拓店专员模板',
    desc: '专注于商户拓客入驻、资料录入、现场设备查看与拓店提成对账',
    isBuiltin: true,
    permissions: [
      'store:create',
      'store:edit',
      'device:view_status',
      'finance:view_orders',
      'finance:withdraw',
    ],
  },
  {
    id: 'finance_officer',
    name: '财务与流水对账模板',
    desc: '专注于订单分账流水、提现核验、报表导出，无权更改下级与硬件',
    isBuiltin: true,
    permissions: [
      'finance:view_orders',
      'finance:export_data',
      'finance:withdraw',
      'finance:audit_withdraw',
    ],
  },
  {
    id: 'hardware_ops',
    name: '门店运维与硬件调配模板',
    desc: '专注于智能桌牌音箱发放、云打印机调试与商户基本信息维护',
    isBuiltin: true,
    permissions: [
      'store:edit',
      'device:allocate',
      'device:view_status',
      'finance:view_orders',
    ],
  },
];

export const DEFAULT_SUB_ACCOUNT_PRESETS = PERMISSION_PRESETS;

// 代理商主账号核心权限预设 (系统设置 - 代理商账号权限预设管理 - 主账号权限预设管理)
export const DEFAULT_MASTER_ACCOUNT_PRESET: SubAccountPermissionPreset = {
  id: 'preset_master_full',
  name: '代理商主账号全权管辖预设',
  desc: '代理商独立法人/主账号最高管理权限预设，默认拥有辖区内实体商户签约、下级开拓、分润管理、设备调配及子账号授权等全权权限',
  isBuiltin: true,
  permissions: [
    'store:create',
    'store:split_config',
    'store:delete_request',
    'agent:create',
    'agent:account_manage',
    'agent:delete_request',
    'finance:view_orders',
    'finance:export_data',
    'finance:withdraw',
    'device:allocate',
    'device:view_status',
    'security:operator_manage',
  ],
};

// Helper: Check if account has a specific permission
export function hasUserPermission(account: UserAccount, key: PermissionKey): boolean {
  if (account.role === 'HEADQUARTERS') return true;
  if (!account.permissions || account.permissions.length === 0) {
    // Fallback to role defaults
    return (ROLE_DEFAULT_PERMISSIONS[account.role] || []).includes(key);
  }
  return account.permissions.includes(key);
}

// Helper: Upper level agent can only assign permissions that they themselves possess
export function getAssignablePermissionsForUser(currentUser: UserAccount): PermissionDefinition[] {
  if (currentUser.role === 'HEADQUARTERS') {
    return ALL_PERMISSIONS;
  }
  return ALL_PERMISSIONS.filter(p => {
    // Platform audit is strictly HQ only
    if (p.key === 'security:audit_approval') return false;
    return hasUserPermission(currentUser, p.key);
  });
}

export function getAccessibleSubAccounts(currentUser: UserAccount, allAccounts: UserAccount[]): UserAccount[] {
  if (currentUser.role === 'HEADQUARTERS') {
    return allAccounts.filter(a => a.id !== currentUser.id);
  }

  if (currentUser.role === 'LEVEL_1') {
    // Level 1 can see their Level 2s, and downstream Investment Agents/Partners and operators
    const directL2s = allAccounts.filter(a => a.parentId === currentUser.id);
    const directL2Ids = new Set(directL2s.map(a => a.id));
    const subPartners = allAccounts.filter(a => a.parentId && directL2Ids.has(a.parentId));
    return [...directL2s, ...subPartners];
  }

  if (currentUser.role === 'LEVEL_2') {
    // Level 2 can see their direct Investment Agents and Partners
    return allAccounts.filter(a => a.parentId === currentUser.id);
  }

  // INVESTMENT_AGENT & PARTNER can see their operators/helpers
  return allAccounts.filter(a => a.parentId === currentUser.id);
}

export function getAccessibleStores(currentUser: UserAccount, allStores: StoreMerchant[], allAccounts: UserAccount[]): StoreMerchant[] {
  if (currentUser.role === 'HEADQUARTERS') {
    return allStores;
  }

  if (currentUser.role === 'LEVEL_1') {
    return allStores.filter(s => s.level1AgentId === currentUser.id);
  }

  if (currentUser.role === 'LEVEL_2') {
    return allStores.filter(s => s.level2AgentId === currentUser.id);
  }

  if (currentUser.role === 'INVESTMENT_AGENT' || currentUser.role === 'PARTNER') {
    return allStores.filter(s => s.partnerId === currentUser.id);
  }

  return [];
}

export function formatRoleBadge(role: UserRole): { text: string; bg: string; color: string } {
  switch (role) {
    case 'HEADQUARTERS':
      return { text: '拼就乐总部', bg: 'bg-slate-900 border-slate-900', color: 'text-white' };
    case 'LEVEL_1':
      return { text: '一级代理 (城市代理商)', bg: 'bg-orange-600 border-orange-600', color: 'text-white' };
    case 'LEVEL_2':
      return { text: '二级代理 (区域代理商)', bg: 'bg-blue-600 border-blue-600', color: 'text-white' };
    case 'INVESTMENT_AGENT':
      return { text: '普通代理 (专业拓店合伙人)', bg: 'bg-rose-600 border-rose-600', color: 'text-white' };
    case 'PARTNER':
      return { text: '个人创业者 (BD)', bg: 'bg-purple-600 border-purple-600', color: 'text-white' };
    default:
      return { text: '代理商', bg: 'bg-gray-700 border-gray-700', color: 'text-white' };
  }
}

// Known legacy agent IDs mapped to standardized Capital P + 5-digit number format
export const KNOWN_AGENT_ID_MAP: Record<string, string> = {
  usr_hq_admin: 'P10001',
  usr_l1_sz: 'P10789', // Canonical agent example
  usr_op_sz_finance: 'P10790',
  usr_l1_gz: 'P10288',
  usr_l2_nanshan: 'P20108',
  usr_op_ns_bd: 'P20109',
  usr_l2_futian: 'P20156',
  usr_inv_agent_01: 'P30125',
  usr_partner_01: 'P40168',
};

// Known legacy store IDs mapped to standardized Capital M + 5-digit number format
export const KNOWN_STORE_ID_MAP: Record<string, string> = {
  store_101: 'M36459', // Canonical store example requested by user
  store_102: 'M36460',
  store_103: 'M36461',
  store_104: 'M36462',
  store_105: 'M36463',
  store_106: 'M36464',
  store_107: 'M36465',
  store_108: 'M36466',
};

/**
 * Format Agent entity ID to capital 'P' + 5 digits (e.g. "P10789")
 */
export function formatAgentId(id?: string): string {
  if (!id) return 'P10000';
  if (/^P\d{5}$/.test(id)) return id;
  if (KNOWN_AGENT_ID_MAP[id]) return KNOWN_AGENT_ID_MAP[id];

  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 90000;
  }
  return `P${10000 + Math.abs(hash)}`;
}

/**
 * Format Store entity ID to capital 'M' + 5 digits (e.g. "M36459")
 */
export function formatStoreId(id?: string): string {
  if (!id) return 'M36459';
  if (/^M\d{5}$/.test(id)) return id;
  if (KNOWN_STORE_ID_MAP[id]) return KNOWN_STORE_ID_MAP[id];

  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 90000;
  }
  return `M${10000 + Math.abs(hash)}`;
}

/**
 * Backwards-compatible generic formatter
 */
export function formatEntityId(id?: string, type?: 'agent' | 'store'): string {
  if (type === 'store' || (id && (id.startsWith('store_') || id.startsWith('M')))) {
    return formatStoreId(id);
  }
  return formatAgentId(id);
}

/**
 * Generate a new unique agent ID in the format of capital P + 5-digit number (e.g. "P10789")
 */
export function generatePCodeId(existingIds: string[] = []): string {
  const formattedSet = new Set(existingIds.map(id => formatAgentId(id)));
  for (let i = 0; i < 500; i++) {
    const num = Math.floor(10000 + Math.random() * 90000);
    const candidate = `P${num}`;
    if (!formattedSet.has(candidate)) {
      return candidate;
    }
  }
  return `P${Math.floor(10000 + Math.random() * 90000)}`;
}

/**
 * Generate a new unique store ID in the format of capital M + 5-digit number (e.g. "M36459")
 */
export function generateStoreMCodeId(existingIds: string[] = []): string {
  const formattedSet = new Set(existingIds.map(id => formatStoreId(id)));
  for (let i = 0; i < 500; i++) {
    const num = Math.floor(10000 + Math.random() * 90000);
    const candidate = `M${num}`;
    if (!formattedSet.has(candidate)) {
      return candidate;
    }
  }
  return `M${Math.floor(10000 + Math.random() * 90000)}`;
}

/**
 * Calculate expiry date (YYYY-MM-DD) based on number of years from a base date
 */
export function calculateExpiryDate(years: number, fromDateStr?: string): string {
  const base = fromDateStr ? new Date(fromDateStr) : new Date();
  const d = new Date(base.getFullYear() + years, base.getMonth(), base.getDate());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Format today's date in YYYY-MM-DD
 */
export function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Extract YYYY-MM-DD from an agency duration string if present
 */
export function extractDateFromDuration(durationStr?: string): string | null {
  if (!durationStr) return null;
  const match = durationStr.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

/**
 * Check whether an agent's agency contract has expired
 */
export function isAgentContractExpired(agent?: UserAccount | null): boolean {
  if (!agent || agent.role === 'HEADQUARTERS') return false;
  if (agent.status === 'pending_audit' || agent.status === 'rejected') return false;
  if (agent.isContractExpired === true) return true;
  if (agent.isContractExpired === false) return false;
  const dur = agent.agencyDuration || '';
  if (dur.includes('长期')) return false;
  const expiryDateStr = extractDateFromDuration(dur);
  if (expiryDateStr) {
    const todayStr = getTodayDateStr();
    return expiryDateStr < todayStr;
  }
  return false;
}
