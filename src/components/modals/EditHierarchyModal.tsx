import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, UserRole, AgentPolicyConfig } from '../../types';
import { CHINA_PROVINCES } from '../../data/chinaRegions';
import { AgentPolicyEditor } from '../common/AgentPolicyEditor';
import { getDefaultAgentPolicy } from '../../data/agentPolicyData';
import {
  calculateExpiryDate,
  getTodayDateStr,
  extractDateFromDuration,
  formatAgentId
} from '../../utils/permissionUtils';
import {
  X,
  Layers,
  Check,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  Building,
  Calendar,
  Clock,
  GitFork,
  CheckCircle2,
  Sparkles,
  MapPin,
  RefreshCw,
  GitBranch,
  CornerDownRight,
  Store,
  ChevronRight
} from 'lucide-react';

interface EditHierarchyModalProps {
  isOpen: boolean;
  agent: UserAccount | null;
  onClose: () => void;
}

const ROLE_CONFIG: Record<
  UserRole,
  {
    name: string;
    defaultLevelName: string;
    recommendedDeposit: number;
    badgeColor: string;
    description: string;
    borderColor: string;
    activeBg: string;
    activeText: string;
    borderL: string;
    themeRing: string;
  }
> = {
  HEADQUARTERS: {
    name: '平台总部',
    defaultLevelName: '拼就乐平台总部',
    recommendedDeposit: 0,
    badgeColor: 'bg-slate-900 text-white border-slate-900',
    description: '平台总控中心，不可被调整为此角色',
    borderColor: 'border-slate-800',
    activeBg: 'bg-slate-900',
    activeText: 'text-white',
    borderL: 'border-l-slate-900',
    themeRing: 'ring-slate-700',
  },
  LEVEL_1: {
    name: '一级代理',
    defaultLevelName: '一级代理 (城市代理商)',
    recommendedDeposit: 50000,
    badgeColor: 'bg-orange-600 text-white border-orange-600',
    description: '城市级核心合伙人，直接归属总部直管，可下设二级代理与普通代理，享全城分润',
    borderColor: 'border-orange-500',
    activeBg: 'bg-orange-500/10',
    activeText: 'text-orange-950',
    borderL: 'border-l-orange-500',
    themeRing: 'ring-orange-400',
  },
  LEVEL_2: {
    name: '二级代理',
    defaultLevelName: '二级代理 (区域代理商)',
    recommendedDeposit: 30000,
    badgeColor: 'bg-blue-600 text-white border-blue-600',
    description: '区县级落地服务商，隶属一级代理管辖，负责核心商圈商户拓店与设备维护',
    borderColor: 'border-blue-500',
    activeBg: 'bg-blue-500/10',
    activeText: 'text-blue-950',
    borderL: 'border-l-blue-500',
    themeRing: 'ring-blue-400',
  },
  INVESTMENT_AGENT: {
    name: '普通代理 (拓店专员)',
    defaultLevelName: '普通代理 (专业拓店合伙人)',
    recommendedDeposit: 10000,
    badgeColor: 'bg-rose-600 text-white border-rose-600',
    description: '专业商务拓客主体，专注实体门店签约录入与智能桌牌铺设，享直属商户流水分成',
    borderColor: 'border-rose-500',
    activeBg: 'bg-rose-500/10',
    activeText: 'text-rose-950',
    borderL: 'border-l-rose-500',
    themeRing: 'ring-rose-400',
  },
  PARTNER: {
    name: '个人创业者 (BD)',
    defaultLevelName: '个人创业者 (BD)',
    recommendedDeposit: 10000,
    badgeColor: 'bg-purple-600 text-white border-purple-600',
    description: '轻量级渠道拓展方，无固定拓店考核指标，通过转介绍与资源协同获取稳定分润',
    borderColor: 'border-purple-500',
    activeBg: 'bg-purple-500/10',
    activeText: 'text-purple-950',
    borderL: 'border-l-purple-500',
    themeRing: 'ring-purple-400',
  },
};

// Generate street & business district options for any city/district in China
const getStreetAndCircles = (cityName: string, districtName: string): string[] => {
  if (districtName === '不选' || !districtName) return [];

  if (districtName === '南山区') {
    return [
      '粤海街道 / 高新科技园商圈',
      '蛇口街道 / 海上世界商圈',
      '西丽街道 / 大学城商圈',
      '南头街道 / 南山中心区商圈',
      '沙河街道 / 华侨城商圈',
      '招商街道 / 后海总部商圈',
      '海岸城 / 保利文化广场商圈',
      '万象天地 / 大冲商圈',
      '深圳湾万象城商圈',
      '其他自定义街道/商圈',
    ];
  }
  if (districtName === '福田区') {
    return [
      '华强北街道 / 电子商业步行街',
      '福田CBD中心商务区商圈',
      '香蜜湖街道商圈',
      '车公庙街道 / 泰然商圈',
      '皇岗街道 / 水围夜市商圈',
      '星河COCO Park商圈',
      '其他自定义街道/商圈',
    ];
  }
  if (districtName === '天河区') {
    return [
      '天河路 / 太古汇正佳广场商圈',
      '珠江新城CBD商圈',
      '石牌街道 / 电脑城商圈',
      '棠下街道商圈',
      '车陂街道商圈',
      '其他自定义街道/商圈',
    ];
  }
  if (districtName === '朝阳区') {
    return [
      '三里屯街道 / 太古里商圈',
      '国贸CBD中央商务区商圈',
      '望京街道 / 望京SOHO商圈',
      '亚运村街道商圈',
      '朝外街道 / 悠唐广场商圈',
      '其他自定义街道/商圈',
    ];
  }
  if (districtName === '浦东新区') {
    return [
      '陆家嘴金融贸易区商圈',
      '张江高科技园区商圈',
      '世纪大道 / 八佰伴商圈',
      '金桥国际商业广场商圈',
      '其他自定义街道/商圈',
    ];
  }

  return [
    `${districtName}中心步行街 / 核心商圈`,
    `${districtName}万达广场 / 商业综合体`,
    `${districtName}老城生活区 / 美食商圈`,
    `${districtName}高新产业园区商圈`,
    `${districtName}高铁站 / 交通枢纽商圈`,
    `${districtName}大学城 / 青年文创商圈`,
    '其他自定义街道/商圈',
  ];
};

export const EditHierarchyModal: React.FC<EditHierarchyModalProps> = ({
  isOpen,
  agent,
  onClose,
}) => {
  const { accounts, updateAgentHierarchy, viewMode, currentUser, getAgentPolicyDefault } = useApp();
  const isMobile = viewMode === 'MOBILE';

  const [targetRole, setTargetRole] = useState<UserRole>('LEVEL_1');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [durationPreset, setDurationPreset] = useState<'1年' | '2年' | '3年' | '5年' | '长期' | 'CUSTOM'>('1年');
  const [customExpiryDate, setCustomExpiryDate] = useState(() => calculateExpiryDate(1));
  const [agencyDuration, setAgencyDuration] = useState('1年');
  const [levelName, setLevelName] = useState('');
  const [parentId, setParentId] = useState('');
  const [parentName, setParentName] = useState('');
  const [reason, setReason] = useState('业务表现优异，符合层级晋升/调整标准');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 代理政策配置 (合作费用/保证金/产品配货/年度达标福利/合作权益/推荐奖励)
  const [policy, setPolicy] = useState<AgentPolicyConfig>(() =>
    agent?.agentPolicy ||
    (getAgentPolicyDefault
      ? getAgentPolicyDefault(agent?.role || 'LEVEL_1', agent?.region || '广东省·深圳市·南山区', 'PAID')
      : getDefaultAgentPolicy(agent?.role || 'LEVEL_1', agent?.region || '广东省·深圳市·南山区', 'PAID'))
  );

  // Nationwide cascade region selection (省/市/区/街道)
  const [selectedProvince, setSelectedProvince] = useState('广东省');
  const [selectedCity, setSelectedCity] = useState('深圳市');
  const [selectedDistrict, setSelectedDistrict] = useState('南山区');
  const [selectedStreetCircle, setSelectedStreetCircle] = useState('不选');
  const [customStreetCircle, setCustomStreetCircle] = useState('');
  const [isCustomEdit, setIsCustomEdit] = useState(false);
  const [region, setRegion] = useState('广东省·深圳市·南山区');

  // Find candidate parents based on chosen target role
  const level1Agents = accounts.filter(
    a => a.role === 'LEVEL_1' && a.id !== agent?.id && (a.accountType === 'MAIN_AGENT' || !a.accountType)
  );

  const level2Agents = accounts.filter(
    a => a.role === 'LEVEL_2' && a.id !== agent?.id && (a.accountType === 'MAIN_AGENT' || !a.accountType)
  );

  // Headquarters account
  const hqAccount = accounts.find(a => a.role === 'HEADQUARTERS') || currentUser;

  useEffect(() => {
    if (agent && isOpen) {
      setTargetRole(agent.role);
      setName(agent.name || '');
      setPhone(agent.phone || '');
      const existingDuration = agent.agencyDuration || '1年';
      const existingDate = extractDateFromDuration(existingDuration);
      if (existingDate) {
        setCustomExpiryDate(existingDate);
        if (existingDuration.startsWith('1年')) setDurationPreset('1年');
        else if (existingDuration.startsWith('2年')) setDurationPreset('2年');
        else if (existingDuration.startsWith('3年')) setDurationPreset('3年');
        else if (existingDuration.startsWith('5年')) setDurationPreset('5年');
        else if (existingDuration.includes('长期')) setDurationPreset('长期');
        else setDurationPreset('CUSTOM');
        setAgencyDuration(existingDuration);
      } else {
        const defaultExp = calculateExpiryDate(1, agent.joinDate);
        setCustomExpiryDate(defaultExp);
        setDurationPreset('1年');
        setAgencyDuration(existingDuration.includes('年') ? `${existingDuration} (至 ${defaultExp})` : existingDuration);
      }
      setLevelName(agent.levelName);
      setParentId(agent.parentId || hqAccount.id);
      setParentName(agent.parentName || hqAccount.name);
      setReason('业务表现优异，符合层级晋升/调整标准');
      setSuccessMessage('');
      setIsCustomEdit(false);

      // Parse existing agent.region into province, city, district, street
      const rawRegion = agent.region || '广东省·深圳市·南山区';
      setRegion(rawRegion);

      // Initialize policy from agent or default
      setPolicy(
        agent.agentPolicy ||
        getDefaultAgentPolicy(agent.role, rawRegion, 'PAID')
      );

      const parts = rawRegion.split(/[·/ -]/).map(s => s.trim()).filter(Boolean);
      const provName = parts[0] || '广东省';
      const matchedProv = CHINA_PROVINCES.find(p => p.name.includes(provName) || provName.includes(p.name));
      const actualProv = matchedProv ? matchedProv.name : '广东省';
      setSelectedProvince(actualProv);

      const provData = CHINA_PROVINCES.find(p => p.name === actualProv) || CHINA_PROVINCES[4];
      const cityName = parts[1] || '不选';
      const matchedCity = provData.cities.find(c => c.name.includes(cityName) || (cityName !== '不选' && cityName.includes(c.name)));
      const actualCity = matchedCity ? matchedCity.name : cityName === '不选' ? '不选' : provData.cities[0]?.name || '不选';
      setSelectedCity(actualCity);

      if (actualCity !== '不选' && matchedCity) {
        const distName = parts[2] || '不选';
        const matchedDist = matchedCity.districts.find(d => d.includes(distName) || (distName !== '不选' && distName.includes(d)));
        const actualDist = matchedDist ? matchedDist : distName === '不选' ? '不选' : matchedCity.districts[0] || '不选';
        setSelectedDistrict(actualDist);

        const streetName = parts[3] || '不选';
        setSelectedStreetCircle(streetName);
      } else {
        setSelectedDistrict('不选');
        setSelectedStreetCircle('不选');
      }
    }
  }, [agent, isOpen, hqAccount.id, hqAccount.name]);

  // Synchronize region string when cascading selections change
  useEffect(() => {
    if (!isCustomEdit) {
      const parts: string[] = [selectedProvince];
      if (selectedCity && selectedCity !== '不选') {
        parts.push(selectedCity);
        if (selectedDistrict && selectedDistrict !== '不选') {
          parts.push(selectedDistrict);
          if (selectedStreetCircle && selectedStreetCircle !== '不选') {
            if (selectedStreetCircle === '其他自定义街道/商圈') {
              if (customStreetCircle.trim()) {
                parts.push(customStreetCircle.trim());
              }
            } else {
              parts.push(selectedStreetCircle);
            }
          }
        }
      }
      setRegion(parts.join('·'));
    }
  }, [selectedProvince, selectedCity, selectedDistrict, selectedStreetCircle, customStreetCircle, isCustomEdit]);

  const currentProvinceData = CHINA_PROVINCES.find(p => p.name === selectedProvince) || CHINA_PROVINCES[4];
  const availableCities = currentProvinceData.cities;
  const currentCityData = availableCities.find(c => c.name === selectedCity) || availableCities[0];
  const availableDistricts = selectedCity === '不选' ? [] : (currentCityData?.districts || []);
  const availableStreetCircles = (selectedCity === '不选' || selectedDistrict === '不选')
    ? []
    : getStreetAndCircles(selectedCity, selectedDistrict);

  const handleProvinceChange = (newProv: string) => {
    setSelectedProvince(newProv);
    const pData = CHINA_PROVINCES.find(p => p.name === newProv) || CHINA_PROVINCES[0];
    if (pData.cities.length > 0) {
      setSelectedCity(pData.cities[0].name);
      if (pData.cities[0].districts.length > 0) {
        setSelectedDistrict(pData.cities[0].districts[0]);
      } else {
        setSelectedDistrict('不选');
      }
    } else {
      setSelectedCity('不选');
      setSelectedDistrict('不选');
    }
    setSelectedStreetCircle('不选');
    setCustomStreetCircle('');
  };

  const handleCityChange = (newCity: string) => {
    setSelectedCity(newCity);
    if (newCity === '不选') {
      setSelectedDistrict('不选');
      setSelectedStreetCircle('不选');
    } else {
      const cData = availableCities.find(c => c.name === newCity);
      if (cData && cData.districts.length > 0) {
        setSelectedDistrict(cData.districts[0]);
      } else {
        setSelectedDistrict('不选');
      }
      setSelectedStreetCircle('不选');
    }
    setCustomStreetCircle('');
  };

  const handleDistrictChange = (newDist: string) => {
    setSelectedDistrict(newDist);
    setSelectedStreetCircle('不选');
    setCustomStreetCircle('');
  };

  const handleStreetCircleChange = (newStreet: string) => {
    setSelectedStreetCircle(newStreet);
    if (newStreet !== '其他自定义街道/商圈') {
      setCustomStreetCircle('');
    }
  };

  // When targetRole changes, update default parent and recommended level name
  const handleRoleChange = (newRole: UserRole) => {
    setTargetRole(newRole);
    setLevelName(ROLE_CONFIG[newRole].defaultLevelName);
    const nextPolicy = getAgentPolicyDefault
      ? getAgentPolicyDefault(newRole, region, policy.cooperationFeeStatus)
      : getDefaultAgentPolicy(newRole, region, policy.cooperationFeeStatus);
    setPolicy(nextPolicy);

    if (newRole === 'LEVEL_1') {
      setParentId(hqAccount.id);
      setParentName(hqAccount.name);
    } else if (newRole === 'LEVEL_2') {
      // 默认直属平台总部，亦可选择其他一级代理商
      setParentId(hqAccount.id);
      setParentName(hqAccount.name);
    } else {
      setParentId(hqAccount.id);
      setParentName(hqAccount.name);
    }
  };

  const handleSelectDurationPreset = (preset: '1年' | '2年' | '3年' | '5年' | '长期' | 'CUSTOM') => {
    setDurationPreset(preset);
    if (preset === '1年') {
      const exp = calculateExpiryDate(1, agent?.joinDate);
      setCustomExpiryDate(exp);
      setAgencyDuration(`1年 (至 ${exp})`);
    } else if (preset === '2年') {
      const exp = calculateExpiryDate(2, agent?.joinDate);
      setCustomExpiryDate(exp);
      setAgencyDuration(`2年 (至 ${exp})`);
    } else if (preset === '3年') {
      const exp = calculateExpiryDate(3, agent?.joinDate);
      setCustomExpiryDate(exp);
      setAgencyDuration(`3年 (至 ${exp})`);
    } else if (preset === '5年') {
      const exp = calculateExpiryDate(5, agent?.joinDate);
      setCustomExpiryDate(exp);
      setAgencyDuration(`5年 (至 ${exp})`);
    } else if (preset === '长期') {
      setCustomExpiryDate('2099-12-31');
      setAgencyDuration('长期有效');
    } else if (preset === 'CUSTOM') {
      setAgencyDuration(`至 ${customExpiryDate}`);
    }
  };

  const handleCustomDateChange = (newDateStr: string) => {
    setCustomExpiryDate(newDateStr);
    setDurationPreset('CUSTOM');
    setAgencyDuration(`至 ${newDateStr}`);
  };

  const handleParentSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const selectedAccount = accounts.find(a => a.id === selectedId);
    if (selectedAccount) {
      setParentId(selectedAccount.id);
      setParentName(selectedAccount.name);
    }
  };

  if (!isOpen || !agent) return null;

  // Compute direction: promotion, downgrade, or lateral
  const getHierarchyRank = (role: UserRole) => {
    switch (role) {
      case 'HEADQUARTERS':
        return 4;
      case 'LEVEL_1':
        return 3;
      case 'LEVEL_2':
        return 2;
      case 'INVESTMENT_AGENT':
        return 1;
      case 'PARTNER':
        return 1;
      default:
        return 0;
    }
  };

  const oldRank = getHierarchyRank(agent.role);
  const newRank = getHierarchyRank(targetRole);

  let directionText = '平级调整';
  let directionColor = 'text-gray-700 bg-gray-100 border-gray-200';
  let DirectionIcon = GitFork;

  if (newRank > oldRank) {
    directionText = '晋升级别';
    directionColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
    DirectionIcon = ArrowUpRight;
  } else if (newRank < oldRank) {
    directionText = '降级别隶属';
    directionColor = 'text-rose-700 bg-rose-50 border-rose-200';
    DirectionIcon = ArrowDownRight;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const finalUpdatedName = name.trim() || agent.name;
      updateAgentHierarchy(agent.id, {
        newName: finalUpdatedName,
        newPhone: phone.trim() || agent.phone,
        newAgencyDuration: agencyDuration.trim() || '1年',
        newRole: targetRole,
        newLevelName: levelName.trim() || ROLE_CONFIG[targetRole].defaultLevelName,
        newParentId: parentId,
        newParentName: parentName,
        newRegion: region.trim() || agent.region,
        depositAmount: policy.depositAmount,
        agentPolicy: policy,
        reason: reason.trim(),
      });

      setSuccessMessage(`代理商【${finalUpdatedName}】基本资料、代理期限及层级已成功更新生效！`);
      setTimeout(() => {
        setIsSubmitting(false);
        onClose();
      }, 1200);
    } catch (err) {
      setIsSubmitting(false);
      console.error(err);
    }
  };

  const reasonPresets = [
    '2026年度考核成绩达标，正式晋升为一级城市合伙人',
    '业绩突破晋升为二级服务商，拓展辖区商圈',
    '业务架构优化调整，调整上级直属管辖归属',
    '由单店普通代理升级为二级服务商',
    '业绩未达指标，依照代理协议执行降级考核',
  ];

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-center animate-in fade-in duration-150 ${
        isMobile ? 'items-end p-0 mobile-bottom-sheet-overlay' : 'items-center p-2 sm:p-4'
      }`}
    >
      <div
        className={`bg-white shadow-2xl border border-gray-200 relative flex flex-col overflow-hidden transition-all ${
          isMobile
            ? 'w-full max-w-full h-[95%] max-h-[95%] rounded-t-3xl rounded-b-none m-0 text-xs animate-in slide-in-from-bottom duration-200'
            : 'rounded-2xl max-w-2xl w-full max-h-[92vh] my-2 sm:my-4'
        }`}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-200 flex items-center justify-between bg-white gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gray-100 text-gray-800 flex items-center justify-center border border-gray-200 shrink-0">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-gray-900 whitespace-nowrap">编辑代理层级</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700 border border-gray-200 whitespace-nowrap shrink-0">
                  平台总部特权
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 truncate">
                调整【{agent.name}】的组织架构层级、授权业务区域与隶属上级
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2.5 font-bold animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Current Agent Info & Editable Core Profile */}
          <div className="bg-gray-50/90 border border-gray-200 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                <Building className="w-4 h-4 text-gray-600" />
                <span>代理机构基本资料与代理期限</span>
              </span>
              <span className="text-[10px] text-gray-500 font-mono">
                代理商编号: {formatAgentId(agent.id)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-gray-600 font-semibold mb-1 text-[11px]">
                  代理商名称 / 合作主体 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden"
                  placeholder="如: 深圳市智享汇餐饮服务有限公司"
                />
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1 text-[11px]">
                  联系电话 / 负责人手机 <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden"
                  placeholder="请输入负责人联系手机"
                />
              </div>

              {/* 代理期限时长 (用户需求1与3: 编辑层级中修改代理期限时长，自定义时长要能选择具体的年月日做到期时间) */}
              <div className="md:col-span-2 bg-orange-50/60 p-3.5 rounded-xl border border-orange-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-gray-800 font-semibold text-[11px] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-orange-600" />
                    <span>代理期限 (合约合作周期)</span>
                    <span className="text-[10px] text-orange-700 bg-orange-100 px-1.5 py-0.2 rounded border border-orange-200 font-bold">
                      当前设置: {agencyDuration || '1年'}
                    </span>
                  </label>
                  <span className="text-[10px] text-gray-400">
                    签约入驻日: {agent.joinDate || '2026-01-01'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { key: '1年', label: '1年 (默认)' },
                    { key: '2年', label: '2年' },
                    { key: '3年', label: '3年' },
                    { key: '5年', label: '5年' },
                    { key: '长期', label: '长期有效' },
                  ].map(opt => {
                    const isSelected = durationPreset === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleSelectDurationPreset(opt.key as any)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-orange-500 text-white border-orange-500 shadow-xs ring-2 ring-orange-200'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* 自定义年月日到期时间选择器 (满足用户需求1: 自定义时长要能选择具体的年月日做到期时间) */}
                <div className="pt-2 border-t border-orange-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-gray-700 flex items-center gap-1 shrink-0">
                      <Clock className="w-3.5 h-3.5 text-orange-500" />
                      <span>具体到期时间 (年月日)：</span>
                    </span>
                    <input
                      type="date"
                      value={customExpiryDate}
                      min={getTodayDateStr()}
                      onChange={e => handleCustomDateChange(e.target.value)}
                      className="px-2.5 py-1 text-xs border border-orange-300 rounded-lg bg-white font-mono font-bold text-gray-800 shadow-2xs focus:ring-1 focus:ring-orange-500 focus:outline-hidden cursor-pointer"
                    />
                  </div>

                  <div className="text-[11px] text-orange-800 font-medium bg-white/80 px-2.5 py-1 rounded-lg border border-orange-200/80 flex items-center gap-1.5 self-start sm:self-auto">
                    <span>生效代理有效期：</span>
                    <strong className="text-orange-600 font-bold font-mono">
                      {agencyDuration}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-200 text-[11px]">
              <div>
                <span className="text-gray-400 block">当前层级</span>
                <span className="font-bold text-gray-900">{agent.levelName}</span>
              </div>
              <div>
                <span className="text-gray-400 block">直属上级</span>
                <span className="font-semibold text-gray-800">{agent.parentName || '平台总部'}</span>
              </div>
              <div>
                <span className="text-gray-400 block">当前业务区域</span>
                <span className="font-semibold text-gray-800 truncate block" title={region}>{region}</span>
              </div>
              <div>
                <span className="text-gray-400 block">名下门店</span>
                <span className="font-semibold text-gray-800">{agent.storeCount || 0} 家</span>
              </div>
            </div>
          </div>

          {/* Target Role Selector */}
          <div className="space-y-2">
            <label className="block font-bold text-gray-800 text-xs flex items-center justify-between">
              <span>选择调整后的目标层级</span>
              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold flex items-center gap-1 ${directionColor}`}>
                <DirectionIcon className="w-3 h-3" />
                <span>{directionText}</span>
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['LEVEL_1', 'LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'] as UserRole[]).map(r => {
                const config = ROLE_CONFIG[r];
                const isSelected = targetRole === r;
                const isCurrent = agent.role === r;

                const selectedStyles = r === 'LEVEL_1'
                  ? 'border-orange-500 border-l-4 border-l-orange-500 bg-orange-50/60 ring-2 ring-orange-400'
                  : r === 'LEVEL_2'
                  ? 'border-blue-500 border-l-4 border-l-blue-500 bg-blue-50/60 ring-2 ring-blue-400'
                  : r === 'INVESTMENT_AGENT'
                  ? 'border-rose-500 border-l-4 border-l-rose-500 bg-rose-50/60 ring-2 ring-rose-400'
                  : 'border-purple-500 border-l-4 border-l-purple-500 bg-purple-50/60 ring-2 ring-purple-400';

                const unselectedStyles = r === 'LEVEL_1'
                  ? 'border-gray-200 border-l-4 border-l-orange-400 bg-white hover:border-gray-300 hover:bg-gray-50'
                  : r === 'LEVEL_2'
                  ? 'border-gray-200 border-l-4 border-l-blue-400 bg-white hover:border-gray-300 hover:bg-gray-50'
                  : r === 'INVESTMENT_AGENT'
                  ? 'border-gray-200 border-l-4 border-l-rose-400 bg-white hover:border-gray-300 hover:bg-gray-50'
                  : 'border-gray-200 border-l-4 border-l-purple-400 bg-white hover:border-gray-300 hover:bg-gray-50';

                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                      isSelected ? selectedStyles : unselectedStyles
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs flex items-center gap-1.5 text-gray-900">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold shadow-2xs ${config.badgeColor}`}>
                            {config.name}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-normal px-1 rounded bg-gray-100 text-gray-600 border border-gray-200">
                              当前
                            </span>
                          )}
                        </span>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                        {config.description}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] font-mono text-gray-500">
                      <span>合作费: ¥{r === 'LEVEL_1' ? '10~60' : r === 'LEVEL_2' ? '10' : r === 'INVESTMENT_AGENT' ? '3' : '1'}万</span>
                      <span>保证金: ¥{(config.recommendedDeposit / 10000).toFixed(0)}万</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Superior Selection (Upper-level Agent / Parent) */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-gray-600" />
                <span>调整后直属上级机构</span>
              </label>
              {targetRole === 'LEVEL_1' && (
                <span className="text-[10px] text-gray-700 bg-white border border-gray-200 px-2 py-0.5 rounded-md font-semibold">
                  总部直管 (无需中间层)
                </span>
              )}
            </div>

            {targetRole === 'LEVEL_1' ? (
              <div className="p-2.5 bg-white border border-gray-200 rounded-lg text-gray-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="font-bold text-gray-900">{hqAccount.name}</span>
                </div>
                <span className="text-gray-400 text-[11px]">全国总控运营中心</span>
              </div>
            ) : targetRole === 'LEVEL_2' ? (
              <div>
                <select
                  value={parentId}
                  onChange={handleParentSelect}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-800 font-medium focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-hidden cursor-pointer"
                >
                  <option value={hqAccount.id}>
                    [平台总部] {hqAccount.name} (全国总控中心 · 默认直属特设二级)
                  </option>
                  {level1Agents.map(l1 => (
                    <option key={l1.id} value={l1.id}>
                      [{l1.levelName}] {l1.name} ({l1.region})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-1">
                  二级代理商支持由平台总部直接管辖，亦可指定归属某一地级市一级代理商。
                </p>
              </div>
            ) : (
              <div>
                <select
                  value={parentId}
                  onChange={handleParentSelect}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-800 font-medium focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-hidden cursor-pointer"
                >
                  <optgroup label="一级代理 (城市代理商)">
                    {level1Agents.map(l1 => (
                      <option key={l1.id} value={l1.id}>
                        {l1.name} (一级代理 · {l1.region})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="二级代理 (区域代理商)">
                    {level2Agents.map(l2 => (
                      <option key={l2.id} value={l2.id}>
                        {l2.name} (二级代理 · {l2.region})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="平台总部">
                    <option value={hqAccount.id}>{hqAccount.name}</option>
                  </optgroup>
                </select>
                <p className="text-[10px] text-gray-400 mt-1">
                  招商代理/渠道合伙人可指定一级代理商或二级代理商作为业务辅导与分润上级。
                </p>
              </div>
            )}
          </div>

          {/* 组织架构树形预览 (Tree Structure Preview: 左侧梯次缩进/不对齐，右侧全部对齐，同级节点颜色与树形完全一致) */}
          <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-3 sm:p-3.5 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5 whitespace-nowrap">
                <GitBranch className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>调整后组织架构树形效果预览</span>
              </label>
              <span className="text-[10px] text-slate-500 font-medium">
                左侧按层级梯次缩进 · 同级颜色树形一致
              </span>
            </div>

            <div className="bg-white p-2.5 sm:p-3 rounded-xl border border-slate-200 space-y-2">
              {/* 根节点: 平台总部 (0缩进，右侧平齐) */}
              <div className="w-full p-2.5 rounded-lg bg-gradient-to-r from-slate-900 to-indigo-950 text-white text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-orange-400 border border-slate-700 whitespace-nowrap shrink-0">
                    根节点
                  </span>
                  <span className="font-bold">{hqAccount.name}</span>
                </div>
                <span className="text-[10px] text-slate-300 font-mono whitespace-nowrap">平台总部直管总控</span>
              </div>

              {/* 如果目标层级是一级代理商：展示现有一级代理商（同级对比）及本次调整后的一级代理商 */}
              {targetRole === 'LEVEL_1' ? (
                <>
                  {/* 现有一级代理商示例节点 (左侧缩进1级，右侧平齐，橙色主题) */}
                  <div className="relative pl-6 sm:pl-8">
                    <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300" />
                    <div className="w-full p-2.5 rounded-lg bg-white border border-gray-200 border-l-4 border-l-orange-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white whitespace-nowrap shrink-0">
                          一级代理商
                        </span>
                        <span className="font-bold text-gray-800">
                          {accounts.find(a => a.role === 'LEVEL_1' && a.id !== agent.id)?.name || '深圳华盛代理运营中心 (现有一级代理)'}
                        </span>
                        <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                          现有同级节点
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">一级长短对齐</span>
                    </div>
                  </div>

                  {/* 本次调整的一级代理商节点 (保持与现有同级完全相同的左侧缩进 pl-6/sm:pl-8 和橙色主题，右侧平齐) */}
                  <div className="relative pl-6 sm:pl-8">
                    <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300" />
                    <div className="w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-orange-500 bg-orange-50/40 ring-1 ring-orange-300 shadow-xs flex items-center justify-between flex-wrap gap-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white whitespace-nowrap shrink-0">
                          一级代理商
                        </span>
                        <span className="font-bold text-gray-900">{levelName || agent.name}</span>
                        <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 whitespace-nowrap shrink-0">
                          本次变更生效节点
                        </span>
                      </div>
                      <span className="text-[10px] text-orange-700 font-medium whitespace-nowrap">样式树形与现有一致</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* 上级节点：直属一级代理商 (左侧缩进1级，右侧平齐，橙色主题) */}
                  <div className="relative pl-6 sm:pl-8">
                    <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300" />
                    <div className="w-full p-2.5 rounded-lg bg-white border border-gray-200 border-l-4 border-l-orange-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white whitespace-nowrap shrink-0">
                          一级代理商
                        </span>
                        <span className="font-bold text-gray-800">{parentName || '直属一级代理商'}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">直属上级节点</span>
                    </div>
                  </div>

                  {/* 如果目标层级是二级代理商：展示现有的二级代理商 + 本次调整的二级代理商 */}
                  {targetRole === 'LEVEL_2' ? (
                    <>
                      {/* 现有二级代理商示例节点 (左侧缩进2级 pl-12 sm:pl-16，右侧平齐，蓝色主题) */}
                      <div className="relative pl-12 sm:pl-16">
                        <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                        <div className="w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-blue-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white whitespace-nowrap shrink-0">
                              二级代理商
                            </span>
                            <span className="font-bold text-gray-800">
                              {accounts.find(a => a.role === 'LEVEL_2' && a.id !== agent.id)?.name || '南山智联餐饮服务商 (现有二级代理)'}
                            </span>
                            <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                              现有同级节点
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">二级长短对齐</span>
                        </div>
                      </div>

                      {/* 本次调整的二级代理商 (保持与现有二级代理商完全一样的左侧长短 pl-12 sm:pl-16 和蓝色主题，右侧平齐) */}
                      <div className="relative pl-12 sm:pl-16">
                        <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                        <div className="w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-blue-500 bg-blue-50/40 ring-1 ring-blue-300 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-xs">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white whitespace-nowrap shrink-0">
                              二级代理商
                            </span>
                            <span className="font-bold text-gray-900">{levelName || agent.name}</span>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 whitespace-nowrap shrink-0">
                              本次变更生效节点
                            </span>
                          </div>
                          <span className="text-[10px] text-blue-700 font-medium whitespace-nowrap">保持现有二级同等树形</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {targetRole === 'INVESTMENT_AGENT' ? (
                        <>
                          {/* 直属二级代理商 (上级) */}
                          <div className="relative pl-12 sm:pl-16">
                            <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                            <div className="w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-blue-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white whitespace-nowrap shrink-0">
                                  二级代理商
                                </span>
                                <span className="font-bold text-gray-800">
                                  {accounts.find(a => a.id === parentId)?.name || '直属二级服务商'}
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-400 whitespace-nowrap">直属上级节点</span>
                            </div>
                          </div>

                          {/* 现有招商代理示例节点 (左侧缩进3级 pl-18 sm:pl-24，玫瑰红左边框，右侧平齐) */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-rose-200" />
                            <div className="w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-rose-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white whitespace-nowrap shrink-0">
                                  招商代理
                                </span>
                                <span className="font-bold text-gray-800">
                                  {accounts.find(a => a.role === 'INVESTMENT_AGENT' && a.id !== agent.id)?.name || '陈智勇 (现有招商代理)'}
                                </span>
                                <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                                  现有同级节点
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">招商长短对齐</span>
                            </div>
                          </div>

                          {/* 本次变更的招商代理节点 (保持与现有招商代理完全一样的左侧长短 pl-18 sm:pl-24 和玫瑰红主题，右侧平齐) */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-rose-200" />
                            <div className="w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-rose-500 bg-rose-50/40 ring-1 ring-rose-300 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-xs">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white whitespace-nowrap shrink-0">
                                  招商代理
                                </span>
                                <span className="font-bold text-gray-900">{levelName || agent.name}</span>
                                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 whitespace-nowrap shrink-0">
                                  本次变更生效节点
                                </span>
                              </div>
                              <span className="text-[10px] text-rose-700 font-medium whitespace-nowrap">保持现有三级同等树形</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* 直属二级代理商 (上级) */}
                          <div className="relative pl-12 sm:pl-16">
                            <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                            <div className="w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-blue-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white whitespace-nowrap shrink-0">
                                  二级代理商
                                </span>
                                <span className="font-bold text-gray-800">
                                  {accounts.find(a => a.id === parentId)?.name || '直属二级服务商'}
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-400 whitespace-nowrap">直属上级节点</span>
                            </div>
                          </div>

                          {/* 现有渠道伙伴示例节点 (左侧缩进3级 pl-18 sm:pl-24，紫色左边框，右侧平齐) */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-purple-200" />
                            <div className="w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-purple-500 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-2xs">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white whitespace-nowrap shrink-0">
                                  渠道伙伴
                                </span>
                                <span className="font-bold text-gray-800">
                                  {accounts.find(a => a.role === 'PARTNER' && a.id !== agent.id)?.name || '林联盟 (现有渠道伙伴)'}
                                </span>
                                <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                                  现有同级节点
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">伙伴长短对齐</span>
                            </div>
                          </div>

                          {/* 本次变更的渠道伙伴节点 (保持与现有渠道伙伴完全一样的左侧长短 pl-18 sm:pl-24 和紫色主题，右侧平齐) */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-purple-200" />
                            <div className="w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-purple-500 bg-purple-50/40 ring-1 ring-purple-300 text-xs flex items-center justify-between flex-wrap gap-1.5 shadow-xs">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white whitespace-nowrap shrink-0">
                                  渠道伙伴
                                </span>
                                <span className="font-bold text-gray-900">{levelName || agent.name}</span>
                                <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 whitespace-nowrap shrink-0">
                                  本次变更生效节点
                                </span>
                              </div>
                              <span className="text-[10px] text-purple-700 font-medium whitespace-nowrap">保持现有三级同等树形</span>
                            </div>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Level Name Display */}
          <div>
            <label className="block text-gray-700 font-semibold mb-1">
              层级显示名称
            </label>
            <input
              type="text"
              value={levelName}
              onChange={e => setLevelName(e.target.value)}
              required
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-hidden"
              placeholder="如: 一级代理 (城市代理商)"
            />
          </div>

          {/* Cascading Region Selection: 省/市/区/街道 (Matching AddAgentModal) */}
          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/50 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-500" />
                <span>授权业务区域 (省/市/区/街道与商圈)</span>
              </label>
              <button
                type="button"
                onClick={() => setIsCustomEdit(!isCustomEdit)}
                className="text-[11px] text-gray-700 hover:text-black font-medium flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{isCustomEdit ? '切换为省市区级联选择' : '切换为手动自定义'}</span>
              </button>
            </div>

            {!isCustomEdit ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {/* 1. Province */}
                  <div>
                    <label className="block text-[11px] text-gray-500 mb-1">省份 / 直辖市</label>
                    <select
                      value={selectedProvince}
                      onChange={e => handleProvinceChange(e.target.value)}
                      className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden cursor-pointer truncate"
                    >
                      {CHINA_PROVINCES.map(p => (
                        <option key={p.name} value={p.name}>
                          {p.isMunicipality ? `[直辖市] ${p.name}` : p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. City */}
                  <div>
                    <label className="block text-[11px] text-gray-500 mb-1">城市 / 市辖区</label>
                    <select
                      value={selectedCity}
                      onChange={e => handleCityChange(e.target.value)}
                      className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden cursor-pointer truncate"
                    >
                      <option value="不选">不选</option>
                      {availableCities.map(c => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 3. District */}
                  <div>
                    <label className="block text-[11px] text-gray-500 mb-1">区 / 县</label>
                    <select
                      value={selectedDistrict}
                      onChange={e => handleDistrictChange(e.target.value)}
                      disabled={selectedCity === '不选'}
                      className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 truncate"
                    >
                      <option value="不选">不选</option>
                      {availableDistricts.map(d => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Street / Business District */}
                  <div>
                    <label className="block text-[11px] text-gray-500 mb-1">街道 / 商圈</label>
                    <select
                      value={selectedStreetCircle}
                      onChange={e => handleStreetCircleChange(e.target.value)}
                      disabled={selectedCity === '不选' || selectedDistrict === '不选'}
                      className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 truncate"
                    >
                      <option value="不选">不选</option>
                      {availableStreetCircles.map(s => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Custom Street/Circle input when selected */}
                {selectedStreetCircle === '其他自定义街道/商圈' && (
                  <div className="pt-1">
                    <input
                      type="text"
                      placeholder="请输入具体的街道或商圈名称 (例如: 科技园中区 / 万象天地商圈)"
                      value={customStreetCircle}
                      onChange={e => setCustomStreetCircle(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden"
                    />
                  </div>
                )}

                {/* Selected Preview Badge */}
                <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 text-xs">
                  <span className="text-gray-700">
                    当前选定授权业务区域：<strong className="text-gray-900 font-bold">{region}</strong>
                  </span>
                  <span className="text-[11px] text-gray-400 hidden sm:inline">
                    支持全国精细化到省市区及街道商圈
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <input
                  type="text"
                  value={region}
                  onChange={e => setRegion(e.target.value)}
                  placeholder="例如: 广东省·深圳市·南山区·粤海街道/高新科技园商圈"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-hidden"
                />
              </div>
            )}
          </div>

          {/* 代理政策与权益配置 (合作费用/保证金/产品配货/年度达标福利/合作权益/推荐奖励) */}
          <div className="pt-1">
            <AgentPolicyEditor
              role={targetRole}
              region={region}
              policy={policy}
              defaultExpanded={true}
              onChange={updated => setPolicy(updated)}
            />
          </div>

          {/* Adjustment Reason & Preset Tags */}
          <div className="space-y-1.5">
            <label className="block text-gray-700 font-semibold">
              调整原因及内部说明
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-slate-800 focus:border-slate-800 outline-hidden resize-none"
              placeholder="请输入层级调整的原因说明..."
            />
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[10px] text-gray-400">快捷标签:</span>
              {reasonPresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded text-[10px] transition-colors cursor-pointer"
                >
                  {preset.slice(0, 12)}...
                </button>
              ))}
            </div>
          </div>

          {/* Impact Analysis Warning */}
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 text-[11px] space-y-1">
            <div className="font-bold flex items-center gap-1 text-gray-900">
              <AlertCircle className="w-3.5 h-3.5 text-gray-600 shrink-0" />
              <span>层级调整规则与平台影响提示</span>
            </div>
            <ul className="list-disc pl-4 space-y-0.5 text-gray-600 text-[10px]">
              <li>
                <strong>升为一级代理商</strong>：脱离原上级，受总部直管；名下所有已签约门店与下级合伙人完整平移保留。
              </li>
              <li>
                <strong>降级或转为二级/普通代理</strong>：将纳入指定的新上级机构管理体系，名下门店分润扣点将自动衔接新上级链路。
              </li>
              <li>
                变更生效后，此项操作将记录至平台风控审计中心，该代理商登录端与权限树将同步即时刷新。
              </li>
            </ul>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white hover:bg-gray-100 text-gray-700 font-medium rounded-lg border border-gray-300 transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 sm:px-6 py-1.5 sm:py-2 bg-slate-900 hover:bg-black text-white font-bold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? '保存生效中...' : '确认变更层级'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
