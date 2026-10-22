import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SubAccountPermissionPreset, PermissionKey } from '../../types';
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  DEFAULT_SUB_ACCOUNT_PRESETS
} from '../../utils/permissionUtils';
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Check,
  X,
  AlertCircle,
  CheckCircle2,
  Sliders,
  Users,
  Store,
  Wallet,
  Speaker,
  Lock,
  Layers,
  Sparkles
} from 'lucide-react';

export const SubAccountPresetManager: React.FC = () => {
  const {
    subAccountPresets,
    addPermissionPreset,
    updatePermissionPreset,
    deletePermissionPreset,
    resetPermissionPresets,
    currentUser,
  } = useApp();

  // Modal / Form state for Add or Edit
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPermissions, setFormPermissions] = useState<PermissionKey[]>([]);

  // Delete confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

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

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingPresetId(null);
    setFormName('');
    setFormDesc('');
    // Default to the first group or a standard starter set
    setFormPermissions([
      'store:create',
      'store:edit',
      'finance:view_orders',
      'device:view_status'
    ]);
    setIsEditorOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (preset: SubAccountPermissionPreset) => {
    setEditingPresetId(preset.id);
    setFormName(preset.name);
    setFormDesc(preset.desc);
    setFormPermissions([...preset.permissions]);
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
      alert('请输入预设模板名称');
      return;
    }

    if (editingPresetId) {
      updatePermissionPreset(editingPresetId, {
        name: formName.trim(),
        desc: formDesc.trim(),
        permissions: formPermissions,
      });
      showToast(`「${formName.trim()}」预设模板已更新，即时同步至开设子账号！`);
    } else {
      addPermissionPreset({
        name: formName.trim(),
        desc: formDesc.trim() || '自定义岗位权限预设模板',
        permissions: formPermissions,
      });
      showToast(`新增预设模板「${formName.trim()}」已成功创建！`);
    }

    setIsEditorOpen(false);
  };

  // Delete action
  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      const target = subAccountPresets.find(p => p.id === deleteConfirmId);
      deletePermissionPreset(deleteConfirmId);
      showToast(`预设模板「${target?.name || ''}」已删除！`);
      setDeleteConfirmId(null);
    }
  };

  // Reset action
  const handleConfirmReset = () => {
    resetPermissionPresets();
    showToast('已恢复出厂默认的 4 个岗位权限预设模板！');
    setIsResetConfirmOpen(false);
  };

  // Helper to count permissions by category for a preset
  const getCategoryStats = (permissions: PermissionKey[]) => {
    const stats: Record<string, number> = {
      store: 0,
      agent: 0,
      finance: 0,
      hardware: 0,
      security: 0,
    };
    permissions.forEach(k => {
      const def = ALL_PERMISSIONS.find(p => p.key === k);
      if (def && stats[def.category] !== undefined) {
        stats[def.category]++;
      }
    });
    return stats;
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-normal">
            数据已即时同步至「代理与层级架构-开设新子账号-权限快捷预设」
          </span>
        </div>
      )}

      {/* Top Banner & Action Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2 whitespace-nowrap">
              <Sliders className="w-4 h-4 text-orange-600 shrink-0" />
              <span>子账号权限预设模板列表</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200 whitespace-nowrap shrink-0">
              共 {subAccountPresets.length} 个模板
            </span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            配置代理商在<strong>「代理与层级架构 - 开设新子账号」</strong>时的权限快捷预设。支持修改预设模板名称、业务说明及各功能权限明细勾选，亦可随时新增或删除自定义模板。
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-xs rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="恢复出厂内置4个权限预设模板"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <span>恢复默认预设</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>新增权限预设模板</span>
          </button>
        </div>
      </div>

      {/* Preset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subAccountPresets.map((preset, idx) => {
          const stats = getCategoryStats(preset.permissions);
          return (
            <div
              key={preset.id}
              className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-2xs hover:border-orange-300 transition-all flex flex-col justify-between space-y-3.5 relative group"
            >
              <div className="space-y-2.5">
                {/* Header Row */}
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-sm shrink-0 border border-orange-100">
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-gray-900 text-sm">
                          {preset.name}
                        </h4>
                        {preset.isBuiltin ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-600 border border-gray-200 whitespace-nowrap shrink-0">
                            系统默认
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap shrink-0">
                            自定义模板
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-gray-400 font-mono block truncate">
                        模板ID: {preset.id}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(preset)}
                      className="px-2.5 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" />
                      <span>编辑修改</span>
                    </button>
                    {subAccountPresets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(preset.id)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>删除</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-600 bg-gray-50/70 p-3 rounded-xl border border-gray-100 leading-relaxed">
                  {preset.desc || '暂无职责定位说明'}
                </p>
              </div>

              {/* Bottom: Permission breakdown chips */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    已勾选权限项：
                  </span>
                  <span className="text-xs font-bold text-orange-600 font-mono">
                    {preset.permissions.length} / {ALL_PERMISSIONS.length} 项
                  </span>
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className={`px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                    stats.store > 0 ? 'bg-purple-50 text-purple-700 border-purple-200 font-semibold' : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}>
                    <Store className="w-3 h-3" />
                    实体商户: {stats.store}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                    stats.agent > 0 ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold' : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}>
                    <Users className="w-3 h-3" />
                    渠道网络: {stats.agent}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                    stats.finance > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold' : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}>
                    <Wallet className="w-3 h-3" />
                    财务流水: {stats.finance}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                    stats.hardware > 0 ? 'bg-amber-50 text-amber-700 border-amber-200 font-semibold' : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}>
                    <Speaker className="w-3 h-3" />
                    音箱硬件: {stats.hardware}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                    stats.security > 0 ? 'bg-rose-50 text-rose-700 border-rose-200 font-semibold' : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}>
                    <Lock className="w-3 h-3" />
                    账号安全: {stats.security}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: Add / Edit Sub-Account Permission Preset */}
      {/* ========================================================================= */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {editingPresetId ? `编辑子账号权限预设模板` : '新增子账号权限预设模板'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    配置模板名称、岗位定位说明及功能权限勾选，保存后立即同步至开设子账号快捷预设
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
                    预设模板名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="例如：招商拓店专员模板 / 财务出纳专员 / 运维巡检专员"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    模板业务职责定位说明
                  </label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={e => setFormDesc(e.target.value)}
                    placeholder="简述该预设模板适用的岗位职责与权限授权边界..."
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
                      按业务模块细化勾选子账号的执行与操作权限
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
                    const someInGroupSelected = groupKeys.some(k => formPermissions.includes(k));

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
                  保存预设配置
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Delete Confirmation */}
      {/* ========================================================================= */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">删除预设模板确认</h4>
                <p className="text-xs text-slate-500">此操作将移除该快捷权限模板</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              确认要删除预设模板<strong>「{subAccountPresets.find(p => p.id === deleteConfirmId)?.name}」</strong>吗？删除后在开设新子账号时将不再显示此预设（已分配账号不受影响）。
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                确认删除
              </button>
            </div>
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
                <h4 className="font-bold text-slate-900 text-sm">恢复出厂默认预设</h4>
                <p className="text-xs text-slate-500">重置为系统出厂的 4 个岗位模板</p>
              </div>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1">
              <p>将恢复以下 4 个官方预设模板：</p>
              <ul className="list-disc list-inside text-[11px] text-slate-500 space-y-0.5">
                <li>全功能总控管理员</li>
                <li>招商拓店专员模板</li>
                <li>财务与流水对账模板</li>
                <li>门店运维与硬件调配模板</li>
              </ul>
            </div>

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
