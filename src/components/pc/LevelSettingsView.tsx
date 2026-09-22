import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomMenuTreeView } from './CustomMenuTreeView';
import {
  Sliders,
  Shield,
  Layers,
  Building,
  CheckCircle2,
  Lock,
  Zap,
  Users,
  Store,
  Utensils,
  Bike,
  Monitor,
  CreditCard,
  ShieldCheck,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  AlertCircle,
  FolderTree,
  Settings
} from 'lucide-react';

interface LevelRuleConfig {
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
}

export const LevelSettingsView: React.FC = () => {
  const { currentUser, switchUser } = useApp();
  const isPlatformAdmin = currentUser.role === 'HEADQUARTERS';
  const [activeTab, setActiveTab] = useState<'RULES' | 'CUSTOM_MENU'>('RULES');

  const [savedMessage, setSavedMessage] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState<LevelRuleConfig | null>(null);

  // New level modal state
  const [newRoleCode, setNewRoleCode] = useState('LEVEL_3');
  const [newTitle, setNewTitle] = useState('三级代理商 (社区网格合伙人)');
  const [newDesc, setNewDesc] = useState('负责特定商圈或社区网格化门店拓展与运维，享有直拓门店分润');
  const [newDineInVal, setNewDineInVal] = useState(0.5);
  const [newTakeawayVal, setNewTakeawayVal] = useState(0.5);
  const [newCashierVal, setNewCashierVal] = useState(25);
  const [newHardwareQuota, setNewHardwareQuota] = useState('单次申领≤20套');
  const [newCanAddAgents, setNewCanAddAgents] = useState(false);
  const [newYinshengRequirement, setNewYinshengRequirement] = useState('进件通过后方可激活分润');
  const [newColorTheme, setNewColorTheme] = useState('teal');

  const [hqConfig, setHqConfig] = useState({
    title: '👑 拼就乐平台总部 (最高平台运营中枢 · 根节点)',
    desc: '全网最高治理与资金清算机构，统筹全国地市代理授权、银盛特约商户母总账与智能硬件总仓池',
    dineInVal: 0.3,
    dineInDesc: '平台到店技术服务费 (元/单)',
    takeawayVal: 0.3,
    takeawayDesc: '平台外卖技术服务费 (元/份)',
    cashierVal: 10,
    cashierDesc: '平台收银基准技术抽成 (%)',
    hardwareQuota: '全网总资产池 · 无限量调配',
    canAddAgents: '全网各级代理及直属机构均可开设',
    canSetCommission: '可统筹并锁定全网分润上限',
    yinshengRequirement: '银盛资金清算通道总直连 (母账户直通)',
    canDeleteStore: '拥有全网解绑/注销最高终审权',
  });

  const [levelConfigs, setLevelConfigs] = useState<LevelRuleConfig[]>([
    {
      role: 'LEVEL_1',
      title: '一级代理商 (城市合伙人)',
      desc: '享有地级市独家授权，可开设二级服务商、招商代理及直辖签约门店',
      dineInVal: 1.5,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: 1.5,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: 60,
      cashierDesc: '收银溢价分成比例 (%)',
      hardwareQuota: '无限制 / 按需下发',
      canAddAgents: true,
      canSetCommission: true,
      yinshengRequirement: '进件通过后方可激活分润',
      canDeleteStore: '需提交平台总部审批',
      themeBorder: 'border-l-4 border-l-orange-500',
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
    },
    {
      role: 'LEVEL_2',
      title: '二级代理商 (区域服务商)',
      desc: '负责区县级/商圈的门店运维与硬件部署，可招募招商代理及渠道合作伙伴',
      dineInVal: 0.8,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: 0.8,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: 40,
      cashierDesc: '收银溢价分成比例 (%)',
      hardwareQuota: '单次申领≤200套',
      canAddAgents: true,
      canSetCommission: true,
      yinshengRequirement: '进件通过后方可激活分润',
      canDeleteStore: '需提交平台总部审批',
      themeBorder: 'border-l-4 border-l-blue-500',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      role: 'INVESTMENT_AGENT',
      title: '招商代理 (专业拓店合伙人)',
      desc: '聚焦线下餐饮门店开发与签约入驻，获得直拓门店持续交易流水提成',
      dineInVal: 0.5,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: 0.5,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: 30,
      cashierDesc: '收银溢价分成比例 (%)',
      hardwareQuota: '单次申领≤50套',
      canAddAgents: false,
      canSetCommission: false,
      yinshengRequirement: '进件通过后方可激活分润',
      canDeleteStore: '需提交平台总部审批',
      themeBorder: 'border-l-4 border-l-emerald-500',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    {
      role: 'PARTNER',
      title: '合作伙伴 (渠道BD/转介绍)',
      desc: '通过社会化资源转介绍餐饮商家入驻，获得长期被动分润',
      dineInVal: 0.3,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: 0.3,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: 20,
      cashierDesc: '收银溢价分成比例 (%)',
      hardwareQuota: '根据商户需求下发',
      canAddAgents: false,
      canSetCommission: false,
      yinshengRequirement: '进件通过后方可激活分润',
      canDeleteStore: '需提交平台总部审批',
      themeBorder: 'border-l-4 border-l-purple-500',
      badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    },
  ]);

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
      dineInVal: newDineInVal,
      dineInDesc: '到店保底抽奖分润 (元/单)',
      takeawayVal: newTakeawayVal,
      takeawayDesc: '外卖保底份数分润 (元/份)',
      cashierVal: newCashierVal,
      cashierDesc: '收银溢价分成比例 (%)',
      hardwareQuota: newHardwareQuota,
      canAddAgents: newCanAddAgents,
      canSetCommission: newCanAddAgents,
      yinshengRequirement: newYinshengRequirement,
      canDeleteStore: '需提交平台总部审批',
      themeBorder: borderClass,
      badgeClass: badge,
      isCustom: true,
    };

    setLevelConfigs(prev => [...prev, newRule]);
    setIsAddModalOpen(false);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  // Remove custom level
  const handleRemoveLevel = (roleCode: string) => {
    setLevelConfigs(prev => prev.filter(c => c.role !== roleCode));
  };

  // Open edit modal for any level
  const handleOpenEditModal = (cfg: LevelRuleConfig) => {
    setEditingLevel({ ...cfg });
  };

  // Save edited level
  const handleSaveEditedLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLevel) return;
    setLevelConfigs(prev =>
      prev.map(c => (c.role === editingLevel.role ? { ...editingLevel } : c))
    );
    setEditingLevel(null);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  // Permission Guard for System Settings (系统设置是平台管理员才有的权限)
  if (!isPlatformAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-xl mx-auto my-12 shadow-2xs space-y-4 animate-in fade-in">
        <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200">
          <Lock className="w-7 h-7" />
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
            <ShieldCheck className="w-4 h-4" />
            <span>切换为平台总部超级管理员 (立即访问)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Header & Tab Navigation */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-slate-900">系统设置</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  平台管理员特权 (总部中心)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                统一配置全网代理商层级与分润准入规则、管理后台导航自定义树形目录结构
              </p>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-3 border-b border-slate-200 pt-1">
          <button
            type="button"
            onClick={() => setActiveTab('RULES')}
            className={`pb-3 px-4 text-xs font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
              activeTab === 'RULES'
                ? 'text-orange-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>代理商层级与权限规则配置</span>
            {activeTab === 'RULES' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600 rounded-full" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CUSTOM_MENU')}
            className={`pb-3 px-4 text-xs font-bold transition-all relative flex items-center gap-2 cursor-pointer ${
              activeTab === 'CUSTOM_MENU'
                ? 'text-blue-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FolderTree className="w-4 h-4" />
            <span>后台自定义菜单</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
              树形结构配置
            </span>
            {activeTab === 'CUSTOM_MENU' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* Tab 2: Custom Menu Tree */}
      {activeTab === 'CUSTOM_MENU' && <CustomMenuTreeView />}

      {/* Tab 1: Rules & Permissions */}
      {activeTab === 'RULES' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Header */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-orange-600" />
                <h2 className="text-base font-bold text-gray-900">
                  代理商层级与权限规则配置
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700 border border-orange-200">
                  平台管理员权限
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                允许平台管理员修改与添加层级规则 · 定义各层级代理硬件额度、开设下级与银盛准入要求（具体业务分润下沉至门店层面配置）
              </p>
            </div>

            {isPlatformAdmin && (
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>添加新层级规则</span>
              </button>
            )}
          </div>

      {savedMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>全局层级与分润规则已成功更新并保存！全网代理招商及门店开户标准已同步生效。</span>
        </div>
      )}

      {/* Admin Notice */}
      {!isPlatformAdmin && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            您当前以 <strong>{currentUser.levelName}</strong> 身份查看平台层级规则；平台管理员（总部账号）可直接在线修改与新增层级规则。
          </span>
        </div>
      )}

      <form onSubmit={handleSaveAll} className="space-y-4">
        {/* HQ Root Card */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
                {hqConfig.title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{hqConfig.desc}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-amber-400/20 text-amber-300 border border-amber-400/30 w-fit">
              ROOT_NODE · 顶级节点
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              <span className="text-slate-400 block text-[11px] mb-1">银盛清算通道</span>
              <strong className="text-amber-300 font-medium block">
                {hqConfig.yinshengRequirement}
              </strong>
            </div>
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              <span className="text-slate-400 block text-[11px] mb-1">智能硬件仓池</span>
              <strong className="text-amber-300 font-medium block">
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
              <span>业务设置说明：到店保底抽奖、外卖按份分成与收银机溢价等业务分润，现已统一下沉至<strong>各签约门店层面</strong>独立配置。</span>
            </div>
            <span className="text-[11px] font-mono text-amber-400/80 shrink-0">STORE_LEVEL_SETTING</span>
          </div>
        </div>

        {/* Dynamic Level Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {levelConfigs.map((cfg, idx) => (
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
                      title="修改此层级规则"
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
          ))}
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

      {/* Add New Level Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-lg overflow-hidden my-6">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-400" />
                <h3 className="font-bold text-sm text-white">
                  添加新代理层级规则 (平台管理员)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNewLevel} className="p-6 space-y-4 text-xs">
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
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-semibold"
                  >
                    <option value="teal">青碧色 (Teal)</option>
                    <option value="indigo">靛蓝色 (Indigo)</option>
                    <option value="amber">琥珀金 (Amber)</option>
                    <option value="rose">玫瑰红 (Rose)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="newCanAddAgentsCheck"
                  checked={newCanAddAgents}
                  onChange={e => setNewCanAddAgents(e.target.checked)}
                  className="rounded text-orange-600 w-4 h-4"
                />
                <label htmlFor="newCanAddAgentsCheck" className="font-semibold text-gray-800">
                  授予该层级开设其自身下级代理的权限
                </label>
              </div>

              <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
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

      {/* Edit Level Modal */}
      {editingLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-lg overflow-hidden my-6">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-sm text-white">
                  修改代理层级规则 ({editingLevel.role})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingLevel(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedLevel} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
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
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">层级定位与职责描述：</label>
                <textarea
                  rows={2}
                  value={editingLevel.desc}
                  onChange={e => setEditingLevel({ ...editingLevel, desc: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">硬件申领额度：</label>
                  <input
                    type="text"
                    value={editingLevel.hardwareQuota}
                    onChange={e => setEditingLevel({ ...editingLevel, hardwareQuota: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">解绑注销审批机制：</label>
                  <input
                    type="text"
                    value={editingLevel.canDeleteStore}
                    onChange={e => setEditingLevel({ ...editingLevel, canDeleteStore: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">银盛进件/分账准入规则：</label>
                <input
                  type="text"
                  value={editingLevel.yinshengRequirement}
                  onChange={e => setEditingLevel({ ...editingLevel, yinshengRequirement: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-bold text-blue-700"
                />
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
                  className="rounded text-orange-600 w-4 h-4"
                />
                <label htmlFor="editCanAddAgentsCheck" className="font-semibold text-gray-800">
                  授予该层级开设其自身下级代理的权限
                </label>
              </div>

              <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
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
                  <span>保存修改</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </div>
      )}
    </div>
  );
};
