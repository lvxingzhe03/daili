export type RoleType = 'PLATFORM' | 'LEVEL_1' | 'LEVEL_2' | 'PARTNER' | 'STORE';

export type CityTier = '一类城市' | '二类城市' | '三类城市';

export interface UserAccount {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  role: RoleType;
  levelName: string; // e.g. "超级管理员", "城市合伙人(一级)", "金牌服务商(二级)", "BD拓展员", "餐饮商户"
  parentId: string | null; // ID of the parent agent/platform
  parentName?: string;
  region: string;
  cityTier: CityTier;
  commissionRate: number; // e.g. 0.80 means 80% split
  balance: number; // Available withdrawal balance
  totalEarned: number; // Total historic commission
  totalOrders: number;
  totalGMV: number;
  storesCount: number;
  subAgentsCount: number;
  partnersCount: number;
  status: 'active' | 'pending' | 'suspended';
  createdAt: string;
  avatarUrl?: string;
}

export interface MerchantStore {
  id: string;
  storeName: string;
  category: string; // e.g. "特色烧烤", "饮品甜品", "中餐酒楼", "生鲜水果"
  logoUrl?: string;
  address: string;
  region: string;
  contactName: string;
  phone: string;
  level1AgentId: string;
  level1AgentName: string;
  level2AgentId?: string;
  level2AgentName?: string;
  partnerId?: string;
  partnerName?: string;
  deviceCount: number; // 喇叭餐牌桌牌套数
  dailyAverageOrders: number;
  dailyAverageGMV: number;
  totalGMV: number;
  commissionRate: number; // 门店分润比例 or 平台扣点
  status: 'active' | 'review' | 'paused';
  createdAt: string;
}

export interface OrderSettlement {
  id: string;
  orderNo: string;
  storeId: string;
  storeName: string;
  region: string;
  orderAmount: number; // 订单总金额 GMV
  platformFee: number; // 平台技术服务费
  level1Commission: number; // 一级代理商分润
  level2Commission: number; // 二级代理商分润
  partnerCommission: number; // 合作伙伴分润
  storeNetIncome: number; // 门店结算净额
  referralBonus: number; // 单笔转介绍奖励 ¥0.3
  createdAt: string;
  status: 'settled' | 'pending';
}

export interface RecruitmentPolicyConfig {
  cityTier: CityTier;
  cooperationFee: number; // 合作费 (万)
  deposit: number; // 保证金 (万)
  commissionRate: number; // 分润比例 (80%)
  recommendRewardRate: number; // 推荐奖励 (20%, 18%, 16%)
  referralFeePerOrder: number; // 转介绍奖励 (0.3元/单)
  freeEventSupportCount: number; // 会销全免扶持场次
}

export interface WithdrawalRecord {
  id: string;
  accountId: string;
  accountName: string;
  role: RoleType;
  amount: number;
  fee: number;
  netAmount: number;
  method: '微信零钱' | '支付宝' | '对公银行卡';
  accountNo: string;
  status: '已到账' | '审核中' | '已拒绝';
  createdAt: string;
}

export interface HierarchyNode {
  account: UserAccount;
  children: HierarchyNode[];
  stores: MerchantStore[];
}
