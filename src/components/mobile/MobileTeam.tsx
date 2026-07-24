import React from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Phone, Plus, Building2 } from 'lucide-react';

interface MobileTeamProps {
  onOpenAddAgent: () => void;
}

export const MobileTeam: React.FC<MobileTeamProps> = ({ onOpenAddAgent }) => {
  const { accessibleAccounts, currentUser } = useApp();

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-gray-900 text-sm">下辖团队代理 ({accessibleAccounts.length})</h2>
          <p className="text-[10px] text-gray-500">穿透下属合伙人与服务商</p>
        </div>
        {currentUser.role !== 'STORE' && (
          <button
            onClick={onOpenAddAgent}
            className="px-2.5 py-1 text-[11px] font-bold text-white bg-orange-600 rounded-lg flex items-center gap-1 shadow-2xs"
          >
            <Plus className="w-3 h-3" /> 加代理
          </button>
        )}
      </div>

      <div className="space-y-2">
        {accessibleAccounts.map(acc => (
          <div key={acc.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={acc.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={acc.name}
                  className="w-8 h-8 rounded-full object-cover border"
                />
                <div>
                  <div className="font-bold text-gray-900 text-xs">{acc.name}</div>
                  <div className="text-[10px] text-gray-400">{acc.region}</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                {(acc.commissionRate * 100).toFixed(0)}% 分润
              </span>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
              <span>联系人: <strong>{acc.contactName}</strong></span>
              <a
                href={`tel:${acc.phone}`}
                className="text-orange-600 font-medium flex items-center gap-0.5 bg-orange-50 px-2 py-0.5 rounded border border-orange-100"
              >
                <Phone className="w-3 h-3" /> 一键拨号
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
