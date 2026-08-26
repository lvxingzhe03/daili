// User role definitions in Pinjiule Multi-Level Agent Ecosystem
export type UserRole =
  | 'HEADQUARTERS'      // 拼就乐平台总部超级管理员
  | 'LEVEL_1'           // 一级代理商 (城市合伙人)
  | 'LEVEL_2'           // 二级代理商 (区域服务商)
  | 'INVESTMENT_AGENT'  // 招商代理 (专业拓店合伙人)
  | 'PARTNER';          // 合作伙伴 (渠道BD/转介绍人)

// Business Suite Commission Split Configuration by Business Line (到店 / 外卖 / 收银机)
export interface BusinessSplitRules {
  // 到店业务 (保底价结算)
  dineIn: {
    settlementType: 'GUARANTEED' | 'PERCENTAGE'; // 保底价结算
    calcMode: 'ORDER_FIXED' | 'PERCENTAGE'; // 按订单 (元/单) | 按比例 (%)
    value: number; // 如 1 元/单 或 1.5%
    desc: string;
  };
  // 外卖业务 (保底价结算)
  takeaway: {
    settlementType: 'GUARANTEED' | 'PERCENTAGE'; // 保底价结算
    calcMode: 'PORTION_FIXED' | 'ORDER_FIXED' | 'PERCENTAGE'; // 按份数 (元/份) | 按订单 (元/单) | 按比例 (%)
    value: number; // 如 1 元/份
    desc: string;
  };
  // 收银机业务 (扣点溢价分润)
  cashier: {
    settlementType: 'PREMIUM_SHARE' | 'PERCENTAGE'; // 扣点溢价分润
    calcMode: 'PERCENTAGE' | 'ORDER_FIXED'; // 按比例 (%)
    value: number; // 如 50%
    desc: string;
  };
}

// Account model
export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  levelName: string;
  region: string;
  parentId?: string; // Upper level agent ID
  parentName?: string;
  avatar?: string;
  balance: number;
  totalIncome: number;
  frozenBalance: number;
  monthGMV: number;
  storeCount: number;
  deviceCount: number;
  commissionRate: number; // GMV percentage, e.g. 0.018 for 1.8%
  serviceFeeShareRate?: number; // Service fee pool percentage, e.g. 0.6 for 60%
  businessSplitRules?: BusinessSplitRules; // 分业务设置分润 (到店、外卖、收银机)
  joinDate: string;
  status: 'active' | 'disabled' | 'pending_deletion';
  deletionRequestId?: string;
  bankInfo?: {
    accountName: string;
    bankName: string;
    accountNo: string;
  };
}

// Store details for Pinjiule Offline Local Life merchant onboard (实体门店入驻资料申报系统)
export interface StoreMerchant {
  id: string;
  storeName: string; // 门店招牌全称
  merchantName?: string; // 营业执照商家名称
  industry: string; // 所属行业 (如 餐饮美食、饮品甜品、特色烧烤、生鲜水果)
  category?: string; // 兼容品类字段
  subCategory?: string;
  isChain: boolean; // 是否连锁店
  chainHeadStore?: string; // 所属总店
  merchantType: '个体工商户' | '企业商户' | '小微商户'; // 商户类型
  licenseNumber: string; // 统一社会信用代码/营业执照号
  
  // Tab 1: 基础设置与地址
  region: string; // 省市区
  address: string; // 门牌详细地址
  contactName: string; // 负责人/店长姓名
  phone: string; // 联系电话
  businessHours?: string;
  avgPrice?: number;
  
  // Tab 2: 法人及营业执照资质
  legalPerson: string; // 法人代表姓名
  licenseImageUrl?: string; // 营业执照图片
  hygienePermitUrl?: string; // 食品/卫生许可证图片
  idCardFrontUrl?: string; // 身份证正面 (人像面)
  idCardBackUrl?: string; // 身份证反面 (国徽面)
  settlementType: '对公银行账户' | '法人微信商户号' | '银行卡直连';
  settlementAccount: string;
  bankBranch?: string;

  // Tab 3: 门店照片
  storeFrontImageUrl?: string; // 门头照片
  indoorImageUrl?: string; // 经营场所照片
  cashierImageUrl?: string; // 收银台/特色照片
  storeLogo?: string; // LOGO

  // Hardware & Smart Audio Speaker Configuration (拼就乐智能硬件)
  tableCount: number;
  deviceCount: number; // 智能桌牌音箱套数 (0元免押)
  speakerSn: string; // 主控智能播报收款音箱SN
  qrCodeStands: number; // 扫码台卡数量
  printerCount: number; // 云打印机台数
  hardwareDeposit: number; // 押金 (0元免押)

  // Multi-tier agent binding chain
  level1AgentId: string;
  level1AgentName: string;
  level2AgentId?: string;
  level2AgentName?: string;
  partnerId?: string; // 招商代理或合作伙伴
  partnerName?: string;
  referrerName?: string; // 转介绍人

  // Business Suite & Split Rate Config (门店系统业务套件-分账扣点)
  commissionRate: number; // 门店基础综合扣点 (如 0.03 = 3.0%)
  splitModel: 'GMV_PERCENTAGE' | 'SERVICE_FEE_SHARE';
  platformRate: number; // 平台扣点 (0.5% GMV)
  level1Rate: number; // 一级代理分成 (1.5% GMV)
  level2Rate: number; // 二级代理分成 (0.6% GMV)
  partnerRate: number; // 招商代理/合作伙伴分成 (0.4% GMV)
  businessSplitRules?: BusinessSplitRules; // 分业务分润设置 (到店/外卖/收银机)
  
  // Business performance metrics
  dailyAverageOrders: number;
  dailyAverageGMV: number;
  monthlyGMV: number;
  totalOrders: number;
  totalGMV: number;
  joinedAt: string;
  status: 'active' | 'pending_audit' | 'suspended' | 'pending_deletion';
  deletionRequestId?: string;
}

// Settlement Transaction / Order Split breakdown
export interface SplitOrderRecord {
  id: string;
  orderNo: string;
  storeId: string;
  storeName: string;
  businessType?: 'DINE_IN' | 'TAKEAWAY' | 'CASHIER'; // 订单所属业务
  orderAmount: number; // 订单总金额 (GMV)
  serviceFee: number; // 门店扣点服务费 (例如 3% -> 3.00)
  platformAmount: number; // 平台抽成
  level1Amount: number; // 一级所得
  level2Amount: number; // 二级所得
  partnerAmount: number; // 招商代理/合作伙伴所得
  storePayoutAmount: number; // 商户实际到账
  createdAt: string;
  settleStatus: 'settled' | 'processing';
}

// Withdrawal Record
export interface WithdrawalRecord {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  amount: number;
  channel: '微信零钱' | '支付宝' | '对公银行卡';
  accountNo: string;
  createdAt: string;
  status: 'pending' | 'completed' | 'rejected';
}

// Platform Deletion & Disassociation Approval Request
export interface DeletionAuditRequest {
  id: string;
  targetType: 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER' | 'STORE';
  targetId: string;
  targetName: string;
  targetDetail: string;
  applicantId: string;
  applicantName: string;
  applicantRole: UserRole;
  reason: string;
  createdAt: string;
  status: 'pending_platform_approval' | 'approved' | 'rejected';
  auditComment?: string;
  auditedAt?: string;
}

// Overall system stats
export interface SystemOverviewMetrics {
  totalGMV: number;
  todayGMV: number;
  totalOrders: number;
  todayOrders: number;
  activeStoresCount: number;
  activeDevicesCount: number;
  level1Count: number;
  level2Count: number;
  investmentAgentCount: number;
  partnerCount: number;
  accumulatedCommissionPool: number;
}
