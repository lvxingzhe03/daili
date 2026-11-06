import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PermissionKey } from '../../types';
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
} from '../../utils/permissionUtils';
import {
  ShieldCheck,
  Pencil,
  RotateCcw,
  CheckCircle2,
  Sliders,
  Users,
  Store,
  Wallet,
  Speaker,
  Lock,
  Building2,
  X,
  Info,
  Check,
  Sparkles,
} from 'lucide-react';

export const MasterAccountPresetView: React.FC = () => {
  const {
    masterAccountPreset,
    updateMasterAccountPreset,
    resetMasterAccountPreset,
  } = useApp();

  // Modal / Form state for Editing
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [formName, setFormName] = useState(masterAccountPreset.name);
  const [formDesc, setFormDesc] = useState(masterAccountPreset.desc);
  const [formPermissions, setFormPermissions] = useState<PermissionKey[]>(masterAccountPreset.permissions);

  // Reset confirm state
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Success toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Open Edit Modal
  const handleOpenEdit = () => {
    setFormName(masterAccountPreset.name);
    setFormDesc(masterAccountPreset.desc);
    setFormPermissions([...masterAccountPreset.permissions]);
    setIsEditorOpen(true);
  };

  // Toggle single permission
  const handleTogglePermission = (key: PermissionKey) => {
    setFormPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // Toggle all permissions in a group
  const handleToggleGroup = (keys: PermissionKey[]) => {
    const allSelected = keys.every(k => formPermissions.includes(k));
    if (allSelected) {
      setFormPermissions(prev => prev.filter(k => !keys.includes(k)));
    } else {
      setFormPermissions(prev => Array.from(new Set([...prev, ...keys])));
    }
  };

  // Select all permissions
  const handleSelectAll = () => {
    setFormPermissions(ALL_PERMISSIONS.map(p => p.key));
  };

  // Clear all permissions
  const handleClearAll = () => {
    setFormPermissions([]);
  };

  // Save form
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('请输入主账号预设模板名称');
      return;
    }

    updateMasterAccountPreset({
      name: formName.trim(),
      desc: formDesc.trim(),
      permissions: formPermissions,
    });
    showToast(`主账号预设模板「${formName.trim()}」已成功更新并生效！`);
    setIsEditorOpen(false);
  };

  // Reset action
  const handleConfirmReset = () => {
    resetMasterAccountPreset();
    showToast('已恢复出厂内置的「代理商主账号全权管辖预设」！');
    setIsResetConfirmOpen(false);
  };

  // Helper to count permissions by category for a preset
  const getCategoryStats = (permissions: PermissionKey[]) => {
    const stats: Record<string, { count: number; total: number }> = {
      store: { count: 0, total: 0 },
      agent: { count: 0, total: 0 },
      finance: { count: 0, total: 0 },
      hardware: { count: 0, total: 0 },
      security: { count: 0, total: 0 },
    };

    ALL_PERMISSIONS.forEach(def => {
      if (stats[def.category]) {
        stats[def.category].total++;
        if (permissions.includes(def.key)) {
          stats[def.category].count++;
        }
      }
    });

    return stats;
  };

  const stats = getCategoryStats(masterAccountPreset.permissions);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-normal">
            主账号权限预设已即时同步至新设代理商主账号初始权限矩阵
          </span>
        </div>
      )}

      {/* Top Banner & Action Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2 whitespace-nowrap">
              <Building2 className="w-4 h-4 text-orange-600 shrink-0" />
              <span>主账号权限预设模板</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200 whitespace-nowrap shrink-0">
              系统核心预设 (共 1 个)
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap shrink-0">
              全权主体专享
            </span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            专用于代理商法人代表/超级管理员的最高主账号权限配置。主账号由平台或上级机构开设时默认继承此全权管辖模板，确保新开户即可无障碍推进商户签约、下级开拓、分账结算与智能播报音箱调配。
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-xs rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="恢复出厂默认主账号全权预设"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <span>恢复出厂预设</span>
          </button>
          <button
            type="button"
            onClick={handleOpenEdit}
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Pencil className="w-3.5 h-3.5 shrink-0" />
            <span>修改主账号权限配置</span>
          </button>
        </div>
      </div>

      {/* The 1 Master Account Preset Card */}
      <div className="bg-white rounded-2xl border-2 border-orange-200/90 p-4 sm:p-6 shadow-xs relative overflow-hidden space-y-4 sm:space-y-5">
        {/* Decorative corner tag */}
        <div className="absolute top-0 right-0 bg-gradient-to-l from-orange-500 to-amber-500 text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl shadow-xs tracking-wider flex items-center gap-1 whitespace-nowrap">
          <Sparkles className="w-3 h-3 shrink-0" />
          <span>系统核心主账号预设 · 仅此 1 项</span>
        </div>

        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-5 sm:pt-2">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4 className="font-bold text-gray-900 text-sm sm:text-base">
                  {masterAccountPreset.name}
                </h4>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200 whitespace-nowrap shrink-0">
                  出厂内置标准
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap shrink-0">
                  主账号独占
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-400 font-mono">
                模板唯一标识: {masterAccountPreset.id} · 授权范围: 全业务管辖
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenEdit}
              className="px-3.5 py-1.5 text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span>编辑预设项</span>
            </button>
          </div>
        </div>

        {/* Description Banner */}
        <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/70 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold text-amber-950">职责定位说明：</strong>
            <span>{masterAccountPreset.desc}</span>
          </div>
        </div>

        {/* Category Stats Overview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>已激活功能权限覆盖率：</span>
            </span>
            <span className="text-xs font-bold text-orange-600 font-mono">
              {masterAccountPreset.permissions.length} / {ALL_PERMISSIONS.length} 项 (
              {Math.round((masterAccountPreset.permissions.length / ALL_PERMISSIONS.length) * 100)}%)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            <div className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1 ${
              stats.store.count === stats.store.total
                ? 'bg-purple-50/80 border-purple-200 text-purple-900'
                : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Store className="w-3.5 h-3.5 text-purple-600" />
                <span>实体商户</span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                {stats.store.count} / {stats.store.total} 项{stats.store.count === stats.store.total ? '全开' : '激活'}
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1 ${
              stats.agent.count === stats.agent.total
                ? 'bg-blue-50/80 border-blue-200 text-blue-900'
                : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>渠道网络</span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                {stats.agent.count} / {stats.agent.total} 项全开
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1 ${
              stats.finance.count >= 3
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                <span>财务流水</span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                {stats.finance.count} / {stats.finance.total} 项全开
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1 ${
              stats.hardware.count === stats.hardware.total
                ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Speaker className="w-3.5 h-3.5 text-amber-600" />
                <span>音箱硬件</span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                {stats.hardware.count} / {stats.hardware.total} 项全开
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1 ${
              stats.security.count > 0
                ? 'bg-rose-50/80 border-rose-200 text-rose-900'
                : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Lock className="w-3.5 h-3.5 text-rose-600" />
                <span>账号安全</span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                {stats.security.count} / {stats.security.total} 项激活
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Permission Groups Breakdown */}
        <div className="space-y-3 pt-3 border-t border-gray-100">
          <h5 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-orange-600" />
            <span>主账号预设所包含的具体权限细目</span>
          </h5>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PERMISSION_GROUPS.map(group => {
              const activeCount = group.permissions.filter(p =>
                masterAccountPreset.permissions.includes(p.key)
              ).length;

              return (
                <div
                  key={group.category}
                  className="bg-gray-50/80 rounded-xl p-3 border border-gray-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-gray-200/70">
                    <span className="text-xs font-bold text-gray-800">
                      {group.title}
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-orange-700 bg-orange-100/70 px-1.5 py-0.5 rounded">
                      {activeCount}/{group.permissions.length} 项
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {group.permissions.map(perm => {
                      const isAssigned = masterAccountPreset.permissions.includes(perm.key);
                      return (
                        <div
                          key={perm.key}
                          className={`flex items-start gap-2 text-xs p-1.5 rounded-lg ${
                            isAssigned
                              ? 'bg-white text-gray-900 border border-gray-200/70'
                              : 'text-gray-400 bg-gray-100/50'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isAssigned ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <X className="w-3.5 h-3.5 text-gray-300" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold block leading-tight">
                              {perm.name}
                            </span>
                            <span className="text-[10px] text-gray-400 leading-tight block">
                              {perm.description}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Guidance Notice */}
        <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-200/80 text-xs text-blue-900 space-y-1.5">
          <div className="font-bold flex items-center gap-1.5 text-blue-950">
            <Info className="w-4 h-4 text-blue-600" />
            <span>主账号与子账号权限预设的业务定位区别：</span>
          </div>
          <div className="text-[11px] text-blue-800 leading-relaxed pl-5 space-y-1">
            <p>
              • <strong>主账号权限预设</strong>：专属于代理商机构法定代表人/最高超级管理员，享有全权管辖权。系统固定维护 1 个全能核心预设，确保新建代理商入驻即拥有完整经营能力。
            </p>
            <p>
              • <strong>子账号权限预设</strong>：专属于代理商内部各职能部门员工（如招商专员、财务对账、运维巡检等），支持细粒度岗位分权。若需增设多套岗位预设，请切换至<strong>「子账号权限预设管理」</strong>进行维护。
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: Edit Master Account Permission Preset */}
      {/* ========================================================================= */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    修改主账号核心权限预设模板
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    配置主账号模板名称、职责说明及默认赋予的功能权限矩阵
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* Basic Fields */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    主账号预设模板名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="例如：代理商主账号全权管辖预设"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    职责定位说明
                  </label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={e => setFormDesc(e.target.value)}
                    placeholder="说明该主账号预设模板的授权范围与职责定位..."
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Permission Matrix */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-orange-600" />
                      <span>功能权限明细勾选</span>
                      <span className="text-slate-400 font-normal">
                        (已勾选 <strong className="text-orange-600 font-bold">{formPermissions.length}</strong> / {ALL_PERMISSIONS.length} 项)
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      为主账号分配默认拥有的业务模块与执行权限
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="px-2.5 py-1 text-xs font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 transition-colors cursor-pointer"
                    >
                      全选所有
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      清空已选
                    </button>
                  </div>
                </div>

                {/* Grouped Permissions */}
                <div className="space-y-3">
                  {PERMISSION_GROUPS.map(group => {
                    const groupKeys = group.permissions.map(p => p.key);
                    const allInGroupSelected = groupKeys.every(k => formPermissions.includes(k));

                    return (
                      <div
                        key={group.category}
                        className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-2.5"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                          <div>
                            <span className="text-xs font-bold text-slate-900">
                              {group.title}
                            </span>
                            <span className="text-[11px] text-slate-400 ml-2">
                              {group.description}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleGroup(groupKeys)}
                            className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline cursor-pointer"
                          >
                            {allInGroupSelected ? '取消该类' : '全选该类'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {group.permissions.map(perm => {
                            const isChecked = formPermissions.includes(perm.key);
                            return (
                              <label
                                key={perm.key}
                                className={`flex items-start gap-2.5 p-2.5 rounded-lg border transition-all cursor-pointer ${
                                  isChecked
                                    ? 'bg-orange-50/60 border-orange-300 text-slate-900'
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleTogglePermission(perm.key)}
                                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500 shrink-0 cursor-pointer"
                                />
                                <div className="space-y-0.5 leading-tight">
                                  <div className="text-xs font-bold">
                                    {perm.name}
                                  </div>
                                  <div className="text-[11px] text-slate-400 leading-normal">
                                    {perm.description}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  保存主账号配置
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Reset to Defaults Confirmation */}
      {/* ========================================================================= */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">恢复出厂主账号预设</h4>
                <p className="text-xs text-slate-500">重置为主账号出厂全权预设</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              确认将主账号预设恢复为系统出厂的<strong>「代理商主账号全权管辖预设」</strong>吗？
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                确认恢复默认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
