import React, { useState } from 'react';
import { RECRUITMENT_POLICIES } from '../../data/mockData';
import { Calculator, Award, Sparkles } from 'lucide-react';

export const MobileRecruitment: React.FC = () => {
  const [stores, setStores] = useState<number>(200);
  const [orders, setOrders] = useState<number>(30);

  const policy = RECRUITMENT_POLICIES[0]; // 一类城市 80%
  const yearlyGMV = stores * orders * 60 * 365;
  const yearlyCommission = yearlyGMV * 0.03 * policy.commissionRate;

  return (
    <div className="p-4 space-y-4">
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-4 rounded-2xl shadow-xs space-y-1">
        <div className="flex items-center gap-1 text-[10px] text-amber-200">
          <Sparkles className="w-3.5 h-3.5" /> 拼就乐招商算账
        </div>
        <h2 className="font-black text-base">合伙人拓店分润测算</h2>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3 text-xs">
        <div>
          <div className="flex justify-between font-medium text-gray-700">
            <span>开拓门店目标:</span>
            <span className="font-bold text-orange-600">{stores} 家</span>
          </div>
          <input
            type="range"
            min="20"
            max="500"
            step="10"
            value={stores}
            onChange={e => setStores(Number(e.target.value))}
            className="w-full accent-orange-600 h-1.5 bg-gray-200 rounded cursor-pointer mt-1"
          />
        </div>

        <div>
          <div className="flex justify-between font-medium text-gray-700">
            <span>单店日均单量:</span>
            <span className="font-bold text-orange-600">{orders} 单</span>
          </div>
          <input
            type="range"
            min="10"
            max="150"
            step="5"
            value={orders}
            onChange={e => setOrders(Number(e.target.value))}
            className="w-full accent-orange-600 h-1.5 bg-gray-200 rounded cursor-pointer mt-1"
          />
        </div>

        <div className="bg-orange-50 p-3 rounded-xl border border-orange-200 text-center space-y-1">
          <div className="text-[10px] text-gray-500">年化分润纯收益预测 (80%分润)</div>
          <div className="text-xl font-black text-orange-600">
            ¥{yearlyCommission.toLocaleString('zh-CN', { maximumFractionDigits: 0 })} 元/年
          </div>
          <div className="text-[10px] text-orange-700">
            相当于月均收入: <strong>¥{(yearlyCommission / 12).toFixed(0)} 元/月</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
