import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole, UserAccount, PermissionKey, AgentPolicyConfig, DataPermissionScope, DATA_PERMISSION_SCOPES } from '../../types';
import { CHINA_PROVINCES } from '../../data/chinaRegions';
import { AgentPolicyEditor } from '../common/AgentPolicyEditor';
import { getDefaultAgentPolicy } from '../../data/agentPolicyData';
import {
  ROLE_DEFAULT_PERMISSIONS,
  generatePCodeId,
  formatRoleBadge,
  formatAgentId,
  calculateExpiryDate,
  getTodayDateStr
} from '../../utils/permissionUtils';
import {
  X,
  UserPlus,
  Building,
  CreditCard,
  CheckCircle2,
  Lock,
  RefreshCw,
  ChevronRight,
  ChevronDown,
  MapPin,
  Speaker,
  ShieldCheck,
  Hash,
  GitBranch,
  Calendar,
  Clock
} from 'lucide-react';

// Generate guaranteed unique Agent ID in P+5-digit format (e.g. P10789)
export const generateUniqueAgentId = (_targetRole: UserRole, existingAccounts: UserAccount[]): string => {
  return generatePCodeId(existingAccounts.map(a => a.id));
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

interface AddAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetParent?: UserAccount;
}

export const AddAgentModal: React.FC<AddAgentModalProps> = ({
  isOpen,
  onClose,
  presetParent
}) => {
  const { currentUser, accounts, addAccount, addUnifiedAudit, viewMode, getAgentPolicyDefault } = useApp();
  const isMobile = viewMode === 'MOBILE';
  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Allowed roles for creating sub-accounts (逐步递减权限):
  // 平台: 一级代理商 / 二级代理商 / 招商代理 / 合作伙伴 / (终端门店)
  // 一级代理商: 二级代理商 / 招商代理 / 合作伙伴 / (终端门店)
  // 二级代理商: 招商代理 / 合作伙伴 / (终端门店)
  // 招商代理: 合作伙伴 / (终端门店)
  // 合作伙伴: 只能开设终端门店
  const getAllowedRoles = (): UserRole[] => {
    if (isHQ) {
      if (presetParent) {
        if (presetParent.role === 'HEADQUARTERS') {
          return ['LEVEL_1', 'LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'];
        }
        if (presetParent.role === 'LEVEL_1') {
          return ['LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'];
        }
        if (presetParent.role === 'LEVEL_2') {
          return ['INVESTMENT_AGENT', 'PARTNER'];
        }
        if (presetParent.role === 'INVESTMENT_AGENT') {
          return ['PARTNER'];
        }
        return [];
      }
      return ['LEVEL_1', 'LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'];
    }
    if (currentUser.role === 'LEVEL_1') {
      return ['LEVEL_2', 'INVESTMENT_AGENT', 'PARTNER'];
    }
    if (currentUser.role === 'LEVEL_2') {
      return ['INVESTMENT_AGENT', 'PARTNER'];
    }
    if (currentUser.role === 'INVESTMENT_AGENT') {
      return ['PARTNER'];
    }
    return [];
  };

  const allowedRoles = getAllowedRoles();

  // 2-step Wizard:
  // Step 1: 代理主体与层级 (numbers removed from text)
  // Step 2: 登录账号与权限 (numbers removed from text)
  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [errorMessage, setErrorMessage] = useState('');
  const formContentRef = useRef<HTMLFormElement>(null);
  const prevIsOpenRef = useRef(false);

  const [role, setRole] = useState<UserRole>('LEVEL_2');
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [durationPreset, setDurationPreset] = useState<'1年' | '2年' | '3年' | '5年' | '长期' | 'CUSTOM'>('1年');
  const [customExpiryDate, setCustomExpiryDate] = useState(() => calculateExpiryDate(1));
  const [agencyDuration, setAgencyDuration] = useState(() => `1年 (至 ${calculateExpiryDate(1)})`);
  const [dataScope, setDataScope] = useState<DataPermissionScope>('全部');
  const [agentUniqueId, setAgentUniqueId] = useState('');

  // Scroll to top when activeStep changes
  useEffect(() => {
    if (formContentRef.current) {
      formContentRef.current.scrollTop = 0;
    }
  }, [activeStep]);

  // Auto-generate unique ID and reset form ONLY on fresh open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setActiveStep(1);
      setErrorMessage('');
      setName('');
      setContactName('');
      setPhone('');
      setDurationPreset('1年');
      const defaultExp = calculateExpiryDate(1);
      setCustomExpiryDate(defaultExp);
      setAgencyDuration(`1年 (至 ${defaultExp})`);
      setDataScope('全部');
      setUsername('');
      setPassword('Pjl#888888');
      const freshAllowed = getAllowedRoles();
      setAgentUniqueId(generateUniqueAgentId(role, accounts));
      if (isHQ) {
        // 总部权限：归属上级服务商默认是从哪一级添加就归属哪一级
        if (presetParent) {
          setParentId(presetParent.id);
          // 预设默认建议角色（总部仍可自由切换受限层级）
          if (presetParent.role === 'HEADQUARTERS') {
            setRole('LEVEL_1');
          } else if (presetParent.role === 'LEVEL_1') {
            setRole('LEVEL_2');
          } else if (presetParent.role === 'LEVEL_2') {
            setRole('INVESTMENT_AGENT');
          } else {
            setRole('PARTNER');
          }
        } else {
          setParentId('usr_hq_admin');
          setRole('LEVEL_1');
        }
      } else {
        // 非总部代理商角色：开设下级层级权限逐步递减
        const defaultRole = freshAllowed[0] || 'LEVEL_2';
        setRole(defaultRole);
        setParentId(currentUser.id);
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, presetParent, currentUser.id, currentUser.role, accounts]);

  // Nationwide cascade region selection
  // Requirement 1: 城市/区县/街道或商圈 顶部有个选择的值“不选”
  const [selectedProvince, setSelectedProvince] = useState('广东省');
  const [selectedCity, setSelectedCity] = useState('深圳市');
  const [selectedDistrict, setSelectedDistrict] = useState('南山区');
  const [selectedStreetCircle, setSelectedStreetCircle] = useState('不选');
  const [customStreetCircle, setCustomStreetCircle] = useState('');
  const [isCustomEdit, setIsCustomEdit] = useState(false);
  const [region, setRegion] = useState('广东省·深圳市·南山区');

  const [parentId, setParentId] = useState(
    presetParent ? presetParent.id : currentUser.role === 'HEADQUARTERS' ? 'usr_hq_admin' : currentUser.id
  );

  // Auth & Credentials (Step 2)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('Pjl#888888');
  const [operatorRoleName, setOperatorRoleName] = useState('服务商负责人');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // 保证金默认值
  const [depositAmount, setDepositAmount] = useState<number>(30000);

  // 代理政策详细配置 (合作费用/保证金/产品配货/年度达标福利/合作权益/推荐奖励)
  const [policy, setPolicy] = useState<AgentPolicyConfig>(() =>
    getAgentPolicyDefault
      ? getAgentPolicyDefault('LEVEL_2', '广东省·深圳市·南山区', 'PAID')
      : getDefaultAgentPolicy('LEVEL_2', '广东省·深圳市·南山区', 'PAID')
  );

  // Sync policy when modal opens with fresh defaults from System Settings
  useEffect(() => {
    if (isOpen && getAgentPolicyDefault) {
      const freshPol = getAgentPolicyDefault(role, region, policy.cooperationFeeStatus || 'PAID');
      setPolicy(freshPol);
      setDepositAmount(freshPol.depositAmount);
    }
  }, [isOpen]);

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

  const currentProvinceData = CHINA_PROVINCES.find(p => p.name === selectedProvince) || CHINA_PROVINCES[4]; // default 广东省
  const availableCities = currentProvinceData.cities;
  const currentCityData = availableCities.find(c => c.name === selectedCity) || availableCities[0];
  const availableDistricts = selectedCity === '不选' ? [] : (currentCityData?.districts || []);
  const availableStreetCircles = (selectedCity === '不选' || selectedDistrict === '不选')
    ? []
    : getStreetAndCircles(selectedCity, selectedDistrict);

  const handleProvinceChange = (newProvName: string) => {
    setSelectedProvince(newProvName);
    const prov = CHINA_PROVINCES.find(p => p.name === newProvName);
    if (prov && prov.cities.length > 0) {
      const firstCity = prov.cities[0];
      setSelectedCity(firstCity.name);
      setSelectedDistrict(firstCity.districts[0] || '不选');
      setSelectedStreetCircle('不选');
      setCustomStreetCircle('');
    } else {
      setSelectedCity('不选');
      setSelectedDistrict('不选');
      setSelectedStreetCircle('不选');
      setCustomStreetCircle('');
    }
  };

  const handleCityChange = (newCityName: string) => {
    setSelectedCity(newCityName);
    if (newCityName === '不选') {
      setSelectedDistrict('不选');
      setSelectedStreetCircle('不选');
      setCustomStreetCircle('');
      return;
    }
    const city = availableCities.find(c => c.name === newCityName);
    if (city && city.districts.length > 0) {
      setSelectedDistrict(city.districts[0]);
    } else {
      setSelectedDistrict('不选');
    }
    setSelectedStreetCircle('不选');
    setCustomStreetCircle('');
  };

  const handleDistrictChange = (newDistrictName: string) => {
    setSelectedDistrict(newDistrictName);
    setSelectedStreetCircle('不选');
    setCustomStreetCircle('');
  };

  const handleStreetCircleChange = (newVal: string) => {
    setSelectedStreetCircle(newVal);
    if (newVal !== '其他自定义街道/商圈') {
      setCustomStreetCircle('');
    }
  };

  useEffect(() => {
    const defaults = ROLE_DEFAULT_PERMISSIONS[role] || [];
    setSelectedPermissions(defaults);
    if (role === 'LEVEL_1') {
      setOperatorRoleName('一级代理主要负责人');
    } else if (role === 'LEVEL_2') {
      setOperatorRoleName('二级代理主要负责人');
    } else if (role === 'INVESTMENT_AGENT') {
      setOperatorRoleName('普通代理拓店负责人');
    } else if (role === 'PARTNER') {
      setOperatorRoleName('个人创业者 (BD)');
    }
  }, [role]);

  if (!isOpen) return null;

  const handleRoleChange = (newRole: UserRole) => {
    if (!allowedRoles.includes(newRole)) {
      return; // 切换到其他代理商角色以后，开设下级层级权限逐步递减（做限制）
    }
    setRole(newRole);
    const nextPolicy = getAgentPolicyDefault
      ? getAgentPolicyDefault(newRole, region, policy.cooperationFeeStatus)
      : getDefaultAgentPolicy(newRole, region, policy.cooperationFeeStatus);
    setPolicy(nextPolicy);
    setDepositAmount(nextPolicy.depositAmount);

    if (isHQ) {
      if (presetParent) {
        // 如果是从某一层级卡片上点击开设下级（如二级代理商）：
        // 当新角色为普通代理或个人创业者时，必须直接隶属该二级代理商！
        if (presetParent.role === 'LEVEL_2' && (newRole === 'INVESTMENT_AGENT' || newRole === 'PARTNER')) {
          setParentId(presetParent.id);
        } else if (presetParent.role === 'LEVEL_1' && (newRole === 'LEVEL_2' || newRole === 'INVESTMENT_AGENT' || newRole === 'PARTNER')) {
          setParentId(presetParent.id);
        } else {
          setParentId(presetParent.id);
        }
      } else {
        // 未指定预设上级（如点击顶部快捷开设下级）：
        const currentParent = accounts.find(a => a.id === parentId);
        // 若当前选定的上级是二级代理，且新开设为普通代理或个人创业者，继续保留该二级代理为直属上级！
        if (currentParent && currentParent.role === 'LEVEL_2' && (newRole === 'INVESTMENT_AGENT' || newRole === 'PARTNER')) {
          // 保持当前选定的二级代理商不变
        } else if (newRole === 'INVESTMENT_AGENT' || newRole === 'PARTNER') {
          // 普通代理/个人创业者默认直接隶属于二级代理商
          const firstL2 = accounts.find(a => a.role === 'LEVEL_2' && a.accountType !== 'SUB_OPERATOR');
          setParentId(firstL2 ? firstL2.id : 'usr_hq_admin');
        } else if (newRole === 'LEVEL_2') {
          const firstL1 = accounts.find(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR');
          setParentId(firstL1 ? firstL1.id : 'usr_hq_admin');
        } else {
          setParentId('usr_hq_admin');
        }
      }
    } else {
      // 非总部代理商角色（如二级代理视角）：开设下级一律直接隶属当前二级代理商
      setParentId(currentUser.id);
    }
  };

  const getLevelName = (r: UserRole): string => {
    switch (r) {
      case 'LEVEL_1':
        return '一级代理 (城市代理商)';
      case 'LEVEL_2':
        return '二级代理 (区域代理商)';
      case 'INVESTMENT_AGENT':
        return '普通代理 (专业拓店合伙人)';
      case 'PARTNER':
        return '个人创业者 (BD)';
      default:
        return '代理商';
    }
  };

  const handleGeneratePassword = () => {
    const newPass = `Pjl#${Math.floor(100000 + Math.random() * 900000)}`;
    setPassword(newPass);
  };

  const handleSelectDurationPreset = (preset: '1年' | '2年' | '3年' | '5年' | '长期' | 'CUSTOM') => {
    setDurationPreset(preset);
    if (preset === '1年') {
      const exp = calculateExpiryDate(1);
      setCustomExpiryDate(exp);
      setAgencyDuration(`1年 (至 ${exp})`);
    } else if (preset === '2年') {
      const exp = calculateExpiryDate(2);
      setCustomExpiryDate(exp);
      setAgencyDuration(`2年 (至 ${exp})`);
    } else if (preset === '3年') {
      const exp = calculateExpiryDate(3);
      setCustomExpiryDate(exp);
      setAgencyDuration(`3年 (至 ${exp})`);
    } else if (preset === '5年') {
      const exp = calculateExpiryDate(5);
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

  // 第一步检查并切换到第二步（绝不在此关闭弹窗或创建账号）
  const handleNextStep = () => {
    if (!name.trim()) {
      setErrorMessage('请填写代理商名称 / 合作主体全称');
      return;
    }
    if (!contactName.trim()) {
      setErrorMessage('请填写负责人姓名');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('请填写负责人联系手机号');
      return;
    }
    if (!username.trim() && phone.trim()) {
      setUsername(`pjl_${phone.trim().slice(-4)}`);
    }
    setErrorMessage('');
    setActiveStep(2);
  };

  // 第二步最终确认并创建账号（必须完成第2步才算添加完成）
  const handleFinalSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    // 强制防误触：必须处于第2步才能创建，若在第1步则切换至第2步
    if (activeStep !== 2) {
      handleNextStep();
      return;
    }

    if (!name.trim()) {
      setActiveStep(1);
      setErrorMessage('请先填写第一步的代理商名称 / 合作主体全称');
      return;
    }
    if (!contactName.trim()) {
      setActiveStep(1);
      setErrorMessage('请先填写第一步的负责人姓名');
      return;
    }
    if (!phone.trim()) {
      setActiveStep(1);
      setErrorMessage('请先填写第一步的负责人联系手机号');
      return;
    }
    if (!username.trim()) {
      setErrorMessage('请填写第二步的登录账号(用户名/手机号)');
      return;
    }
    if (!password.trim()) {
      setErrorMessage('请设置第二步的初始登录密码');
      return;
    }

    // 确定直属上级ID与名称：
    // 用户需求 2：选择“二级代理”身份开设下级（普通代理/个人创业者），加入的层级必须直接隶属“二级代理商”！
    let finalParentId: string = parentId;
    if (!isHQ) {
      // 当前视角为二级代理等非总部身份，强制直接隶属于当前代理商
      finalParentId = currentUser.id;
    } else {
      if (presetParent) {
        finalParentId = presetParent.id;
      } else if (!finalParentId) {
        if (role === 'INVESTMENT_AGENT' || role === 'PARTNER') {
          const l2Agent = accounts.find(a => a.role === 'LEVEL_2' && a.accountType !== 'SUB_OPERATOR');
          finalParentId = l2Agent ? l2Agent.id : 'usr_hq_admin';
        } else {
          finalParentId = 'usr_hq_admin';
        }
      }
    }
    const parentAcc = accounts.find(a => a.id === finalParentId);
    const finalParentName = parentAcc
      ? parentAcc.name
      : (finalParentId === 'usr_hq_admin' ? '拼就乐平台总部' : '拼就乐平台总部');

    const newAgentId = agentUniqueId || generateUniqueAgentId(role, accounts);

    const newAccount: UserAccount = {
      id: newAgentId,
      name,
      contactName: contactName.trim(),
      role,
      levelName: getLevelName(role),
      region,
      phone,
      username: username.trim(),
      password: password.trim(),
      permissions: selectedPermissions,
      accountType: 'MAIN_AGENT',
      operatorRoleName: operatorRoleName.trim() || (role === 'INVESTMENT_AGENT' ? '招商拓店专员' : role === 'PARTNER' ? '渠道合作专员' : '服务商负责人'),
      parentId: finalParentId,
      parentName: finalParentName,
      balance: 0,
      frozenBalance: 0,
      totalIncome: 0,
      monthGMV: 0,
      storeCount: 0,
      deviceCount: 0,
      depositAmount: policy.depositAmount,
      agentPolicy: policy,
      commissionRate: role === 'LEVEL_1' ? 0.018 : role === 'LEVEL_2' ? 0.006 : role === 'INVESTMENT_AGENT' ? 0.004 : 0.003,
      serviceFeeShareRate: 0.50,
      status: 'pending_audit',
      dataScope: dataScope,
      joinDate: new Date().toISOString().split('T')[0],
      agencyDuration: agencyDuration.trim() || '1年',
      yinshengStatus: 'AUDITING',
    };

    addAccount(newAccount);

    addUnifiedAudit({
      category: 'AGENT_AUDIT',
      title: `${name} 代理商入驻准入申报`,
      targetId: newAgentId,
      targetName: name,
      targetDetail: `申请级别: ${getLevelName(role)} | 拟开拓区域: ${region} | 负责人: ${contactName.trim()} (${phone})`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: '新开设下级代理 · 待风控审核',
      dataPayload: {
        agentCode: formatAgentId(newAgentId),
        role,
        levelName: getLevelName(role),
        agencyDuration: agencyDuration.trim() || '1年',
        mercName: name,
        contactName: contactName.trim(),
        legalPerson: contactName.trim(),
        phone,
        region,
        parentId: finalParentId,
        parentName: finalParentName,
        parentCode: formatAgentId(finalParentId),
        username: username.trim(),
        initialPassword: password.trim(),
        operatorRoleName: newAccount.operatorRoleName,
        dataScope,
        cooperationFee: policy.cooperationFee,
        cooperationFeeStatus: policy.cooperationFeeStatus,
        depositAmount: policy.depositAmount,
        depositStatus: policy.depositStatus,
        productAllocationDesc: policy.productAllocation?.desc || '标准配货方案',
        deviceCount: policy.productAllocation?.deviceCount || 100,
        annualTargetBenefit: policy.annualTargetBenefit,
        cooperationRights: policy.cooperationRights,
      },
    });

    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-center ${
        isMobile
          ? 'items-end p-0 mobile-bottom-sheet-overlay'
          : 'items-center p-2 sm:p-4'
      }`}
    >
      <div
        className={`bg-white shadow-2xl border border-gray-200 relative animate-in fade-in duration-200 flex flex-col ${
          isMobile
            ? 'w-full max-w-full h-[95%] max-h-[95%] p-3.5 rounded-t-3xl rounded-b-none text-xs'
            : 'max-w-2xl w-full p-5 sm:p-6 max-h-[92vh] rounded-2xl zoom-in-95'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 shrink-0 gap-2">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="p-2 sm:p-2.5 bg-gray-100 text-gray-800 rounded-xl shrink-0 border border-gray-200 mt-0.5">
              <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className={isMobile ? 'flex flex-col items-start gap-1' : 'flex items-center gap-2 flex-wrap'}>
                <h3 className="font-bold text-gray-900 text-sm sm:text-base whitespace-nowrap">开设下级代理 / 招商合伙人</h3>
                <span className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                  activeStep === 1
                    ? 'bg-orange-50 text-orange-700 border-orange-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {activeStep === 1 ? '第 1 步/共 2 步：代理主体与层级' : '第 2 步/共 2 步：登录账号与权限'}
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                必须依次完整完成两步：先填写主体层级，再配置登录账号与权限
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Step Indicator - Step 1 and Step 2 only, no redundant numbers in text */}
        <div className="flex items-center justify-between px-4 mb-3 shrink-0">
          <div
            onClick={() => {
              setErrorMessage('');
              setActiveStep(1);
            }}
            className={`flex items-center gap-2 cursor-pointer transition-colors ${
              activeStep === 1 ? 'text-gray-900 font-bold' : 'text-gray-400 font-medium'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                activeStep === 1 ? 'bg-slate-900 text-white font-bold' : 'bg-gray-100 text-gray-500'
              }`}
            >
              1
            </span>
            <span className="text-xs">代理主体与层级</span>
          </div>

          <div className="flex-1 h-px bg-gray-200 mx-4" />

          <div
            onClick={() => {
              if (!name.trim() || !contactName.trim() || !phone.trim()) {
                setErrorMessage('请先完整填写第一步的代理主体、负责人姓名与联系手机号');
                return;
              }
              if (!username.trim() && phone.trim()) {
                setUsername(`pjl_${phone.trim().slice(-4)}`);
              }
              setErrorMessage('');
              setActiveStep(2);
            }}
            className={`flex items-center gap-2 cursor-pointer transition-colors ${
              activeStep === 2 ? 'text-gray-900 font-bold' : 'text-gray-400 font-medium'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                activeStep === 2 ? 'bg-slate-900 text-white font-bold' : 'bg-gray-100 text-gray-500'
              }`}
            >
              2
            </span>
            <span className="text-xs">登录账号与权限</span>
          </div>
        </div>

        {/* Inline Error Banner */}
        {errorMessage && (
          <div className="mx-4 mb-3 px-3 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center justify-between shrink-0 animate-in fade-in">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
              <span className="font-medium">{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="text-red-500 hover:text-red-700 text-xs ml-2 cursor-pointer font-bold px-1"
            >
              ×
            </button>
          </div>
        )}

        {/* Modal Form Content */}
        <form
          ref={formContentRef}
          onSubmit={e => {
            e.preventDefault();
            if (activeStep === 1) {
              handleNextStep();
            } else {
              handleFinalSubmit();
            }
          }}
          className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs"
        >
          {/* STEP 1: Basic Info & Hierarchy Role */}
          {activeStep === 1 && (
            <div className="space-y-4">
              {/* Role selection buttons */}
              <div>
                <div className={isMobile ? 'flex flex-col items-start gap-1.5 mb-2' : 'flex items-center justify-between mb-2'}>
                  <label className="block text-gray-700 font-bold text-xs">
                    选择所要开设的代理商层级类型 <span className="text-red-500">*</span>
                  </label>
                  {!isHQ && (
                    <span className="text-[10px] text-orange-600 font-semibold bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                      当前为[{currentUser.levelName}]，开设下级权限递减为：{allowedRoles.map(r => formatRoleBadge(r).text).join(' / ')}
                    </span>
                  )}
                  {isHQ && (
                    <span className="text-[10px] text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      拼就乐总部特权：可开设 {allowedRoles.map(r => formatRoleBadge(r).text).join(' / ')}
                    </span>
                  )}
                </div>
                <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'}`}>
                  {/* 一级城市代理商 */}
                  <button
                    type="button"
                    onClick={() => handleRoleChange('LEVEL_1')}
                    disabled={!allowedRoles.includes('LEVEL_1')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      !allowedRoles.includes('LEVEL_1')
                        ? 'opacity-40 bg-gray-100 border-gray-200 cursor-not-allowed text-gray-400'
                        : role === 'LEVEL_1'
                        ? 'border-orange-500 border-l-4 border-l-orange-500 bg-orange-50/60 ring-2 ring-orange-400 shadow-xs cursor-pointer'
                        : 'bg-white hover:bg-gray-50 border-gray-200 border-l-4 border-l-orange-400 text-gray-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 whitespace-nowrap ${!allowedRoles.includes('LEVEL_1') ? 'bg-gray-300 text-gray-600' : 'bg-orange-600 text-white'}`}>一级</span>
                        <div className="text-xs font-bold text-gray-900 whitespace-nowrap">城市代理商</div>
                        {isMobile && <span className="text-[10px] text-gray-500 truncate ml-1">· 地级市独家 · 可向下招商</span>}
                      </div>
                      {!allowedRoles.includes('LEVEL_1') ? (
                        <span className="text-[9px] text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">受限</span>
                      ) : (
                        <span className="text-[9px] text-orange-700 bg-orange-100 px-1.5 py-0.5 rounded font-bold shrink-0 whitespace-nowrap">可开设</span>
                      )}
                    </div>
                    {!isMobile && <div className="text-[10px] mt-1 text-gray-500">地级市独家 · 可向下招商</div>}
                  </button>

                  {/* 二级区域代理商 */}
                  <button
                    type="button"
                    onClick={() => handleRoleChange('LEVEL_2')}
                    disabled={!allowedRoles.includes('LEVEL_2')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      !allowedRoles.includes('LEVEL_2')
                        ? 'opacity-40 bg-gray-100 border-gray-200 cursor-not-allowed text-gray-400'
                        : role === 'LEVEL_2'
                        ? 'border-blue-500 border-l-4 border-l-blue-500 bg-blue-50/60 ring-2 ring-blue-400 shadow-xs cursor-pointer'
                        : 'bg-white hover:bg-gray-50 border-gray-200 border-l-4 border-l-blue-400 text-gray-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 whitespace-nowrap ${!allowedRoles.includes('LEVEL_2') ? 'bg-gray-300 text-gray-600' : 'bg-blue-600 text-white'}`}>二级</span>
                        <div className="text-xs font-bold text-gray-900 whitespace-nowrap">区域代理商</div>
                        {isMobile && <span className="text-[10px] text-gray-500 truncate ml-1">· 区县级运营 · 硬件维护拓店</span>}
                      </div>
                      {allowedRoles.includes('LEVEL_2') ? (
                        <span className="text-[9px] text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded font-bold shrink-0 whitespace-nowrap">可开设</span>
                      ) : (
                        <span className="text-[9px] text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">受限</span>
                      )}
                    </div>
                    {!isMobile && <div className="text-[10px] mt-1 text-gray-500">区县级运营 · 硬件维护拓店</div>}
                  </button>

                  {/* 普通代理 (专业拓店合伙人) */}
                  <button
                    type="button"
                    onClick={() => handleRoleChange('INVESTMENT_AGENT')}
                    disabled={!allowedRoles.includes('INVESTMENT_AGENT')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      !allowedRoles.includes('INVESTMENT_AGENT')
                        ? 'opacity-40 bg-gray-100 border-gray-200 cursor-not-allowed text-gray-400'
                        : role === 'INVESTMENT_AGENT'
                        ? 'border-rose-500 border-l-4 border-l-rose-500 bg-rose-50/60 ring-2 ring-rose-400 shadow-xs cursor-pointer'
                        : 'bg-white hover:bg-gray-50 border-gray-200 border-l-4 border-l-rose-400 text-gray-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 whitespace-nowrap ${!allowedRoles.includes('INVESTMENT_AGENT') ? 'bg-gray-300 text-gray-600' : 'bg-rose-600 text-white'}`}>普通</span>
                        <div className="text-xs font-bold text-gray-900 whitespace-nowrap">普通代理</div>
                        {isMobile && <span className="text-[10px] text-gray-500 truncate ml-1">· 专业拓店合伙人 · 流水提成</span>}
                      </div>
                      {allowedRoles.includes('INVESTMENT_AGENT') ? (
                        <span className="text-[9px] text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded font-bold shrink-0 whitespace-nowrap">可开设</span>
                      ) : (
                        <span className="text-[9px] text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">受限</span>
                      )}
                    </div>
                    {!isMobile && <div className="text-[10px] mt-1 text-gray-500">专业拓店合伙人 · 流水提成</div>}
                  </button>

                  {/* 个人创业者 (BD) */}
                  <button
                    type="button"
                    onClick={() => handleRoleChange('PARTNER')}
                    disabled={!allowedRoles.includes('PARTNER')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      !allowedRoles.includes('PARTNER')
                        ? 'opacity-40 bg-gray-100 border-gray-200 cursor-not-allowed text-gray-400'
                        : role === 'PARTNER'
                        ? 'border-purple-500 border-l-4 border-l-purple-500 bg-purple-50/60 ring-2 ring-purple-400 shadow-xs cursor-pointer'
                        : 'bg-white hover:bg-gray-50 border-gray-200 border-l-4 border-l-purple-400 text-gray-700 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 whitespace-nowrap ${!allowedRoles.includes('PARTNER') ? 'bg-gray-300 text-gray-600' : 'bg-purple-600 text-white'}`}>创客</span>
                        <div className="text-xs font-bold text-gray-900 whitespace-nowrap">个人创业者 (BD)</div>
                        {isMobile && <span className="text-[10px] text-gray-500 truncate ml-1">· 个人创业者(BD) · 持续分润</span>}
                      </div>
                      {allowedRoles.includes('PARTNER') ? (
                        <span className="text-[9px] text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded font-bold shrink-0 whitespace-nowrap">可开设</span>
                      ) : (
                        <span className="text-[9px] text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">受限</span>
                      )}
                    </div>
                    {!isMobile && <div className="text-[10px] mt-1 text-gray-500">个人创业者(BD) · 持续分润</div>}
                  </button>
                </div>
              </div>

              {/* 代理期限 (默认为一年时长，支持快捷选项及自定义选择具体年月日到期时间) */}
              <div className="bg-orange-50/60 p-3.5 rounded-xl border border-orange-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-gray-900 flex items-center gap-1.5 text-xs flex-wrap">
                    <Calendar className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>代理期限 (合约合作周期)</span>
                    <span className="text-[10px] text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full font-bold border border-orange-200 whitespace-nowrap">
                      默认一年时长
                    </span>
                  </h4>
                </div>

                {/* 快捷时长按钮 */}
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
                    <span>当前代理有效期：</span>
                    <strong className="text-orange-600 font-bold font-mono">
                      {agencyDuration}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Basic Contact Info */}
              <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-200 space-y-3">
                <h4 className="font-bold text-gray-800 flex items-center gap-1.5 text-xs">
                  <Building className="w-4 h-4 text-gray-600" />
                  代理机构基本资料
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      代理商名称 / 合作主体 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如: 深圳市智享汇餐饮服务有限公司"
                      value={name}
                      onChange={e => {
                        setName(e.target.value);
                        if (!username && phone) setUsername(`pjl_${phone.slice(-4)}`);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleNextStep();
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      负责人姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如: 郑志强"
                      value={contactName}
                      onChange={e => setContactName(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleNextStep();
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      联系电话 / 负责人手机 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="用于接收系统通知与重置密码"
                      value={phone}
                      onChange={e => {
                        setPhone(e.target.value);
                        if (!username) setUsername(`pjl_${e.target.value.slice(-4)}`);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleNextStep();
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Nationwide Province/City/District/Street Cascading Selector */}
                  <div className="md:col-span-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-gray-600 font-semibold flex items-center gap-1 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <span className="truncate">{isMobile ? '直辖代理/负责区域 (省市区/商圈)' : '直辖代理/负责区域 (全国省/市/区/街道与商圈)'}</span>
                        <span className="text-red-500 shrink-0">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsCustomEdit(!isCustomEdit)}
                        className="text-[11px] text-gray-700 font-medium hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        {isCustomEdit ? '切换级联选择' : '自定义微调'}
                      </button>
                    </div>

                    {!isCustomEdit ? (
                      <div className="space-y-2">
                        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'}`}>
                          {/* 1. Province / Municipality */}
                          <div>
                            <label className="block text-[11px] text-gray-500 mb-1">省份 / 直辖市</label>
                            <select
                              value={selectedProvince}
                              onChange={e => handleProvinceChange(e.target.value)}
                              className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none cursor-pointer truncate"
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
                              className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none cursor-pointer truncate"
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
                              className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 truncate"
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
                              className="w-full px-2 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 truncate"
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
                              className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none"
                            />
                          </div>
                        )}

                        {/* Selected Preview Badge */}
                        <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 text-xs">
                          <span className="text-gray-600 truncate">
                            当前选定管辖区域：<strong className="text-gray-900 font-bold">{region}</strong>
                          </span>
                          <span className="text-[11px] text-gray-400 hidden sm:inline shrink-0">
                            支持全国精细化到省市区及商圈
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
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Upper agent binding */}
                  <div className="md:col-span-2">
                    <div className={isMobile ? 'flex flex-col items-start gap-1 mb-1.5' : 'flex items-center justify-between mb-1'}>
                      <label className="block text-gray-600 font-semibold text-xs">
                        归属上级服务商/总代 (隶属上一级) <span className="text-red-500">*</span>
                      </label>
                      {isHQ && presetParent && (
                        <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                          默认归属开设层级: {presetParent.name}
                        </span>
                      )}
                    </div>

                    {!isHQ ? (
                      <div className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 shadow-2xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-gray-900">[{currentUser.levelName}] {currentUser.name}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200 whitespace-nowrap">
                            当前直属上级 (自动归属)
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">代理商编号: {formatAgentId(currentUser.id)}</span>
                      </div>
                    ) : (
                      <select
                        value={parentId}
                        onChange={e => setParentId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none cursor-pointer"
                      >
                        {/* 平台总部选项：任何层级均默认支持直属拼就乐平台总部 */}
                        <option value="usr_hq_admin">
                          [平台总部] 拼就乐平台总部 (全国总控中心) - 默认直属
                        </option>

                        {/* 如果开设二级代理：除平台总部外，还可以选择归属现有一级代理 */}
                        {role === 'LEVEL_2' && (
                          <optgroup label="—— 归属现有【一级代理 (城市代理商)】 ——">
                            {accounts
                              .filter(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR')
                              .map(a => (
                                <option key={a.id} value={a.id}>
                                  [{a.levelName}] {a.name} ({a.region || '地级市总代'})
                                </option>
                              ))}
                          </optgroup>
                        )}

                        {/* 如果开设普通代理：除平台总部外，优先归属现有二级代理 */}
                        {role === 'INVESTMENT_AGENT' && (
                          <>
                            <optgroup label="—— 推荐归属【二级代理 (区域代理商)】 ——">
                              {accounts
                                .filter(a => a.role === 'LEVEL_2' && a.accountType !== 'SUB_OPERATOR')
                                .map(a => (
                                  <option key={a.id} value={a.id}>
                                    [{a.levelName}] {a.name} ({a.region || '区县服务商'})
                                  </option>
                                ))}
                            </optgroup>
                            <optgroup label="—— 或选择归属现有【一级代理 (城市代理商)】 ——">
                              {accounts
                                .filter(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR')
                                .map(a => (
                                  <option key={a.id} value={a.id}>
                                    [{a.levelName}] {a.name} ({a.region || '地级市总代'})
                                  </option>
                                ))}
                            </optgroup>
                          </>
                        )}

                        {/* 如果开设个人创业者：优先推荐直接隶属二级代理商 */}
                        {role === 'PARTNER' && (
                          <>
                            <optgroup label="—— 推荐直接隶属【二级代理 (区域代理商)】 ——">
                              {accounts
                                .filter(a => a.role === 'LEVEL_2' && a.accountType !== 'SUB_OPERATOR')
                                .map(a => (
                                  <option key={a.id} value={a.id}>
                                    [{a.levelName}] {a.name} ({a.region || '区县服务商'})
                                  </option>
                                ))}
                            </optgroup>
                            <optgroup label="—— 或选择归属现有【普通代理 (专业拓店合伙人)】 ——">
                              {accounts
                                .filter(a => a.role === 'INVESTMENT_AGENT' && a.accountType !== 'SUB_OPERATOR')
                                .map(a => (
                                  <option key={a.id} value={a.id}>
                                    [{a.levelName}] {a.name} ({a.region || '招商合伙人'})
                                  </option>
                                ))}
                            </optgroup>
                            <optgroup label="—— 或选择归属现有【一级代理 (城市代理商)】 ——">
                              {accounts
                                .filter(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR')
                                .map(a => (
                                  <option key={a.id} value={a.id}>
                                    [{a.levelName}] {a.name} ({a.region || '地级市总代'})
                                  </option>
                                ))}
                            </optgroup>
                          </>
                        )}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              {/* 组织架构树形预览 (Tree Structure Preview: 左侧梯次缩进/不对齐，右侧全部对齐，同级节点颜色与树形完全一致) */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                <div className={isMobile ? 'flex flex-col items-start gap-1' : 'flex items-center justify-between'}>
                  <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>开设后组织架构树形效果预览</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    左侧按层级梯次缩进 · 右侧完全平齐 · 同级颜色树形完全一致
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                  {/* 根节点: 平台总部 (0缩进，右侧平齐) */}
                  <div className="w-full p-2.5 rounded-lg bg-gradient-to-r from-slate-900 to-indigo-950 text-white text-xs flex items-center justify-between gap-2 shadow-2xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-orange-400 border border-slate-700 shrink-0 whitespace-nowrap">
                        根节点
                      </span>
                      <span className="font-bold truncate">拼就乐平台总部</span>
                    </div>
                    <span className="text-[10px] text-slate-300 font-mono shrink-0 whitespace-nowrap">全国总控运营中心</span>
                  </div>

                  {/* 如果拟开设的是一级代理商：展示现有一级代理商（同级对比）及拟开设的一级代理商 */}
                  {role === 'LEVEL_1' ? (
                    <>
                      {/* 现有一级代理商示例节点 (左侧缩进1级，右侧平齐，橙色主题) */}
                      <div className="relative pl-6 sm:pl-8">
                        <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300" />
                        <div className={`w-full p-2.5 rounded-lg bg-white border border-gray-200 border-l-4 border-l-orange-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white shrink-0 whitespace-nowrap">
                              一级代理商
                            </span>
                            <span className="font-bold text-gray-800 truncate">
                              {accounts.find(a => a.role === 'LEVEL_1')?.name || '深圳华盛代理运营中心'}
                            </span>
                            <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">
                              现有同级节点
                            </span>
                          </div>
                          {!isMobile && <span className="text-[10px] text-gray-400 font-mono shrink-0 whitespace-nowrap">一级长短对齐</span>}
                        </div>
                      </div>

                      {/* 拟开设的一级代理商节点 */}
                      <div className="relative pl-6 sm:pl-8">
                        <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300" />
                        <div className={`w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-orange-500 bg-orange-50/40 ring-1 ring-orange-300 shadow-xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white shrink-0 whitespace-nowrap">
                              一级代理商
                            </span>
                            <span className="font-bold text-gray-900 truncate">{name || '新一级代理商名称'}</span>
                            <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 shrink-0 whitespace-nowrap">
                              拟开设新节点
                            </span>
                          </div>
                          {!isMobile && <span className="text-[10px] text-orange-700 font-medium shrink-0 whitespace-nowrap">样式树形与现有一致 · 右侧对齐</span>}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* 上级节点：直属中间代理商 (若直属平台总部则直接由总部直通) */}
                      {parentId !== 'usr_hq_admin' && (
                        <div className="relative pl-6 sm:pl-8">
                          <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-gray-300" />
                          <div className={`w-full p-2.5 rounded-lg bg-white border border-gray-200 border-l-4 border-l-orange-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white shrink-0 whitespace-nowrap">
                                {accounts.find(a => a.id === parentId)?.levelName || '直属上级'}
                              </span>
                              <span className="font-bold text-gray-800 truncate">
                                {accounts.find(a => a.id === parentId)?.name || presetParent?.name || '直属上级代理商'}
                              </span>
                            </div>
                            {!isMobile && <span className="text-[10px] text-gray-400 shrink-0 whitespace-nowrap">直属上级节点</span>}
                          </div>
                        </div>
                      )}

                      {/* 如果拟开设的是二级代理商：展示现有的二级代理商 + 本次新添加的二级代理商 */}
                      {role === 'LEVEL_2' ? (
                        <>
                          {/* 现有二级代理商示例节点 */}
                          <div className="relative pl-12 sm:pl-16">
                            <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                            <div className={`w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-blue-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white shrink-0 whitespace-nowrap">
                                  二级代理
                                </span>
                                <span className="font-bold text-gray-800 truncate">
                                  {accounts.find(a => a.role === 'LEVEL_2')?.name || '南山智联餐饮服务商'}
                                </span>
                                <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">
                                  现有同级节点
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-gray-400 font-mono shrink-0 whitespace-nowrap">二级长短对齐</span>}
                            </div>
                          </div>

                          {/* 本次添加的二级代理 */}
                          <div className="relative pl-12 sm:pl-16">
                            <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                            <div className={`w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-blue-500 bg-blue-50/40 ring-1 ring-blue-300 text-xs shadow-xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white shrink-0 whitespace-nowrap">
                                  二级代理
                                </span>
                                <span className="font-bold text-gray-900 truncate">{name || '新二级代理名称'}</span>
                                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 shrink-0 whitespace-nowrap">
                                  本次添加新节点
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-blue-700 font-medium shrink-0 whitespace-nowrap">保持现有二级同等树形 · 右侧平齐</span>}
                            </div>
                          </div>
                        </>
                      ) : role === 'INVESTMENT_AGENT' ? (
                        <>
                          {/* 直属二级代理 (上级) */}
                          <div className="relative pl-12 sm:pl-16">
                            <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                            <div className={`w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-blue-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white shrink-0 whitespace-nowrap">
                                  二级代理
                                </span>
                                <span className="font-bold text-gray-800 truncate">
                                  {accounts.find(a => a.id === parentId)?.name || '南山智联餐饮服务商'}
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-gray-400 shrink-0 whitespace-nowrap">直属上级节点</span>}
                            </div>
                          </div>

                          {/* 现有普通代理示例节点 */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-rose-200" />
                            <div className={`w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-rose-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white shrink-0 whitespace-nowrap">
                                  普通代理
                                </span>
                                <span className="font-bold text-gray-800 truncate">
                                  {accounts.find(a => a.role === 'INVESTMENT_AGENT')?.name || '陈智勇'}
                                </span>
                                <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">
                                  现有同级节点
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-gray-400 font-mono shrink-0 whitespace-nowrap">拓店长短对齐</span>}
                            </div>
                          </div>

                          {/* 本次添加的普通代理节点 */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-rose-200" />
                            <div className={`w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-rose-500 bg-rose-50/40 ring-1 ring-rose-300 text-xs shadow-xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white shrink-0 whitespace-nowrap">
                                  普通代理
                                </span>
                                <span className="font-bold text-gray-900 truncate">{name || '新普通代理主体'}</span>
                                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 shrink-0 whitespace-nowrap">
                                  本次添加新节点
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-rose-700 font-medium shrink-0 whitespace-nowrap">直属二级代理 · 玫瑰红边框 · 右侧平齐</span>}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* 直属二级代理 (上级) */}
                          <div className="relative pl-12 sm:pl-16">
                            <div className="absolute left-5 sm:left-7 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-blue-200" />
                            <div className={`w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-blue-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white shrink-0 whitespace-nowrap">
                                  二级代理
                                </span>
                                <span className="font-bold text-gray-800 truncate">
                                  {accounts.find(a => a.id === parentId)?.name || '南山智联餐饮服务商'}
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-gray-400 shrink-0 whitespace-nowrap">直属上级节点</span>}
                            </div>
                          </div>

                          {/* 现有个人创业者示例节点 */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-purple-200" />
                            <div className={`w-full p-2 rounded-lg bg-white border border-gray-200 border-l-4 border-l-purple-500 text-xs shadow-2xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white shrink-0 whitespace-nowrap">
                                  个人创业者
                                </span>
                                <span className="font-bold text-gray-800 truncate">
                                  {accounts.find(a => a.role === 'PARTNER')?.name || '林联盟'}
                                </span>
                                <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">
                                  现有同级节点
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-gray-400 font-mono shrink-0 whitespace-nowrap">创客长短对齐</span>}
                            </div>
                          </div>

                          {/* 本次添加的个人创业者节点 */}
                          <div className="relative pl-18 sm:pl-24">
                            <div className="absolute left-8 sm:left-11 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-purple-200" />
                            <div className={`w-full p-2.5 rounded-lg border border-gray-200 border-l-4 border-l-purple-500 bg-purple-50/40 ring-1 ring-purple-300 text-xs shadow-xs ${isMobile ? 'space-y-1' : 'flex items-center justify-between'}`}>
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white shrink-0 whitespace-nowrap">
                                  个人创业者
                                </span>
                                <span className="font-bold text-gray-900 truncate">{name || '新渠道伙伴主体'}</span>
                                <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 shrink-0 whitespace-nowrap">
                                  本次添加新节点
                                </span>
                              </div>
                              {!isMobile && <span className="text-[10px] text-purple-700 font-medium shrink-0 whitespace-nowrap">保持现有三级同等树形 · 紫色边框 · 右侧平齐</span>}
                            </div>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* 代理政策配置 (合作费用/保证金/产品配货/年度达标福利/合作权益/推荐奖励) */}
              <div className="pt-1">
                <AgentPolicyEditor
                  role={role}
                  region={region}
                  policy={policy}
                  onChange={updated => {
                    setPolicy(updated);
                    setDepositAmount(updated.depositAmount);
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 2: Auth Credentials & Permissions Assignment */}
          {activeStep === 2 && (
            <div className="space-y-4 animate-in fade-in">
              {/* Step 2 Guide Banner */}
              <div className="p-3 bg-blue-50/90 border border-blue-200 text-blue-900 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                    2
                  </div>
                  <div>
                    <span className="font-bold text-blue-900">第二步：登录账号与数据权限配置</span>
                    <p className="text-[11px] text-blue-700 mt-0.5">
                      第一步代理主体及政策已就绪，请为新开设代理分配登录账号、密码及数据权限范围，全部确认无误后方可点击提交。
                    </p>
                  </div>
                </div>
              </div>
              {/* Account Credentials */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-gray-600" />
                    登录账号与安全凭证
                  </h4>
                  <span className="text-[11px] text-gray-400">开通后可使用该账号登录系统</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      登录账号 (用户名/手机号) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleFinalSubmit();
                        }
                      }}
                      placeholder="默认使用手机号后四位"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-gray-600 font-semibold">
                        初始登录密码 <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleGeneratePassword}
                        className="text-gray-700 hover:text-black text-[11px] flex items-center gap-0.5 cursor-pointer font-medium"
                      >
                        <RefreshCw className="w-3 h-3" />
                        随机生成
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleFinalSubmit();
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none font-mono font-bold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-gray-600 font-semibold mb-1">负责人管理身份岗位</label>
                    <input
                      type="text"
                      value={operatorRoleName}
                      onChange={e => setOperatorRoleName(e.target.value)}
                      placeholder="如: 区域总负责人、财务负责人、商务主管"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-slate-800 focus:border-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 数据权限单选框 (必填项，默认全部) */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/90 space-y-2">
                <div className={isMobile ? 'flex flex-col items-start gap-1' : 'flex items-center justify-between'}>
                  <label className="block text-slate-800 font-bold text-xs flex items-center gap-1 flex-wrap">
                    <span>数据权限</span>
                    <span className="text-red-500 font-bold">*</span>
                    <span className="text-[10px] text-slate-400 font-normal ml-1">
                      (限制该账号能查阅的代理层级与商户交易数据范围)
                    </span>
                  </label>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-mono shrink-0 whitespace-nowrap">
                    当前选择: <strong className="text-orange-600">{dataScope}</strong>
                  </span>
                </div>

                <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'}`}>
                  {DATA_PERMISSION_SCOPES.map(opt => {
                    const isSelected = dataScope === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-white border-orange-500 ring-2 ring-orange-200 shadow-xs'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="addAgentDataScope"
                          value={opt.value}
                          checked={isSelected}
                          onChange={() => setDataScope(opt.value)}
                          className="mt-0.5 w-3.5 h-3.5 text-orange-600 focus:ring-orange-500 border-slate-300 cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`text-xs font-bold leading-tight ${isSelected ? 'text-orange-950' : 'text-slate-800'}`}>
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-tight mt-0.5 truncate" title={opt.desc}>
                            {opt.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-gray-200 shrink-0">
            <div className="flex items-center gap-2">
              {activeStep === 1 ? (
                <div className="text-[11px] text-gray-500 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 animate-pulse" />
                  <span>第1步填写后需点击下一步配置账号，必须完成第2步才算成功添加</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors cursor-pointer"
                >
                  上一步 (修改主体与层级)
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-300 transition-colors cursor-pointer"
              >
                取消
              </button>

              {activeStep === 1 ? (
                <button
                  type="button"
                  key="step-1-next-btn"
                  onClick={handleNextStep}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>下一步：登录账号与权限 (2/2)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  key="step-2-submit-btn"
                  onClick={() => handleFinalSubmit()}
                  className="px-4 sm:px-6 py-1.5 sm:py-2 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>确认开设下级代理 (完成创建)</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
