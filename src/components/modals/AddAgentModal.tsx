import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole, UserAccount, BusinessSplitRules, PermissionKey } from '../../types';
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  ROLE_DEFAULT_PERMISSIONS,
  getAssignablePermissionsForUser
} from '../../utils/permissionUtils';
import {
  X,
  UserPlus,
  Shield,
  Building,
  Percent,
  Layers,
  Sparkles,
  Speaker,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  HelpCircle,
  Utensils,
  Bike,
  Monitor,
  Trash2,
  Plus,
  Search,
  KeyRound,
  Lock,
  RefreshCw,
  Sliders,
  ShieldCheck,
  ChevronRight,
  User,
  AlertCircle,
  FileCheck,
  Banknote
} from 'lucide-react';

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
  const { currentUser, accounts, addAccount } = useApp();

  // 3-step Wizard:
  // Step 1: 代理主体与层级角色
  // Step 2: 登录账号与权限分配
  // Step 3: 银盛支付进件与业务分润准入
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  const [role, setRole] = useState<UserRole>('LEVEL_2');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('广东省·深圳市·南山区');
  const [parentId, setParentId] = useState(
    presetParent ? presetParent.id : currentUser.role === 'HEADQUARTERS' ? 'usr_l1_sz' : currentUser.id
  );

  // Auth & Credentials (Step 2)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('Pjl#888888');
  const [operatorRoleName, setOperatorRoleName] = useState('服务商负责人');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Quota & Range
  const [minStoreCommission, setMinStoreCommission] = useState<number>(0.025);
  const [maxStoreCommission, setMaxStoreCommission] = useState<number>(0.040);
  const [initialDeviceQuota, setInitialDeviceQuota] = useState<number>(100);

  // Step 3: Yinsheng Onboarding & Split Rule Gating
  const [yinshengChoice, setYinshengChoice] = useState<'AUTO_PASS' | 'WAIT_SUBMIT'>('AUTO_PASS');
  const [legalPerson, setLegalPerson] = useState('');
  const [bankAccountNo, setBankAccountNo] = useState('6228480402918821');
  const [bankName, setBankName] = useState('中国工商银行深圳南山支行');

  // Business Suite Commission Split (Only enabled if Yinsheng is passed)
  const [dineInVal, setDineInVal] = useState<number>(1.0);
  const [takeawayVal, setTakeawayVal] = useState<number>(1.0);
  const [cashierVal, setCashierVal] = useState<number>(50);

  useEffect(() => {
    const defaults = ROLE_DEFAULT_PERMISSIONS[role] || [];
    setSelectedPermissions(defaults);
    if (role === 'LEVEL_1') {
      setOperatorRoleName('城市合伙人总法人');
      setDineInVal(1.5);
      setTakeawayVal(1.5);
      setCashierVal(60);
    } else if (role === 'LEVEL_2') {
      setOperatorRoleName('区域服务商负责人');
      setDineInVal(0.8);
      setTakeawayVal(0.8);
      setCashierVal(40);
    } else if (role === 'INVESTMENT_AGENT') {
      setOperatorRoleName('招商拓店专员');
      setDineInVal(0.5);
      setTakeawayVal(0.5);
      setCashierVal(30);
    } else if (role === 'PARTNER') {
      setOperatorRoleName('渠道合作合伙人');
      setDineInVal(0.3);
      setTakeawayVal(0.3);
      setCashierVal(20);
    }
  }, [role]);

  if (!isOpen) return null;

  const assignablePermissions = getAssignablePermissionsForUser(currentUser);
  const assignableKeys = new Set(assignablePermissions.map(p => p.key));

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole === 'LEVEL_1') {
      setInitialDeviceQuota(500);
      setMinStoreCommission(0.025);
      setMaxStoreCommission(0.045);
      setParentId('');
    } else if (newRole === 'LEVEL_2') {
      setInitialDeviceQuota(200);
      setMinStoreCommission(0.028);
      setMaxStoreCommission(0.040);
      const l1 = accounts.find(a => a.role === 'LEVEL_1');
      setParentId(l1 ? l1.id : '');
    } else if (newRole === 'INVESTMENT_AGENT') {
      setInitialDeviceQuota(50);
      setMinStoreCommission(0.030);
      setMaxStoreCommission(0.040);
    } else {
      setInitialDeviceQuota(20);
      setMinStoreCommission(0.030);
      setMaxStoreCommission(0.038);
    }
  };

  const getLevelName = (r: UserRole): string => {
    switch (r) {
      case 'LEVEL_1':
        return '一级城市合伙人';
      case 'LEVEL_2':
        return '二级区域服务商';
      case 'INVESTMENT_AGENT':
        return '招商拓店合伙人';
      case 'PARTNER':
        return '渠道合作伙伴';
      default:
        return '代理商';
    }
  };

  const handleGeneratePassword = () => {
    const newPass = `Pjl#${Math.floor(100000 + Math.random() * 900000)}`;
    setPassword(newPass);
  };

  const handleTogglePermission = (key: string) => {
    if (currentUser.role !== 'HEADQUARTERS' && !assignableKeys.has(key as PermissionKey)) {
      return;
    }
    setSelectedPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = PERMISSION_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    if (currentUser.role === 'HEADQUARTERS') {
      setSelectedPermissions([...preset.permissions]);
    } else {
      setSelectedPermissions(preset.permissions.filter(k => assignableKeys.has(k)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const parentAcc = accounts.find(a => a.id === parentId);
    const newAgentId = `usr_${role.toLowerCase()}_${Date.now().toString().slice(-4)}`;

    const willBePassed = yinshengChoice === 'AUTO_PASS';

    const businessSplitRules: BusinessSplitRules | undefined = willBePassed
      ? {
          dineIn: {
            settlementType: 'GUARANTEED',
            calcMode: 'ORDER_FIXED',
            value: dineInVal,
            desc: '就餐抽奖订单固定分润',
          },
          takeaway: {
            settlementType: 'GUARANTEED',
            calcMode: 'PORTION_FIXED',
            value: takeawayVal,
            desc: '外卖抽奖商品份数固定分润',
          },
          cashier: {
            settlementType: 'PREMIUM_SHARE',
            calcMode: 'PERCENTAGE',
            value: cashierVal,
            desc: '收银业务溢价分成',
          },
        }
      : undefined;

    const newAccount: UserAccount = {
      id: newAgentId,
      name,
      role,
      levelName: getLevelName(role),
      region,
      phone,
      username: username || `pjl_${phone.slice(-4)}`,
      password: password || 'Pjl#888888',
      permissions: selectedPermissions,
      accountType: 'MAIN_AGENT',
      operatorRoleName: operatorRoleName || '主要负责人',
      parentId: role === 'LEVEL_1' ? undefined : (parentId || undefined),
      parentName: role === 'LEVEL_1' ? undefined : parentAcc?.name,
      balance: 0,
      frozenBalance: 0,
      totalIncome: 0,
      monthGMV: 0,
      storeCount: 0,
      deviceCount: 0,
      commissionRate: role === 'LEVEL_1' ? 0.018 : role === 'LEVEL_2' ? 0.006 : role === 'INVESTMENT_AGENT' ? 0.004 : 0.003,
      serviceFeeShareRate: cashierVal / 100,
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      yinshengStatus: willBePassed ? 'PASSED' : 'NOT_SUBMITTED',
      yinshengMerchantNo: willBePassed ? `YS2026${Date.now().toString().slice(-8)}` : undefined,
      yinshengData: {
        merchantType: 'ENTERPRISE',
        certName: name,
        certNo: '91440300MA5H0K88XX',
        bankCardNo: bankAccountNo,
        bankName,
        settlePhone: phone,
        legalPersonName: legalPerson || name,
        signedAgreement: true,
        submittedAt: new Date().toISOString().split('T')[0],
      },
      businessSplitRules,
    };

    addAccount(newAccount);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">开设下级代理 / 招商合伙人</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                支持向下开设各级代理商并统一分配登录账号、业务细分权限及银盛进件管理
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Step Indicator */}
        <div className="flex items-center justify-between px-2 mb-4 shrink-0">
          <div
            onClick={() => setActiveStep(1)}
            className={`flex items-center gap-2 cursor-pointer transition-colors ${
              activeStep === 1 ? 'text-orange-600 font-bold' : 'text-gray-400 font-medium'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                activeStep === 1 ? 'bg-orange-600 text-white font-bold' : 'bg-gray-100 text-gray-500'
              }`}
            >
              1
            </span>
            <span className="text-xs">1. 代理主体与层级</span>
          </div>

          <div className="flex-1 h-px bg-gray-200 mx-3" />

          <div
            onClick={() => {
              if (name && phone) setActiveStep(2);
            }}
            className={`flex items-center gap-2 cursor-pointer transition-colors ${
              activeStep === 2 ? 'text-orange-600 font-bold' : 'text-gray-400 font-medium'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                activeStep === 2 ? 'bg-orange-600 text-white font-bold' : 'bg-gray-100 text-gray-500'
              }`}
            >
              2
            </span>
            <span className="text-xs">2. 登录账号与权限</span>
          </div>

          <div className="flex-1 h-px bg-gray-200 mx-3" />

          <div
            onClick={() => {
              if (name && phone) setActiveStep(3);
            }}
            className={`flex items-center gap-2 cursor-pointer transition-colors ${
              activeStep === 3 ? 'text-orange-600 font-bold' : 'text-gray-400 font-medium'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                activeStep === 3 ? 'bg-orange-600 text-white font-bold' : 'bg-gray-100 text-gray-500'
              }`}
            >
              3
            </span>
            <span className="text-xs">3. 银盛进件与分润准入</span>
          </div>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
          {/* STEP 1: Basic Info & Hierarchy Role */}
          {activeStep === 1 && (
            <div className="space-y-4">
              {/* Role selection buttons */}
              <div>
                <label className="block text-gray-700 font-bold mb-2">
                  选择所要开设的代理商层级类型 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {currentUser.role === 'HEADQUARTERS' && (
                    <button
                      type="button"
                      onClick={() => handleRoleChange('LEVEL_1')}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        role === 'LEVEL_1'
                          ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold ring-2 ring-orange-500/20'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="text-xs font-bold text-orange-700">👑 一级城市合伙人</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">地级市独家 · 可向下招商</div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRoleChange('LEVEL_2')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      role === 'LEVEL_2'
                        ? 'bg-blue-50 border-blue-500 text-blue-950 font-bold ring-2 ring-blue-500/20'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="text-xs font-bold text-blue-700">🏢 二级区域服务商</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">区县级运营 · 硬件维护拓店</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleChange('INVESTMENT_AGENT')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      role === 'INVESTMENT_AGENT'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-500/20'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="text-xs font-bold text-emerald-700">🤝 招商代理</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">专业拓店合伙人 · 拓店流水提成</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleChange('PARTNER')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      role === 'PARTNER'
                        ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold ring-2 ring-amber-500/20'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="text-xs font-bold text-amber-700">👥 合作伙伴</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">渠道BD/推荐人 · 被动持续分润</div>
                  </button>
                </div>
              </div>

              {/* Basic Contact Info */}
              <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-200 space-y-3">
                <h4 className="font-bold text-gray-800 flex items-center gap-1.5 text-xs">
                  <Building className="w-4 h-4 text-orange-600" />
                  代理机构基本资料
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">直辖代理/负责区域</label>
                    <input
                      type="text"
                      value={region}
                      onChange={e => setRegion(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  {/* Upper agent binding */}
                  {role !== 'LEVEL_1' && (
                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">
                        归属上级服务商/总代
                      </label>
                      <select
                        value={parentId}
                        onChange={e => setParentId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                      >
                        {currentUser.role === 'HEADQUARTERS' ? (
                          accounts
                            .filter(a => a.accountType !== 'SUB_OPERATOR' && (role === 'LEVEL_2' ? a.role === 'LEVEL_1' : a.role === 'LEVEL_1' || a.role === 'LEVEL_2'))
                            .map(a => (
                              <option key={a.id} value={a.id}>
                                [{a.levelName}] {a.name} ({a.region})
                              </option>
                            ))
                        ) : (
                          <option value={currentUser.id}>
                            [{currentUser.levelName}] {currentUser.name} (当前登录账号)
                          </option>
                        )}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* Quota & Range */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-200">
                  <div className="flex items-center gap-1.5 font-bold text-orange-800 mb-1">
                    <Speaker className="w-3.5 h-3.5 text-orange-600" />
                    <span>首期免押智能桌牌音箱调配额度</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={initialDeviceQuota}
                      onChange={e => setInitialDeviceQuota(Number(e.target.value))}
                      className="w-24 px-2.5 py-1 border border-orange-300 rounded-lg text-xs bg-white font-bold text-orange-700"
                    />
                    <span className="text-gray-500 text-[11px]">套 (含免押立牌、扫码台卡与主控音箱)</span>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-1.5 font-bold text-blue-800 mb-1">
                    <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                    <span>签约商户费率推荐范围</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-700">{(minStoreCommission * 100).toFixed(1)}%</span>
                    <span className="text-gray-400">~</span>
                    <span className="font-mono text-gray-700">{(maxStoreCommission * 100).toFixed(1)}%</span>
                    <span className="text-gray-500 text-[11px]">(受平台餐饮保底与扣点控制)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Login Credentials & Permissions Assignment */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="bg-orange-50/60 p-4 rounded-xl border border-orange-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-orange-950 flex items-center gap-1.5 text-xs">
                    <KeyRound className="w-4 h-4 text-orange-600" />
                    为该代理商开通 PC 端管理后台登录账号
                  </h4>
                  <span className="text-[11px] text-orange-700">支持代理独立登录</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      登录账号 (用户名) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如: sz_nanshan_01"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white font-mono focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      初始登录密码 <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white font-mono font-bold text-orange-700 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleGeneratePassword}
                        className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-100 rounded-lg transition-colors shrink-0"
                        title="随机生成安全密码"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fine-grained Permissions Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-gray-800 font-bold text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    <span>分配管理后台细分业务权限 (已选 {selectedPermissions.length} 项)</span>
                  </label>
                  <div className="flex items-center gap-1 text-[11px]">
                    <span className="text-gray-400">快速套用模板:</span>
                    {PERMISSION_PRESETS.map(preset => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.id)}
                        className="px-2 py-0.5 bg-gray-100 hover:bg-orange-50 hover:text-orange-700 text-gray-600 rounded text-[10px] font-semibold transition-colors"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto p-1">
                  {ALL_PERMISSIONS.map(perm => {
                    const isSelected = selectedPermissions.includes(perm.key);
                    return (
                      <div
                        key={perm.key}
                        onClick={() => handleTogglePermission(perm.key)}
                        className={`p-2.5 rounded-lg border flex items-start gap-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-orange-50/70 border-orange-300 text-orange-950'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleTogglePermission(perm.key)}
                          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-gray-900">{perm.name}</div>
                          <p className="text-[11px] text-gray-500 leading-snug">{perm.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Yinsheng Onboarding Requirement & Business Split Rules */}
          {activeStep === 3 && (
            <div className="space-y-4">
              {/* Critical Notice about Requirement 4 */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <ShieldCheck className="w-4.5 h-4.5 text-amber-600 shrink-0" />
                  <span>核心监管准则：银盛支付进件通过后，方可配置与生效分润规则</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  按照央行与银盛支付合规要求，代理商添加入系统后，<strong>必须完成特约商户资质认证与银行结算账户核验</strong>。
                  审核通过后银盛系统才会分配资金存管商户号，此时分润规则才能生效与打款。
                </p>
              </div>

              {/* Onboarding Mode Selection */}
              <div className="space-y-2">
                <label className="block text-gray-800 font-bold text-xs">选择新代理商进件申报方式：</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setYinshengChoice('AUTO_PASS')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      yinshengChoice === 'AUTO_PASS'
                        ? 'bg-blue-50/70 border-blue-500 ring-2 ring-blue-500/20'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs">快速进件申报并同步审核通过</div>
                        <span className="text-[10px] text-emerald-600 font-bold">推荐：立即解锁业务套件分润</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                      系统自动为该代理商生成银盛特约商户号并完成协议签署，分润规则立即可配置并生效。
                    </p>
                  </div>

                  <div
                    onClick={() => setYinshengChoice('WAIT_SUBMIT')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      yinshengChoice === 'WAIT_SUBMIT'
                        ? 'bg-amber-50/70 border-amber-500 ring-2 ring-amber-500/20'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs">稍后在层级架构中发起进件</div>
                        <span className="text-[10px] text-amber-600 font-bold">初始分润规则处于锁定状态</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                      先创建代理商账号与权限，后续由代理商登录或管理员在架构中点击「银盛进件/分账」再办理。
                    </p>
                  </div>
                </div>
              </div>

              {/* If Auto Pass: Show Business Suite Configuration */}
              {yinshengChoice === 'AUTO_PASS' ? (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-orange-600" />
                      <span>配置该代理商生效的业务套件分润规则：</span>
                    </span>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      进件通过 · 规则已解锁
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* 1. 到店 */}
                    <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-200 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-orange-950 text-xs">
                        <Utensils className="w-3.5 h-3.5 text-orange-600" />
                        <span>1. 到店业务 (保底结算)</span>
                      </div>
                      <div className="text-[10px] text-gray-500">就餐抽奖订单固定分润</div>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          value={dineInVal}
                          onChange={e => setDineInVal(Number(e.target.value))}
                          className="w-full px-2 py-1 bg-white border border-orange-300 rounded-lg text-xs font-bold text-orange-700"
                        />
                        <span className="text-gray-500 font-bold text-[10px] shrink-0">元/单</span>
                      </div>
                    </div>

                    {/* 2. 外卖 */}
                    <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-blue-950 text-xs">
                        <Bike className="w-3.5 h-3.5 text-blue-600" />
                        <span>2. 外卖业务 (保底结算)</span>
                      </div>
                      <div className="text-[10px] text-gray-500">抽奖商品份数固定分润</div>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          value={takeawayVal}
                          onChange={e => setTakeawayVal(Number(e.target.value))}
                          className="w-full px-2 py-1 bg-white border border-blue-300 rounded-lg text-xs font-bold text-blue-700"
                        />
                        <span className="text-gray-500 font-bold text-[10px] shrink-0">元/份</span>
                      </div>
                    </div>

                    {/* 3. 收银 */}
                    <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-200 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-purple-950 text-xs">
                        <Monitor className="w-3.5 h-3.5 text-purple-600" />
                        <span>3. 收银机业务 (溢价分成)</span>
                      </div>
                      <div className="text-[10px] text-gray-500">平台收银业务溢价提成</div>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          step="5"
                          min="5"
                          max="100"
                          value={cashierVal}
                          onChange={e => setCashierVal(Number(e.target.value))}
                          className="w-full px-2 py-1 bg-white border border-purple-300 rounded-lg text-xs font-bold text-purple-700"
                        />
                        <span className="text-gray-500 font-bold text-[10px] shrink-0">%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h5 className="font-bold text-gray-800 text-xs">分润规则当前处于锁定状态</h5>
                  <p className="text-[11px] text-gray-500 max-w-sm mx-auto">
                    完成创建后，该代理商状态将标记为【未提交银盛进件】。在层级架构中审核通过前，系统不会为其计算或结算分润。
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 shrink-0">
            <div>
              {activeStep > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStep((activeStep - 1) as any)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  上一步
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                取消
              </button>

              {activeStep < 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (activeStep === 1 && (!name || !phone)) {
                      alert('请填写代理商名称与联系手机');
                      return;
                    }
                    setActiveStep((activeStep + 1) as any);
                  }}
                  className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <span>下一步</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>完成开通并提交银盛准入</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
