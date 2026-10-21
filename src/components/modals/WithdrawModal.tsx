import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, CheckCircle2, ChevronRight, ArrowLeft, History, Edit3 } from 'lucide-react';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AccountType = 'SYNTHETIC' | 'PJL';

export const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, requestWithdrawal, withdrawals, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  // Active view: 'OVERVIEW' | 'WITHDRAW_FORM' | 'RECORDS' | 'EDIT_ACCOUNT'
  const [currentView, setCurrentView] = useState<'OVERVIEW' | 'WITHDRAW_FORM' | 'RECORDS' | 'EDIT_ACCOUNT'>('OVERVIEW');
  const [selectedAccount, setSelectedAccount] = useState<AccountType>('SYNTHETIC');

  // Balances
  // Synthetic account: 2.39 (matching image) or small proportion of balance
  const syntheticBalance = 2.39;
  // Pinjiule account: currentUser.balance or 2134.55 (matching image)
  const pjlBalance = currentUser.balance > 0 ? currentUser.balance : 2134.55;

  // Account details
  const [bankCardTail, setBankCardTail] = useState('**834');
  const [alipayAccount, setAlipayAccount] = useState('138****8001');
  const [wechatAccount, setWechatAccount] = useState('wxid_sz_8892');

  // Form states
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [withdrawTarget, setWithdrawTarget] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // Edit account state
  const [editType, setEditType] = useState<'ALIPAY' | 'WECHAT'>('ALIPAY');
  const [editInputVal, setEditInputVal] = useState('');

  if (!isOpen) return null;

  const handleOpenWithdrawForm = (type: AccountType) => {
    setSelectedAccount(type);
    if (type === 'SYNTHETIC') {
      setWithdrawAmount(syntheticBalance);
      setWithdrawTarget(`银行卡账号 尾号(${bankCardTail})`);
    } else {
      setWithdrawAmount(Math.min(pjlBalance, 500));
      setWithdrawTarget('支付宝');
    }
    setCurrentView('WITHDRAW_FORM');
  };

  const handleOpenRecords = (type: AccountType) => {
    setSelectedAccount(type);
    setCurrentView('RECORDS');
  };

  const handleOpenEdit = (type: 'ALIPAY' | 'WECHAT') => {
    setEditType(type);
    setEditInputVal(type === 'ALIPAY' ? alipayAccount : wechatAccount);
    setCurrentView('EDIT_ACCOUNT');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editType === 'ALIPAY') {
      setAlipayAccount(editInputVal);
    } else {
      setWechatAccount(editInputVal);
    }
    setCurrentView('OVERVIEW');
  };

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const maxBal = selectedAccount === 'SYNTHETIC' ? syntheticBalance : pjlBalance;
    if (withdrawAmount <= 0 || withdrawAmount > maxBal) return;

    requestWithdrawal(
      withdrawAmount,
      selectedAccount === 'SYNTHETIC' ? '银行卡' : (withdrawTarget === '微信' ? '微信' : '支付宝'),
      selectedAccount === 'SYNTHETIC' ? `银行卡尾号${bankCardTail}` : (withdrawTarget === '微信' ? wechatAccount : alipayAccount)
    );

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setCurrentView('OVERVIEW');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 ${
        isMobile
          ? 'max-w-[390px] w-[calc(100%-16px)] p-3.5 max-h-[82vh] overflow-y-auto text-xs'
          : 'max-w-lg w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            {currentView !== 'OVERVIEW' && (
              <button
                onClick={() => setCurrentView('OVERVIEW')}
                className="p-1 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h3 className="font-bold text-gray-900 text-base">
              {currentView === 'OVERVIEW' && '收益提现'}
              {currentView === 'WITHDRAW_FORM' && `发起提现 - ${selectedAccount === 'SYNTHETIC' ? '综合账户' : '拼就乐账户'}`}
              {currentView === 'RECORDS' && `提现记录 - ${selectedAccount === 'SYNTHETIC' ? '综合账户' : '拼就乐账户'}`}
              {currentView === 'EDIT_ACCOUNT' && `修改绑定${editType === 'ALIPAY' ? '支付宝' : '微信'}账号`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View 1: Main Overview (Matching uploaded 01.png) */}
        {currentView === 'OVERVIEW' && (
          <div className="space-y-4">
            {/* Card 1: 综合账户 (微信支付/支付宝) */}
            <div className="bg-[#FAFBFD] border border-gray-200/90 rounded-xl p-4 shadow-2xs space-y-3.5 hover:border-gray-300 transition-all">
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#f28c28] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                    ¥
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">综合账户</span>
                    <span className="text-gray-500 text-xs">(微信支付/支付宝)</span>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded">
                  生效中
                </span>
              </div>

              {/* Data Rows */}
              <div className="space-y-2 text-xs pt-1 border-t border-gray-100/80">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">可提现金额</span>
                  <span className="font-bold text-gray-900 font-mono text-base">
                    ¥ {syntheticBalance.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">银行卡账号</span>
                  <span className="text-gray-800 font-medium font-mono">
                    尾号({bankCardTail})
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenRecords('SYNTHETIC')}
                  className="px-3 py-1 text-xs border border-gray-300 text-gray-700 hover:bg-gray-50 rounded transition-colors"
                >
                  提现记录
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenWithdrawForm('SYNTHETIC')}
                  className="px-3.5 py-1 text-xs border border-blue-500 text-blue-600 bg-blue-50/40 hover:bg-blue-100 rounded font-medium transition-colors"
                >
                  提现
                </button>
              </div>
            </div>

            {/* Card 2: 拼就乐账户 (红包余额支付/购物币支付) */}
            <div className="bg-[#FAFBFD] border border-gray-200/90 rounded-xl p-4 shadow-2xs space-y-3.5 hover:border-gray-300 transition-all">
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#e63946] text-white flex items-center justify-center font-bold text-[9px] shadow-2xs">
                    拼就乐
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">拼就乐账户</span>
                    <span className="text-gray-500 text-xs">(红包余额支付/购物币支付)</span>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded">
                  生效中
                </span>
              </div>

              {/* Data Rows */}
              <div className="space-y-2 text-xs pt-1 border-t border-gray-100/80">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">可提现金额</span>
                  <span className="font-bold text-gray-900 font-mono text-base">
                    ¥ {pjlBalance.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">已绑定支付宝提现</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-700 font-mono">{alipayAccount}</span>
                    {isMobile && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit('ALIPAY')}
                        className="text-blue-600 hover:text-blue-700 font-medium hover:underline text-xs"
                      >
                        修改
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">已绑定微信提现</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-700 font-mono">{wechatAccount}</span>
                    {isMobile && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit('WECHAT')}
                        className="text-blue-600 hover:text-blue-700 font-medium hover:underline text-xs"
                      >
                        修改
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenRecords('PJL')}
                  className="px-3 py-1 text-xs border border-gray-300 text-gray-700 hover:bg-gray-50 rounded transition-colors"
                >
                  提现记录
                </button>
                {isMobile && (
                  <button
                    type="button"
                    onClick={() => handleOpenWithdrawForm('PJL')}
                    className="px-3.5 py-1 text-xs border border-blue-500 text-blue-600 bg-blue-50/40 hover:bg-blue-100 rounded font-medium transition-colors"
                  >
                    提现
                  </button>
                )}
              </div>
            </div>

            <div className="text-[11px] text-gray-400 text-center pt-1">
              拼就乐账户提现请代理商登录移动端提现
            </div>
          </div>
        )}

        {/* View 2: Withdraw Form */}
        {currentView === 'WITHDRAW_FORM' && (
          <div>
            {isSuccess ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                <h3 className="text-base font-bold text-gray-900">提现申请已受理</h3>
                <p className="text-xs text-gray-500">
                  款项正在划转中，预计10分钟内到达您的指定打款账户
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitWithdraw} className="space-y-4 text-xs">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                  <div>
                    <span className="text-gray-500 block text-[11px]">当前账户可提现余额</span>
                    <span className="text-base font-bold font-mono text-orange-600">
                      ¥ {selectedAccount === 'SYNTHETIC' ? syntheticBalance.toFixed(2) : pjlBalance.toFixed(2)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {selectedAccount === 'SYNTHETIC' ? '综合清算通道' : '拼就乐业务分账'}
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    提现金额 (元)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">¥</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={selectedAccount === 'SYNTHETIC' ? syntheticBalance : pjlBalance}
                      required
                      value={withdrawAmount || ''}
                      onChange={e => setWithdrawAmount(Number(e.target.value))}
                      className="w-full pl-8 pr-16 py-2.5 text-base font-black border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(selectedAccount === 'SYNTHETIC' ? syntheticBalance : pjlBalance)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600 hover:underline"
                    >
                      全部提现
                    </button>
                  </div>
                </div>

                {selectedAccount === 'PJL' && (
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">选择提现收款通道</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setWithdrawTarget('支付宝')}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          withdrawTarget === '支付宝'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <div className="text-xs">支付宝账号</div>
                        <div className="text-[11px] text-gray-500 font-mono mt-0.5">{alipayAccount}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setWithdrawTarget('微信')}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          withdrawTarget === '微信'
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <div className="text-xs">微信零钱账号</div>
                        <div className="text-[11px] text-gray-500 font-mono mt-0.5">{wechatAccount}</div>
                      </button>
                    </div>
                  </div>
                )}

                {selectedAccount === 'SYNTHETIC' && (
                  <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-200 text-xs text-orange-950">
                    <span className="font-bold">到账账户：</span>
                    <span>银盛直清结算银行卡 尾号({bankCardTail})</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setCurrentView('OVERVIEW')}
                    className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl"
                  >
                    返回
                  </button>
                  <button
                    type="submit"
                    disabled={withdrawAmount <= 0}
                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors"
                  >
                    确认提现
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* View 3: Records */}
        {currentView === 'RECORDS' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-gray-500 pb-1 border-b border-gray-100">
              <span>提现流水纪录</span>
              <span>共计 {withdrawals.length} 笔</span>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {withdrawals.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  暂无提现记录
                </div>
              ) : (
                withdrawals.map((rec, idx) => (
                  <div
                    key={rec.id || idx}
                    className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-gray-900">
                        {rec.channel} 提现
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {rec.createdAt || '2026-09-14 10:30'} · {rec.accountNo || '尾号**834'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900 font-mono">
                        -¥{rec.amount.toFixed(2)}
                      </div>
                      <span className="inline-block px-1.5 py-0.5 text-[10px] font-medium bg-emerald-50 text-emerald-700 rounded mt-0.5">
                        {rec.status === 'completed' ? '已打款到账' : rec.status === 'pending' ? '银行处理中' : '申请驳回'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setCurrentView('OVERVIEW')}
                className="px-4 py-1.5 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg"
              >
                返回
              </button>
            </div>
          </div>
        )}

        {/* View 4: Edit Bound Account */}
        {currentView === 'EDIT_ACCOUNT' && (
          <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-700 font-semibold mb-1">
                请输入新的{editType === 'ALIPAY' ? '支付宝' : '微信'}账号或手机号
              </label>
              <input
                type="text"
                required
                value={editInputVal}
                onChange={e => setEditInputVal(e.target.value)}
                placeholder="例如: 13800138000 (李*明)"
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                请确保输入的账号已通过实名认证，否则银行清算系统打款将会失败并退回。
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setCurrentView('OVERVIEW')}
                className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
              >
                保存修改
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
