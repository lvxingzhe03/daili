import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, PermissionKey, DataPermissionScope, DATA_PERMISSION_SCOPES } from '../../types';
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
  AlertCircle,
  CheckCircle2,
  Phone,
  UserPlus,
  Users,
  ArrowLeft,
  Eye,
  EyeOff,
  Trash2,
  ExternalLink,
  Plus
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
    switchUser,
    subAccountPresets,
    viewMode,
  } = useApp();
  const isMobile = viewMode === 'MOBILE';

  // Tab View: 'LIST' (账号列表), 'ADD_NEW' (新加账号), 'EDIT_ACCOUNT' (编辑账号)
  const [activeTab, setActiveTab] = useState<'LIST' | 'ADD_NEW' | 'EDIT_ACCOUNT'>('LIST');
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  // Edit Account Form State
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRoleName, setEditRoleName] = useState('');
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [editDataScope, setEditDataScope] = useState<DataPermissionScope>('全部');
  const [editStatus, setEditStatus] = useState<'active' | 'disabled'>('active');

  // New Account Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [newPermissions, setNewPermissions] = useState<string[]>([]);
  const [newDataScope, setNewDataScope] = useState<DataPermissionScope>('全部');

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
      setNewDataScope('全部');
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      setNewUsername(`pjl_${targetAccount.id.slice(-4)}_op${randomSuffix}`);
      setNewPassword(`Pjl#${Math.floor(100000 + Math.random() * 900000)}`);
      setNewRoleName('业务运营专员');
      // Default permissions for new sub-operator
      const assignable = getAssignablePermissionsForUser(currentUser);
      const defaultPerms = subAccountPresets[0]?.permissions || [];
      const validPerms = defaultPerms.filter(k =>
        currentUser.role === 'HEADQUARTERS' || assignable.some(a => a.key === k)
      );
      setNewPermissions(validPerms);
    }
  }, [targetAccount, isOpen, currentUser, subAccountPresets]);

  // Load editing account data
  const startEditAccount = (acc: UserAccount) => {
    setEditingAccountId(acc.id);
    setEditName(acc.name);
    setEditPhone(acc.phone || '');
    setEditUsername(acc.username || acc.phone || `usr_${acc.id}`);
    setEditPassword(acc.password || 'Pjl#888888');
    setEditRoleName(acc.operatorRoleName || (acc.accountType === 'SUB_OPERATOR' ? '业务子账号' : '机构负责人'));
    setEditStatus(acc.status === 'disabled' ? 'disabled' : 'active');
    setEditDataScope(acc.dataScope || '全部');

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
    const preset = subAccountPresets.find(p => p.id === presetId);
    if (!preset) return;
    if (currentUser.role === 'HEADQUARTERS') {
      setEditPermissions([...preset.permissions]);
    } else {
      setEditPermissions(preset.permissions.filter(k => assignableKeys.has(k)));
    }
  };

  // Apply preset to new
  const handleApplyPresetNew = (presetId: string) => {
    const preset = subAccountPresets.find(p => p.id === presetId);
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
    const text = `【拼就乐系统 · 登录凭据】\n归属机构: ${targetAccount.name}\n账号角色: ${acc.operatorRoleName || acc.levelName}\n登录账号: ${uName}\n登录密码: ${pWord}\n登录说明: 电脑管理后台与移动端均可直接登录\n分配时间: ${new Date().toLocaleString('zh-CN')}`;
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
      dataScope: editDataScope,
      operatorRoleName: editRoleName.trim(),
      status: editStatus,
    });

    setSavedSuccessMsg(`账号【${editUsername}】已成功更新`);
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
      dataScope: newDataScope,
      parentId: targetAccount.id,
      parentName: targetAccount.name,
      region: targetAccount.region,
    });

    setSavedSuccessMsg(`新账号【${newUsername}】已创建并完成授权`);
    setTimeout(() => {
      setSavedSuccessMsg(null);
      setActiveTab('LIST');
    }, 1200);
  };

  const badge = formatRoleBadge(targetAccount.role);

  return (
    <div
      className={`fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-center ${
        isMobile
          ? 'items-end p-0 mobile-bottom-sheet-overlay animate-in fade-in duration-200'
          : 'items-center p-3 sm:p-4'
      }`}
      onClick={isMobile ? onClose : undefined}
    >
      <div
        onClick={isMobile ? e => e.stopPropagation() : undefined}
        className={`bg-white shadow-xl border border-slate-200 relative flex flex-col text-slate-800 overflow-hidden ${
          isMobile
            ? 'w-full max-w-full h-[95%] max-h-[95%] rounded-t-3xl rounded-b-none animate-in slide-in-from-bottom duration-200'
            : 'rounded-xl max-w-4xl w-full animate-in fade-in duration-150 max-h-[90vh]'
        }`}
      >
        {/* Header - Minimalist & Calm */}
        <div
          className={`flex items-center justify-between ${
            isMobile ? 'px-3.5 py-3 rounded-t-3xl' : 'px-6 py-4'
          } border-b border-slate-200 shrink-0 bg-white`}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
            <div
              className={`${
                isMobile ? 'w-7 h-7' : 'w-9 h-9'
              } rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200`}
            >
              <KeyRound className={isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className={`${isMobile ? 'text-xs' : 'text-base'} font-bold text-slate-900 whitespace-nowrap`}>
                  账号与权限管理
                </h3>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
                  {targetAccount.levelName}
                </span>
                {!isMobile && (
                  <span className="text-xs text-slate-500 font-medium">
                    {targetAccount.name}
                  </span>
                )}
              </div>
              {isMobile ? (
                <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                  {targetAccount.name}
                </p>
              ) : (
                <p className="text-xs text-slate-500 mt-0.5">
                  管理该机构的主管理员账号与细分子岗位账号，分配对应功能模块操作权限
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
          </button>
        </div>

        {/* Global Success Notification */}
        {savedSuccessMsg && (
          <div
            className={`${
              isMobile ? 'mx-3.5 mt-2.5 p-2.5 text-[11px]' : 'mx-6 mt-3 p-3 text-xs'
            } rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2 animate-in fade-in shrink-0`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedSuccessMsg}</span>
          </div>
        )}

        {/* Subdued Tab Navigation */}
        <div
          className={`flex items-center justify-between ${
            isMobile ? 'px-3.5 pt-2' : 'px-6 pt-3'
          } shrink-0 border-b border-slate-200 bg-slate-50/50`}
        >
          <div className="flex items-center gap-1 min-w-0 flex-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setActiveTab('LIST');
                setEditingAccountId(null);
              }}
              className={`${
                isMobile ? 'px-2.5 py-2 text-xs' : 'px-3 py-2 text-xs'
              } font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'LIST'
                  ? 'border-orange-600 text-orange-600 font-bold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              已分配账号 ({allAssignedAccounts.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('ADD_NEW');
                setEditingAccountId(null);
              }}
              className={`${
                isMobile ? 'px-2.5 py-2 text-xs' : 'px-3 py-2 text-xs'
              } font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'ADD_NEW'
                  ? 'border-orange-600 text-orange-600 font-bold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              + 新增子账号
            </button>

            {activeTab === 'EDIT_ACCOUNT' && (
              <span
                className={`${
                  isMobile ? 'px-2 py-2 text-xs max-w-[130px] truncate' : 'px-3 py-2 text-xs'
                } font-bold border-b-2 border-slate-800 text-slate-900 whitespace-nowrap`}
              >
                正在编辑: {editName || editUsername}
              </span>
            )}
          </div>

          {!isMobile && activeTab === 'LIST' && (
            <button
              type="button"
              onClick={() => setActiveTab('ADD_NEW')}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-lg flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新建子账号</span>
            </button>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className={`overflow-y-auto ${isMobile ? 'p-3.5 space-y-3' : 'p-6 space-y-4'} flex-1`}>
          {/* =========================================================================
              VIEW 1: 现有分配账号列表 (简洁朴素的表格/列表设计)
             ========================================================================= */}
          {activeTab === 'LIST' && (
            <div className={isMobile ? 'space-y-3' : 'space-y-4'}>
              {/* Understated Summary Strip */}
              <div
                className={`flex items-center justify-between ${
                  isMobile ? 'px-3 py-2 text-[11px]' : 'px-4 py-2.5 text-xs'
                } bg-slate-50 border border-slate-200 rounded-xl text-slate-600`}
              >
                <div className={`flex items-center ${isMobile ? 'justify-between w-full' : 'gap-6'}`}>
                  <span className="whitespace-nowrap">
                    总账号数: <strong className="text-slate-900">{allAssignedAccounts.length}</strong> 个
                  </span>
                  <span className="whitespace-nowrap">
                    机构主账号: <strong className="text-slate-900">1</strong> 个
                  </span>
                  <span className="whitespace-nowrap">
                    业务子账号: <strong className="text-slate-900">{subAccounts.length}</strong> 个
                  </span>
                </div>
                {!isMobile && (
                  <span className="text-[11px] text-slate-400">
                    支持按财务、拓展、运营多角色独立授权
                  </span>
                )}
              </div>

              {/* Accounts List */}
              <div className="space-y-2.5">
                {allAssignedAccounts.map(acc => {
                  const isPrimary = acc.accountType !== 'SUB_OPERATOR';
                  const isCopied = copiedId === acc.id;
                  const isShowPass = showPasswords[acc.id] || false;
                  const permCount = acc.permissions?.length || (acc.role === 'HEADQUARTERS' ? ALL_PERMISSIONS.length : 15);

                  return (
                    <div
                      key={acc.id}
                      className={`${
                        isMobile ? 'p-3 rounded-2xl' : 'p-4 rounded-xl'
                      } border border-slate-200 bg-white hover:border-slate-300 transition-colors`}
                    >
                      <div className={`flex flex-col ${isMobile ? 'gap-2.5' : 'lg:flex-row lg:items-center justify-between gap-3'}`}>
                        {/* Account Details */}
                        <div className="space-y-2 flex-1 min-w-0">
                          {isMobile ? (
                            <div className="space-y-1.5">
                              {/* Row 1: Name + Status */}
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-xs text-slate-900 truncate">
                                  {acc.name}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[10px] font-medium whitespace-nowrap ${
                                      isPrimary
                                        ? 'bg-orange-50 text-orange-700 border border-orange-200'
                                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                                    }`}
                                  >
                                    {isPrimary ? '主账号' : '子账号'}
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.2 rounded whitespace-nowrap ${
                                      acc.status === 'disabled'
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        acc.status === 'disabled' ? 'bg-red-500' : 'bg-emerald-500'
                                      }`}
                                    />
                                    {acc.status === 'disabled' ? '已冻结' : '正常'}
                                  </span>
                                </div>
                              </div>

                              {/* Row 2: Role + Data Scope */}
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 whitespace-nowrap">
                                  {acc.operatorRoleName || (isPrimary ? '机构负责人' : '业务操作员')}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                                  数据权限: {acc.dataScope || '全部'}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-slate-900">
                                {acc.name}
                              </span>

                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                                {acc.operatorRoleName || (isPrimary ? '机构负责人' : '业务操作员')}
                              </span>

                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                  isPrimary
                                    ? 'bg-orange-50 text-orange-700 border border-orange-200'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {isPrimary ? '主账号' : '子账号'}
                              </span>

                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded ${
                                  acc.status === 'disabled'
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    acc.status === 'disabled' ? 'bg-red-500' : 'bg-emerald-500'
                                  }`}
                                />
                                {acc.status === 'disabled' ? '已冻结' : '正常'}
                              </span>

                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                数据权限: {acc.dataScope || '全部'}
                              </span>
                            </div>
                          )}

                          {/* Credentials row */}
                          {isMobile ? (
                            <div className="bg-slate-50 rounded-xl p-2.5 space-y-1.5 text-xs border border-slate-100">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-500">登录账号</span>
                                <span className="font-mono font-bold text-slate-800 text-xs">
                                  {acc.username || acc.phone || `usr_${acc.id}`}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-500">登录密码</span>
                                <div className="flex items-center gap-1">
                                  <span className="font-mono font-bold text-slate-800 text-xs">
                                    {isShowPass ? (acc.password || 'Pjl#888888') : '••••••••'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setShowPasswords(prev => ({ ...prev, [acc.id]: !prev[acc.id] }))
                                    }
                                    className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                                    title={isShowPass ? '隐藏密码' : '显示密码'}
                                  >
                                    {isShowPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-500">手机号码</span>
                                <span className="font-mono text-slate-700 text-xs">{acc.phone || '未填写'}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                              <div className="flex items-center gap-1">
                                <span className="text-slate-400">账号:</span>
                                <span className="font-mono font-medium text-slate-800">
                                  {acc.username || acc.phone || `usr_${acc.id}`}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                <span className="text-slate-400">密码:</span>
                                <span className="font-mono font-medium text-slate-800">
                                  {isShowPass ? (acc.password || 'Pjl#888888') : '••••••••'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowPasswords(prev => ({ ...prev, [acc.id]: !prev[acc.id] }))
                                  }
                                  className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 ml-1"
                                  title={isShowPass ? '隐藏密码' : '显示密码'}
                                >
                                  {isShowPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>

                              <div className="flex items-center gap-1">
                                <span className="text-slate-400">手机:</span>
                                <span className="text-slate-700">{acc.phone || '未填写'}</span>
                              </div>
                            </div>
                          )}

                          {/* Granted permissions badge */}
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span className="flex items-center gap-1 text-slate-700 font-medium">
                              <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              <span>
                                已授权 <strong>{permCount}</strong> 项业务权限
                              </span>
                            </span>
                            {acc.lastLoginAt && (
                              <span className="text-[10px] text-slate-400 truncate ml-2">
                                最近: {acc.lastLoginAt}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div
                          className={`flex items-center gap-1.5 shrink-0 flex-wrap ${
                            isMobile ? 'pt-2 border-t border-slate-100 justify-end' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => startEditAccount(acc)}
                            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            修改权限
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopy(acc)}
                            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs rounded-lg border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            title="复制账号密码"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                            <span>{isCopied ? '已复制' : '复制凭据'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              switchUser(acc.id);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs rounded-lg border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            title="切换至该账号登录体验"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                            <span>登录体验</span>
                          </button>

                          {!isPrimary && (
                            <>
                              <button
                                type="button"
                                onClick={() => toggleAccountStatus(acc.id)}
                                className={`px-2 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                                  acc.status === 'disabled'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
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
                                className={`px-2 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                                  deleteConfirmId === acc.id
                                    ? 'bg-red-600 text-white border-red-600'
                                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:text-red-600 hover:bg-red-50 hover:border-red-200'
                                }`}
                                title={deleteConfirmId === acc.id ? '再次点击确认删除' : '删除子账号'}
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
            </div>
          )}

          {/* =========================================================================
              VIEW 2: 新加账号与权限 (简洁朴素表单)
             ========================================================================= */}
          {activeTab === 'ADD_NEW' && (
            <form onSubmit={handleCreateNewAccount} className={isMobile ? 'space-y-3' : 'space-y-4'}>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('LIST')}
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <span className={`font-bold ${isMobile ? 'text-xs truncate' : 'text-sm'} text-slate-900`}>
                    为【{targetAccount.name}】开设新子账号
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('LIST')}
                  className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  返回列表
                </button>
              </div>

              {/* Basic inputs */}
              <div className={`${isMobile ? 'p-3' : 'p-4'} bg-slate-50 border border-slate-200 rounded-xl space-y-2.5`}>
                <span className="text-xs font-bold text-slate-800 block">
                  基本凭据信息
                </span>

                <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3'} text-xs`}>
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      使用者姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      placeholder="如: 李敏、王大伟"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      绑定手机号码 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={newPhone}
                      onChange={e => setNewPhone(e.target.value)}
                      placeholder="如: 13800008888"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      岗位标识
                    </label>
                    <input
                      type="text"
                      value={newRoleName}
                      onChange={e => setNewRoleName(e.target.value)}
                      placeholder="如: 财务专员、拓店经理"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      登录账号 (用户名) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newUsername}
                      onChange={e => setNewUsername(e.target.value)}
                      placeholder="登录用户名"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-slate-600 font-medium">
                        登录密码 <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setNewPassword(`Pjl#${Math.floor(100000 + Math.random() * 900000)}`)}
                        className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-0.5 cursor-pointer"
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
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      所属主体机构
                    </label>
                    <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 truncate">
                      {targetAccount.name}
                    </div>
                  </div>
                </div>
              </div>

              {/* 数据权限单选框 (必填项，默认全部) */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-slate-800 font-bold text-xs flex items-center gap-1">
                    <span>数据权限</span>
                    <span className="text-red-500 font-bold">*</span>
                    {!isMobile && (
                      <span className="text-[10px] text-slate-400 font-normal ml-1">
                        (限制此账号能查阅的代理层级与商户交易明细范围)
                      </span>
                    )}
                  </label>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 whitespace-nowrap shrink-0">
                    当前选择: <strong className="text-orange-600 font-mono">{newDataScope}</strong>
                  </span>
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-1 gap-1.5' : 'grid-cols-2 sm:grid-cols-4 gap-2'}`}>
                  {DATA_PERMISSION_SCOPES.map(opt => {
                    const isSelected = newDataScope === opt.value;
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
                          name="newDataScope"
                          value={opt.value}
                          checked={isSelected}
                          onChange={() => setNewDataScope(opt.value)}
                          className="mt-0.5 w-3.5 h-3.5 text-orange-600 focus:ring-orange-500 border-slate-300 cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`text-xs font-bold leading-tight ${isSelected ? 'text-orange-950' : 'text-slate-800'}`}>
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                            {opt.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Permission Presets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    权限快捷预设
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allKeys = assignablePermissions.map(p => p.key);
                        setNewPermissions(allKeys);
                      }}
                      className="text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      全选
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setNewPermissions([])}
                      className="text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      清空
                    </button>
                  </div>
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2'}`}>
                  {subAccountPresets.map(preset => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPresetNew(preset.id)}
                      className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-slate-400 bg-white transition-colors cursor-pointer text-xs"
                    >
                      <div className="font-bold text-slate-900 mb-0.5">
                        {preset.name}
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                        {preset.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Permission Matrix */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    功能权限明细勾选
                  </span>
                  <span className="text-slate-500">
                    已选 <strong className="text-slate-900 font-bold">{newPermissions.length}</strong> 项权限
                  </span>
                </div>

                {currentUser.role !== 'HEADQUARTERS' && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                    合规约束：您仅能向下级子账号授予您自身拥有的业务权限，超出范围的权限项已置灰。
                  </div>
                )}

                <div className="space-y-2.5">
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
                      <div key={group.category} className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                        <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-100">
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-bold text-slate-900 block">{group.title}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 leading-snug">{group.description}</span>
                          </div>
                          <button
                            type="button"
                            onClick={toggleGroupAll}
                            className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            {allSelected ? '取消全组' : '全选本组'}
                          </button>
                        </div>

                        <div className={`grid ${isMobile ? 'grid-cols-1 gap-1.5' : 'grid-cols-1 md:grid-cols-2 gap-2'}`}>
                          {group.permissions.map(perm => {
                            const isSelected = newPermissions.includes(perm.key);
                            const isAssignable = currentUser.role === 'HEADQUARTERS' || assignableKeys.has(perm.key);

                            return (
                              <label
                                key={perm.key}
                                className={`p-2 rounded-lg border flex items-start gap-2 text-xs transition-colors cursor-pointer ${
                                  !isAssignable
                                    ? 'opacity-40 bg-slate-50 border-slate-200 cursor-not-allowed'
                                    : isSelected
                                    ? 'bg-slate-50 border-slate-400'
                                    : 'bg-white border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  disabled={!isAssignable}
                                  onChange={() => handleToggleNewPermission(perm.key)}
                                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className={`font-semibold text-xs ${isSelected ? 'text-slate-900 font-bold' : 'text-slate-700'}`}>
                                      {perm.name}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                                    {perm.description}
                                  </p>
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

              {/* Submit footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('LIST')}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>确认创建子账号</span>
                </button>
              </div>
            </form>
          )}

          {/* =========================================================================
              VIEW 3: 编辑选定账号凭据与权限 (简洁朴素)
             ========================================================================= */}
          {activeTab === 'EDIT_ACCOUNT' && editingAccountId && (
            <div className={isMobile ? 'space-y-3' : 'space-y-4'}>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LIST');
                      setEditingAccountId(null);
                    }}
                    className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <span className={`font-bold ${isMobile ? 'text-xs truncate' : 'text-sm'} text-slate-900`}>
                    修改账号：{editName} ({editUsername})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('LIST');
                    setEditingAccountId(null);
                  }}
                  className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  返回列表
                </button>
              </div>

              {/* Edit credentials */}
              <div className={`${isMobile ? 'p-3' : 'p-4'} bg-slate-50 border border-slate-200 rounded-xl space-y-2.5`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 whitespace-nowrap">
                    登录凭据与可用状态
                  </span>
                  <div className="flex items-center bg-white border border-slate-300 rounded-lg p-0.5 text-[11px] shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditStatus('active')}
                      className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        editStatus === 'active' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      正常可用
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditStatus('disabled')}
                      className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        editStatus === 'disabled' ? 'bg-red-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      冻结禁登
                    </button>
                  </div>
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3'} text-xs`}>
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      姓名 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      手机号码
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={e => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">
                      登录账号 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={e => setEditUsername(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-slate-600 font-medium">
                        登录密码 <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditPassword(`Pjl#${Math.floor(100000 + Math.random() * 900000)}`)}
                        className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-0.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        随机生成
                      </button>
                    </div>
                    <input
                      type="text"
                      value={editPassword}
                      onChange={e => setEditPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono text-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-0.5">
                  <label className="block text-slate-600 font-medium mb-1 text-xs">
                    岗位头衔标识
                  </label>
                  <input
                    type="text"
                    value={editRoleName}
                    onChange={e => setEditRoleName(e.target.value)}
                    placeholder="如: 财务专员、机构主管理员、线下拓店经理"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* 数据权限单选框 (必填项，默认全部) */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-slate-800 font-bold text-xs flex items-center gap-1">
                    <span>数据权限</span>
                    <span className="text-red-500 font-bold">*</span>
                    {!isMobile && (
                      <span className="text-[10px] text-slate-400 font-normal ml-1">
                        (限制此账号能查阅的代理层级与商户交易明细范围)
                      </span>
                    )}
                  </label>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 whitespace-nowrap shrink-0">
                    当前选择: <strong className="text-orange-600 font-mono">{editDataScope}</strong>
                  </span>
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-1 gap-1.5' : 'grid-cols-2 sm:grid-cols-4 gap-2'}`}>
                  {DATA_PERMISSION_SCOPES.map(opt => {
                    const isSelected = editDataScope === opt.value;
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
                          name="editDataScope"
                          value={opt.value}
                          checked={isSelected}
                          onChange={() => setEditDataScope(opt.value)}
                          className="mt-0.5 w-3.5 h-3.5 text-orange-600 focus:ring-orange-500 border-slate-300 cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`text-xs font-bold leading-tight ${isSelected ? 'text-orange-950' : 'text-slate-800'}`}>
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                            {opt.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Presets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    权限模板快速套用
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allKeys = assignablePermissions.map(p => p.key);
                        setEditPermissions(allKeys);
                      }}
                      className="text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      全选
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setEditPermissions([])}
                      className="text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      清空
                    </button>
                  </div>
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2'}`}>
                  {subAccountPresets.map(preset => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPresetEdit(preset.id)}
                      className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-slate-400 bg-white transition-colors cursor-pointer text-xs"
                    >
                      <div className="font-bold text-slate-900 mb-0.5">
                        {preset.name}
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                        {preset.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Permissions checklist */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    业务功能权限明细勾选
                  </span>
                  <span className="text-slate-500">
                    已授予 <strong className="text-slate-900 font-bold">{editPermissions.length}</strong> 项权限
                  </span>
                </div>

                <div className="space-y-2.5">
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
                      <div key={group.category} className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                        <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-100">
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-bold text-slate-900 block">{group.title}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 leading-snug">{group.description}</span>
                          </div>
                          <button
                            type="button"
                            onClick={toggleGroupAll}
                            className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            {allSelected ? '取消全组' : '全选本组'}
                          </button>
                        </div>

                        <div className={`grid ${isMobile ? 'grid-cols-1 gap-1.5' : 'grid-cols-1 md:grid-cols-2 gap-2'}`}>
                          {group.permissions.map(perm => {
                            const isSelected = editPermissions.includes(perm.key);
                            const isAssignable = currentUser.role === 'HEADQUARTERS' || assignableKeys.has(perm.key);

                            return (
                              <label
                                key={perm.key}
                                className={`p-2 rounded-lg border flex items-start gap-2 text-xs transition-colors cursor-pointer ${
                                  !isAssignable
                                    ? 'opacity-40 bg-slate-50 border-slate-200 cursor-not-allowed'
                                    : isSelected
                                    ? 'bg-slate-50 border-slate-400'
                                    : 'bg-white border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  disabled={!isAssignable}
                                  onChange={() => handleToggleEditPermission(perm.key)}
                                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className={`font-semibold text-xs ${isSelected ? 'text-slate-900 font-bold' : 'text-slate-700'}`}>
                                      {perm.name}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                                    {perm.description}
                                  </p>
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

              {/* Action buttons */}
              <div
                className={`pt-3 border-t border-slate-200 flex ${
                  isMobile ? 'flex-col gap-2' : 'items-center justify-between'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    handleSaveEdit();
                    if (editingAccountId) {
                      switchUser(editingAccountId);
                      onClose();
                    }
                  }}
                  className={`${
                    isMobile ? 'w-full py-2 text-center' : 'px-3 py-2'
                  } bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap`}
                >
                  保存并以该账号登录体验
                </button>

                <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : ''}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LIST');
                      setEditingAccountId(null);
                    }}
                    className={`${
                      isMobile ? 'flex-1 py-2' : 'px-4 py-2'
                    } text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap`}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className={`${
                      isMobile ? 'flex-1 py-2 justify-center' : 'px-4 py-2'
                    } bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>保存修改</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Close for List View */}
        {activeTab === 'LIST' && (
          <div
            className={`${
              isMobile ? 'px-3.5 py-2.5' : 'px-6 py-3'
            } border-t border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-white`}
          >
            <div className={`${isMobile ? 'text-[11px]' : 'text-xs'} text-slate-500 truncate`}>
              机构现有 <strong>{allAssignedAccounts.length}</strong> 个有效账号，权限实时生效
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              关闭
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
