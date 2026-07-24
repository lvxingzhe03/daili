import React from 'react';
import { useApp } from '../../context/AppContext';
import { Store, Speaker, Plus, MapPin } from 'lucide-react';

interface MobileStoresProps {
  onOpenAddStore: () => void;
}

export const MobileStores: React.FC<MobileStoresProps> = ({ onOpenAddStore }) => {
  const { accessibleStores } = useApp();

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-gray-900 text-sm">辖区门店设备 ({accessibleStores.length})</h2>
          <p className="text-[10px] text-gray-500">喇叭餐牌实时连线</p>
        </div>
        <button
          onClick={onOpenAddStore}
          className="px-2.5 py-1 text-[11px] font-bold text-white bg-orange-600 rounded-lg flex items-center gap-1 shadow-2xs"
        >
          <Plus className="w-3 h-3" /> 报备门店
        </button>
      </div>

      <div className="space-y-2">
        {accessibleStores.map(store => (
          <div key={store.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-gray-900 text-xs line-clamp-1">{store.storeName}</h3>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5">
                  <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                  <span className="truncate max-w-[180px]">{store.address}</span>
                </div>
              </div>
              <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200 shrink-0 flex items-center gap-1">
                <Speaker className="w-3 h-3" /> {store.deviceCount}套
              </span>
            </div>

            <div className="pt-2 border-t border-gray-100 grid grid-cols-2 gap-2 text-[10px] text-gray-500 text-center">
              <div>
                <span>日均单量/GMV:</span>
                <div className="font-bold text-gray-900">{store.dailyAverageOrders}单 / ¥{store.dailyAverageGMV}</div>
              </div>
              <div>
                <span>累计成交:</span>
                <div className="font-bold text-orange-600">¥{store.totalGMV.toLocaleString()}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
