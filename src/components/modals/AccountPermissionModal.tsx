import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, PermissionKey } from '../../types';
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  hasUserPermission,
  getAssignablePermissionsForUser,
  formatRoleBadge
} from '../../utils/permissionUtils';
import {
  X,
  KeyRound,
  ShieldCheck,
  Lock,
  Unlock,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  User,
  Building,
  AlertCircle,
  CheckCircle2,
  Phone,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

interface AccountPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAccount: UserAccount | null;
}

export const AccountPermissionModal: React.FC<AccountPermissionModalProps> = ({
  isOpen,
  onClose,
  targetAccount
}) => {
  const { currentUser, updateAccountCredentials, resetAccountPassword, switchUser } = useApp();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [operatorRoleName, setOperatorRoleName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'disabled'>('active');
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (targetAccount) {
      setUsername(targetAccount.username || targetAccount.phone || `pjl_${targetAccount.id}`);
      setPassword(targetAccount.password || 'Pjl#888888');
      setOperatorRoleName(targetAccount.operatorRoleName || targetAccount.levelName || '机构负责人');
      setStatus(targetAccount.status === 'disabled' ? 'disabled' : 'active');

      if (targetAccount.permissions && targetAccount.permissions.length > 0) {
        setSelectedPermissions([...targetAccount.permissions]);
      } else {
        // Fallback to role defaults
        const defaults = targetAccount.role === 'HEADQUARTERS'
          ? ALL_PERMISSIONS.map(p => p.key)
          : ALL_PERMISSIONS.filter(p => hasUserPermission(targetAccount, p.key)).map(p => p.key);
        setSelectedPermissions(defaults);
      }
      setSavedSuccess(false);
    }
  }, [targetAccount]);

  if (!isOpen || !targetAccount) return null;

  // Upper level agents can only grant permissions they themselves possess
  const assignablePermissions = getAssignablePermissionsForUser(currentUser);
  const assignableKeys = new Set(assignablePermissions.map(p => p.key));

  const handleTogglePermission = (key: string) => {
    if (currentUser.role !== 'HEADQUARTERS' && !assignableKeys.has(key as PermissionKey)) {
      return; // Cannot assign permission you don't possess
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
      // Filter by assignable
      const filtered = preset.permissions.filter(k => assignableKeys.has(k));
      setSelectedPermissions(filtered);
    }
  };

  const handleSelectAllAssignable = () => {
    const allKeys = assignablePermissions.map(p => p.key);
    setSelectedPermissions(allKeys);
  };

  const handleClearPermissions = () => {
    setSelectedPermissions([]);
  };

  const handleGeneratePassword = () => {
    const newPass = `Pjl#${Math.floor(100000 + Math.random() * 900000)}`;
    setPassword(newPass);
  };

  const handleCopyCredentials = () => {
    const text = `【拼就乐代理商管理系统·登录凭据】\n使用机构: ${targetAccount.name}\n登录账号: ${username}\n登录密码: ${password}\n系统入口: 网页端/移动端端内直接登录\n分配时间: ${new Date().toLocaleString('zh-CN')}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    updateAccountCredentials(targetAccount.id, {
      username: username.trim(),
      password: password.trim(),
      permissions: selectedPermissions,
      operatorRoleName: operatorRoleName.trim(),
      status,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 900);
  };

  const handleSwitchToTest = () => {
    handleSave();
    switchUser(targetAccount.id);
    onClose();
  };

  const badge = formatRoleBadge(targetAccount.role);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-black">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">
                  账号与权限配置中心
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${badge.bg} ${badge.color}`}>
                  {targetAccount.levelName}
                </span>
                {targetAccount.accountType === 'SUB_OPERATOR' && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                    机构子账号/员工
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                为 <strong className="text-gray-800">{targetAccount.name}</strong> 分配独立登录账号、密码凭据与各业务模块精细化权限
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto py-5 space-y-6 flex-1 pr-1">
          {/* Account Meta & Login Credentials Card */}
          <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4.5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <User className="w-4 h-4 text-orange-600" />
                登录账号与安全凭据
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg flex items-center gap-1 shadow-2xs transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                  <span>{copied ? '已复制登录信息' : '复制登录凭据'}</span>
                </button>

                <div className="flex items-center bg-white border border-gray-300 rounded-lg p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setStatus('active')}
                    className={`px-2.5 py-0.5 rounded-md font-bold transition-all ${
                      status === 'active' ? 'bg-emerald-500 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    正常可用
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('disabled')}
                    className={`px-2.5 py-0.5 rounded-md font-bold transition-all ${
                      status === 'disabled' ? 'bg-red-500 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    冻结禁止登录
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-gray-600 font-semibold mb-1">
                  登录账号 (用户名 / 工号) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="如 pjl_sz_01 或手机号"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono font-bold text-gray-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-gray-600 font-semibold">
                    登录密码 <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[11px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-0.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    随机生成
                  </button>
                </div>
                <input
                  type="text"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="请输入登录密码"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono font-bold text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1">
                  岗位/角色头衔标识
                </label>
                <input
                  type="text"
                  value={operatorRoleName}
                  onChange={e => setOperatorRoleName(e.target.value)}
                  placeholder="如: 城市合伙人总法人、财务专员"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-gray-900"
                />
              </div>
            </div>

            {/* Downstream Assignment Context */}
            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-2 border-t border-gray-200/80 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span>绑定手机: <strong className="text-gray-700">{targetAccount.phone}</strong></span>
                <span>归属上级: <strong className="text-gray-700">{targetAccount.parentName || '平台总控'}</strong></span>
                <span>区域: <strong className="text-gray-700">{targetAccount.region}</strong></span>
              </div>
              <div>
                <span>最近登录: <strong className="text-gray-700 font-mono">{targetAccount.lastLoginAt || '未登录'}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Preset Templates */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-orange-600" />
                权限模板快速应用
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllAssignable}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                >
                  勾选全部可用权限
                </button>
                <span className="text-gray-300">|</span>
                <button
                  type="button"
                  onClick={handleClearPermissions}
                  className="text-xs text-gray-500 hover:text-gray-700 font-semibold"
                >
                  清空全部
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {PERMISSION_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id)}
                  className="text-left p-3 rounded-xl border border-gray-200 hover:border-orange-300 hover:bg-orange-50/50 transition-all text-xs group"
                >
                  <div className="font-bold text-gray-900 group-hover:text-orange-700 mb-1 flex items-center justify-between">
                    <span>{preset.name}</span>
                    <Sparkles className="w-3.5 h-3.5 text-orange-400 group-hover:text-orange-600" />
                  </div>
                  <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                    {preset.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Granular Permission Checklist by Groups */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-orange-600" />
                细分业务功能权限勾选矩阵
              </span>
              <span className="text-xs text-gray-500">
                已授予 <strong className="text-orange-600 font-bold font-mono">{selectedPermissions.length}</strong> 项权限
              </span>
            </div>

            {currentUser.role !== 'HEADQUARTERS' && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  <strong>层级授权合规约束：</strong> 作为【{currentUser.levelName}】，您仅能向下级代理或员工授予您自身拥有的业务权限，超出范围的权限项将置灰禁用。
                </span>
              </div>
            )}

            <div className="space-y-3">
              {PERMISSION_GROUPS.map(group => {
                const groupKeys = group.permissions.map(p => p.key);
                const allSelected = groupKeys.every(k => selectedPermissions.includes(k));
                const someSelected = groupKeys.some(k => selectedPermissions.includes(k));

                const toggleGroupAll = () => {
                  if (allSelected) {
                    setSelectedPermissions(prev => prev.filter(k => !groupKeys.includes(k as PermissionKey)));
                  } else {
                    const assignableInGroup = groupKeys.filter(k => assignableKeys.has(k));
                    setSelectedPermissions(prev => Array.from(new Set([...prev, ...assignableInGroup])));
                  }
                };

                return (
                  <div key={group.category} className="border border-gray-200 rounded-xl p-3.5 bg-white space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                      <div>
                        <span className="text-xs font-bold text-gray-900">{group.title}</span>
                        <p className="text-[11px] text-gray-500">{group.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleGroupAll}
                        className="text-[11px] font-semibold text-orange-600 hover:text-orange-700"
                      >
                        {allSelected ? '取消本组' : '本组全选'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {group.permissions.map(perm => {
                        const isSelected = selectedPermissions.includes(perm.key);
                        const isAssignable = currentUser.role === 'HEADQUARTERS' || assignableKeys.has(perm.key);

                        return (
                          <div
                            key={perm.key}
                            onClick={() => isAssignable && handleTogglePermission(perm.key)}
                            className={`p-2.5 rounded-lg border flex items-start gap-2.5 transition-all cursor-pointer ${
                              !isAssignable
                                ? 'opacity-40 bg-gray-50 border-gray-200 cursor-not-allowed'
                                : isSelected
                                ? 'bg-orange-50/60 border-orange-300 text-orange-950'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              disabled={!isAssignable}
                              onChange={() => handleTogglePermission(perm.key)}
                              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold ${isSelected ? 'text-orange-900' : 'text-gray-800'}`}>
                                  {perm.name}
                                </span>
                                <span className="text-[10px] font-mono text-gray-400">
                                  {perm.key}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                                {perm.description}
                              </p>
                              {!isAssignable && (
                                <span className="text-[10px] text-red-500 font-semibold mt-1 inline-block">
                                  (无权分配此项权限)
                                </span>
                              )}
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
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-gray-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSwitchToTest}
              className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl border border-purple-200 flex items-center gap-1.5 transition-colors"
              title="保存并切换到该账号视角验证权限受限效果"
            >
              <User className="w-3.5 h-3.5" />
              <span>以该账号一键登录体验</span>
            </button>

            {savedSuccess && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                账号与权限保存成功！
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-colors"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>保存账号与权限配置</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
