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
  Sparkles,
  UserPlus,
  Users,
  ArrowLeft,
  Eye,
  EyeOff,
  Trash2,
  ChevronRight,
  ExternalLink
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
  const {
    currentUser,
    accounts,
    updateAccountCredentials,
    addOperatorAccount,
    deleteOperatorAccount,
    toggleAccountStatus,
    switchUser
  } = useApp();

  // Tab View: 'LIST' (现有分配账号), 'ADD_NEW' (新加账号和权限), 'EDIT_ACCOUNT' (编辑某账号)
  const [activeTab, setActiveTab] = useState<'LIST' | 'ADD_NEW' | 'EDIT_ACCOUNT'>('LIST');
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  // Edit Account Form State
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRoleName, setEditRoleName] = useState('');
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [editStatus, setEditStatus] = useState<'active' | 'disabled'>('active');

  // New Account Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [newPermissions, setNewPermissions] = useState<string[]>([]);

  // UI helpers
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Derive accounts belonging to this agent entity
  const primaryAccount = targetAccount ? accounts.find(a => a.id === targetAccount.id) || targetAccount : null;
  const subAccounts = targetAccount
    ? accounts.filter(a => a.parentId === targetAccount.id && a.accountType === 'SUB_OPERATOR')
    : [];
  const allAssignedAccounts = primaryAccount ? [primaryAccount, ...subAccounts] : [];

  // Reset form when targetAccount changes or modal opens
  useEffect(() => {
    if (targetAccount && isOpen) {
      setActiveTab('LIST');
      setEditingAccountId(null);
      setDeleteConfirmId(null);
      setSavedSuccessMsg(null);
      // Pre-seed new account default values
      setNewName('');
      setNewPhone('');
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      setNewUsername(`pjl_${targetAccount.id.slice(-4)}_op${randomSuffix}`);
      setNewPassword(`Pjl#${Math.floor(100000 + Math.random() * 900000)}`);
      setNewRoleName('业务运营专员');
      // Default permissions for new sub-operator
      const assignable = getAssignablePermissionsForUser(currentUser);
      const defaultPerms = PERMISSION_PRESETS.find(p => p.id === 'preset_operation')?.permissions || [];
      const validPerms = defaultPerms.filter(k =>
        currentUser.role === 'HEADQUARTERS' || assignable.some(a => a.key === k)
      );
      setNewPermissions(validPerms);
    }
  }, [targetAccount, isOpen, currentUser]);

  // Load editing account data
  const startEditAccount = (acc: UserAccount) => {
    setEditingAccountId(acc.id);
    setEditName(acc.name);
    setEditPhone(acc.phone || '');
    setEditUsername(acc.username || acc.phone || `usr_${acc.id}`);
    setEditPassword(acc.password || 'Pjl#888888');
    setEditRoleName(acc.operatorRoleName || (acc.accountType === 'SUB_OPERATOR' ? '业务子账号' : '机构负责人'));
    setEditStatus(acc.status === 'disabled' ? 'disabled' : 'active');

    if (acc.permissions && acc.permissions.length > 0) {
      setEditPermissions([...acc.permissions]);
    } else {
      const defaults = acc.role === 'HEADQUARTERS'
        ? ALL_PERMISSIONS.map(p => p.key)
        : ALL_PERMISSIONS.filter(p => hasUserPermission(acc, p.key)).map(p => p.key);
      setEditPermissions(defaults);
    }
    setActiveTab('EDIT_ACCOUNT');
  };

  if (!isOpen || !targetAccount) return null;

  // Upper level agents can only grant permissions they themselves possess
  const assignablePermissions = getAssignablePermissionsForUser(currentUser);
  const assignableKeys = new Set(assignablePermissions.map(p => p.key));

  // Toggle permission in edit mode
  const handleToggleEditPermission = (key: string) => {
    if (currentUser.role !== 'HEADQUARTERS' && !assignableKeys.has(key as PermissionKey)) {
      return;
    }
    setEditPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // Toggle permission in add new mode
  const handleToggleNewPermission = (key: string) => {
    if (currentUser.role !== 'HEADQUARTERS' && !assignableKeys.has(key as PermissionKey)) {
      return;
    }
    setNewPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // Apply preset to edit
  const handleApplyPresetEdit = (presetId: string) => {
    const preset = PERMISSION_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    if (currentUser.role === 'HEADQUARTERS') {
      setEditPermissions([...preset.permissions]);
    } else {
      setEditPermissions(preset.permissions.filter(k => assignableKeys.has(k)));
    }
  };

  // Apply preset to new
  const handleApplyPresetNew = (presetId: string) => {
    const preset = PERMISSION_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    if (currentUser.role === 'HEADQUARTERS') {
      setNewPermissions([...preset.permissions]);
    } else {
      setNewPermissions(preset.permissions.filter(k => assignableKeys.has(k)));
    }
  };

  const handleCopy = (acc: UserAccount, customUser?: string, customPass?: string) => {
    const uName = customUser || acc.username || acc.phone || `usr_${acc.id}`;
    const pWord = customPass || acc.password || 'Pjl#888888';
    const text = `【拼就乐系统 · 账号凭据】\n归属机构: ${targetAccount.name}\n账号角色: ${acc.operatorRoleName || acc.levelName}\n登录账号: ${uName}\n登录密码: ${pWord}\n登录系统: 电脑管理端/微信小程序均可直接登录\n分配时间: ${new Date().toLocaleString('zh-CN')}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(acc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Save changes to edited account
  const handleSaveEdit = () => {
    if (!editingAccountId) return;
    updateAccountCredentials(editingAccountId, {
      name: editName.trim(),
      phone: editPhone.trim(),
      username: editUsername.trim(),
      password: editPassword.trim(),
      permissions: editPermissions,
      operatorRoleName: editRoleName.trim(),
      status: editStatus,
    });

    setSavedSuccessMsg(`账号【${editUsername}】凭据与权限保存成功！`);
    setTimeout(() => {
      setSavedSuccessMsg(null);
      setActiveTab('LIST');
      setEditingAccountId(null);
    }, 1000);
  };

  // Create new account
  const handleCreateNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) {
      alert('请填写登录用户名');
      return;
    }
    if (!newPassword.trim()) {
      alert('请填写登录密码');
      return;
    }

    addOperatorAccount({
      name: newName.trim() || `${targetAccount.name} · 操作员`,
      phone: newPhone.trim() || targetAccount.phone,
      username: newUsername.trim(),
      password: newPassword.trim(),
      operatorRoleName: newRoleName.trim() || '岗位操作员',
      permissions: newPermissions,
      parentId: targetAccount.id,
      parentName: targetAccount.name,
      region: targetAccount.region,
    });

    setSavedSuccessMsg(`新账号【${newUsername}】已成功开设并分配业务权限！`);
    setTimeout(() => {
      setSavedSuccessMsg(null);
      setActiveTab('LIST');
    }, 1200);
  };

  const badge = formatRoleBadge(targetAccount.role);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-black shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-gray-900">
                  账号与权限管理
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${badge.bg} ${badge.color}`}>
                  {targetAccount.levelName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  现有已分配 {allAssignedAccounts.length} 个账号
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                主体机构: <strong className="text-gray-800">{targetAccount.name}</strong> · 统一管控机构主账号与各业务岗位子账号凭据与精细权限
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Success Notification */}
        {savedSuccessMsg && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedSuccessMsg}</span>
          </div>
        )}

        {/* Top Segmented Tabs */}
        <div className="flex items-center justify-between pt-3 pb-1 shrink-0 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('LIST');
                setEditingAccountId(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'LIST'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>现有分配账号 ({allAssignedAccounts.length} 个)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('ADD_NEW');
                setEditingAccountId(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'ADD_NEW'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>新加账号和权限</span>
            </button>

            {activeTab === 'EDIT_ACCOUNT' && (
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-amber-700" />
                正在修改账号凭据与权限
              </span>
            )}
          </div>

          {activeTab === 'LIST' && (
            <button
              type="button"
              onClick={() => setActiveTab('ADD_NEW')}
              className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs rounded-xl border border-orange-200 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-orange-600" />
              <span>+ 新增岗位账号</span>
            </button>
          )}
        </div>

        {/* Scrollable Body Content */}
        <div className="overflow-y-auto py-4 space-y-4 flex-1 pr-1">

          {/* =========================================================================
              VIEW 1: 现有分配账号列表 (分现有分配了几个账号)
             ========================================================================= */}
          {activeTab === 'LIST' && (
            <div className="space-y-4">
              {/* Account Allocation Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-200">
                  <div className="text-xs text-orange-700 font-semibold mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    已分配登录账号总数
                  </div>
                  <div className="text-2xl font-black text-orange-950 font-mono">
                    {allAssignedAccounts.length} <span className="text-xs font-bold text-orange-600">个账号</span>
                  </div>
                  <div className="text-[11px] text-orange-800/80 mt-1">
                    含机构超管主账号与各细分业务子账号
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200">
                  <div className="text-xs text-blue-700 font-semibold mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    机构主账号 (超管)
                  </div>
                  <div className="text-2xl font-black text-blue-950 font-mono">
                    1 <span className="text-xs font-bold text-blue-600">个主账号</span>
                  </div>
                  <div className="text-[11px] text-blue-800/80 mt-1">
                    用户名: <span className="font-mono font-bold text-blue-900">{primaryAccount?.username || primaryAccount?.phone}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200">
                  <div className="text-xs text-purple-700 font-semibold mb-1 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    已分配岗位子账号
                  </div>
                  <div className="text-2xl font-black text-purple-950 font-mono">
                    {subAccounts.length} <span className="text-xs font-bold text-purple-600">个子账号</span>
                  </div>
                  <div className="text-[11px] text-purple-800/80 mt-1">
                    支持按拓店、对账财务、日常运营精细授权
                  </div>
                </div>
              </div>

              {/* Account Cards List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-gray-500 font-medium px-1">
                  <span>当前主体现有分配的全部登录账号及权限概况：</span>
                  <span>共 {allAssignedAccounts.length} 个活跃凭据</span>
                </div>

                {allAssignedAccounts.map((acc, index) => {
                  const isPrimary = acc.accountType !== 'SUB_OPERATOR';
                  const isCopied = copiedId === acc.id;
                  const isShowPass = showPasswords[acc.id] || false;
                  const permCount = acc.permissions?.length || (acc.role === 'HEADQUARTERS' ? ALL_PERMISSIONS.length : 15);

                  return (
                    <div
                      key={acc.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isPrimary
                          ? 'bg-gradient-to-r from-amber-50/40 via-white to-orange-50/30 border-orange-200 shadow-2xs'
                          : 'bg-white border-gray-200 hover:border-gray-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        {/* Account Basic Info */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                                isPrimary
                                  ? 'bg-orange-100 text-orange-800 border-orange-200'
                                  : 'bg-purple-100 text-purple-800 border-purple-200'
                              }`}
                            >
                              {isPrimary ? '机构主账号 · 超管' : '机构子账号 · 业务操作员'}
                            </span>

                            <span className="font-bold text-sm text-gray-900">
                              {acc.name}
                            </span>

                            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700">
                              {acc.operatorRoleName || (isPrimary ? '机构总负责人' : '业务操作员')}
                            </span>

                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                acc.status === 'disabled'
                                  ? 'bg-red-50 text-red-600 border-red-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {acc.status === 'disabled' ? '已冻结禁止登录' : '正常可用'}
                            </span>
                          </div>

                          {/* Credentials summary */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <span className="text-gray-400">登录账号:</span>
                              <strong className="font-mono text-gray-900 font-bold bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                                {acc.username || acc.phone || `usr_${acc.id}`}
                              </strong>
                            </div>

                            <div className="flex items-center gap-1.5 text-gray-600">
                              <span className="text-gray-400">登录密码:</span>
                              <strong className="font-mono text-gray-900 font-bold bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                                {isShowPass ? (acc.password || 'Pjl#888888') : '••••••••'}
                              </strong>
                              <button
                                type="button"
                                onClick={() =>
                                  setShowPasswords(prev => ({ ...prev, [acc.id]: !prev[acc.id] }))
                                }
                                className="text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                                title={isShowPass ? '隐藏明文密码' : '查看明文密码'}
                              >
                                {isShowPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5 text-gray-600">
                              <span className="text-gray-400">绑定手机:</span>
                              <span className="font-mono text-gray-700">{acc.phone || '无'}</span>
                            </div>
                          </div>

                          {/* Permissions and last login */}
                          <div className="flex items-center gap-3 text-[11px] text-gray-500 pt-1 flex-wrap">
                            <span className="flex items-center gap-1 font-semibold text-orange-700">
                              <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
                              已授予 <strong>{permCount}</strong> 项业务权限
                            </span>
                            <span>最近登录: <strong className="text-gray-700 font-mono">{acc.lastLoginAt || '未登录'}</strong></span>
                            {acc.joinDate && <span>创建时间: {acc.joinDate}</span>}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap sm:flex-nowrap">
                          <button
                            type="button"
                            onClick={() => startEditAccount(acc)}
                            className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs rounded-lg border border-orange-200 transition-colors flex items-center gap-1 cursor-pointer"
                            title="修改该账号的用户名、密码与业务细分权限"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>修改凭据与权限</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopy(acc)}
                            className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-xs rounded-lg border border-gray-200 transition-colors flex items-center gap-1 cursor-pointer"
                            title="复制登录账号、密码及登录说明"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                            <span>{isCopied ? '已复制' : '复制凭据'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              switchUser(acc.id);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs rounded-lg border border-purple-200 transition-colors flex items-center gap-1 cursor-pointer"
                            title="以该账号登录体验其受限权限效果"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
                            <span>登录体验</span>
                          </button>

                          {!isPrimary && (
                            <>
                              <button
                                type="button"
                                onClick={() => toggleAccountStatus(acc.id)}
                                className={`px-2 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                                  acc.status === 'disabled'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                }`}
                                title={acc.status === 'disabled' ? '解冻账号' : '冻结账号'}
                              >
                                {acc.status === 'disabled' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (deleteConfirmId === acc.id) {
                                    deleteOperatorAccount(acc.id);
                                    setDeleteConfirmId(null);
                                  } else {
                                    setDeleteConfirmId(acc.id);
                                    setTimeout(() => setDeleteConfirmId(null), 3000);
                                  }
                                }}
                                className={`px-2 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                                  deleteConfirmId === acc.id
                                    ? 'bg-red-600 text-white border-red-600 animate-pulse'
                                    : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                                }`}
                                title={deleteConfirmId === acc.id ? '再次点击确认删除' : '删除该子账号'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add New Quick Callout */}
              <div className="p-4 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-gray-800 flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-orange-600" />
                    需要为该机构开设更多业务人员账号？
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    支持按财务对账、商户拓展、日常运营分配独立账号，各账号具有独立的密码与模块查看/操作权限。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('ADD_NEW')}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer shrink-0"
                >
                  新加账号和权限
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 2: 新加账号和权限 (创建新操作员账号并赋予权限)
             ========================================================================= */}
          {activeTab === 'ADD_NEW' && (
            <form onSubmit={handleCreateNewAccount} className="space-y-5">
              <div className="flex items-center justify-between bg-orange-50/80 border border-orange-200 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('LIST')}
                    className="p-1 text-orange-700 hover:bg-orange-100 rounded-lg transition-colors cursor-pointer"
                    title="返回现有分配账号列表"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <span className="font-bold text-xs text-orange-950">
                      新加操作员账号与业务权限
                    </span>
                    <p className="text-[11px] text-orange-800">
                      为机构【{targetAccount.name}】开设全新的登录账号与定制授权
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('LIST')}
                  className="text-xs text-orange-700 hover:text-orange-900 font-semibold cursor-pointer"
                >
                  查看现有分配的 {allAssignedAccounts.length} 个账号 →
                </button>
              </div>

              {/* Basic credentials inputs */}
              <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4.5 space-y-3">
                <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-orange-600" />
                  新账号凭据信息
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      使用者真实姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      placeholder="如: 李敏、王大伟"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-medium text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      绑定手机号码 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={newPhone}
                      onChange={e => setNewPhone(e.target.value)}
                      placeholder="如: 13800008888"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-medium text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      岗位/头衔标识
                    </label>
                    <input
                      type="text"
                      value={newRoleName}
                      onChange={e => setNewRoleName(e.target.value)}
                      placeholder="如: 财务对账专员、拓店BD经理"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-medium text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      登录账号 (用户名 / 工号) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newUsername}
                      onChange={e => setNewUsername(e.target.value)}
                      placeholder="如: pjl_sz_cw01"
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
                        onClick={() => setNewPassword(`Pjl#${Math.floor(100000 + Math.random() * 900000)}`)}
                        className="text-[11px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        随机生成
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="设置登录密码"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono font-bold text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      归属上级机构
                    </label>
                    <div className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-700 font-medium truncate">
                      {targetAccount.name}
                    </div>
                  </div>
                </div>
              </div>

              {/* Permission Presets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-orange-600" />
                    权限模板快速套用
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allKeys = assignablePermissions.map(p => p.key);
                        setNewPermissions(allKeys);
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                    >
                      勾选全部可用权限
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() => setNewPermissions([])}
                      className="text-xs text-gray-500 hover:text-gray-700 font-semibold cursor-pointer"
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
                      onClick={() => handleApplyPresetNew(preset.id)}
                      className="text-left p-3 rounded-xl border border-gray-200 hover:border-orange-300 hover:bg-orange-50/50 transition-all text-xs group cursor-pointer bg-white"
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

              {/* Permission Checklist Matrix */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-orange-600" />
                    业务功能权限细分矩阵
                  </span>
                  <span className="text-xs text-gray-500">
                    已勾选 <strong className="text-orange-600 font-bold font-mono">{newPermissions.length}</strong> 项权限
                  </span>
                </div>

                {currentUser.role !== 'HEADQUARTERS' && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>
                      <strong>层级授权合规约束：</strong> 作为【{currentUser.levelName}】，您仅能向下级子账号授予您自身拥有的业务权限，超出范围的权限项已置灰。
                    </span>
                  </div>
                )}

                <div className="space-y-3">
                  {PERMISSION_GROUPS.map(group => {
                    const groupKeys = group.permissions.map(p => p.key);
                    const allSelected = groupKeys.every(k => newPermissions.includes(k));

                    const toggleGroupAll = () => {
                      if (allSelected) {
                        setNewPermissions(prev => prev.filter(k => !groupKeys.includes(k as PermissionKey)));
                      } else {
                        const assignableInGroup = groupKeys.filter(k => assignableKeys.has(k));
                        setNewPermissions(prev => Array.from(new Set([...prev, ...assignableInGroup])));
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
                            className="text-[11px] font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
                          >
                            {allSelected ? '取消本组' : '本组全选'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {group.permissions.map(perm => {
                            const isSelected = newPermissions.includes(perm.key);
                            const isAssignable = currentUser.role === 'HEADQUARTERS' || assignableKeys.has(perm.key);

                            return (
                              <div
                                key={perm.key}
                                onClick={() => isAssignable && handleToggleNewPermission(perm.key)}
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
                                  onChange={() => handleToggleNewPermission(perm.key)}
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

              {/* Submit buttons */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('LIST')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  取消并返回列表
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>确认创建并分配该账号</span>
                </button>
              </div>
            </form>
          )}

          {/* =========================================================================
              VIEW 3: 编辑选定账号的凭据与细分权限
             ========================================================================= */}
          {activeTab === 'EDIT_ACCOUNT' && editingAccountId && (
            <div className="space-y-5">
              <div className="flex items-center justify-between bg-amber-50/80 border border-amber-200 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LIST');
                      setEditingAccountId(null);
                    }}
                    className="p-1 text-amber-800 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                    title="返回现有分配账号列表"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <span className="font-bold text-xs text-amber-950">
                      修改账号凭据与细分权限：【{editName}】
                    </span>
                    <p className="text-[11px] text-amber-800">
                      登录账号: <strong className="font-mono">{editUsername}</strong> · 岗位头衔: {editRoleName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const acc = allAssignedAccounts.find(a => a.id === editingAccountId);
                      if (acc) handleCopy(acc, editUsername, editPassword);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold bg-white border border-amber-300 hover:bg-amber-50 text-amber-900 rounded-lg flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-700" />
                    <span>复制当前凭据</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LIST');
                      setEditingAccountId(null);
                    }}
                    className="text-xs text-amber-800 hover:text-amber-950 font-semibold cursor-pointer"
                  >
                    返回现有列表 →
                  </button>
                </div>
              </div>

              {/* Edit credentials card */}
              <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-orange-600" />
                    登录账号与安全凭据
                  </span>
                  <div className="flex items-center bg-white border border-gray-300 rounded-lg p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setEditStatus('active')}
                      className={`px-2.5 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                        editStatus === 'active' ? 'bg-emerald-500 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      正常可用
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditStatus('disabled')}
                      className={`px-2.5 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                        editStatus === 'disabled' ? 'bg-red-500 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      冻结禁止登录
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      使用者姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-medium text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      绑定手机号码
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={e => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-medium text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">
                      登录账号 (用户名 / 工号) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={e => setEditUsername(e.target.value)}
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
                        onClick={() => setEditPassword(`Pjl#${Math.floor(100000 + Math.random() * 900000)}`)}
                        className="text-[11px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        随机生成
                      </button>
                    </div>
                    <input
                      type="text"
                      value={editPassword}
                      onChange={e => setEditPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono font-bold text-gray-900"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <label className="block text-gray-600 font-semibold mb-1 text-xs">
                    岗位/头衔标识
                  </label>
                  <input
                    type="text"
                    value={editRoleName}
                    onChange={e => setEditRoleName(e.target.value)}
                    placeholder="如: 财务专员、机构主管理员、线下拓店经理"
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-xs text-gray-900"
                  />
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
                      onClick={() => {
                        const allKeys = assignablePermissions.map(p => p.key);
                        setEditPermissions(allKeys);
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                    >
                      勾选全部可用权限
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() => setEditPermissions([])}
                      className="text-xs text-gray-500 hover:text-gray-700 font-semibold cursor-pointer"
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
                      onClick={() => handleApplyPresetEdit(preset.id)}
                      className="text-left p-3 rounded-xl border border-gray-200 hover:border-orange-300 hover:bg-orange-50/50 transition-all text-xs group cursor-pointer bg-white"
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
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-orange-600" />
                    细分业务功能权限勾选矩阵
                  </span>
                  <span className="text-xs text-gray-500">
                    已授予 <strong className="text-orange-600 font-bold font-mono">{editPermissions.length}</strong> 项权限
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
                    const allSelected = groupKeys.every(k => editPermissions.includes(k));

                    const toggleGroupAll = () => {
                      if (allSelected) {
                        setEditPermissions(prev => prev.filter(k => !groupKeys.includes(k as PermissionKey)));
                      } else {
                        const assignableInGroup = groupKeys.filter(k => assignableKeys.has(k));
                        setEditPermissions(prev => Array.from(new Set([...prev, ...assignableInGroup])));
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
                            className="text-[11px] font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
                          >
                            {allSelected ? '取消本组' : '本组全选'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {group.permissions.map(perm => {
                            const isSelected = editPermissions.includes(perm.key);
                            const isAssignable = currentUser.role === 'HEADQUARTERS' || assignableKeys.has(perm.key);

                            return (
                              <div
                                key={perm.key}
                                onClick={() => isAssignable && handleToggleEditPermission(perm.key)}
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
                                  onChange={() => handleToggleEditPermission(perm.key)}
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

              {/* Action buttons */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    handleSaveEdit();
                    if (editingAccountId) {
                      switchUser(editingAccountId);
                      onClose();
                    }
                  }}
                  className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl border border-purple-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>保存并以该账号切换登录体验</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LIST');
                      setEditingAccountId(null);
                    }}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    取消并返回列表
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>保存该账号凭据与权限</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Close Button for List view */}
        {activeTab === 'LIST' && (
          <div className="pt-3 border-t border-gray-200 flex items-center justify-between shrink-0">
            <div className="text-xs text-gray-500">
              机构当前拥有 <strong>{allAssignedAccounts.length}</strong> 个有效登录账号，所有账号操作实时生效。
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              关闭
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
