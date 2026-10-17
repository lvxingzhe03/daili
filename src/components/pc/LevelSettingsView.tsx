import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomMenuTreeView } from './CustomMenuTreeView';
import { AgentAccountPresetManager } from './AgentAccountPresetManager';
import {
  LevelRuleConfig,
  CityTier,
} from '../../types';
import {
  INITIAL_LEVEL_RULE_CONFIGS,
  PLATFORM_REFERRAL_INCENTIVES,
} from '../../data/agentPolicyData';
import {
  Shield,
  Building,
  Lock,
  CreditCard,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  Coins,
  Package,
  Award,
  Gift,
  Sparkles,
  RotateCcw,
  Info,
  ShieldCheck,
} from 'lucide-react';

export const LevelSettingsView: React.FC = () => {
  const {
    currentUser,
    switchUser,
    levelConfigs,
    setLevelConfigs,
    updateLevelRuleConfig,
    addLevelRuleConfig,
    removeLevelRuleConfig,
  } = useApp();

  const isPlatformAdmin = currentUser.role === 'HEADQUARTERS';
  const [activeTab, setActiveTab] = useState<'RULES' | 'CUSTOM_MENU' | 'SUB_ACCOUNT_PRESETS'>('RULES');

  const [savedMessage, setSavedMessage] = useState(false);
  const [toastText, setToastText] = useState('层级与政策规则已成功保存并实时同步生效！');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState<LevelRuleConfig | null>(null);
  const [selectedCityTier, setSelectedCityTier] = useState<CityTier>('TIER_1');

  // New level modal state
  const [newRoleCode, setNewRoleCode] = useState('LEVEL_3');
  const [newTitle, setNewTitle] = useState('三级代理商 (社区网格合伙人)');
  const [newDesc, setNewDesc] = useState('负责特定商圈或社区网格化门店拓展与运维，享有直拓门店分润');
  const [newHardwareQuota, setNewHardwareQuota] = useState('单次申领≤20套');
  const [newCanAddAgents, setNewCanAddAgents] = useState(false);
  const [newYinshengRequirement, setNewYinshengRequirement] = useState('进件通过后方可激活分润');
  const [newColorTheme, setNewColorTheme] = useState('teal');
  const [newCooperationFee, setNewCooperationFee] = useState(10000);
  const [newDepositAmount, setNewDepositAmount] = useState(5000);
  const [newProductAllocationDesc, setNewProductAllocationDesc] = useState('10 套测试样机与专属展业物料包');
  const [newDeviceCount, setNewDeviceCount] = useState(10);
  const [newAnnualTargetBenefit, setNewAnnualTargetBenefit] = useState('年拓店≥15 家: 享来年运营支持费全免');
  const [newCooperationRightsText, setNewCooperationRightsText] = useState('享社区网格独家展业与商户运维收益\n总部全程协助签约与技术落地实施保障');
  const [newReferralsText, setNewReferralsText] = useState(PLATFORM_REFERRAL_INCENTIVES.join('\n'));

  const [hqConfig] = useState({
    title: '👑 拼就乐平台总部 (最高平台运营中枢 · 根节点)',
    desc: '全网最高治理与资金清算机构，统筹全国地市代理授权、银盛特约商户母总账与智能硬件总仓池',
    hardwareQuota: '全网总资产池 · 无限量调配',
    canAddAgents: '全网各级代理及直属机构均可开设',
    canSetCommission: '可统筹并锁定全网分润上限',
    yinshengRequirement: '银盛资金清算通道总直连 (母账户直通)',
    canDeleteStore: '拥有全网解绑/注销最高终审权',
  });

  // Open edit modal for any level, initializing defaults
  const handleOpenEditModal = (cfg: LevelRuleConfig) => {
    const baseDef = INITIAL_LEVEL_RULE_CONFIGS.find(c => c.role === cfg.role);
    const cloned: LevelRuleConfig = JSON.parse(JSON.stringify(cfg));
    if (!cloned.defaultPolicy && baseDef?.defaultPolicy) {
      cloned.defaultPolicy = JSON.parse(JSON.stringify(baseDef.defaultPolicy));
    }
    if (!cloned.cityTierPolicies && baseDef?.cityTierPolicies) {
      cloned.cityTierPolicies = JSON.parse(JSON.stringify(baseDef.cityTierPolicies));
    }
    setEditingLevel(cloned);
    setSelectedCityTier('TIER_1');
  };

  // Handle tier policy change for LEVEL_1
  const handleTierPolicyChange = (field: string, value: any) => {
    if (!editingLevel) return;
    const currentTierData = editingLevel.cityTierPolicies?.[selectedCityTier] || {
      tier: selectedCityTier,
      name: selectedCityTier === 'TIER_1' ? '一类城市' : selectedCityTier === 'TIER_2' ? '二类城市' : selectedCityTier === 'TIER_3' ? '三类城市' : '其他城市',
      cooperationFee: 600000,
      cooperationFeeWan: 60,
      depositAmount: 50000,
      depositWan: 5,
      productAllocationDesc: '10 金 (价值 80 万) 或 20 银 (价值 80 万) 或 1000 套设备',
      deviceCount: 1000,
      annualTargetBenefit: '年销售≥3000 万: 免下年 80%合作费',
      salesTargetWan: 3000,
      cooperationRights: [
        '享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益',
        '面向一、二类城市合伙人，总部将拿出 10-30%合作费用进行区域专属广告投流，助力成交',
      ],
    };

    const updatedTier = { ...currentTierData, [field]: value };
    if (field === 'cooperationFee') {
      updatedTier.cooperationFeeWan = Number((Number(value) / 10000).toFixed(1));
    }
    if (field === 'depositAmount') {
      updatedTier.depositWan = Number((Number(value) / 10000).toFixed(1));
    }

    const updatedCityTiers = {
      ...(editingLevel.cityTierPolicies || {}),
      [selectedCityTier]: updatedTier,
    };

    let updatedDefaultPolicy = editingLevel.defaultPolicy;
    if (selectedCityTier === 'TIER_1' && updatedDefaultPolicy) {
      updatedDefaultPolicy = {
        ...updatedDefaultPolicy,
        cooperationFee: updatedTier.cooperationFee,
        depositAmount: updatedTier.depositAmount,
        productAllocationDesc: updatedTier.productAllocationDesc,
        deviceCount: updatedTier.deviceCount,
        annualTargetBenefit: updatedTier.annualTargetBenefit,
        cooperationRights: updatedTier.cooperationRights,
      };
    }

    setEditingLevel({
      ...editingLevel,
      cityTierPolicies: updatedCityTiers as any,
      defaultPolicy: updatedDefaultPolicy,
    });
  };

  // Handle default policy change for non-LEVEL_1
  const handleDefaultPolicyChange = (field: string, value: any) => {
    if (!editingLevel || !editingLevel.defaultPolicy) return;
    setEditingLevel({
      ...editingLevel,
      defaultPolicy: {
        ...editingLevel.defaultPolicy,
        [field]: value,
      },
    });
  };

  // Reset edited level policy to official presets
  const handleResetEditingLevelPolicy = () => {
    if (!editingLevel) return;
    const initialDef = INITIAL_LEVEL_RULE_CONFIGS.find(c => c.role === editingLevel.role);
    if (initialDef) {
      setEditingLevel({
        ...editingLevel,
        defaultPolicy: JSON.parse(JSON.stringify(initialDef.defaultPolicy)),
        cityTierPolicies: initialDef.cityTierPolicies ? JSON.parse(JSON.stringify(initialDef.cityTierPolicies)) : undefined,
      });
      setToastText(`已恢复【${editingLevel.title}】的官方出厂预设政策！`);
      setSavedMessage(true);
      setTimeout(() => setSavedMessage(false), 2500);
    }
  };

  // Save edited level
  const handleSaveEditedLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLevel) return;
    updateLevelRuleConfig(editingLevel.role, editingLevel);
    setToastText(`已成功修改【${editingLevel.title}】的层级规则与默认政策！`);
    setEditingLevel(null);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  // Handle adding new level rule
  const handleAddNewLevel = (e: React.FormEvent) => {
    e.preventDefault();

    let borderClass = 'border-l-4 border-l-teal-500';
    let badge = 'bg-teal-100 text-teal-800 border-teal-200';

    if (newColorTheme === 'amber') {
      borderClass = 'border-l-4 border-l-amber-500';
      badge = 'bg-amber-100 text-amber-800 border-amber-200';
    } else if (newColorTheme === 'indigo') {
      borderClass = 'border-l-4 border-l-indigo-500';
      badge = 'bg-indigo-100 text-indigo-800 border-indigo-200';
    } else if (newColorTheme === 'rose') {
      borderClass = 'border-l-4 border-l-rose-500';
      badge = 'bg-rose-100 text-rose-800 border-rose-200';
    }

    const newRule: LevelRuleConfig = {
      role: newRoleCode,
      title: newTitle,
      desc: newDesc,
      dineInVal: 0.5,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: 0.5,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: 25,
      cashierDesc: '收银溢价分成比例 (%)',
      hardwareQuota: newHardwareQuota,
      canAddAgents: newCanAddAgents,
      canSetCommission: newCanAddAgents,
      yinshengRequirement: newYinshengRequirement,
      canDeleteStore: '需提交平台总部审批',
      themeBorder: borderClass,
      badgeClass: badge,
      isCustom: true,
      defaultPolicy: {
        cooperationFee: newCooperationFee,
        depositAmount: newDepositAmount,
        productAllocationDesc: newProductAllocationDesc,
        deviceCount: newDeviceCount,
        annualTargetBenefit: newAnnualTargetBenefit,
        cooperationRights: newCooperationRightsText.split('\n').map(s => s.trim()).filter(Boolean),
        referralIncentives: newReferralsText.split('\n').map(s => s.trim()).filter(Boolean),
      },
    };

    addLevelRuleConfig(newRule);
    setIsAddModalOpen(false);
    setToastText(`已成功新增代理层级【${newTitle}】及对应默认政策！`);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2500);
  };

  // Remove custom level
  const handleRemoveLevel = (roleCode: string) => {
    removeLevelRuleConfig(roleCode);
    setToastText('已删除该自定义层级！');
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    setToastText('全局层级与分润规则已成功保存并实时生效！');
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2500);
  };

  // Permission Guard for System Settings
  if (!isPlatformAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 text-center max-w-xl mx-auto my-4 sm:my-8 shadow-2xs space-y-3.5 animate-in fade-in">
        <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-extrabold text-slate-900">系统设置 · 平台管理员专属特权</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            您当前登录身份为【{currentUser.name} ({currentUser.levelName})】。系统设置（含代理商层级权限规则配置、后台树形自定义菜单）仅限拼就乐平台总部超级管理员操作。
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => switchUser('usr_hq_admin')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            <Shield className="w-4 h-4" />
            <span>切换至平台总部超级管理员</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner & Tab Navigation */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">系统设置与规则中枢</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
              平台最高运营权限
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            统管全网代理商层级权限规则、政策标准（合作费用/保证金/配货方案/年度达标福利/核心合作权益/推荐奖励权益）及后台管理菜单
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center bg-gray-100 p-1 rounded-xl self-start md:self-auto gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('RULES')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'RULES'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            代理商层级与权限规则配置
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('CUSTOM_MENU')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'CUSTOM_MENU'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            后台树形自定义菜单
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('SUB_ACCOUNT_PRESETS')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'SUB_ACCOUNT_PRESETS'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            代理商账号权限预设管理
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {savedMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{toastText}</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-normal">
            数据已即时同步至本地缓存及开设下级/编辑层级模态框
          </span>
        </div>
      )}

      {/* Tab Content: AGENT / SUB ACCOUNT PRESETS */}
      {activeTab === 'SUB_ACCOUNT_PRESETS' && <AgentAccountPresetManager />}

      {/* Tab Content: CUSTOM MENU */}
      {activeTab === 'CUSTOM_MENU' && <CustomMenuTreeView />}

      {/* Tab Content: RULES CONFIG */}
      {activeTab === 'RULES' && (
        <form onSubmit={handleSaveAll} className="space-y-6">
          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-gray-500 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-500" />
              <span>
                点击任意层级的<strong>「修改层级」</strong>，可修改该层级的<strong>合作费用、保证金、产品配货方案、年度达标福利、核心合作权益与推荐奖励权益</strong>默认内容。修改后在「开设下级」和「编辑层级」时将保持完全一致！
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="px-3.5 py-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-gray-500" />
                <span>添加自定义代理层级</span>
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>保存全局层级与规则</span>
              </button>
            </div>
          </div>

          {/* Headquarters Root Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-amber-400">{hqConfig.title}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    PLATFORM_ROOT
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{hqConfig.desc}</p>
              </div>
              <div className="px-3 py-1 bg-slate-800 rounded-lg border border-slate-700 text-xs text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>不可降级 / 永久根节点</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[11px] mb-1">资金清算与进件</span>
                <strong className="text-blue-400 font-medium block">
                  {hqConfig.yinshengRequirement}
                </strong>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[11px] mb-1">硬件申领权限</span>
                <strong className="text-purple-400 font-medium block">
                  {hqConfig.hardwareQuota}
                </strong>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[11px] mb-1">代理开设权限</span>
                <strong className="text-emerald-400 font-medium block">
                  {hqConfig.canAddAgents}
                </strong>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[11px] mb-1">解绑注销审批</span>
                <strong className="text-orange-400 font-medium block">
                  {hqConfig.canDeleteStore}
                </strong>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl px-3.5 py-2.5 border border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>业务设置说明：到店保底抽奖、外卖按份分成与收银机溢价等业务分润，统一下沉至<strong>各签约门店层面</strong>独立配置。</span>
              </div>
              <span className="text-[11px] font-mono text-amber-400/80 shrink-0">STORE_LEVEL_SETTING</span>
            </div>
          </div>

          {/* Dynamic Level Cards with Detailed Policy Default Previews */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {levelConfigs.map((cfg, idx) => {
              const defPol = cfg.defaultPolicy;
              const isL1 = cfg.role === 'LEVEL_1';

              return (
                <div
                  key={cfg.role}
                  className={`bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4 ${cfg.themeBorder}`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">{cfg.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${cfg.badgeClass}`}
                        >
                          {cfg.role}
                        </span>
                        {cfg.isCustom && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-600">
                            自定义层级
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{cfg.desc}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isPlatformAdmin && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(cfg)}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors flex items-center gap-1 cursor-pointer"
                          title="修改此层级规则与默认政策内容"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>修改层级</span>
                        </button>
                      )}
                      {isPlatformAdmin && cfg.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLevel(cfg.role)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs cursor-pointer"
                          title="删除该自定义层级"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Policy Standard Highlight Box */}
                  <div className="p-3 bg-gradient-to-r from-orange-50/70 via-amber-50/60 to-orange-50/40 rounded-xl border border-orange-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-orange-600" />
                        <span className="text-xs font-bold text-gray-900">
                          {isL1 ? '默认招商政策 (按城市梯次配置)' : '默认合作政策与权益'}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full border border-orange-200">
                        开设下级与编辑层级默认生效
                      </span>
                    </div>

                    {/* Fees & Deposit */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white/90 p-2 rounded-lg border border-orange-200/60">
                        <span className="text-[11px] text-gray-500 block">默认合作费用</span>
                        <strong className="text-orange-700 font-bold font-mono">
                          {isL1 ? '¥10万 ~ ¥60万' : `¥${((defPol?.cooperationFee || 0) / 10000).toFixed(1)}万`}
                        </strong>
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {isL1 ? '(依一/二/三/其他类城市)' : `(¥${defPol?.cooperationFee?.toLocaleString()}元)`}
                        </span>
                      </div>

                      <div className="bg-white/90 p-2 rounded-lg border border-orange-200/60">
                        <span className="text-[11px] text-gray-500 block">默认履约保证金</span>
                        <strong className="text-gray-900 font-bold font-mono">
                          {isL1 ? '¥1万 ~ ¥5万' : `¥${((defPol?.depositAmount || 0) / 10000).toFixed(1)}万`}
                        </strong>
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {isL1 ? '(期满无违规足额退还)' : `(¥${defPol?.depositAmount?.toLocaleString()}元)`}
                        </span>
                      </div>
                    </div>

                    {/* Allocation & Annual Target */}
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex items-start gap-1.5 text-gray-700">
                        <Package className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-gray-800">配货方案：</span>
                          <span className="text-gray-600">
                            {isL1
                              ? '10金/20银/1000套设备 (依城市梯次3选1)'
                              : defPol?.productAllocationDesc || '按标准配额下发'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5 text-gray-700">
                        <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-gray-800">年度达标福利：</span>
                          <span className="text-emerald-800 font-medium">
                            {isL1
                              ? '年销售达标最高免下年80%合作费'
                              : defPol?.annualTargetBenefit || '年度业绩达标享维护费减免'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5 text-gray-700">
                        <Gift className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <div className="line-clamp-1">
                          <span className="font-semibold text-gray-800">核心合作权益：</span>
                          <span className="text-gray-600">
                            {defPol?.cooperationRights?.[0] || '享区域独家合作、品牌许可及技术培训扶持'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hardware Quota & Governance Permissions */}
                  <div className="space-y-2.5 text-xs text-gray-600">
                    <div className="flex justify-between items-center py-1 border-b border-gray-100">
                      <span className="text-gray-500">智能桌牌音箱申领额度:</span>
                      {isPlatformAdmin ? (
                        <input
                          type="text"
                          value={cfg.hardwareQuota}
                          onChange={e => {
                            const val = e.target.value;
                            setLevelConfigs(prev =>
                              prev.map((c, i) => (i === idx ? { ...c, hardwareQuota: val } : c))
                            );
                          }}
                          className="px-2 py-1 border border-gray-300 rounded-lg text-right font-bold text-gray-900 w-44 text-xs bg-gray-50 focus:bg-white"
                        />
                      ) : (
                        <strong className="text-gray-900">{cfg.hardwareQuota}</strong>
                      )}
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-gray-100">
                      <span className="text-gray-500">开设下级代理商权限:</span>
                      {isPlatformAdmin ? (
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cfg.canAddAgents}
                            onChange={e => {
                              const checked = e.target.checked;
                              setLevelConfigs(prev =>
                                prev.map((c, i) =>
                                  i === idx
                                    ? { ...c, canAddAgents: checked, canSetCommission: checked }
                                    : c
                                )
                              );
                            }}
                            className="rounded text-orange-600"
                          />
                          <span className="text-xs font-semibold text-gray-800">
                            {cfg.canAddAgents ? '允许开设' : '禁止开设'}
                          </span>
                        </label>
                      ) : (
                        <strong className={cfg.canAddAgents ? 'text-emerald-600' : 'text-gray-400'}>
                          {cfg.canAddAgents ? '允许向下开设' : '无权开设下级'}
                        </strong>
                      )}
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-gray-100">
                      <span className="text-gray-500">银盛进件/分账准入规则:</span>
                      <strong className="text-blue-700 flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                        {cfg.yinshengRequirement}
                      </strong>
                    </div>

                    <div className="flex justify-between items-center py-1">
                      <span className="text-gray-500">解绑注销审批机制:</span>
                      <strong className="text-orange-600">{cfg.canDeleteStore}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Platform Save Action */}
          {isPlatformAdmin && (
            <div className="flex justify-end pt-3">
              <button
                type="submit"
                className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>保存全局层级与分润规则</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* Edit Level Modal - Enhanced with Cooperation Fee, Deposit, Allocation, Annual Benefits, Rights & Referral Incentives */}
      {editingLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden my-4">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="font-bold text-sm text-white">
                    修改代理层级与默认政策规则 ({editingLevel.role})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    在此处配置的默认政策，在「开设下级」及「编辑层级」时将作为默认值实时同步生效
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingLevel(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <form onSubmit={handleSaveEditedLevel} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* Part 1: Basic Hierarchy Info & Permissions */}
              <div className="space-y-3 bg-gray-50/70 p-4 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <div className="flex items-center gap-1.5 text-gray-900 font-bold text-xs">
                    <Building className="w-4 h-4 text-blue-600" />
                    <span>层级基础属性与平台管控权限</span>
                  </div>
                  <span className="text-[11px] font-mono text-gray-500">ROLE_METADATA</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">层级角色代码：</label>
                    <input
                      type="text"
                      disabled
                      value={editingLevel.role}
                      className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg font-mono font-bold text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">层级显示名称：</label>
                    <input
                      type="text"
                      required
                      value={editingLevel.title}
                      onChange={e => setEditingLevel({ ...editingLevel, title: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">层级定位与职责描述：</label>
                  <textarea
                    rows={2}
                    value={editingLevel.desc}
                    onChange={e => setEditingLevel({ ...editingLevel, desc: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">硬件申领额度：</label>
                    <input
                      type="text"
                      value={editingLevel.hardwareQuota}
                      onChange={e => setEditingLevel({ ...editingLevel, hardwareQuota: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">银盛进件/分账准入规则：</label>
                    <input
                      type="text"
                      value={editingLevel.yinshengRequirement}
                      onChange={e => setEditingLevel({ ...editingLevel, yinshengRequirement: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-bold text-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">解绑注销审批机制：</label>
                    <input
                      type="text"
                      value={editingLevel.canDeleteStore}
                      onChange={e => setEditingLevel({ ...editingLevel, canDeleteStore: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="editCanAddAgentsCheck"
                    checked={editingLevel.canAddAgents}
                    onChange={e =>
                      setEditingLevel({
                        ...editingLevel,
                        canAddAgents: e.target.checked,
                        canSetCommission: e.target.checked,
                      })
                    }
                    className="rounded text-orange-600 w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="editCanAddAgentsCheck" className="font-semibold text-gray-800 cursor-pointer">
                    授予该层级开设其自身下级代理的权限 (勾选后允许其开立对应下级角色)
                  </label>
                </div>
              </div>

              {/* Part 2: Policy Default Texts Editing (The User Requirement) */}
              <div className="space-y-4 bg-orange-50/50 p-4 rounded-xl border border-orange-200/90">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-200/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold">
                      <Coins className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-900">
                        代理政策与权益默认文本内容配置
                      </h4>
                      <p className="text-[11px] text-gray-500">
                        修改这里的默认内容，在「代理与层级架构 - 开设下级或编辑层级」时将保持完全一致
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetEditingLevelPolicy}
                    className="px-2.5 py-1 text-xs font-semibold text-orange-800 bg-white hover:bg-orange-100/70 border border-orange-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="恢复官方出厂预设政策文本"
                  >
                    <RotateCcw className="w-3 h-3 text-orange-600" />
                    <span>恢复出厂预设</span>
                  </button>
                </div>

                {/* If LEVEL_1: Tab switcher for City Tiers */}
                {editingLevel.role === 'LEVEL_1' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-gray-800">
                        一级城市代理商梯次配置 (选择不同梯次分别修改)：
                      </label>
                      <span className="text-[11px] text-orange-700 bg-orange-100/80 px-2 py-0.5 rounded-full font-medium">
                        按城市能级智能匹配
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['TIER_1', 'TIER_2', 'TIER_3', 'TIER_OTHER'] as CityTier[]).map(tierKey => {
                        const tierItem = editingLevel.cityTierPolicies?.[tierKey];
                        const isSelected = selectedCityTier === tierKey;
                        return (
                          <button
                            key={tierKey}
                            type="button"
                            onClick={() => setSelectedCityTier(tierKey)}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-orange-500 text-white border-orange-600 shadow-xs'
                                : 'bg-white hover:bg-orange-50/50 border-orange-200 text-gray-700'
                            }`}
                          >
                            <div className="font-bold text-xs">
                              {tierItem?.name || (tierKey === 'TIER_1' ? '一类城市' : tierKey === 'TIER_2' ? '二类城市' : tierKey === 'TIER_3' ? '三类城市' : '其他城市')}
                            </div>
                            <div className={`text-[10px] mt-0.5 font-mono ${isSelected ? 'text-orange-100' : 'text-gray-500'}`}>
                              合作费: {((tierItem?.cooperationFee || 0) / 10000).toFixed(0)}万 · 保证: {((tierItem?.depositAmount || 0) / 10000).toFixed(0)}万
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Field 1: 合作费用 & Field 2: 保证金 */}
                {editingLevel.role === 'LEVEL_1' ? (
                  (() => {
                    const curTier = editingLevel.cityTierPolicies?.[selectedCityTier] || {
                      tier: selectedCityTier,
                      name: '一类城市',
                      cooperationFee: 600000,
                      cooperationFeeWan: 60,
                      depositAmount: 50000,
                      depositWan: 5,
                      productAllocationDesc: '10 金 (价值 80 万) 或 20 银 (价值 80 万) 或 1000 套设备',
                      deviceCount: 1000,
                      annualTargetBenefit: '年销售≥3000 万: 免下年 80%合作费',
                      salesTargetWan: 3000,
                      cooperationRights: [
                        '享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益',
                        '面向一、二类城市合伙人，总部将拿出 10-30%合作费用进行区域专属广告投流，助力成交',
                      ],
                    };

                    return (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 1. 合作费用 */}
                          <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-gray-800 flex items-center gap-1.5">
                                <Coins className="w-3.5 h-3.5 text-orange-600" />
                                <span>【{curTier.name}】默认合作费用标准 (元)</span>
                              </span>
                              <span className="font-bold font-mono text-orange-700 bg-orange-100/60 px-2 py-0.5 rounded text-[11px]">
                                {((curTier.cooperationFee || 0) / 10000).toFixed(1)} 万元
                              </span>
                            </div>
                            <input
                              type="number"
                              value={curTier.cooperationFee}
                              onChange={e => handleTierPolicyChange('cooperationFee', Number(e.target.value) || 0)}
                              step={10000}
                              min={0}
                              className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold text-gray-900 focus:bg-white focus:ring-2 focus:ring-orange-500"
                            />
                            <p className="text-[10px] text-gray-400">
                              开设该梯次合伙人时的默认合作费金额，支持开设时进一步自定义
                            </p>
                          </div>

                          {/* 2. 保证金 */}
                          <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-gray-800 flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                                <span>【{curTier.name}】默认保证金标准 (元)</span>
                              </span>
                              <span className="font-bold font-mono text-blue-700 bg-blue-100/60 px-2 py-0.5 rounded text-[11px]">
                                {((curTier.depositAmount || 0) / 10000).toFixed(1)} 万元
                              </span>
                            </div>
                            <input
                              type="number"
                              value={curTier.depositAmount}
                              onChange={e => handleTierPolicyChange('depositAmount', Number(e.target.value) || 0)}
                              step={5000}
                              min={0}
                              className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-[10px] text-gray-400">
                              履约合规保障金，合同期满无违规足额退还
                            </p>
                          </div>
                        </div>

                        {/* 3. 产品配货方案 */}
                        <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-800 flex items-center gap-1.5">
                              <Package className="w-3.5 h-3.5 text-purple-600" />
                              <span>【{curTier.name}】产品配货方案默认文本与设备配额</span>
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div className="sm:col-span-2">
                              <label className="block text-[11px] font-semibold text-gray-600 mb-1">方案文本描述：</label>
                              <input
                                type="text"
                                value={curTier.productAllocationDesc}
                                onChange={e => handleTierPolicyChange('productAllocationDesc', e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold focus:bg-white"
                                placeholder="如 10 金 (价值 80 万) 或 20 银 (价值 80 万) 或 1000 套设备"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-gray-600 mb-1">配货硬件设备数 (套)：</label>
                              <input
                                type="number"
                                value={curTier.deviceCount}
                                onChange={e => handleTierPolicyChange('deviceCount', Number(e.target.value) || 0)}
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono font-bold focus:bg-white"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 4. 年度达标福利 */}
                        <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                          <span className="font-bold text-gray-800 flex items-center gap-1.5">
                            <Award className="w-3.5 h-3.5 text-emerald-600" />
                            <span>【{curTier.name}】年度达标福利默认文本说明</span>
                          </span>
                          <input
                            type="text"
                            value={curTier.annualTargetBenefit}
                            onChange={e => handleTierPolicyChange('annualTargetBenefit', e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-medium focus:bg-white"
                            placeholder="如 年销售≥3000 万: 免下年 80%合作费"
                          />
                        </div>

                        {/* 5. 核心合作权益 */}
                        <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-800 flex items-center gap-1.5">
                              <Gift className="w-3.5 h-3.5 text-indigo-600" />
                              <span>【{curTier.name}】核心合作权益默认条目 (换行分隔，每行一条)</span>
                            </span>
                            <span className="text-[10px] text-gray-400">支持灵活增删修改</span>
                          </div>
                          <textarea
                            rows={3}
                            value={curTier.cooperationRights?.join('\n') || ''}
                            onChange={e =>
                              handleTierPolicyChange(
                                'cooperationRights',
                                e.target.value.split('\n').filter(s => s.trim().length > 0)
                              )
                            }
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-sans focus:bg-white leading-relaxed"
                            placeholder="享 1 年区域经销权、区域招商权、品牌许可权、培训扶持权益&#10;面向一、二类城市合伙人，总部将拿出 10-30%合作费用进行区域专属广告投流，助力成交"
                          />
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  /* LEVEL_2, INVESTMENT_AGENT, PARTNER or Custom Level */
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* 1. 合作费用 */}
                      <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-800 flex items-center gap-1.5">
                            <Coins className="w-3.5 h-3.5 text-orange-600" />
                            <span>默认合作费用标准 (元)</span>
                          </span>
                          <span className="font-bold font-mono text-orange-700 bg-orange-100/60 px-2 py-0.5 rounded text-[11px]">
                            {((editingLevel.defaultPolicy?.cooperationFee || 0) / 10000).toFixed(1)} 万元
                          </span>
                        </div>
                        <input
                          type="number"
                          value={editingLevel.defaultPolicy?.cooperationFee || 0}
                          onChange={e => handleDefaultPolicyChange('cooperationFee', Number(e.target.value) || 0)}
                          step={5000}
                          min={0}
                          className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold text-gray-900 focus:bg-white focus:ring-2 focus:ring-orange-500"
                        />
                        <p className="text-[10px] text-gray-400">
                          开设该层级代理商时的默认合作费用
                        </p>
                      </div>

                      {/* 2. 保证金 */}
                      <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-800 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                            <span>默认保证金标准 (元)</span>
                          </span>
                          <span className="font-bold font-mono text-blue-700 bg-blue-100/60 px-2 py-0.5 rounded text-[11px]">
                            {((editingLevel.defaultPolicy?.depositAmount || 0) / 10000).toFixed(1)} 万元
                          </span>
                        </div>
                        <input
                          type="number"
                          value={editingLevel.defaultPolicy?.depositAmount || 0}
                          onChange={e => handleDefaultPolicyChange('depositAmount', Number(e.target.value) || 0)}
                          step={5000}
                          min={0}
                          className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-[10px] text-gray-400">
                          履约合规保障金，期满足额退还
                        </p>
                      </div>
                    </div>

                    {/* 3. 产品配货方案 */}
                    <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-800 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-purple-600" />
                          <span>产品配货方案默认文本与设备配额</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">方案文本描述：</label>
                          <input
                            type="text"
                            value={editingLevel.defaultPolicy?.productAllocationDesc || ''}
                            onChange={e => handleDefaultPolicyChange('productAllocationDesc', e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold focus:bg-white"
                            placeholder="如 2 金 (价值 16 万) 或 4 银 (价值 16 万) 或 200 套设备"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">配货硬件设备数 (套)：</label>
                          <input
                            type="number"
                            value={editingLevel.defaultPolicy?.deviceCount || 0}
                            onChange={e => handleDefaultPolicyChange('deviceCount', Number(e.target.value) || 0)}
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono font-bold focus:bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4. 年度达标福利 */}
                    <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                      <span className="font-bold text-gray-800 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-emerald-600" />
                        <span>年度达标福利默认文本说明</span>
                      </span>
                      <input
                        type="text"
                        value={editingLevel.defaultPolicy?.annualTargetBenefit || ''}
                        onChange={e => handleDefaultPolicyChange('annualTargetBenefit', e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-medium focus:bg-white"
                        placeholder="如 年销售≥150 万: 免下年 80%运营维护费"
                      />
                    </div>

                    {/* 5. 核心合作权益 */}
                    <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-800 flex items-center gap-1.5">
                          <Gift className="w-3.5 h-3.5 text-indigo-600" />
                          <span>核心合作权益默认条目 (换行分隔，每行一条)</span>
                        </span>
                        <span className="text-[10px] text-gray-400">支持多行灵活编辑</span>
                      </div>
                      <textarea
                        rows={3}
                        value={editingLevel.defaultPolicy?.cooperationRights?.join('\n') || ''}
                        onChange={e =>
                          handleDefaultPolicyChange(
                            'cooperationRights',
                            e.target.value.split('\n').filter(s => s.trim().length > 0)
                          )
                        }
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-sans focus:bg-white leading-relaxed"
                        placeholder="享所辖商圈独家运营权与商户维护分润收益&#10;总部提供本地商圈投流扶持与运维物料支持"
                      />
                    </div>
                  </div>
                )}

                {/* 6. 推荐奖励权益 (全平台通用或当前层级特定配置) */}
                <div className="p-3 bg-white rounded-xl border border-orange-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>推荐奖励权益规则默认条目 (换行分隔，每行一条)</span>
                    </span>
                    <span className="text-[10px] text-gray-400">各层级推荐下级合伙人奖励</span>
                  </div>
                  <textarea
                    rows={4}
                    value={
                      (editingLevel.defaultPolicy?.referralIncentives || PLATFORM_REFERRAL_INCENTIVES).join('\n')
                    }
                    onChange={e =>
                      handleDefaultPolicyChange(
                        'referralIncentives',
                        e.target.value.split('\n').filter(s => s.trim().length > 0)
                      )
                    }
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-sans focus:bg-white leading-relaxed"
                    placeholder="1. 成功推荐一类城市合伙人，获 20%/名奖励&#10;2. 成功推荐二类城市合伙人，获 18%/名奖励&#10;3. 成功推荐三类城市合伙人，获 16%/名奖励&#10;4. 成功推荐其他城市合伙人，获 10%/名奖励&#10;5. 成功推荐金/银牌服务商，获 0.5 万/名奖励"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-3">
                <div className="text-[11px] text-gray-500">
                  💾 点击「保存修改」后，系统将在全局即时生效，所有开设下级与编辑层级窗口将同步采用新配置。
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingLevel(null)}
                    className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>保存修改并同步全局默认政策</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Level Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden my-4">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-400" />
                <h3 className="font-bold text-sm text-white">
                  添加新代理层级规则与默认政策 (平台管理员)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNewLevel} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">层级角色代码：</label>
                  <input
                    type="text"
                    required
                    value={newRoleCode}
                    onChange={e => setNewRoleCode(e.target.value)}
                    placeholder="如 LEVEL_3 / REGION_AGENT"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">层级显示名称：</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="如 三级代理商 (社区合伙人)"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">层级定位与职责描述：</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">硬件申领额度：</label>
                  <input
                    type="text"
                    value={newHardwareQuota}
                    onChange={e => setNewHardwareQuota(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">主题标识色：</label>
                  <select
                    value={newColorTheme}
                    onChange={e => setNewColorTheme(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-semibold cursor-pointer"
                  >
                    <option value="teal">青碧色 (Teal)</option>
                    <option value="indigo">靛蓝色 (Indigo)</option>
                    <option value="amber">琥珀金 (Amber)</option>
                    <option value="rose">玫瑰红 (Rose)</option>
                  </select>
                </div>
              </div>

              {/* New Level Policy Fields */}
              <div className="p-3.5 bg-orange-50/60 rounded-xl border border-orange-200 space-y-3">
                <span className="font-bold text-gray-800 block text-xs">
                  该新层级默认合作政策 (开设下级时自动预填)：
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">默认合作费用 (元)：</label>
                    <input
                      type="number"
                      value={newCooperationFee}
                      onChange={e => setNewCooperationFee(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">默认保证金 (元)：</label>
                    <input
                      type="number"
                      value={newDepositAmount}
                      onChange={e => setNewDepositAmount(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block font-semibold text-gray-700 mb-1">配货方案描述：</label>
                    <input
                      type="text"
                      value={newProductAllocationDesc}
                      onChange={e => setNewProductAllocationDesc(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">配货设备数：</label>
                    <input
                      type="number"
                      value={newDeviceCount}
                      onChange={e => setNewDeviceCount(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">年度达标福利说明：</label>
                  <input
                    type="text"
                    value={newAnnualTargetBenefit}
                    onChange={e => setNewAnnualTargetBenefit(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">核心合作权益 (换行分隔)：</label>
                  <textarea
                    rows={2}
                    value={newCooperationRightsText}
                    onChange={e => setNewCooperationRightsText(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="newCanAddAgentsCheck"
                  checked={newCanAddAgents}
                  onChange={e => setNewCanAddAgents(e.target.checked)}
                  className="rounded text-orange-600 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="newCanAddAgentsCheck" className="font-semibold text-gray-800 cursor-pointer">
                  授予该层级开设其自身下级代理的权限
                </label>
              </div>

              <div className="pt-3 border-t border-gray-200 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>确认添加层级规则</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
