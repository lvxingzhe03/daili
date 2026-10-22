import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LevelRuleConfig,
  CityTier,
  CityTierPolicyItem,
  CustomMenuItem,
  UserRole,
} from '../../types';
import {
  INITIAL_LEVEL_RULE_CONFIGS,
  PLATFORM_REFERRAL_INCENTIVES,
} from '../../data/agentPolicyData';
import { AgentAccountPresetManager } from '../pc/AgentAccountPresetManager';
import {
  Shield,
  Building,
  Lock,
  CreditCard,
  Plus,
  Trash2,
  Edit3,
  Edit2,
  X,
  Check,
  Coins,
  Package,
  Award,
  Gift,
  RotateCcw,
  ShieldCheck,
  FolderTree,
  Sliders,
  Search,
  ChevronDown,
  ChevronRight,
  Settings,
  LayoutDashboard,
  Network,
  Store,
  Wallet,
  Calculator,
  ScrollText,
  Bell,
  Megaphone,
  Layers,
  FileText,
  Folder,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Settings,
  LayoutDashboard,
  Network,
  Store,
  Wallet,
  Calculator,
  ShieldCheck,
  ScrollText,
  Bell,
  Megaphone,
  Layers,
  FileText,
  Folder,
};

const ALL_ROLES: { role: UserRole; label: string }[] = [
  { role: 'HEADQUARTERS', label: '平台总部 (超管)' },
  { role: 'LEVEL_1', label: '一级代理 (城市代理商)' },
  { role: 'LEVEL_2', label: '二级代理 (区域代理商)' },
  { role: 'INVESTMENT_AGENT', label: '普通代理 (专业拓店合伙人)' },
  { role: 'PARTNER', label: 'BD' },
];

export const MobileSystemSettingsView: React.FC = () => {
  const {
    currentUser,
    switchUser,
    levelConfigs,
    setLevelConfigs,
    updateLevelRuleConfig,
    addLevelRuleConfig,
    removeLevelRuleConfig,
    resetLevelConfigs,
    customMenuTree,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem,
    moveMenuItem,
    resetMenuTree,
  } = useApp();

  const isPlatformAdmin = currentUser.role === 'HEADQUARTERS';

  // Sub tab: RULES vs CUSTOM_MENU vs SUB_ACCOUNT_PRESETS
  const [subTab, setSubTab] = useState<'RULES' | 'CUSTOM_MENU' | 'SUB_ACCOUNT_PRESETS'>('RULES');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // ==========================================
  // RULES STATE
  // ==========================================
  const [editingLevel, setEditingLevel] = useState<LevelRuleConfig | null>(null);
  const [selectedCityTier, setSelectedCityTier] = useState<CityTier>('TIER_1');
  const [isAddLevelModalOpen, setIsAddLevelModalOpen] = useState(false);

  // New Level Form
  const [newRoleCode, setNewRoleCode] = useState('LEVEL_3');
  const [newTitle, setNewTitle] = useState('三级代理商 (社区网格合伙人)');
  const [newDesc, setNewDesc] = useState('负责特定商圈或社区网格化门店拓展与运维');
  const [newHardwareQuota, setNewHardwareQuota] = useState('单次申领≤20套');
  const [newCanAddAgents, setNewCanAddAgents] = useState(false);
  const [newCooperationFee, setNewCooperationFee] = useState(10000);
  const [newDepositAmount, setNewDepositAmount] = useState(5000);
  const [newAllocationDesc, setNewAllocationDesc] = useState('10 套测试样机与专属展业物料包');
  const [newAnnualBenefit, setNewAnnualBenefit] = useState('年拓店≥15家: 享来年运营支持费全免');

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

  const handleTierPolicyChange = (field: string, value: any) => {
    if (!editingLevel) return;
    const currentTierData = editingLevel.cityTierPolicies?.[selectedCityTier] || {
      tier: selectedCityTier,
      name: selectedCityTier === 'TIER_1' ? '一类城市' : selectedCityTier === 'TIER_2' ? '二类城市' : selectedCityTier === 'TIER_3' ? '三类城市' : '其他城市',
      cooperationFee: 600000,
      cooperationFeeWan: 60,
      depositAmount: 50000,
      depositWan: 5,
      productAllocationDesc: '10 金或 20 银或 1000 套设备',
      deviceCount: 1000,
      annualTargetBenefit: '年销售≥3000 万: 免下年 80%合作费',
      salesTargetWan: 3000,
      cooperationRights: ['享区域经销权、品牌许可权与培训扶持'],
    };

    const updatedTier = { ...currentTierData, [field]: value };
    if (field === 'cooperationFee') {
      updatedTier.cooperationFeeWan = Number((Number(value) / 10000).toFixed(1));
    }
    if (field === 'depositAmount') {
      updatedTier.depositWan = Number((Number(value) / 10000).toFixed(1));
    }

    const updatedCityTiers = {
      ...editingLevel.cityTierPolicies,
      [selectedCityTier]: updatedTier,
    } as Record<CityTier, CityTierPolicyItem>;

    setEditingLevel({
      ...editingLevel,
      cityTierPolicies: updatedCityTiers,
    });
  };

  const handleSaveEditedLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLevel) return;
    updateLevelRuleConfig(editingLevel.role, editingLevel);
    setEditingLevel(null);
    showToast(`层级【${editingLevel.title}】配置已实时更新并生效`);
  };

  const handleCreateCustomLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleCode.trim() || !newTitle.trim()) {
      showToast('请填写完整角色标识与层级名称');
      return;
    }
    const customConfig: LevelRuleConfig = {
      role: newRoleCode.trim(),
      title: newTitle.trim(),
      desc: newDesc.trim(),
      dineInVal: 0.5,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: 0.5,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: 25,
      cashierDesc: '收银硬件溢价分润 (%)',
      hardwareQuota: newHardwareQuota,
      canAddAgents: newCanAddAgents,
      canSetCommission: newCanAddAgents,
      yinshengRequirement: '进件通过后方可激活分润',
      canDeleteStore: '需提交平台终审',
      themeBorder: 'border-teal-200',
      badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
      isCustom: true,
      defaultPolicy: {
        cooperationFee: newCooperationFee,
        depositAmount: newDepositAmount,
        productAllocationDesc: newAllocationDesc,
        deviceCount: 10,
        annualTargetBenefit: newAnnualBenefit,
        cooperationRights: ['享网格化直拓分润', '专属物料及技术培训保障'],
        referralIncentives: PLATFORM_REFERRAL_INCENTIVES,
      },
    };

    addLevelRuleConfig(customConfig);
    setIsAddLevelModalOpen(false);
    showToast(`已成功添加自定义代理层级【${customConfig.title}】`);
  };

  const handleSaveAllRules = () => {
    showToast('全局层级与规则配置已成功保存！');
  };

  // ==========================================
  // CUSTOM MENU STATE
  // ==========================================
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CustomMenuItem | null>(null);

  // Menu Add/Edit Modal
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [isMenuEditing, setIsMenuEditing] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [menuFormLevel, setMenuFormLevel] = useState<1 | 2 | 3>(1);
  const [menuFormName, setMenuFormName] = useState('');
  const [menuFormCode, setMenuFormCode] = useState('');
  const [menuFormParentId, setMenuFormParentId] = useState('');
  const [menuFormSortOrder, setMenuFormSortOrder] = useState(1);
  const [menuFormStatus, setMenuFormStatus] = useState<'ENABLED' | 'DISABLED'>('ENABLED');
  const [menuFormIcon, setMenuFormIcon] = useState('Settings');
  const [menuFormPath, setMenuFormPath] = useState('');
  const [menuFormRoles, setMenuFormRoles] = useState<UserRole[]>(['HEADQUARTERS']);

  const toggleCollapse = (nodeId: string) => {
    setCollapsedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const handleOpenAddLevel1 = () => {
    setIsMenuEditing(false);
    setEditingMenuId(null);
    setMenuFormLevel(1);
    setMenuFormName('');
    setMenuFormCode('');
    setMenuFormParentId('');
    setMenuFormSortOrder(customMenuTree.length + 1);
    setMenuFormStatus('ENABLED');
    setMenuFormIcon('Settings');
    setMenuFormPath('');
    setMenuFormRoles(['HEADQUARTERS']);
    setIsMenuModalOpen(true);
  };

  const handleOpenAddChild = (parent: CustomMenuItem) => {
    setIsMenuEditing(false);
    setEditingMenuId(null);
    const childLevel = parent.level === 1 ? 2 : 3;
    setMenuFormLevel(childLevel as 2 | 3);
    setMenuFormParentId(parent.id);
    setMenuFormName('');
    setMenuFormCode('');
    setMenuFormSortOrder((parent.children?.length || 0) + 1);
    setMenuFormStatus('ENABLED');
    setMenuFormIcon(parent.icon || 'Folder');
    setMenuFormPath('');
    setMenuFormRoles(parent.roles || ['HEADQUARTERS']);
    setIsMenuModalOpen(true);
  };

  const handleOpenEditMenu = (item: CustomMenuItem) => {
    setIsMenuEditing(true);
    setEditingMenuId(item.id);
    setMenuFormLevel(item.level as 1 | 2 | 3);
    setMenuFormName(item.name);
    setMenuFormCode(item.code);
    setMenuFormParentId(item.parentId || '');
    setMenuFormSortOrder(item.sortOrder);
    setMenuFormStatus(item.status);
    setMenuFormIcon(item.icon || 'Settings');
    setMenuFormPath(item.path || '');
    setMenuFormRoles(item.roles || ['HEADQUARTERS']);
    setIsMenuModalOpen(true);
  };

  const handleSaveMenuForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuFormName.trim() || !menuFormCode.trim()) {
      showToast('请填写菜单名称与标识');
      return;
    }

    if (isMenuEditing && editingMenuId) {
      updateMenuItem(editingMenuId, {
        name: menuFormName.trim(),
        code: menuFormCode.trim(),
        sortOrder: Number(menuFormSortOrder),
        status: menuFormStatus,
        icon: menuFormIcon,
        path: menuFormPath.trim(),
        roles: menuFormRoles,
      });
      showToast(`已更新菜单【${menuFormName}】`);
    } else {
      addMenuItem(
        {
          name: menuFormName.trim(),
          code: menuFormCode.trim(),
          level: menuFormLevel,
          sortOrder: Number(menuFormSortOrder),
          status: menuFormStatus,
          icon: menuFormIcon,
          path: menuFormPath.trim(),
          roles: menuFormRoles,
          parentId: menuFormLevel === 1 ? undefined : menuFormParentId,
        },
        menuFormLevel === 1 ? undefined : menuFormParentId
      );
      showToast(`已新增【${menuFormName}】`);
    }

    setIsMenuModalOpen(false);
  };

  // Filtered menu items
  const filteredTree = customMenuTree.filter(l1 => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const l1Match = l1.name.toLowerCase().includes(q) || l1.code.toLowerCase().includes(q);
    const l2Match = l1.children?.some(
      l2 =>
        l2.name.toLowerCase().includes(q) ||
        l2.code.toLowerCase().includes(q) ||
        l2.children?.some(l3 => l3.name.toLowerCase().includes(q) || l3.code.toLowerCase().includes(q))
    );
    return l1Match || l2Match;
  });

  const totalL2Count = customMenuTree.reduce((acc, n) => acc + (n.children?.length || 0), 0);
  const totalL3Count = customMenuTree.reduce(
    (acc, n) => acc + (n.children?.reduce((sub, c) => sub + (c.children?.length || 0), 0) || 0),
    0
  );

  return (
    <div className="space-y-3 w-full text-xs">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold backdrop-blur-xs animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Permission Switcher Card (If non-admin) */}
      {!isPlatformAdmin && (
        <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl flex items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-amber-900 block truncate">
                当前: {currentUser.name} ({currentUser.levelName})
              </span>
              <span className="text-[10px] text-amber-700 block">系统配置仅限超级管理员修改</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchUser('usr_hq_admin')}
            className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-lg shrink-0 active:scale-95 transition-all shadow-2xs"
          >
            切为超管
          </button>
        </div>
      )}

      {/* Segmented Controller: RULES vs CUSTOM_MENU vs SUB_ACCOUNT_PRESETS */}
      <div className="w-full grid grid-cols-3 gap-1 bg-gray-200/90 p-1 rounded-xl text-[11px] font-bold">
        <button
          type="button"
          onClick={() => setSubTab('RULES')}
          className={`px-1 py-1.5 rounded-lg text-center transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
            subTab === 'RULES' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
          }`}
        >
          <Sliders className="w-3 h-3 shrink-0" />
          <span className="whitespace-nowrap">代理商层级</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('CUSTOM_MENU')}
          className={`px-1 py-1.5 rounded-lg text-center transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
            subTab === 'CUSTOM_MENU' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
          }`}
        >
          <FolderTree className="w-3 h-3 shrink-0" />
          <span className="whitespace-nowrap">自定义菜单</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('SUB_ACCOUNT_PRESETS')}
          className={`px-1 py-1.5 rounded-lg text-center transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
            subTab === 'SUB_ACCOUNT_PRESETS' ? 'bg-white text-orange-600 shadow-2xs' : 'text-gray-600'
          }`}
        >
          <ShieldCheck className="w-3 h-3 shrink-0" />
          <span className="whitespace-nowrap">代理商账号预设</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: 代理商层级与权限规则配置 */}
      {/* ========================================================================= */}
      {subTab === 'RULES' && (
        <div className="space-y-2.5">
          {/* Top Actions Row */}
          <div className="flex items-center justify-between flex-wrap gap-2 bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
            <div className="flex items-center gap-1 text-[11px] text-gray-500 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>已生效 {levelConfigs.length + 1} 个全网层级规则</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isPlatformAdmin && (
                <button
                  type="button"
                  onClick={() => setIsAddLevelModalOpen(true)}
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg text-[10px] flex items-center gap-0.5 active:scale-95 transition-all whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3 shrink-0" />
                  <span>加层级</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveAllRules}
                className="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-0.5 active:scale-95 transition-all shadow-2xs whitespace-nowrap shrink-0"
              >
                <Check className="w-3 h-3 shrink-0" />
                <span>保存规则</span>
              </button>
            </div>
          </div>

          {/* Headquarters Root Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-3 border border-slate-800 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-amber-400">👑 平台总部 (最高中枢)</span>
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-400/20 text-amber-300">
                  根节点
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">母账户直通</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              全网最高治理与资金清算机构，统筹全国代理授权与智能硬件总池
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1 border-t border-slate-800">
              <div className="bg-slate-800/80 p-1.5 rounded-lg">
                <span className="text-slate-400 block text-[9px]">资金清算</span>
                <strong className="text-blue-400">银盛母账户直通</strong>
              </div>
              <div className="bg-slate-800/80 p-1.5 rounded-lg">
                <span className="text-slate-400 block text-[9px]">硬件配额</span>
                <strong className="text-purple-400">无限量调配</strong>
              </div>
              <div className="bg-slate-800/80 p-1.5 rounded-lg">
                <span className="text-slate-400 block text-[9px]">代理开设</span>
                <strong className="text-emerald-400">各级代理均可设</strong>
              </div>
              <div className="bg-slate-800/80 p-1.5 rounded-lg">
                <span className="text-slate-400 block text-[9px]">审批机制</span>
                <strong className="text-orange-400">全网最高终审</strong>
              </div>
            </div>
          </div>

          {/* Level Cards List */}
          <div className="space-y-2.5">
            {levelConfigs.map((cfg, idx) => {
              const defPol = cfg.defaultPolicy;
              const isL1 = cfg.role === 'LEVEL_1';

              return (
                <div
                  key={cfg.role}
                  className={`bg-white rounded-2xl border border-gray-200 p-3 space-y-2 shadow-2xs ${cfg.themeBorder}`}
                >
                  {/* Card Top: Title & Edit Action */}
                  <div className="flex items-start justify-between gap-1 border-b border-gray-100 pb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-gray-900 text-xs truncate">{cfg.title}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${cfg.badgeClass}`}>
                          {cfg.role}
                        </span>
                        {cfg.isCustom && (
                          <span className="px-1 py-0.2 rounded text-[9px] bg-gray-100 text-gray-600">
                            自定义
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{cfg.desc}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {isPlatformAdmin && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(cfg)}
                          className="px-2 py-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 flex items-center gap-0.5 active:scale-95 transition-all"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>修改</span>
                        </button>
                      )}
                      {isPlatformAdmin && cfg.isCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            removeLevelRuleConfig(cfg.role);
                            showToast(`已删除自定义层级【${cfg.title}】`);
                          }}
                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs"
                          title="删除层级"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Policy Summary Box */}
                  <div className="p-2.5 bg-orange-50/70 rounded-xl border border-orange-200/70 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-gray-800">
                        <Coins className="w-3 h-3 text-orange-600" />
                        <span>默认招商合作政策</span>
                      </div>
                      <span className="text-[9px] text-orange-700 font-semibold bg-orange-100 px-1.5 py-0.2 rounded-full">
                        开设/编辑下级时默认生效
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      <div className="bg-white/95 p-1.5 rounded-lg border border-orange-200/50">
                        <span className="text-[9px] text-gray-500 block">合作费用</span>
                        <strong className="text-orange-700 font-bold font-mono">
                          {isL1 ? '¥10万 ~ ¥60万' : `¥${((defPol?.cooperationFee || 0) / 10000).toFixed(1)}万`}
                        </strong>
                      </div>
                      <div className="bg-white/95 p-1.5 rounded-lg border border-orange-200/50">
                        <span className="text-[9px] text-gray-500 block">履约保证金</span>
                        <strong className="text-gray-900 font-bold font-mono">
                          {isL1 ? '¥1万 ~ ¥5万' : `¥${((defPol?.depositAmount || 0) / 10000).toFixed(1)}万`}
                        </strong>
                      </div>
                    </div>

                    {/* Benefit Details */}
                    <div className="space-y-1 text-[10px] text-gray-600 pt-0.5">
                      <div className="flex items-center gap-1">
                        <Package className="w-3 h-3 text-purple-600 shrink-0" />
                        <span className="truncate">
                          配货: {isL1 ? '10金/20银/1000套(按城市梯次)' : defPol?.productAllocationDesc || '标准配额'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Award className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          达标: {isL1 ? '年销达标免下年80%合作费' : defPol?.annualTargetBenefit || '达标减免维护费'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quota & Permission Items */}
                  <div className="space-y-1.5 text-[11px] text-gray-600 pt-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">智能设备额度:</span>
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
                          className="px-2 py-0.5 border border-gray-200 rounded text-right font-bold text-gray-800 w-28 text-[11px] bg-gray-50"
                        />
                      ) : (
                        <strong className="text-gray-800">{cfg.hardwareQuota}</strong>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">开设下级代理:</span>
                      {isPlatformAdmin ? (
                        <label className="flex items-center gap-1 cursor-pointer">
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
                            className="rounded text-orange-600 w-3.5 h-3.5"
                          />
                          <span className={`text-[10px] font-bold ${cfg.canAddAgents ? 'text-emerald-700' : 'text-gray-400'}`}>
                            {cfg.canAddAgents ? '允许开设' : '禁止开设'}
                          </span>
                        </label>
                      ) : (
                        <strong className={`text-[10px] ${cfg.canAddAgents ? 'text-emerald-700' : 'text-gray-400'}`}>
                          {cfg.canAddAgents ? '允许开设' : '禁止开设'}
                        </strong>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">银盛分账准入:</span>
                      <span className="text-blue-700 font-medium text-[10px] flex items-center gap-0.5">
                        <CreditCard className="w-3 h-3 text-blue-600" />
                        {cfg.yinshengRequirement}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">解绑注销审批:</span>
                      <span className="text-orange-600 text-[10px] font-medium">{cfg.canDeleteStore}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: 后台树形自定义菜单 */}
      {/* ========================================================================= */}
      {subTab === 'CUSTOM_MENU' && (
        <div className="space-y-2.5">
          {/* Search & Top Action Bar */}
          <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1 font-bold text-gray-900 text-xs">
                <FolderTree className="w-4 h-4 text-blue-600 shrink-0" />
                <span>后台树形自定义菜单</span>
              </div>
              <div className="flex items-center gap-1">
                {isPlatformAdmin && (
                  <button
                    type="button"
                    onClick={handleOpenAddLevel1}
                    className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-0.5 active:scale-95 transition-all shadow-2xs"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+一级主目录</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold rounded-lg text-[10px] flex items-center gap-0.5 active:scale-95 transition-all"
                  title="重置为默认菜单树"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置</span>
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="搜索菜单名称或标识如 system..."
                className="w-full pl-7 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 p-0.5"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Stat Counts */}
            <div className="flex items-center justify-between text-[10px] text-gray-500 pt-0.5">
              <span>一级目录: {customMenuTree.length} 个</span>
              <span>二级目录: {totalL2Count} 个</span>
              <span>三级功能: {totalL3Count} 个</span>
            </div>
          </div>

          {/* Menu Tree Nodes List */}
          <div className="space-y-2">
            {filteredTree.map(level1 => {
              const isL1Collapsed = collapsedNodes[level1.id];
              const L1Icon = ICON_MAP[level1.icon || 'Settings'] || Settings;

              return (
                <div
                  key={level1.id}
                  className="bg-white rounded-2xl border border-gray-200 p-2.5 shadow-2xs space-y-2"
                >
                  {/* Level 1 Node Header */}
                  <div className="flex items-center justify-between gap-1.5 bg-blue-50/60 p-2 rounded-xl border border-blue-100/80">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleCollapse(level1.id)}
                        className="text-gray-400 hover:text-gray-700 p-0.5 shrink-0"
                      >
                        {isL1Collapsed ? (
                          <ChevronRight className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <span className="bg-blue-600 text-white font-bold text-[9px] px-1.5 py-0.2 rounded-full shrink-0">
                        一级
                      </span>
                      <L1Icon className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      <span className="font-bold text-xs text-gray-900 truncate">{level1.name}</span>
                      <span className="text-[10px] text-gray-400 font-mono shrink-0">[{level1.code}]</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateMenuItem(level1.id, {
                          status: level1.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
                        })
                      }
                      className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                        level1.status === 'ENABLED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {level1.status === 'ENABLED' ? '启用' : '禁用'}
                    </button>
                  </div>

                  {/* Level 1 Actions Row */}
                  <div className="flex items-center justify-between gap-1 text-[10px] px-1">
                    <div className="flex items-center gap-1 text-gray-500">
                      <span>序:{level1.sortOrder}</span>
                      <div className="inline-flex rounded border border-gray-200 overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() => moveMenuItem(level1.id, 'UP')}
                          className="px-1 py-0.2 hover:bg-gray-100 text-[8px]"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMenuItem(level1.id, 'DOWN')}
                          className="px-1 py-0.2 hover:bg-gray-100 text-[8px] border-l border-gray-200"
                        >
                          ▼
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenAddChild(level1)}
                        className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg text-[10px] flex items-center gap-0.5"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>加子级</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEditMenu(level1)}
                        className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[10px] flex items-center gap-0.5"
                      >
                        <Edit2 className="w-2.5 h-2.5" />
                        <span>编辑</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(level1)}
                        className="p-1 text-red-500 hover:text-red-700 rounded-lg text-[10px]"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Level 2 Children */}
                  {!isL1Collapsed && level1.children && level1.children.length > 0 && (
                    <div className="space-y-2 pl-2 ml-1.5 border-l-2 border-blue-200">
                      {level1.children.map(level2 => {
                        const isL2Collapsed = collapsedNodes[level2.id];

                        return (
                          <div
                            key={level2.id}
                            className="bg-amber-50/40 rounded-xl p-2 border border-amber-100 space-y-1.5"
                          >
                            {/* Level 2 Header */}
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleCollapse(level2.id)}
                                  className="text-gray-400 hover:text-gray-700 p-0.5 shrink-0"
                                >
                                  {isL2Collapsed ? (
                                    <ChevronRight className="w-3 h-3" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3" />
                                  )}
                                </button>
                                <span className="bg-amber-500 text-white font-bold text-[9px] px-1.5 py-0.2 rounded shrink-0">
                                  二级
                                </span>
                                <span className="font-bold text-[11px] text-gray-800 truncate">
                                  {level2.name}
                                </span>
                                <span className="text-[9px] text-gray-400 font-mono shrink-0">
                                  [{level2.code}]
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  updateMenuItem(level2.id, {
                                    status: level2.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
                                  })
                                }
                                className={`text-[8px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                                  level2.status === 'ENABLED'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-gray-200 text-gray-500'
                                }`}
                              >
                                {level2.status === 'ENABLED' ? '启用' : '禁用'}
                              </button>
                            </div>

                            {/* Level 2 Actions */}
                            <div className="flex items-center justify-between gap-1 text-[10px]">
                              <div className="flex items-center gap-1 text-gray-500">
                                <span>序:{level2.sortOrder}</span>
                                <div className="inline-flex rounded border border-gray-200 overflow-hidden bg-white">
                                  <button
                                    type="button"
                                    onClick={() => moveMenuItem(level2.id, 'UP')}
                                    className="px-1 py-0.2 hover:bg-gray-100 text-[8px]"
                                  >
                                    ▲
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveMenuItem(level2.id, 'DOWN')}
                                    className="px-1 py-0.2 hover:bg-gray-100 text-[8px] border-l border-gray-200"
                                  >
                                    ▼
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenAddChild(level2)}
                                  className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded text-[9px]"
                                >
                                  +三级
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditMenu(level2)}
                                  className="px-1.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded text-[9px]"
                                >
                                  编辑
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(level2)}
                                  className="p-0.5 text-red-500 rounded"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Level 3 Children */}
                            {!isL2Collapsed && level2.children && level2.children.length > 0 && (
                              <div className="space-y-1 pl-2 ml-1 border-l-2 border-dashed border-purple-200">
                                {level2.children.map(level3 => (
                                  <div
                                    key={level3.id}
                                    className="bg-white p-1.5 rounded-lg border border-gray-200 space-y-1"
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <div className="flex items-center gap-1 min-w-0">
                                        <span className="bg-purple-600 text-white font-bold text-[8px] px-1 py-0.2 rounded shrink-0">
                                          三级
                                        </span>
                                        <span className="font-semibold text-[10px] text-gray-800 truncate">
                                          {level3.name}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateMenuItem(level3.id, {
                                            status: level3.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
                                          })
                                        }
                                        className={`text-[8px] px-1 py-0.2 rounded-full font-bold shrink-0 ${
                                          level3.status === 'ENABLED'
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-gray-200 text-gray-500'
                                        }`}
                                      >
                                        {level3.status === 'ENABLED' ? '启用' : '禁用'}
                                      </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-1 text-[9px] text-gray-500">
                                      <span>[{level3.code}] 序:{level3.sortOrder}</span>
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => handleOpenEditMenu(level3)}
                                          className="text-blue-600 font-bold hover:underline"
                                        >
                                          编辑
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setDeleteTarget(level3)}
                                          className="text-red-500 hover:underline"
                                        >
                                          删除
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 3: 代理商账号权限预设管理 (主账号权限预设 + 子账号权限预设) */}
      {/* ========================================================================= */}
      {subTab === 'SUB_ACCOUNT_PRESETS' && (
        <AgentAccountPresetManager />
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: 修改层级政策 (Mobile Adapted) */}
      {/* ========================================================================= */}
      {editingLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-2xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm max-h-[88vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <Edit3 className="w-4 h-4 text-blue-400 shrink-0" />
                <h3 className="font-bold text-xs truncate">修改层级政策 ({editingLevel.role})</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingLevel(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSaveEditedLevel} className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs">
              <div className="space-y-2">
                <label className="block font-bold text-gray-700">层级显示名称:</label>
                <input
                  type="text"
                  value={editingLevel.title}
                  onChange={e => setEditingLevel({ ...editingLevel, title: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-bold text-gray-700">层级职责描述:</label>
                <textarea
                  rows={2}
                  value={editingLevel.desc}
                  onChange={e => setEditingLevel({ ...editingLevel, desc: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              {/* Policy Inputs */}
              {editingLevel.role === 'LEVEL_1' ? (
                <div className="space-y-2 bg-orange-50/70 p-2.5 rounded-xl border border-orange-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-orange-900 text-[11px]">城市梯次招商政策</span>
                    <span className="text-[10px] text-orange-700">依城市规模独立设费</span>
                  </div>
                  {/* City Tier Tabs */}
                  <div className="grid grid-cols-4 gap-1">
                    {(['TIER_1', 'TIER_2', 'TIER_3', 'TIER_OTHER'] as CityTier[]).map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedCityTier(t)}
                        className={`py-1 rounded text-[10px] font-bold ${
                          selectedCityTier === t ? 'bg-orange-600 text-white' : 'bg-white text-gray-700'
                        }`}
                      >
                        {t === 'TIER_1' ? '一类' : t === 'TIER_2' ? '二类' : t === 'TIER_3' ? '三类' : '其他'}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[10px] text-gray-600 block">合作费用(元):</label>
                      <input
                        type="number"
                        value={editingLevel.cityTierPolicies?.[selectedCityTier]?.cooperationFee || 0}
                        onChange={e => handleTierPolicyChange('cooperationFee', Number(e.target.value))}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-600 block">履约保证金(元):</label>
                      <input
                        type="number"
                        value={editingLevel.cityTierPolicies?.[selectedCityTier]?.depositAmount || 0}
                        onChange={e => handleTierPolicyChange('depositAmount', Number(e.target.value))}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 bg-orange-50/70 p-2.5 rounded-xl border border-orange-200">
                  <span className="font-bold text-orange-900 text-[11px]">默认合作费用与保证金</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-gray-600 block">合作费用(元):</label>
                      <input
                        type="number"
                        value={editingLevel.defaultPolicy?.cooperationFee || 0}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setEditingLevel({
                            ...editingLevel,
                            defaultPolicy: {
                              ...editingLevel.defaultPolicy!,
                              cooperationFee: val,
                            },
                          });
                        }}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-600 block">履约保证金(元):</label>
                      <input
                        type="number"
                        value={editingLevel.defaultPolicy?.depositAmount || 0}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setEditingLevel({
                            ...editingLevel,
                            defaultPolicy: {
                              ...editingLevel.defaultPolicy!,
                              depositAmount: val,
                            },
                          });
                        }}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Hardware & Permissions */}
              <div className="space-y-2 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                <span className="font-bold text-gray-800 text-[11px]">权限配置</span>
                <div>
                  <label className="text-[10px] text-gray-600 block">智能硬件申领额度:</label>
                  <input
                    type="text"
                    value={editingLevel.hardwareQuota}
                    onChange={e => setEditingLevel({ ...editingLevel, hardwareQuota: e.target.value })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-gray-700">允许开设下级代理商:</span>
                  <input
                    type="checkbox"
                    checked={editingLevel.canAddAgents}
                    onChange={e => setEditingLevel({ ...editingLevel, canAddAgents: e.target.checked })}
                    className="rounded text-orange-600 w-4 h-4"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditingLevel(null)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg text-xs"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg text-xs shadow-2xs"
                >
                  保存修改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: 添加自定义层级 (Mobile Adapted) */}
      {/* ========================================================================= */}
      {isAddLevelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-2xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <h3 className="font-bold text-xs">添加自定义代理层级</h3>
              <button
                type="button"
                onClick={() => setIsAddLevelModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomLevel} className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-0.5">层级标识代码 (英文字符):</label>
                <input
                  type="text"
                  value={newRoleCode}
                  onChange={e => setNewRoleCode(e.target.value)}
                  placeholder="如 LEVEL_3, COMMUNITY_AGENT..."
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-0.5">层级显示名称:</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="如 三级代理商 (社区网格合伙人)"
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-0.5">职责描述:</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-600 mb-0.5">合作费用(元):</label>
                  <input
                    type="number"
                    value={newCooperationFee}
                    onChange={e => setNewCooperationFee(Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-600 mb-0.5">履约保证金(元):</label>
                  <input
                    type="number"
                    value={newDepositAmount}
                    onChange={e => setNewDepositAmount(Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">设备申领额度说明:</label>
                <input
                  type="text"
                  value={newHardwareQuota}
                  onChange={e => setNewHardwareQuota(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-gray-700 font-medium">允许开设下级代理:</span>
                <input
                  type="checkbox"
                  checked={newCanAddAgents}
                  onChange={e => setNewCanAddAgents(e.target.checked)}
                  className="rounded text-orange-600 w-4 h-4"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsAddLevelModalOpen(false)}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 font-semibold rounded-lg text-xs"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-orange-600 text-white font-bold rounded-lg text-xs shadow-2xs"
                >
                  确认添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: 新增/编辑菜单项 (Mobile Adapted) */}
      {/* ========================================================================= */}
      {isMenuModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-2xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <h3 className="font-bold text-xs">
                {isMenuEditing ? '编辑菜单项' : `新增【${menuFormLevel}级】菜单`}
              </h3>
              <button
                type="button"
                onClick={() => setIsMenuModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMenuForm} className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-0.5">菜单名称:</label>
                <input
                  type="text"
                  value={menuFormName}
                  onChange={e => setMenuFormName(e.target.value)}
                  placeholder="如 数据看板、分账明细..."
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-0.5">菜单英文标识 (code):</label>
                <input
                  type="text"
                  value={menuFormCode}
                  onChange={e => setMenuFormCode(e.target.value)}
                  placeholder="如 dashboard, settlement..."
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-600 mb-0.5">排序权重:</label>
                  <input
                    type="number"
                    value={menuFormSortOrder}
                    onChange={e => setMenuFormSortOrder(Number(e.target.value))}
                    className="w-full px-2 py-1 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-600 mb-0.5">初始状态:</label>
                  <select
                    value={menuFormStatus}
                    onChange={e => setMenuFormStatus(e.target.value as any)}
                    className="w-full px-2 py-1 border border-gray-300 rounded-lg text-xs bg-white"
                  >
                    <option value="ENABLED">已启用</option>
                    <option value="DISABLED">已禁用</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">路由路径 (可选):</label>
                <input
                  type="text"
                  value={menuFormPath}
                  onChange={e => setMenuFormPath(e.target.value)}
                  placeholder="/dashboard, /settings..."
                  className="w-full px-2 py-1 border border-gray-300 rounded-lg text-xs font-mono"
                />
              </div>

              {/* Roles Multi-select */}
              <div>
                <label className="block text-[10px] text-gray-600 mb-1">可见角色授权:</label>
                <div className="space-y-1">
                  {ALL_ROLES.map(r => {
                    const isChecked = menuFormRoles.includes(r.role);
                    return (
                      <label key={r.role} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => {
                            if (e.target.checked) {
                              setMenuFormRoles([...menuFormRoles, r.role]);
                            } else {
                              setMenuFormRoles(menuFormRoles.filter(x => x !== r.role));
                            }
                          }}
                          className="rounded text-blue-600 w-3.5 h-3.5"
                        />
                        <span className="text-[11px] text-gray-700">{r.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsMenuModalOpen(false)}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 font-semibold rounded-lg text-xs"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg text-xs shadow-2xs"
                >
                  保存菜单项
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialogs: Reset & Delete */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-2xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl p-4 w-full max-w-xs space-y-3">
            <h4 className="font-bold text-sm text-gray-900">重置菜单树</h4>
            <p className="text-xs text-gray-500">确定要将后台自定义菜单重置回系统初始默认结构吗？</p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-3 py-1 bg-gray-100 rounded-lg text-xs text-gray-700"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMenuTree();
                  setResetConfirmOpen(false);
                  showToast('已重置回系统初始默认菜单');
                }}
                className="px-3 py-1 bg-red-600 text-white font-bold rounded-lg text-xs shadow-2xs"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-2xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl p-4 w-full max-w-xs space-y-3">
            <h4 className="font-bold text-sm text-gray-900">删除菜单项</h4>
            <p className="text-xs text-gray-500">
              确定要删除【{deleteTarget.name}】吗？若包含下级子菜单将一并移除。
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1 bg-gray-100 rounded-lg text-xs text-gray-700"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMenuItem(deleteTarget.id);
                  setDeleteTarget(null);
                  showToast(`已删除【${deleteTarget.name}】`);
                }}
                className="px-3 py-1 bg-red-600 text-white font-bold rounded-lg text-xs shadow-2xs"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
