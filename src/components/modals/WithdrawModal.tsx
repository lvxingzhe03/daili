import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, DollarSign, Wallet, CheckCircle2 } from 'lucide-react';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, requestWithdrawal } = useApp();

  const [amount, setAmount] = useState<number>(Math.min(currentUser.balance, 5000));
  const [method, setMethod] = useState<'微信零钱' | '支付宝' | '对公银行卡'>('微信零钱');
  const [accountNo, setAccountNo] = useState<string>(currentUser.phone);
  const [submitted, setSubmitted] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > currentUser.balance) return;

    requestWithdrawal(amount, method, accountNo);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-gray-900">提现申请已提交</h3>
            <p className="text-xs text-gray-500">款项将在24小时内划转至您的指定打款账户</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-5">
              <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">代理分润收益提现</h3>
                <p className="text-xs text-gray-500">
                  可提现余额: <strong className="text-orange-600">¥{currentUser.balance.toLocaleString()}</strong>
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  输入提现金额 (元)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">¥</span>
                  <input
                    type="number"
                    min="1"
                    max={currentUser.balance}
                    required
                    value={amount}
                    onChange={e => setAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-16 py-2.5 text-base font-black border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setAmount(currentUser.balance)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600 hover:underline"
                  >
                    全部提现
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">提现打款通道</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['微信零钱', '支付宝', '对公银行卡'] as const).map(m => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                        method === m
                          ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-2xs'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  收款账号/手机号
                </label>
                <input
                  type="text"
                  required
                  value={accountNo}
                  onChange={e => setAccountNo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-[11px] text-gray-500">
                提现规则: 经拼就乐系统自动化核算，单笔免手续费，支持自动T+1打款。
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
                  disabled={amount <= 0 || amount > currentUser.balance}
                  className="px-5 py-2 text-xs font-bold text-gray-900 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-xl shadow-xs transition-colors"
                >
                  确认申请提现
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
