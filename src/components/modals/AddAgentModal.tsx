import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, RoleType, CityTier } from '../../types';
import { X, Building2, UserPlus, Shield, Percent } from 'lucide-react';

interface AddAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetParent?: UserAccount;
}

export const AddAgentModal: React.FC<AddAgentModalProps> = ({
  isOpen,
  onClose,
  presetParent
}) => {
  const { currentUser, accounts, addAccount } = useApp();

  const parentAccount = presetParent || currentUser;

  // Determine allowed roles based on current parent's role
  const getAllowedRoles = (parentRole: RoleType): { value: RoleType; label: string }[] => {
    if (parentRole === 'PLATFORM') {
      return [
        { value: 'LEVEL_1', label: '一级代理商 (城市合伙人)' },
        { value: 'LEVEL_2', label: '二级代理商 (服务商)' },
        { value: 'PARTNER', label: '合作伙伴 (渠道BD)' }
      ];
    }
    if (parentRole === 'LEVEL_1') {
      return [
        { value: 'LEVEL_2', label: '二级代理商 (金牌/银牌服务商)' },
        { value: 'PARTNER', label: '合作伙伴 (渠道BD)' }
      ];
    }
    if (parentRole === 'LEVEL_2') {
      return [{ value: 'PARTNER', label: '合作伙伴 (渠道BD)' }];
    }
    return [{ value: 'PARTNER', label: '合作伙伴 (渠道BD)' }];
  };

  const allowedRoles = getAllowedRoles(parentAccount.role);

  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<RoleType>(allowedRoles[0]?.value || 'LEVEL_2');
  const [region, setRegion] = useState('广东·深圳市·南山区');
  const [cityTier, setCityTier] = useState<CityTier>('一类城市');
  const [commissionRate, setCommissionRate] = useState<number>(
    parentAccount.role === 'PLATFORM' ? 80 : 12
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !contactName || !phone) return;

    let levelName = '二级代理商 (服务商)';
    if (role === 'LEVEL_1') levelName = '一级代理商 (城市合伙人)';
    if (role === 'LEVEL_2') levelName = '二级代理商 (金牌服务商)';
    if (role === 'PARTNER') levelName = '合作伙伴 (渠道BD)';

    addAccount({
      name,
      contactName,
      phone,
      role,
      levelName,
      parentId: parentAccount.id,
      parentName: parentAccount.name,
      region,
      cityTier,
      commissionRate: commissionRate / 100,
      status: 'active'
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-5">
          <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-base">新增招商代理 / 合作伙伴</h3>
            <p className="text-xs text-gray-500">
              上级代理归属: <strong className="text-orange-600">{parentAccount.name}</strong> ({parentAccount.levelName})
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              代理机构/团队名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="例如: 深圳市粤海科技餐饮服务中心"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                负责人姓名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="例如: 王经理"
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                联系手机号码 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="例如: 13800001111"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">拟分配代理级别</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value as RoleType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs bg-white"
              >
                {allowedRoles.map(r => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">城市划定类别</label>
              <select
                value={cityTier}
                onChange={e => setCityTier(e.target.value as CityTier)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs bg-white"
              >
                <option value="一类城市">一类城市 (特大/一线城市)</option>
                <option value="二类城市">二类城市 (省会/新一线)</option>
                <option value="三类城市">三类城市 (普通地级市)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">代理所属区域/街道</label>
              <input
                type="text"
                value={region}
                onChange={e => setRegion(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                设定分润比例 (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="85"
                  value={commissionRate}
                  onChange={e => setCommissionRate(Number(e.target.value))}
                  className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs font-bold text-orange-600"
                />
                <Percent className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="bg-orange-50 p-3 rounded-xl border border-orange-200 text-[11px] text-orange-800">
            <strong>数据隔离保护提示:</strong> 新添加的下级代理仅能查阅其自身管辖的下属商户与BD明细，无法跨越查看上级代理或其他平行代理数据。
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors"
            >
              确认开通账号
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
