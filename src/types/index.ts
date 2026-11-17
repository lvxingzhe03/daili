// User role definitions in Pinjiule Multi-Level Agent Ecosystem
export type UserRole =
  | 'HEADQUARTERS'      // 拼就乐平台总部超级管理员
  | 'LEVEL_1'           // 一级代理 (城市代理商)
  | 'LEVEL_2'           // 二级代理 (区域代理商)
  | 'INVESTMENT_AGENT'  // 普通代理 (专业拓店合伙人)
  | 'PARTNER';          // 个人创业者 (BD)

// Yinsheng Pay Onboarding & Split Settlement Status
export type YinshengStatus = 'NOT_SUBMITTED' | 'AUDITING' | 'PASSED' | 'REJECTED';

export interface YinshengOnboardingData {
  // Compatibility fields
  merchantType?: 'ENTERPRISE' | 'INDIVIDUAL' | 'PERSONAL';
  certName?: string;
  certNo?: string;
  bankCardNo?: string;
  bankName?: string;
  settlePhone?: string;
  legalPersonName?: string;
  signedAgreement?: boolean;
  submittedAt?: string;
  auditComment?: string;

  // Exact fields from the uploaded HTML workflow
  // 1. custInfo (商户基本信息)
  mercType?: '4' | '3' | '2'; // 4: 企业商户, 3: 个体工商户, 2: 小微商户
  mercName?: string; // 营业执照名称 / 小微商户格式
  mercShortName?: string; // 商户简称
  mccCd?: string; // 行业类别: 5812 餐饮类, 5311 百货超市, 7011 酒店住宿, 5411 便民服务
  contactMail?: string; // 联系人邮箱
  cusMgrNm?: string; // 客户经理姓名

  // 2. crpInfo (法人/经营者信息)
  idFrontUrl?: string; // 身份证人像面
  idBackUrl?: string; // 身份证国徽面
  crpNm?: string; // 法人姓名
  crpCertNo?: string; // 身份证号
  certExpire?: string; // 证件有效期 (yyyyMMdd 或 29991231 长期)
  crpPhone?: string; // 法人手机号

  // 3. busInfo (营业执照信息)
  busLicUrl?: string; // 营业执照照片
  busLicNo?: string; // 营业执照号 (统一社会信用代码)
  busAddr?: string; // 注册地址
  busExpire?: string; // 执照有效期 (yyyyMMdd 或 29991231 长期)

  // 4. stlAccInfo (结算账户信息)
  settleType?: 'public' | 'private_crp' | 'private_noncrp'; // 对公结算 / 对私法人 / 对私非法人
  stlAccNo?: string; // 银行账号
  stlAccNm?: string; // 开户户名
  // bankName is already declared above
  publicLicenseUrl?: string; // 开户许可证 (对公结算)
  cardFrontUrl?: string; // 结算银行卡正面 (对私法人)
  cardBackUrl?: string; // 结算银行卡反面 (对私法人)
  authIdFrontUrl?: string; // 被授权人身份证人像面 (对私非法人)
  authIdBackUrl?: string; // 被授权人身份证国徽面 (对私非法人)
  authLetterUrl?: string; // 结算授权书 (对私非法人)
  crpHoldAuthUrl?: string; // 法人手持结算授权书 (对私非法人)

  // 5. photos (门店照片)
  doorPhotoUrl?: string; // 门头照片
  interiorPhotoUrl?: string; // 经营场所照片
  cashierPhotoUrl?: string; // 收银台照片
}

// Business Suite Commission Split Configuration by Business Line (到店 / 外卖 / 收银机)
export interface BusinessSplitRules {
  // 到店业务 (保底价结算)
  dineIn: {
    settlementType: 'GUARANTEED' | 'PERCENTAGE'; // 保底价结算
    calcMode: 'ORDER_FIXED' | 'PERCENTAGE' | 'PORTION_FIXED'; // 按订单 (元/单) | 按比例 (%) | 按份数 (元/份)
    value: number; // 如 1 元/单 或 10%
    desc: string;
  };
  // 外卖业务 (保底价结算)
  takeaway: {
    settlementType: 'GUARANTEED' | 'PERCENTAGE'; // 保底价结算
    calcMode: 'PORTION_FIXED' | 'ORDER_FIXED' | 'PERCENTAGE'; // 按份数 (元/份) | 按订单 (元/单) | 按比例 (%)
    value: number; // 如 1 元/份 或 30%
    desc: string;
  };
  // 收银机业务 (扣点溢价分润)
  cashier: {
    settlementType: 'PREMIUM_SHARE' | 'PERCENTAGE'; // 扣点溢价分润
    calcMode: 'PERCENTAGE'; // 只能按比例 (%)
    value: number; // 如 50%
    desc: string;
  };
}

// 订单范围类型：仅抽奖订单 | 抽奖订单+直购订单
export type OrderScopeType = 'LOTTERY_ONLY' | 'LOTTERY_AND_DIRECT';

// 门店分业务项分润设置 (到店/外卖业务)
export interface StoreBusinessSplitItem {
  settlementType?: 'GUARANTEED' | 'PERCENTAGE';
  orderScope?: OrderScopeType; // 订单类型范围：'LOTTERY_ONLY' (仅抽奖订单) | 'LOTTERY_AND_DIRECT' (抽奖订单+直购订单)
  calcMode: 'PERCENTAGE' | 'ORDER_FIXED' | 'PORTION_FIXED'; // 抽奖订单计算方式: 按比例(%) | 按订单(元/单) | 按份数(元/份)
  value: number; // 抽奖订单分润数额
  desc?: string; // 抽奖订单分润说明
  // 直购订单分润设置 (当 orderScope === 'LOTTERY_AND_DIRECT' 时生效，仅限按比例设置)
  directCalcMode?: 'PERCENTAGE';
  directValue?: number; // 直购订单分润比例 (%)
  directDesc?: string; // 直购订单分润说明
}

// 门店平台收益分润方配置 (每个商户门店可添加多个不同层级代理进来做分润方)
export interface StoreBeneficiarySplit {
  id: string; // 唯一分润方项ID
  role: UserRole | 'OPERATIONS' | string; // 角色 (一级代理商、二级代理商、招商代理、渠道合作伙伴等)
  roleName: string; // 角色显示名称 (如 '二级代理商')
  accountId: string; // 分润账号ID (如 usr_l2_nanshan)
  accountName: string; // 分润账号名称 (如 '华强北运营部')
  status?: 'ACTIVE' | 'PAUSED' | 'AUDITING'; // 分润状态: 'ACTIVE' (正常) | 'PAUSED' (暂停) | 'AUDITING' (审核中)
  pauseReason?: string; // 暂停/挂起分润原因说明
  
  // 到店业务 (保底价结算)
  dineIn: StoreBusinessSplitItem;
  
  // 外卖业务 (保底价结算)
  takeaway: StoreBusinessSplitItem;

  // 收银机业务 (扣点溢价分润 - 只能按比例)
  cashier: {
    settlementType?: 'PREMIUM_SHARE' | 'PERCENTAGE';
    calcMode: 'PERCENTAGE'; // 只能按比例 (%)
    value: number;
    desc?: string;
  };
}

// Permission keys for RBAC
export type PermissionKey =
  | 'store:create'          // 新店入驻签约录入
  | 'store:edit'            // 编辑门店资料与法人资质
  | 'store:split_config'    // 调整门店业务分润扣点
  | 'store:delete_request'  // 申请解绑/注销商户门店
  | 'agent:create'          // 开设下级代理商/招商/合作伙伴
  | 'agent:split_config'    // 设定下级业务线分润比例与继承链
  | 'agent:account_manage'  // 分配/管理下级登录账号与权限
  | 'agent:delete_request'  // 发起下级解除合作申请
  | 'finance:view_orders'   // 查看分账流水与订单详情
  | 'finance:export_data'   // 导出对账报表及流水明细
  | 'finance:withdraw'      // 发起账户余额提现申请
  | 'finance:audit_withdraw'// 审核下级提现申请
  | 'device:allocate'       // 调配免押智能桌牌音箱额度
  | 'device:view_status'    // 查询音箱SN序列号与在线状态
  | 'security:operator_manage' // 管理本机构子账号/员工账号
  | 'security:audit_approval'; // 平台风控中心审批解绑与重大审批 (总部特有)

export interface PermissionDefinition {
  key: PermissionKey;
  name: string;
  description: string;
  category: 'store' | 'agent' | 'finance' | 'hardware' | 'security';
}

// 子账号权限预设模板 (系统设置 - 子账号权限预设管理)
export interface SubAccountPermissionPreset {
  id: string;
  name: string;
  desc: string;
  permissions: PermissionKey[];
  isBuiltin?: boolean;
}

// 费用缴纳状态: 待交 / 已交
export type FeePaymentStatus = 'PENDING' | 'PAID';

// 城市级别: 一类城市 | 二类城市 | 三类城市 | 其他城市
export type CityTier = 'TIER_1' | 'TIER_2' | 'TIER_3' | 'TIER_OTHER';

// 配货方案类型: 金牌 / 银牌 / 设备套数 / 自定义
export type AllocationPlanType = 'GOLD' | 'SILVER' | 'DEVICES' | 'CUSTOM';

// 城市级别标准政策明细
export interface CityTierPolicyItem {
  tier: CityTier;
  name: string;
  cooperationFee: number; // 元
  cooperationFeeWan: number; // 万元
  depositAmount: number; // 元
  depositWan: number; // 万元
  productAllocationDesc: string; // 配货方案说明 (如 "10金 (价值80万) 或 20银 (价值80万) 或 1000套设备")
  deviceCount: number; // 设备数
  annualTargetBenefit: string; // 年度达标福利
  salesTargetWan: number; // 目标销售额(万元)
  cooperationRights: string[]; // 核心合作权益
}

// 代理层级政策默认配置 (合作费用/保证金/产品配货/年度达标福利/核心合作权益/推荐奖励权益)
export interface LevelPolicyDefaultConfig {
  cooperationFee: number; // 合作费用 (元)
  depositAmount: number; // 保证金 (元)
  productAllocationDesc: string; // 产品配货方案
  deviceCount: number; // 设备配额数
  annualTargetBenefit: string; // 年度达标福利
  cooperationRights: string[]; // 核心合作权益
  referralIncentives: string[]; // 推荐奖励权益
}

// 层级与权限规则配置 (系统设置-代理商层级与权限规则配置)
export interface LevelRuleConfig {
  role: string;
  title: string;
  desc: string;
  dineInVal: number;
  dineInDesc: string;
  takeawayVal: number;
  takeawayDesc: string;
  cashierVal: number;
  cashierDesc: string;
  hardwareQuota: string;
  canAddAgents: boolean;
  canSetCommission: boolean;
  yinshengRequirement: string;
  canDeleteStore: string;
  themeBorder: string;
  badgeClass: string;
  isCustom?: boolean;

  // 默认政策配置 (合作费用/保证金/产品配货/年度福利/合作权益/推荐奖励)
  defaultPolicy: LevelPolicyDefaultConfig;
  // 一级代理专属：四类城市细化政策配置
  cityTierPolicies?: Record<CityTier, CityTierPolicyItem>;
}

// 代理政策配置 (合作费用/产品配货/年度达标福利/合作权益/推荐奖励)
export interface AgentPolicyConfig {
  cityTier?: CityTier; // 城市级别 (一类/二类/三类/其他)
  cooperationFee: number; // 合作费用 (元)
  cooperationFeeStatus: FeePaymentStatus; // 合作费用缴纳状态: 'PENDING' 待交 | 'PAID' 已交
  depositAmount: number; // 保证金 (元)
  depositStatus: FeePaymentStatus; // 保证金缴纳状态: 'PENDING' 待交 | 'PAID' 已交
  productAllocation?: {
    planType: AllocationPlanType; // 选中的方案
    goldCount?: number; // 金牌数 (如 10 金)
    silverCount?: number; // 银牌数 (如 20 银)
    deviceCount?: number; // 设备套数 (如 1000 套)
    desc?: string; // 配货说明
  };
  referralIncentives?: string[]; // 推荐奖励权益
  annualTargetBenefit?: string; // 年度达标福利
  cooperationRights?: string[]; // 合作权益
}

export type DataPermissionScope = '全部' | '本代理及下级' | '当前代理' | '仅个人账户';

export interface DataPermissionScopeOption {
  value: DataPermissionScope;
  label: string;
  desc: string;
}

export const DATA_PERMISSION_SCOPES: DataPermissionScopeOption[] = [
  { value: '全部', label: '全部', desc: '可查看所有代理机构、门店及全量交易明细' },
  { value: '本代理及下级', label: '本代理及下级', desc: '可查看本级代理商及所辖所有下级代理、门店数据' },
  { value: '当前代理', label: '当前代理', desc: '仅查看当前直辖业务数据，不含下级独立代理' },
  { value: '仅个人账户', label: '仅个人账户', desc: '仅查看该账号本人经手或认领的商户与交易数据' },
];

// Account model
export interface UserAccount {
  id: string;
  name: string;
  contactName?: string; // 负责人姓名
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
  depositAmount?: number; // 保证金 (一级代理商5万, 二级代理商3万, 其他1万)
  agentPolicy?: AgentPolicyConfig; // 代理政策 (合作费用/产品配货/年度达标福利/合作权益)
  businessSplitRules?: BusinessSplitRules; // 分业务设置分润 (到店、外卖、收银机)
  joinDate: string;
  agencyDuration?: string; // 代理期限时长 (如 "1年", "2年", "3年", "长期有效" 等，默认 "1年")
  isContractExpired?: boolean; // 是否已到代理合约期
  status: 'active' | 'disabled' | 'pending_deletion' | 'pending_audit' | 'rejected';
  deletionRequestId?: string;
  // Yinsheng Pay Onboarding (银盛支付进件与分账协议状态)
  yinshengStatus?: YinshengStatus; // 'NOT_SUBMITTED' | 'AUDITING' | 'PASSED' | 'REJECTED'
  yinshengMerchantNo?: string; // 银盛特约商户号 (如 YS98202488102)
  yinshengData?: YinshengOnboardingData;
  bankInfo?: {
    accountName: string;
    bankName: string;
    accountNo: string;
  };
  // Auth & Credentials & Permissions (账号与权限管理)
  username?: string; // 登录账号 (如 pjl_sz_admin, 13800138001)
  password?: string; // 登录密码 (如 Pjl#888888)
  permissions?: string[]; // 授予的功能权限列表
  dataScope?: DataPermissionScope; // 数据权限: 全部 / 本代理及下级 / 当前代理 / 仅个人账户 (必填，默认全部)
  accountType?: 'MAIN_AGENT' | 'SUB_OPERATOR'; // 主代理机构账号 / 内部员工子账号
  operatorRoleName?: string; // 岗位名称 (如: 机构主账号, 财务专员, 拓店商务, 门店运维)
  createdById?: string; // 创建并分配该账号的上级ID
  createdByName?: string; // 创建并分配该账号的上级名称
  lastLoginAt?: string; // 最近登录时间
  loginCount?: number; // 累计登录次数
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
  
  // Tab 1: 门店基础信息 (Matching 门店入驻01.jpg)
  establishedDate?: string; // 成立日期 (如 2026/07/13)
  province?: string;
  city?: string;
  district?: string;
  operatorLegalPerson?: string; // 经营者（法人）
  merchantPhone?: string; // 商户电话（格式：xxxx-xxxxxxxx或手机号）
  legalPhone?: string; // 法人手机号（用于提现绑定和修改密码验证）
  merchantTags?: string[]; // 商家标签（店铺特色）
  merchantIntro?: string; // 商家介绍（300字以内）
  loginUsername?: string; // 门店后台登录名（可用手机号）
  loginPassword?: string; // 门店后台登录密码（至少6位）
  region: string; // 省市区
  address: string; // 门牌详细地址
  contactName: string; // 负责人/店长姓名
  phone: string; // 联系电话
  contactPhone?: string; // 联系电话别名
  businessHours?: string;
  avgPrice?: number;
  
  // Tab 2: 法人及营业执照资质
  legalPerson: string; // 法人代表姓名
  legalPersonIdCard?: string; // 法人身份证号
  licenseImageUrl?: string; // 营业执照图片
  hygienePermitUrl?: string; // 食品/卫生许可证图片
  idCardFrontUrl?: string; // 身份证正面 (人像面)
  idCardBackUrl?: string; // 身份证反面 (国徽面)
  settlementType?: '对公银行账户' | '法人微信商户号' | '银行卡直连';
  settlementAccount?: string;
  settlementAccountName?: string; // 结算账户开户名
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
  businessSplitRules?: BusinessSplitRules; // 分业务分润设置 (兼容模式)
  splitBeneficiaries?: StoreBeneficiarySplit[]; // 最终商户门店的多级分润方设置列表
  
  // Business performance metrics
  dailyAverageOrders: number;
  dailyAverageGMV: number;
  monthlyGMV: number;
  totalOrders: number;
  totalGMV: number;
  joinedAt: string;
  status: '营业中' | '待开业' | '暂停营业' | '店铺关闭' | 'active' | 'pending_audit' | 'suspended' | 'pending_deletion';
  deletionRequestId?: string;
  // Yinsheng Pay Onboarding (银盛支付进件与分账协议状态)
  yinshengStatus?: YinshengStatus; // 'NOT_SUBMITTED' | 'AUDITING' | 'PASSED' | 'REJECTED'
  yinshengMerchantNo?: string; // 银盛特约商户号 (如 YS98202488102)
  yinshengData?: YinshengOnboardingData;
  // 平台毛收入低于分账总额时的分润规则
  deficitSplitPolicy?: DeficitSplitPolicy;
}

export type DeficitSplitPolicy = 'PRIORITY_UPPER' | 'PRIORITY_LOWER' | 'NONE' | 'ALL';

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
  level1Amount: number; // 一级代理 (城市代理商)
  level2Amount: number; // 二级代理 (区域代理商)
  partnerAmount: number; // 普通代理 (专业拓店合伙人)
  channelPartnerAmount?: number; // 个人创业者 (BD)
  merchantEntryFee?: number; // 商家平台入驻费 (从平台毛收入中剔除的独立核销项)
  storePayoutAmount: number; // 终端门店应结款
  createdAt: string;
  splitTime?: string; // 分账时间
  settleStatus: 'settled' | 'processing';
  splitChannel?: '银盛已分账' | '拼就乐已分账'; // 结算状态: 银盛已分账 / 拼就乐已分账
  holographicDetail?: {
    settlementModeText?: string; // 结算模式 (如 "到店抽成 扣点 5%")
    channelName?: string; // 支付通道 (如 "微信支付" / "C端用户订单支付款")
    merchantAccountDesc?: string; // 如 "入账至商户银盛综合账户"
    storeGuaranteedAmount?: number; // 门店保底价结算款
    platformBeverageSubsidy?: number; // 平台补贴费用（赠送饮料）
    withheldCosts?: {
      merchantEntryFee: number; // 商家平台入驻费
      promotionFee: number; // 促销人员推广费
      deliveryFee: number; // 外卖配送费
      redPacketFee: number; // 用户红包支出
      yinshengFee?: number; // 银盛支付费率 (截留项)
    };
    agentSplitDetails?: {
      yinshengFee: number; // 银盛基准扣点费率
      agentName?: string; // 区域代理商分润 (张三)
      agentAmount: number;
      secondaryAgentName?: string;
      secondaryAgentAmount?: number;
      partnerName?: string; // 推广合伙人分润 (李四)
      partnerAmount: number;
    };
    platformNetDeposit: number; // 平台实际净存入
  };
}

// Withdrawal Record
export interface WithdrawalRecord {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  amount: number;
  channel: '银行卡' | '微信' | '支付宝';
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

// 平台风控审核中心四大审核大类
export type AuditCategory =
  | 'AGENT_AUDIT'          // 代理商审核
  | 'SPLIT_AUDIT'          // 分润审核
  | 'STORE_ONBOARD_AUDIT'  // 门店入驻审核
  | 'STORE_UNBIND_AUDIT';  // 解绑门店审核

export interface UnifiedAuditItem {
  id: string;
  category: AuditCategory;
  title: string;
  targetId: string;
  targetName: string;
  targetDetail: string;
  applicantId: string;
  applicantName: string;
  applicantRole: UserRole | string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  auditComment?: string;
  auditedAt?: string;
  auditorName?: string;
  tag?: string;
  dataPayload?: any;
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

// System Security & Operation Logs (系统日志: 追溯账号操作日志、拦截信息以及异常状况)
export type SystemLogType = 'OPERATION' | 'INTERCEPT' | 'ANOMALY';
export type SystemLogLevel = 'INFO' | 'WARNING' | 'DANGER' | 'SUCCESS';
export type SystemLogStatus = 'SUCCESS' | 'BLOCKED' | 'FLAGGED' | 'RESOLVED';

export interface SystemLogItem {
  id: string;
  traceId: string;
  timestamp: string;
  accountId: string;
  accountName: string;
  accountRole: UserRole | string;
  logType: SystemLogType; // OPERATION: 操作日志, INTERCEPT: 拦截信息, ANOMALY: 异常状况
  level: SystemLogLevel;
  module: string; // 如: '分润与结算' | '商户与门店' | '代理与架构' | '资金与提现' | '风控与拦截' | '账号与安全' | '硬件与设备'
  action: string;
  detail: string;
  ipAddress: string;
  device: string;
  status: SystemLogStatus;
  riskScore?: number; // 0 - 100
  interceptRule?: string; // 触发拦截规则ID/名称
  metadata?: Record<string, any>;
}

export interface CustomMenuItem {
  id: string;
  code: string;
  name: string;
  level: 1 | 2 | 3;
  sortOrder: number;
  status: 'ENABLED' | 'DISABLED';
  icon?: string;
  path?: string;
  parentId?: string;
  roles?: UserRole[];
  description?: string;
  children?: CustomMenuItem[];
}

// 代理商转介绍/推荐记录 (在代理商的管理体系中，某个人或者代理商给另外一个代理商介绍成功一个代理商)
export interface AgentReferralRecord {
  id: string; // 推荐记录唯一编号 (如 REF-20260901)
  // 1. 推荐人 / 介绍方 (某个人或者代理商)
  referrerType: 'AGENT' | 'INDIVIDUAL'; // 体系内代理商推荐 | 外部/个人推荐人
  referrerId?: string; // 推荐人代理ID (如 usr_l1_sz)
  referrerCode?: string; // 展示用P编号 (如 P10789)
  referrerName: string; // 推荐人/代理商名称
  referrerPhone: string; // 推荐人手机号
  referrerRoleName?: string; // 推荐人身份/层级名称

  // 2. 接收方 / 签约归属上级代理商 (介绍给哪个代理商)
  receiverAgentId: string; // 接收方代理商ID (如 usr_hq_admin / usr_l1_sz)
  receiverAgentCode: string; // 接收方P编号 (如 P10001 / P10789)
  receiverAgentName: string; // 接收方代理商名称
  receiverAgentRoleName: string; // 接收方层级名称

  // 3. 被推荐人 / 成功签约的代理商 (通过手机号和代理ID添加进来的目标代理商)
  referredAgentId: string; // 被推荐代理商系统ID (如 usr_l2_nanshan)
  referredAgentCode: string; // 被推荐代理商唯一ID编号 (如 P20108)
  referredAgentName: string; // 被推荐代理商名称
  referredAgentPhone: string; // 被推荐代理商手机号
  referredAgentRole: UserRole | string; // 被推荐代理商层级
  referredAgentLevelName: string; // 被推荐代理商层级名称
  referredAgentRegion?: string; // 负责区域
  cooperationFee?: number; // 签约合作费用 (元)

  // 4. 推荐奖励与状态 (根据拼就乐推荐奖励政策扩展)
  rewardPolicyDesc: string; // 匹配奖励政策说明
  rewardRate?: number; // 奖励比例 (%)
  rewardAmount: number; // 核算推荐奖励金额 (元)
  rewardStatus: 'SETTLED' | 'PENDING' | 'AUDITING'; // 已发放结算 | 待结算 | 审核中
  createdAt: string; // 推荐登记时间
  remark?: string; // 转介绍备注说明
}


