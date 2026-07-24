import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount } from '../../types';
import { X, Store, Speaker, MapPin, Building } from 'lucide-react';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetAgent?: UserAccount;
}

export const AddStoreModal: React.FC<AddStoreModalProps> = ({
  isOpen,
  onClose,
  presetAgent
}) => {
  const { currentUser, accounts, addStore } = useApp();

  const boundAgent = presetAgent || currentUser;

  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('饮品甜品');
  const [address, setAddress] = useState('深圳市南山区科技园高新南七道2号');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [deviceCount, setDeviceCount] = useState<number>(12);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !contactName || !phone) return;

    // Resolve bound L1/L2/Partner
    let level1AgentId = 'usr_l1_sz';
    let level1AgentName = '深圳市华盛代理运营中心';
    let level2AgentId = undefined;
    let level2AgentName = undefined;
    let partnerId = undefined;
    let partnerName = undefined;

    if (boundAgent.role === 'LEVEL_1') {
      level1AgentId = boundAgent.id;
      level1AgentName = boundAgent.name;
    } else if (boundAgent.role === 'LEVEL_2') {
      level2AgentId = boundAgent.id;
      level2AgentName = boundAgent.name;
      if (boundAgent.parentId) {
        const parentL1 = accounts.find(a => a.id === boundAgent.parentId);
        if (parentL1) {
          level1AgentId = parentL1.id;
          level1AgentName = parentL1.name;
        }
      }
    } else if (boundAgent.role === 'PARTNER') {
      partnerId = boundAgent.id;
      partnerName = boundAgent.name;
      if (boundAgent.parentId) {
        const parentL2 = accounts.find(a => a.id === boundAgent.parentId);
        if (parentL2) {
          level2AgentId = parentL2.id;
          level2AgentName = parentL2.name;
          if (parentL2.parentId) {
            const parentL1 = accounts.find(a => a.id === parentL2.parentId);
            if (parentL1) {
              level1AgentId = parentL1.id;
              level1AgentName = parentL1.name;
            }
          }
        }
      }
    }

    addStore({
      storeName,
      category,
      address,
      region: '广东·深圳市·南山区',
      contactName,
      phone,
      level1AgentId,
      level1AgentName,
      level2AgentId,
      level2AgentName,
      partnerId,
      partnerName,
      deviceCount,
      dailyAverageOrders: 80,
      dailyAverageGMV: 2400,
      commissionRate: 0.03,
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
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-base">报备/新增签约商户门店</h3>
            <p className="text-xs text-gray-500">
              推荐渠道归属: <strong className="text-orange-600">{boundAgent.name}</strong> ({boundAgent.levelName})
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              门店招牌全称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="例如: 霸王茶姬 (科技园高新店)"
              value={storeName}
              onChange={e => setStoreName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">餐饮主营品类</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs bg-white"
              >
                <option value="饮品甜品">饮品甜品</option>
                <option value="特色烧烤">特色烧烤</option>
                <option value="火锅餐饮">火锅餐饮</option>
                <option value="生鲜水果">生鲜水果</option>
                <option value="特色快餐">特色快餐</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                配发桌牌音箱设备 (套)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={deviceCount}
                onChange={e => setDeviceCount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs font-bold text-orange-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                店长/联系人 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="例如: 李店长"
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                联系电话 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="例如: 13300002222"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">详细经营地址</label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
            />
          </div>

          <div className="bg-orange-50 p-3 rounded-xl border border-orange-200 text-[11px] text-orange-800">
            <strong>0费用政策说明:</strong> 拼就乐平台对商户免收入驻系统费，开通桌牌设备后，订单交易将按照设定分润流转至关联一级/二级/BD代理账户。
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
              提交门店入驻
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
