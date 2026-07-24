import React from 'react';
import { useApp } from '../../context/AppContext';
import { Wallet, DollarSign, ArrowUpRight } from 'lucide-react';

interface MobileWalletProps {
  onOpenWithdraw: () => void;
}

export const MobileWallet: React.FC<MobileWalletProps> = ({ onOpenWithdraw }) => {
  const { currentUser, userMetrics, withdrawals } = useApp();

  return (
    <div className="p-4 space-y-4">
      {/* Balance Box */}
      <div className="bg-gradient-to-br from-gray-900 to-slate-800 text-white p-4 rounded-2xl shadow-md space-y-3">
        <div className="text-[10px] text-gray-400">可提现收益余额 (元)</div>
        <div className="text-3xl font-black text-amber-400">
          ¥{currentUser.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
        </div>
        <button
          onClick={onOpenWithdraw}
          className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
        >
          <DollarSign className="w-4 h-4" /> 申请提现到微信/打款
        </button>
      </div>

      {/* Withdrawal Logs */}
      <div className="space-y-2">
        <div className="font-bold text-gray-900 text-xs">近期提现明细 ({withdrawals.length})</div>
        <div className="space-y-2">
          {withdrawals.map(w => (
            <div key={w.id} className="bg-white p-3 rounded-xl border border-gray-200 text-xs flex items-center justify-between">
              <div>
                <div className="font-bold text-gray-900">{w.method} ({w.accountNo.slice(0, 8)}...)</div>
                <div className="text-[10px] text-gray-400 font-mono">{w.createdAt}</div>
              </div>
              <div className="text-right">
                <div className="font-black text-gray-900">¥{w.amount.toFixed(2)}</div>
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                  w.status === '已到账' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {w.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
