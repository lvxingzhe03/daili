import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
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
  AlertCircle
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
  const { currentUser } = useApp();
  const isPlatformAdmin = currentUser.role === 'HEADQUARTERS';

  const [savedMessage, setSavedMessage] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-orange-600" />
            <h2 className="text-base font-bold text-gray-900">
              代理商层级与业务套件分润规则配置
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700 border border-orange-200">
              平台管理员权限
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            允许平台管理员修改与添加层级规则 · 全局定义各层级代理基准分润、银盛准入要求与管理权限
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              <div className="flex items-center gap-1.5 text-orange-400 font-semibold mb-1">
                <Utensils className="w-4 h-4" />
                <span>1. 到店业务技术服务费</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  step="0.05"
                  disabled={!isPlatformAdmin}
                  value={hqConfig.dineInVal}
                  onChange={e =>
                    setHqConfig({ ...hqConfig, dineInVal: Number(e.target.value) })
                  }
                  className="w-20 px-2 py-1 bg-slate-950 border border-slate-600 rounded text-amber-300 font-mono font-bold"
                />
                <span className="text-slate-400 font-bold">元/单</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                {hqConfig.dineInDesc}
              </span>
            </div>

            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              <div className="flex items-center gap-1.5 text-blue-400 font-semibold mb-1">
                <Bike className="w-4 h-4" />
                <span>2. 外卖业务技术服务费</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  step="0.05"
                  disabled={!isPlatformAdmin}
                  value={hqConfig.takeawayVal}
                  onChange={e =>
                    setHqConfig({ ...hqConfig, takeawayVal: Number(e.target.value) })
                  }
                  className="w-20 px-2 py-1 bg-slate-950 border border-slate-600 rounded text-amber-300 font-mono font-bold"
                />
                <span className="text-slate-400 font-bold">元/份</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                {hqConfig.takeawayDesc}
              </span>
            </div>

            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              <div className="flex items-center gap-1.5 text-purple-400 font-semibold mb-1">
                <Monitor className="w-4 h-4" />
                <span>3. 收银机基准技术费率</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  step="1"
                  disabled={!isPlatformAdmin}
                  value={hqConfig.cashierVal}
                  onChange={e =>
                    setHqConfig({ ...hqConfig, cashierVal: Number(e.target.value) })
                  }
                  className="w-20 px-2 py-1 bg-slate-950 border border-slate-600 rounded text-amber-300 font-mono font-bold"
                />
                <span className="text-slate-400 font-bold">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                {hqConfig.cashierDesc}
              </span>
            </div>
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

                {isPlatformAdmin && cfg.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleRemoveLevel(cfg.role)}
                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs"
                    title="删除该自定义层级"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* 3 Business Splits Inputs */}
              <div>
                <h4 className="text-xs font-bold text-gray-800 mb-2">
                  默认业务套件基准分润设定：
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {/* Dine-in */}
                  <div className="p-2.5 bg-orange-50/60 rounded-xl border border-orange-100 space-y-1">
                    <div className="flex items-center gap-1 font-semibold text-orange-950 text-[11px]">
                      <Utensils className="w-3 h-3 text-orange-600" />
                      <span>1. 到店业务</span>
                    </div>
                    <div className="text-[10px] text-gray-500">按单结算</div>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        disabled={!isPlatformAdmin}
                        value={cfg.dineInVal}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setLevelConfigs(prev =>
                            prev.map((c, i) => (i === idx ? { ...c, dineInVal: val } : c))
                          );
                        }}
                        className="w-16 px-2 py-1 border border-orange-300 rounded-lg text-xs font-bold text-orange-700 bg-white"
                      />
                      <span className="font-bold text-[10px] text-gray-600">元/单</span>
                    </div>
                  </div>

                  {/* Takeaway */}
                  <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100 space-y-1">
                    <div className="flex items-center gap-1 font-semibold text-blue-950 text-[11px]">
                      <Bike className="w-3 h-3 text-blue-600" />
                      <span>2. 外卖业务</span>
                    </div>
                    <div className="text-[10px] text-gray-500">份数结算</div>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        disabled={!isPlatformAdmin}
                        value={cfg.takeawayVal}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setLevelConfigs(prev =>
                            prev.map((c, i) => (i === idx ? { ...c, takeawayVal: val } : c))
                          );
                        }}
                        className="w-16 px-2 py-1 border border-blue-300 rounded-lg text-xs font-bold text-blue-700 bg-white"
                      />
                      <span className="font-bold text-[10px] text-gray-600">元/份</span>
                    </div>
                  </div>

                  {/* Cashier (Strictly Percentage) */}
                  <div className="p-2.5 bg-purple-50/60 rounded-xl border border-purple-100 space-y-1">
                    <div className="flex items-center gap-1 font-semibold text-purple-950 text-[11px]">
                      <Monitor className="w-3 h-3 text-purple-600" />
                      <span>3. 收银机业务</span>
                    </div>
                    <div className="text-[10px] text-gray-500">溢价分成</div>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="5"
                        disabled={!isPlatformAdmin}
                        value={cfg.cashierVal}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setLevelConfigs(prev =>
                            prev.map((c, i) => (i === idx ? { ...c, cashierVal: val } : c))
                          );
                        }}
                        className="w-16 px-2 py-1 border border-purple-300 rounded-lg text-xs font-bold text-purple-700 bg-white"
                      />
                      <span className="font-bold text-[10px] text-gray-600">%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hardware Quota & Permissions */}
              <div className="space-y-1.5 text-[11px] text-gray-600 pt-2 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span>智能桌牌音箱申领额度:</span>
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
                      className="px-2 py-0.5 border border-gray-300 rounded text-right font-bold text-gray-900 w-36 text-xs"
                    />
                  ) : (
                    <strong className="text-gray-900">{cfg.hardwareQuota}</strong>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span>开设下级代理商权限:</span>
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
                <div className="flex justify-between items-center">
                  <span>银盛进件/分账准入规则:</span>
                  <strong className="text-blue-700 flex items-center gap-1">
                    <CreditCard className="w-3 h-3 text-blue-600" />
                    {cfg.yinshengRequirement}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>解绑注销审批机制:</span>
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

              {/* 3 Business Splits */}
              <div className="p-3.5 bg-orange-50/60 rounded-xl border border-orange-200 space-y-2">
                <h5 className="font-bold text-orange-950">基准分润套件默认值：</h5>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-gray-600 mb-1">到店 (元/单)：</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newDineInVal}
                      onChange={e => setNewDineInVal(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-600 mb-1">外卖 (元/份)：</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newTakeawayVal}
                      onChange={e => setNewTakeawayVal(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-600 mb-1">收银溢价 (%)：</label>
                    <input
                      type="number"
                      step="1"
                      value={newCashierVal}
                      onChange={e => setNewCashierVal(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-bold"
                    />
                  </div>
                </div>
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
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs"
                >
                  确认添加层级规则
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
