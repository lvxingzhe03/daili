import { CityTier, AgentPolicyConfig, UserRole, AllocationPlanType } from '../types';

export interface ProductOption {
  planType: AllocationPlanType;
  label: string;
  count?: number;
  deviceCount: number;
  valueDesc: string;
}

export interface CityTierPolicy {
  tier: CityTier;
  name: string;
  cooperationFee: number; // 元
  cooperationFeeWan: number; // 万元
  depositAmount: number; // 元
  depositWan: number; // 万元
  productOptions: ProductOption[];
  defaultPlanType: AllocationPlanType;
  annualTargetBenefit: string;
  salesTargetWan: number;
  cooperationRights: string[];
}

export const CITY_TIER_POLICIES: Record<CityTier, CityTierPolicy> = {
  TIER_1: {
    tier: 'TIER_1',
    name: '一类城市',
    cooperationFee: 600000,
    cooperationFeeWan: 60,
    depositAmount: 50000,
    depositWan: 5,
    productOptions: [
      { planType: 'GOLD', label: '10 金 (价值 80 万)', count: 10, deviceCount: 1000, valueDesc: '10 个金牌服务商额度 (价值 80 万元)' },
      { planType: 'SILVER', label: '20 银 (价值 80 万)', count: 20, deviceCount: 1000, valueDesc: '20 个银牌服务商额度 (价值 80 万元)' },
      { planType: 'DEVICES', label: '1000 套设备', deviceCount: 1000, valueDesc: '1000 套智能硬件设备 (智能桌牌/播报音箱)' },
    ],
    defaultPlanType: 'GOLD',
    annualTargetBenefit: '年销售≥3000 万: 免下年 80%合作费',
    salesTargetWan: 3000,
    cooperationRights: [
      '享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益',
      '面向一、二类城市合伙人，总部将拿出 10-30%合作费用进行区域专属广告投流，助力成交',
    ],
  },
  TIER_2: {
    tier: 'TIER_2',
    name: '二类城市',
    cooperationFee: 400000,
    cooperationFeeWan: 40,
    depositAmount: 30000,
    depositWan: 3,
    productOptions: [
      { planType: 'GOLD', label: '8 金 (价值 64 万)', count: 8, deviceCount: 800, valueDesc: '8 个金牌服务商额度 (价值 64 万元)' },
      { planType: 'SILVER', label: '16 银 (价值 64 万)', count: 16, deviceCount: 800, valueDesc: '16 个银牌服务商额度 (价值 64 万元)' },
      { planType: 'DEVICES', label: '800 套设备', deviceCount: 800, valueDesc: '800 套智能硬件设备 (智能桌牌/播报音箱)' },
    ],
    defaultPlanType: 'GOLD',
    annualTargetBenefit: '年销售≥1000 万: 免下年 80%合作费',
    salesTargetWan: 1000,
    cooperationRights: [
      '享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益',
      '面向一、二类城市合伙人，总部将拿出 10-30%合作费用进行区域专属广告投流，助力成交',
    ],
  },
  TIER_3: {
    tier: 'TIER_3',
    name: '三类城市',
    cooperationFee: 300000,
    cooperationFeeWan: 30,
    depositAmount: 10000,
    depositWan: 1,
    productOptions: [
      { planType: 'GOLD', label: '6 金 (价值 48 万)', count: 6, deviceCount: 600, valueDesc: '6 个金牌服务商额度 (价值 48 万元)' },
      { planType: 'SILVER', label: '12 银 (价值 48 万)', count: 12, deviceCount: 600, valueDesc: '12 个银牌服务商额度 (价值 48 万元)' },
      { planType: 'DEVICES', label: '600 套设备', deviceCount: 600, valueDesc: '600 套智能硬件设备 (智能桌牌/播报音箱)' },
    ],
    defaultPlanType: 'GOLD',
    annualTargetBenefit: '年销售≥800 万: 免下年 80%合作费',
    salesTargetWan: 800,
    cooperationRights: [
      '享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益',
      '区域市场专属对接指导及线上营销培训扶持',
    ],
  },
  TIER_OTHER: {
    tier: 'TIER_OTHER',
    name: '其他城市',
    cooperationFee: 100000,
    cooperationFeeWan: 10,
    depositAmount: 10000,
    depositWan: 1,
    productOptions: [
      { planType: 'GOLD', label: '3 金 (价值 24 万)', count: 3, deviceCount: 300, valueDesc: '3 个金牌服务商额度 (价值 24 万元)' },
      { planType: 'SILVER', label: '6 银 (价值 24 万)', count: 6, deviceCount: 300, valueDesc: '6 个银牌服务商额度 (价值 24 万元)' },
      { planType: 'DEVICES', label: '300 套设备', deviceCount: 300, valueDesc: '300 套智能硬件设备 (智能桌牌/播报音箱)' },
    ],
    defaultPlanType: 'GOLD',
    annualTargetBenefit: '年销售≥300 万: 免下年 80%合作费',
    salesTargetWan: 300,
    cooperationRights: [
      '享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益',
      '下沉市场商户开拓物料包及标准化运营技术支撑',
    ],
  },
};

// 全平台统一推荐奖励权益 (图片第4项)
export const PLATFORM_REFERRAL_INCENTIVES = [
  '1. 成功推荐一类城市合伙人，获 20%/名奖励',
  '2. 成功推荐二类城市合伙人，获 18%/名奖励',
  '3. 成功推荐三类城市合伙人，获 16%/名奖励',
  '4. 成功推荐其他城市合伙人，获 10%/名奖励',
  '5. 成功推荐金/银牌服务商，获 0.5 万/名奖励',
];

// 非一级合伙人的默认政策规范
export const ROLE_DEFAULT_POLICIES: Record<
  Exclude<UserRole, 'HEADQUARTERS' | 'LEVEL_1'>,
  {
    roleName: string;
    cooperationFee: number;
    cooperationFeeWan: number;
    depositAmount: number;
    depositWan: number;
    productAllocationDesc: string;
    deviceCount: number;
    annualTargetBenefit: string;
    cooperationRights: string[];
  }
> = {
  LEVEL_2: {
    roleName: '二级代理商 (区域服务商)',
    cooperationFee: 100000,
    cooperationFeeWan: 10,
    depositAmount: 30000,
    depositWan: 3,
    productAllocationDesc: '2 金 (价值 16 万) 或 4 银 (价值 16 万) 或 200 套设备',
    deviceCount: 200,
    annualTargetBenefit: '年销售≥150 万: 免下年 80%运营维护费',
    cooperationRights: [
      '享所辖商圈独家运营权与商户维护分润收益',
      '总部提供本地商圈投流扶持与运维物料支持',
      '享 1 年区域经销权、品牌许可权、培训扶持权益',
    ],
  },
  INVESTMENT_AGENT: {
    roleName: '招商代理 (普通代理)',
    cooperationFee: 30000,
    cooperationFeeWan: 3,
    depositAmount: 10000,
    depositWan: 1,
    productAllocationDesc: '50 套智能桌牌/播报音响设备及专属签约物料包',
    deviceCount: 50,
    annualTargetBenefit: '年拓店≥30 家: 享年度优秀拓客大奖及来年加盟费全免',
    cooperationRights: [
      '享直属商户永久流水直推提成、新商户签约即时奖励',
      '免费提供拓店培训工具包与专属展业物料支持',
    ],
  },
  PARTNER: {
    roleName: '渠道合作伙伴',
    cooperationFee: 10000,
    cooperationFeeWan: 1,
    depositAmount: 10000,
    depositWan: 1,
    productAllocationDesc: '20 套测试样机与官方授权展陈物料',
    deviceCount: 20,
    annualTargetBenefit: '季度有效推荐签约门店≥10 家: 享分润比例等级上浮 10%',
    cooperationRights: [
      '轻量级渠道合伙权益，无需垫资，享资源转介高额佣金',
      '总部全程协助签约与技术落地实施保障',
    ],
  },
};

/**
 * 根据城市或区域智能识别城市级别 (一类/二类/三类/其他)
 */
export const detectCityTier = (regionOrCity: string): CityTier => {
  if (!regionOrCity) return 'TIER_1';
  const str = regionOrCity.toLowerCase();

  // 一类城市
  const tier1Cities = ['北京', '上海', '广州', '深圳', '成都', '杭州', '武汉', '南京', '重庆', '西安', '苏州', '天津'];
  if (tier1Cities.some(c => str.includes(c))) return 'TIER_1';

  // 二类城市
  const tier2Cities = ['厦门', '长沙', '青岛', '大连', '宁波', '无锡', '福州', '济南', '合肥', '佛山', '东莞', '郑州', '昆明', '沈阳', '哈尔滨', '南宁', '贵阳', '南昌', '长春', '太原', '石家庄'];
  if (tier2Cities.some(c => str.includes(c))) return 'TIER_2';

  // 三类城市
  const tier3Cities = ['惠州', '中山', '嘉兴', '金华', '常州', '南通', '泉州', '烟台', '保定', '徐州', '潍坊', '绍兴', '台州', '珠海', '江门', '湛江', '汕头', '赣州', '芜湖', '洛阳', '襄阳', '宜昌', '岳阳', '株洲', '桂林', '三亚'];
  if (tier3Cities.some(c => str.includes(c))) return 'TIER_3';

  return 'TIER_OTHER';
};

/**
 * 为指定角色和区域生成初始完整代理政策配置
 */
export const getDefaultAgentPolicy = (
  role: UserRole,
  regionOrCity: string = '广东省·深圳市·南山区',
  paymentStatus: 'PENDING' | 'PAID' = 'PAID'
): AgentPolicyConfig => {
  if (role === 'LEVEL_1') {
    const tier = detectCityTier(regionOrCity);
    const policy = CITY_TIER_POLICIES[tier];
    const defaultOption = policy.productOptions[0];

    return {
      cityTier: tier,
      cooperationFee: policy.cooperationFee,
      cooperationFeeStatus: paymentStatus,
      depositAmount: policy.depositAmount,
      depositStatus: paymentStatus,
      productAllocation: {
        planType: defaultOption.planType,
        goldCount: defaultOption.count,
        deviceCount: defaultOption.deviceCount,
        desc: `${policy.productOptions.map(o => o.label).join(' 或 ')}`,
      },
      referralIncentives: [...PLATFORM_REFERRAL_INCENTIVES],
      annualTargetBenefit: policy.annualTargetBenefit,
      cooperationRights: [...policy.cooperationRights],
    };
  }

  if (role === 'HEADQUARTERS') {
    return {
      cooperationFee: 0,
      cooperationFeeStatus: 'PAID',
      depositAmount: 0,
      depositStatus: 'PAID',
      productAllocation: {
        planType: 'DEVICES',
        deviceCount: 9999,
        desc: '总部设备全量直调权限',
      },
      referralIncentives: [...PLATFORM_REFERRAL_INCENTIVES],
      annualTargetBenefit: '平台统管全网交易与分润',
      cooperationRights: ['全系统总控管理权限'],
    };
  }

  // LEVEL_2, INVESTMENT_AGENT, PARTNER
  const nonL1 = ROLE_DEFAULT_POLICIES[role];
  return {
    cooperationFee: nonL1.cooperationFee,
    cooperationFeeStatus: paymentStatus,
    depositAmount: nonL1.depositAmount,
    depositStatus: paymentStatus,
    productAllocation: {
      planType: 'CUSTOM',
      deviceCount: nonL1.deviceCount,
      desc: nonL1.productAllocationDesc,
    },
    referralIncentives: [...PLATFORM_REFERRAL_INCENTIVES],
    annualTargetBenefit: nonL1.annualTargetBenefit,
    cooperationRights: [...nonL1.cooperationRights],
  };
};
