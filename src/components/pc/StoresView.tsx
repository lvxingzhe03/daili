import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MerchantStore } from '../../types';
import {
  Store,
  Speaker,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  TrendingUp,
  MapPin,
  Phone,
  User,
  Building
} from 'lucide-react';

interface StoresViewProps {
  onOpenAddStore: () => void;
}

export const StoresView: React.FC<StoresViewProps> = ({ onOpenAddStore }) => {
  const { accessibleStores } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const categories = ['all', '饮品甜品', '特色烧烤', '火锅餐饮', '生鲜水果', '特色快餐'];

  const filteredStores = accessibleStores.filter(store => {
    const matchesCat = categoryFilter === 'all' || store.category === categoryFilter;
    const matchesSearch =
      store.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalDevices = accessibleStores.reduce((sum, s) => sum + s.deviceCount, 0);
  const totalGMV = accessibleStores.reduce((sum, s) => sum + s.totalGMV, 0);

  return (
    <div className="space-y-6">
      {/* Overview Cards & Search Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 font-medium">辖区在营门店</div>
            <div className="text-2xl font-black text-gray-900 mt-1">{accessibleStores.length} 家</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">100% 具备分润分成资质</div>
          </div>
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
            <Store className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 font-medium">上线音箱喇叭餐牌设备</div>
            <div className="text-2xl font-black text-orange-600 mt-1">{totalDevices} 套</div>
            <div className="text-[11px] text-gray-400 mt-1">云端实时语音播报与扫码</div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Speaker className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 font-medium">贡献累计流水 GMV</div>
            <div className="text-2xl font-black text-gray-900 mt-1">¥{totalGMV.toLocaleString()}</div>
            <div className="text-[11px] text-blue-600 font-medium mt-1">根据多级比例拆分结算</div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Control Bar: Filters & Add Store Button */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> 餐饮分类:
          </span>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-all ${
                categoryFilter === cat
                  ? 'bg-orange-600 text-white font-semibold shadow-2xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat === 'all' ? '全部品类' : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索门店名称/店长/地址..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 text-xs bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 w-56"
            />
          </div>

          <button
            onClick={onOpenAddStore}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors shadow-xs flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            报备/添加门店
          </button>
        </div>
      </div>

      {/* Merchant Store Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStores.map(store => (
          <div
            key={store.id}
            className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-orange-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 text-orange-700 flex items-center justify-center font-bold text-lg shadow-2xs shrink-0">
                    {store.storeName.slice(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm line-clamp-1">{store.storeName}</h3>
                    <span className="inline-block mt-0.5 text-[10px] font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                      {store.category}
                    </span>
                  </div>
                </div>

                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  正常营业
                </span>
              </div>

              {/* Address & Contact */}
              <div className="mt-4 space-y-1.5 text-xs text-gray-500 border-t border-gray-100 pt-3">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{store.address}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>店长: <strong>{store.contactName}</strong> ({store.phone})</span>
                </div>
              </div>

              {/* Bound Agents Pathway */}
              <div className="mt-3 bg-gray-50 p-2.5 rounded-xl border border-gray-200/80 text-[11px] space-y-1">
                <div className="text-gray-400 font-medium">推荐与分润归属链路:</div>
                <div className="text-gray-700 flex items-center gap-1 truncate">
                  <Building className="w-3 h-3 text-orange-600 shrink-0" />
                  一级合伙人: <strong className="text-gray-900">{store.level1AgentName}</strong>
                </div>
                {store.level2AgentName && (
                  <div className="text-gray-700 flex items-center gap-1 truncate">
                    <Building className="w-3 h-3 text-blue-600 shrink-0" />
                    二级服务商: <strong className="text-gray-900">{store.level2AgentName}</strong>
                  </div>
                )}
                {store.partnerName && (
                  <div className="text-gray-700 flex items-center gap-1 truncate">
                    <User className="w-3 h-3 text-emerald-600 shrink-0" />
                    招商BD: <strong className="text-gray-900">{store.partnerName}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Metrics Footer */}
            <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] text-gray-400">桌面喇叭</div>
                <div className="text-xs font-bold text-orange-600 flex items-center justify-center gap-0.5">
                  <Speaker className="w-3 h-3" />
                  {store.deviceCount} 套
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-400">日均单量/GMV</div>
                <div className="text-xs font-bold text-gray-800">
                  {store.dailyAverageOrders}单 / ¥{store.dailyAverageGMV}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-400">累计销售流水</div>
                <div className="text-xs font-black text-gray-900">
                  ¥{store.totalGMV.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
