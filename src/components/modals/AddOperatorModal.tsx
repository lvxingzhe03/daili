import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DataPermissionScope, DATA_PERMISSION_SCOPES } from '../../types';
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  getAssignablePermissionsForUser
} from '../../utils/permissionUtils';
import {
  X,
  UserCheck,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Building
} from 'lucide-react';

interface AddOperatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddOperatorModal: React.FC<AddOperatorModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, addOperatorAccount, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('Pjl#888888');
  const [dataScope, setDataScope] = useState<DataPermissionScope>('全部');
  const [operatorRoleName, setOperatorRoleName] = useState('财务核算专员');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([
    'finance:view_orders',
    'finance:export_data',
    'finance:withdraw',
  ]);

  if (!isOpen) return null;

  const assignablePermissions = getAssignablePermissionsForUser(currentUser);
  const assignableKeys = new Set(assignablePermissions.map(p => p.key));

  const handleGeneratePassword = () => {
    const newPass = `Pjl#${Math.floor(100000 + Math.random() * 900000)}`;
    setPassword(newPass);
  };

  const handleTogglePermission = (key: string) => {
    if (!assignableKeys.has(key as any) && currentUser.role !== 'HEADQUARTERS') return;

    setSelectedPermissions(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = PERMISSION_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    const filtered = currentUser.role === 'HEADQUARTERS'
      ? preset.permissions
      : preset.permissions.filter(k => assignableKeys.has(k));
    setSelectedPermissions(filtered);

    if (presetId === 'finance_officer') setOperatorRoleName('财务对账专员');
    else if (presetId === 'bd_specialist') setOperatorRoleName('商户签约拓店专员');
    else if (presetId === 'hardware_ops') setOperatorRoleName('智能硬件运维专员');
    else if (presetId === 'full_admin') setOperatorRoleName('机构运营副主管');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !username || !password) return;

    addOperatorAccount({
      name,
      phone,
      username,
      password,
      operatorRoleName,
      permissions: selectedPermissions,
      dataScope,
      parentId: currentUser.id,
      parentName: currentUser.name,
      region: currentUser.region,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 flex flex-col ${
        isMobile
          ? 'w-full max-w-full p-3.5 max-h-[92%] text-xs'
          : 'max-w-3xl w-full p-6 max-h-[90vh]'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-black shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className={`${isMobile ? 'text-sm' : 'text-lg'} font-bold text-gray-900 truncate`}>
                新建机构员工 / 子操作员账号
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
                为 <strong className="text-gray-800">{currentUser.name}</strong> 团队开设岗位子账号并分配专属权限
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className={`overflow-y-auto ${isMobile ? 'py-3 space-y-3.5' : 'py-5 space-y-5'} flex-1 pr-1`}>
          {/* Basic & Credential Inputs */}
          <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-4 space-y-3.5">
            <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-purple-600" />
              员工基本资料与登录账号
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  员工姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="如: 李晓华"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  手机号码 <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={e => {
                    setPhone(e.target.value);
                    if (!username) setUsername(`user_${e.target.value.slice(-4)}`);
                  }}
                  placeholder="如: 13912345678"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">
                  登录用户名 (工号/账号) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="如: sz_finance_02"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono font-bold text-gray-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-gray-700 font-semibold">
                    初始登录密码 <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[11px] text-purple-600 hover:text-purple-700 font-bold flex items-center gap-0.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    随机密码
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono font-bold text-gray-900"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-700 font-semibold mb-1">
                  岗位头衔 / 岗位职责说明
                </label>
                <input
                  type="text"
                  value={operatorRoleName}
                  onChange={e => setOperatorRoleName(e.target.value)}
                  placeholder="如: 财务对账员、线下餐饮拓店经理、设备技术支持"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 数据权限单选框 (必填项，默认全部) */}
          <div className="bg-purple-50/60 p-3.5 rounded-xl border border-purple-200/90 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-gray-800 font-bold text-xs flex items-center gap-1">
                <span>数据权限</span>
                <span className="text-red-500 font-bold">*</span>
                <span className="text-[10px] text-gray-400 font-normal ml-1">
                  (限制该账号能查阅的代理层级与商户交易数据范围)
                </span>
              </label>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-purple-200 text-purple-700 font-mono">
                当前选择: {dataScope}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {DATA_PERMISSION_SCOPES.map(opt => {
                const isSelected = dataScope === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-purple-500 ring-2 ring-purple-200 shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="operatorDataScope"
                      value={opt.value}
                      checked={isSelected}
                      onChange={() => setDataScope(opt.value)}
                      className="mt-0.5 w-3.5 h-3.5 text-purple-600 focus:ring-purple-500 border-gray-300 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <div className={`text-xs font-bold leading-tight ${isSelected ? 'text-purple-950' : 'text-gray-800'}`}>
                        {opt.label}
                      </div>
                      <div className="text-[10px] text-gray-400 leading-tight mt-0.5 truncate" title={opt.desc}>
                        {opt.desc}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Quick Presets */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-purple-600" />
              岗位模板快捷赋权
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {PERMISSION_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id)}
                  className="p-2.5 rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50/50 text-left text-xs transition-all"
                >
                  <div className="font-bold text-gray-900 mb-0.5">{preset.name}</div>
                  <div className="text-[10px] text-gray-500 truncate">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Granular Permission Checklist */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                勾选授权业务功能 (已选 {selectedPermissions.length} 项)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {assignablePermissions.map(perm => {
                const isSelected = selectedPermissions.includes(perm.key);
                return (
                  <div
                    key={perm.key}
                    onClick={() => handleTogglePermission(perm.key)}
                    className={`p-2.5 rounded-lg border flex items-start gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-purple-50/70 border-purple-300 text-purple-950'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleTogglePermission(perm.key)}
                      className="mt-0.5 h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-bold text-gray-900">{perm.name}</div>
                      <p className="text-[11px] text-gray-500 leading-snug">{perm.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>立即创建并分配账号</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
