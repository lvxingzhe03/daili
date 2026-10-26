import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WithdrawalRecord } from '../../types';
import { Tooltip as UiTooltip, TOOLTIP_TEXTS } from '../common/Tooltip';
import { X, Check, ChevronRight, ArrowLeft, Clock, AlertCircle } from 'lucide-react';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AccountType = 'SYNTHETIC' | 'PJL';
type ModalViewType = 'OVERVIEW' | 'WITHDRAW_FORM' | 'WITHDRAW_STATUS' | 'RECORDS' | 'RECORD_DETAIL' | 'EDIT_ACCOUNT';

// Format "2026-10-23 16:18:12" or "2026/10/23 16:18:12" into "2026年10月23日 16:18:12"
function formatChineseDateTime(raw?: string): { applyTime: string; arriveTime: string } {
  if (!raw) {
    return {
      applyTime: '2026年10月23日 16:18:12',
      arriveTime: '2026年10月23日 16:18:13',
    };
  }
  const match = raw.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (!match) {
    return {
      applyTime: raw,
      arriveTime: raw,
    };
  }
  const [, year, month, day, hour, minute, second = '12'] = match;
  const pad = (v: string | number) => String(v).padStart(2, '0');
  const applyTime = `${year}年${pad(month)}月${pad(day)}日 ${pad(hour)}:${pad(minute)}:${pad(second)}`;
  const nextSec = Math.min(59, parseInt(second, 10) + 1);
  const arriveTime = `${year}年${pad(month)}月${pad(day)}日 ${pad(hour)}:${pad(minute)}:${pad(nextSec)}`;
  return { applyTime, arriveTime };
}

// Format accountNo into clean "平安银行(0834)" style for Image 2
function formatBankShortName(accountNo?: string, fallbackTail = '0834'): string {
  if (!accountNo) return `平安银行(${fallbackTail})`;
  const tailMatch = accountNo.match(/(\d{4})\D*$/);
  const tail = tailMatch ? tailMatch[1] : fallbackTail;
  if (accountNo.includes('平安银行')) return `平安银行(${tail})`;
  if (accountNo.includes('招商银行')) return `招商银行(${tail})`;
  if (accountNo.includes('工商银行')) return `工商银行(${tail})`;
  if (accountNo.includes('建设银行')) return `建设银行(${tail})`;
  if (accountNo.includes('农业银行')) return `农业银行(${tail})`;
  if (accountNo.includes('中国银行')) return `中国银行(${tail})`;
  if (accountNo.includes('结算银行卡') || accountNo.includes('银行卡')) return `平安银行(${tail})`;
  return accountNo;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, requestWithdrawal, withdrawals, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  // Active view state
  const [currentView, setCurrentView] = useState<ModalViewType>('OVERVIEW');
  const [selectedAccount, setSelectedAccount] = useState<AccountType>('SYNTHETIC');

  // Balances: 综合账户可提现余额设为 200 元
  const [syntheticBalance, setSyntheticBalance] = useState<number>(200);
  // Pinjiule account
  const pjlBalance = currentUser.balance > 0 ? currentUser.balance : 2134.55;

  // Account details: 尾号(0834)
  const [bankCardTail] = useState('0834');
  const [alipayAccount, setAlipayAccount] = useState('138****8001');
  const [wechatAccount, setWechatAccount] = useState('wxid_sz_8892');

  // Form states
  const [withdrawAmount, setWithdrawAmount] = useState<string>('100');
  const [withdrawTarget, setWithdrawTarget] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // Submitted status state (Image 1)
  const [submittedInfo, setSubmittedInfo] = useState<{
    amount: number;
    bankDisplay: string;
    serviceFee: number;
    expectedArrival: string;
  }>({
    amount: 100,
    bankDisplay: '平安银行 尾号0834',
    serviceFee: 1,
    expectedArrival: '10-23 18:04',
  });

  // Selected record for detail view (Image 2)
  const [selectedRecord, setSelectedRecord] = useState<WithdrawalRecord | null>(null);

  // Edit account state
  const [editType, setEditType] = useState<'ALIPAY' | 'WECHAT'>('ALIPAY');
  const [editInputVal, setEditInputVal] = useState('');

  if (!isOpen) return null;

  const currentAccountBalance = selectedAccount === 'SYNTHETIC' ? syntheticBalance : pjlBalance;
  const numericAmount = Number(withdrawAmount) || 0;
  const isBalanceBelow20 = currentAccountBalance < 20;
  const isInputBelow20 = withdrawAmount !== '' && numericAmount < 20;

  const handleOpenWithdrawForm = (type: AccountType) => {
    setSelectedAccount(type);
    setFormError('');
    if (type === 'SYNTHETIC') {
      if (syntheticBalance < 20) {
        setWithdrawAmount(syntheticBalance > 0 ? String(syntheticBalance) : '');
        setFormError('账户可提现余额低于20元，不能提现');
      } else {
        setWithdrawAmount(syntheticBalance >= 100 ? '100' : String(syntheticBalance));
      }
      setWithdrawTarget(`结算银行卡 尾号(${bankCardTail})`);
    } else {
      setWithdrawAmount(String(Math.min(pjlBalance, 500)));
      setWithdrawTarget('支付宝');
    }
    setCurrentView('WITHDRAW_FORM');
  };

  const handleOpenRecords = (type: AccountType) => {
    setSelectedAccount(type);
    setCurrentView('RECORDS');
  };

  const handleOpenRecordDetail = (rec: WithdrawalRecord) => {
    setSelectedRecord(rec);
    setCurrentView('RECORD_DETAIL');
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

  const handleAmountChange = (val: string) => {
    setWithdrawAmount(val);
    const num = Number(val);
    if (currentAccountBalance < 20) {
      setFormError('账户可提现余额低于20元，不能提现');
    } else if (val !== '' && num < 20) {
      setFormError('账户可提现余额低于20元不能提现（单笔提现金额不得低于20元）');
    } else if (num > currentAccountBalance) {
      setFormError('输入金额超过当前账户可提现余额');
    } else {
      setFormError('');
    }
  };

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentAccountBalance < 20) {
      setFormError('账户可提现余额低于20元，不能提现');
      return;
    }
    if (numericAmount < 20) {
      setFormError('账户可提现余额低于20元不能提现（单笔提现金额不得低于20元）');
      return;
    }
    if (numericAmount > currentAccountBalance) {
      setFormError('输入金额超过当前账户可提现余额');
      return;
    }

    if (selectedAccount === 'SYNTHETIC') {
      setSyntheticBalance(prev => Math.max(0, +(prev - numericAmount).toFixed(2)));
    }

    requestWithdrawal(
      numericAmount,
      selectedAccount === 'SYNTHETIC' ? '银行卡' : (withdrawTarget === '微信' ? '微信' : '支付宝'),
      selectedAccount === 'SYNTHETIC' ? `平安银行 (尾号 ${bankCardTail})` : (withdrawTarget === '微信' ? wechatAccount : alipayAccount)
    );

    const now = new Date();
    const arrivalDate = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const expectedStr = `${pad(arrivalDate.getMonth() + 1)}-${pad(arrivalDate.getDate())} ${pad(arrivalDate.getHours())}:${pad(arrivalDate.getMinutes())}`;

    setSubmittedInfo({
      amount: numericAmount,
      bankDisplay: selectedAccount === 'SYNTHETIC'
        ? `平安银行 尾号${bankCardTail}`
        : `${withdrawTarget} (${withdrawTarget === '微信' ? wechatAccount : alipayAccount})`,
      serviceFee: selectedAccount === 'SYNTHETIC' ? 1 : 0,
      expectedArrival: expectedStr,
    });

    setCurrentView('WITHDRAW_STATUS');
  };

  // Filtered withdrawal records by account type
  const filteredWithdrawals = withdrawals.filter(w => {
    if (selectedAccount === 'SYNTHETIC') {
      return w.channel === '银行卡';
    }
    return w.channel === '支付宝' || w.channel === '微信';
  });

  const handleBackNavigation = () => {
    if (currentView === 'RECORD_DETAIL') {
      setCurrentView('RECORDS');
    } else {
      setCurrentView('OVERVIEW');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 ${
          isMobile
            ? 'max-w-[390px] w-[calc(100%-16px)] p-3.5 max-h-[82vh] overflow-y-auto text-xs'
            : 'max-w-lg w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            {currentView !== 'OVERVIEW' && (
              <button
                type="button"
                onClick={handleBackNavigation}
                className="p-1 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h3 className="font-bold text-gray-900 text-base">
              {currentView === 'OVERVIEW' && '收益提现'}
              {currentView === 'WITHDRAW_FORM' && `发起提现 - ${selectedAccount === 'SYNTHETIC' ? '综合账户' : '拼就乐账户'}`}
              {currentView === 'WITHDRAW_STATUS' && '提现状态'}
              {currentView === 'RECORDS' && `提现记录 - ${selectedAccount === 'SYNTHETIC' ? '综合账户' : '拼就乐账户'}`}
              {currentView === 'RECORD_DETAIL' && '提现详情'}
              {currentView === 'EDIT_ACCOUNT' && `修改绑定${editType === 'ALIPAY' ? '支付宝' : '微信'}账号`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View 1: Main Overview */}
        {currentView === 'OVERVIEW' && (
          <div className="space-y-4">
            {/* Card 1: 综合账户 (微信支付/支付宝) */}
            <div className="bg-[#FAFBFD] border border-gray-200/90 rounded-xl p-4 shadow-2xs space-y-3.5 hover:border-gray-300 transition-all">
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#f28c28] text-white flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
                    ¥
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">综合账户</span>
                    <UiTooltip content={TOOLTIP_TEXTS.SYNTHETIC_ACCOUNT}>
                      <span className="text-gray-500 text-xs">(微信支付/支付宝)</span>
                    </UiTooltip>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded shrink-0">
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
                  className="px-3 py-1 text-xs border border-gray-300 text-gray-700 hover:bg-gray-50 rounded transition-colors cursor-pointer"
                >
                  提现记录
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenWithdrawForm('SYNTHETIC')}
                  className="px-3.5 py-1 text-xs border border-blue-500 text-blue-600 bg-blue-50/40 hover:bg-blue-100 rounded font-medium transition-colors cursor-pointer"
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
                  <div className="w-7 h-7 rounded-full bg-[#e63946] text-white flex items-center justify-center font-bold text-[9px] shadow-2xs shrink-0">
                    拼就乐
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">拼就乐账户</span>
                    <span className="text-gray-500 text-xs">(红包余额支付/购物币支付)</span>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 rounded shrink-0">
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
                  className="px-3 py-1 text-xs border border-gray-300 text-gray-700 hover:bg-gray-50 rounded transition-colors cursor-pointer"
                >
                  提现记录
                </button>
                {isMobile && (
                  <button
                    type="button"
                    onClick={() => handleOpenWithdrawForm('PJL')}
                    className="px-3.5 py-1 text-xs border border-blue-500 text-blue-600 bg-blue-50/40 hover:bg-blue-100 rounded font-medium transition-colors cursor-pointer"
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
          <form onSubmit={handleSubmitWithdraw} className="space-y-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <span className="text-gray-500 block text-[11px]">当前账户可提现余额</span>
                <span className="text-base font-bold font-mono text-orange-600">
                  ¥ {currentAccountBalance.toFixed(2)}
                </span>
              </div>
              <span className="text-xs text-gray-500 font-medium">
                {selectedAccount === 'SYNTHETIC' ? '银盛支付通道' : '拼就乐业务分账'}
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
                  min="0"
                  max={currentAccountBalance}
                  disabled={isBalanceBelow20}
                  placeholder={isBalanceBelow20 ? '账户可提现余额低于20元，不能提现' : '请输入提现金额（最低20元）'}
                  value={withdrawAmount}
                  onChange={e => handleAmountChange(e.target.value)}
                  className={`w-full pl-8 pr-16 py-2.5 text-base font-black border rounded-xl focus:outline-none focus:ring-2 text-gray-900 disabled:bg-gray-100 disabled:text-gray-400 ${
                    isBalanceBelow20 || isInputBelow20 || formError
                      ? 'border-red-400 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                />
                <button
                  type="button"
                  disabled={isBalanceBelow20}
                  onClick={() => handleAmountChange(String(currentAccountBalance))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600 hover:underline disabled:text-gray-400 disabled:no-underline cursor-pointer"
                >
                  全部提现
                </button>
              </div>

              {/* Balance / Input < 20 restriction message */}
              {(isBalanceBelow20 || isInputBelow20 || formError) ? (
                <div className="mt-1.5 flex items-center gap-1 text-red-600 font-medium text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{formError || '账户可提现余额低于20元，不能提现'}</span>
                </div>
              ) : (
                <div className="mt-1.5 text-[11px] text-gray-500 flex items-center justify-between">
                  <span>提示：账户可提现余额低于20元不能提现</span>
                  {selectedAccount === 'SYNTHETIC' && numericAmount >= 20 && (
                    <span className="text-gray-600 font-medium">
                      服务费 ¥1.00 · 预计实际到账 <strong className="text-emerald-600 font-mono">¥{(numericAmount - 1).toFixed(2)}</strong>
                    </span>
                  )}
                </div>
              )}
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
                <span>结算银行卡 尾号({bankCardTail})</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setCurrentView('OVERVIEW')}
                className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
              >
                返回
              </button>
              <button
                type="submit"
                disabled={isBalanceBelow20 || numericAmount < 20 || numericAmount > currentAccountBalance}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                确认提现
              </button>
            </div>
          </form>
        )}

        {/* View 2B: Post-Withdrawal Status View (Matching Image 1: __01_4eeb313b.png) */}
        {currentView === 'WITHDRAW_STATUS' && (
          <div className="py-3 px-2 sm:px-4">
            {/* 3-Step Vertical Timeline */}
            <div className="pl-2 sm:pl-4">
              {/* Step 1: 发起提现申请 */}
              <div className="flex items-start gap-4">
                <div className="flex flex-col items-center w-6 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#07C160] mt-1.5" />
                  <div className="w-0 h-12 border-l-2 border-dashed border-[#07C160] my-1" />
                </div>
                <div className="text-sm text-gray-400 pt-0.5">
                  发起提现申请
                </div>
              </div>

              {/* Step 2: 银行处理中 */}
              <div className="flex items-start gap-4">
                <div className="flex flex-col items-center w-6 shrink-0">
                  <div className="w-6 h-6 rounded-full bg-[#1677FF] text-white flex items-center justify-center shadow-2xs">
                    <Clock className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div className="w-0 h-14 border-l-2 border-dashed border-gray-300 my-1" />
                </div>
                <div className="pt-0.5">
                  <div className="font-bold text-gray-900 text-base leading-tight">
                    银行处理中
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    预计{submittedInfo.expectedArrival}前到账
                  </div>
                </div>
              </div>

              {/* Step 3: 到账成功 */}
              <div className="flex items-start gap-4">
                <div className="flex flex-col items-center w-6 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-200 mt-1.5" />
                </div>
                <div className="text-sm text-gray-400 pt-0.5">
                  到账成功
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100 my-6" />

            {/* Summary Info Rows */}
            <div className="space-y-3.5 text-sm px-1">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">提现金额</span>
                <span className="text-gray-900 font-medium font-mono">¥ {submittedInfo.amount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">到账银行卡</span>
                <span className="text-gray-900 font-medium">{submittedInfo.bankDisplay}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">服务费</span>
                <span className="text-gray-900 font-medium font-mono">¥ {submittedInfo.serviceFee}</span>
              </div>
            </div>

            <div className="mt-7 pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleOpenRecords(selectedAccount)}
                className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
              >
                查看提现记录
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('OVERVIEW')}
                className="px-5 py-2 text-xs font-bold text-white bg-[#07C160] hover:bg-[#06ad56] rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                完成
              </button>
            </div>
          </div>
        )}

        {/* View 3: Records List */}
        {currentView === 'RECORDS' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-gray-500 pb-1 border-b border-gray-100">
              <span>提现流水记录（点击记录可查看提现详情）</span>
              <span>共计 {filteredWithdrawals.length} 笔</span>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {filteredWithdrawals.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  暂无提现记录
                </div>
              ) : (
                filteredWithdrawals.map((rec, idx) => {
                  const bankTitle = selectedAccount === 'SYNTHETIC'
                    ? `提现-到${formatBankShortName(rec.accountNo, bankCardTail)}`
                    : `${rec.channel} 提现`;
                  return (
                    <div
                      key={rec.id || idx}
                      onClick={() => handleOpenRecordDetail(rec)}
                      className="p-3 bg-gray-50 hover:bg-blue-50/40 rounded-xl border border-gray-200 hover:border-blue-300 flex items-center justify-between text-xs cursor-pointer transition-all group"
                    >
                      <div>
                        <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {bankTitle}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5 font-mono">
                          {rec.createdAt || '2026-10-23 16:18:12'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="font-bold text-gray-900 font-mono text-sm">
                            - ¥ {rec.amount}
                          </div>
                          <span
                            className={`inline-block px-1.5 py-0.5 text-[10px] font-medium rounded mt-0.5 ${
                              rec.status === 'pending'
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {rec.status === 'pending' ? '银行处理中' : '已到账'}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors shrink-0" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setCurrentView('OVERVIEW')}
                className="px-4 py-1.5 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
              >
                返回
              </button>
            </div>
          </div>
        )}

        {/* View 3B: Withdrawal Record Detail View (Matching Image 2: __02_ad3bc3f5.png) */}
        {currentView === 'RECORD_DETAIL' && selectedRecord && (() => {
          const { applyTime, arriveTime } = formatChineseDateTime(selectedRecord.createdAt);
          const bankShort = formatBankShortName(selectedRecord.accountNo, bankCardTail);
          return (
            <div className="py-2 px-1 sm:px-3">
              {/* Top Centered Header */}
              <div className="text-center pb-5 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-[#E5B96F] text-white flex items-center justify-center mx-auto mb-3 text-xl font-bold shadow-2xs">
                  ¥
                </div>
                <div className="text-sm text-gray-800 font-medium">
                  提现-到{bankShort}
                </div>
                <div className="text-3xl font-bold text-gray-900 font-mono tracking-tight mt-2">
                  - ¥ {selectedRecord.amount}
                </div>
              </div>

              {/* Middle Section: 当前状态 + 3-Step Vertical Timeline */}
              <div className="py-5 border-b border-gray-100 flex items-start gap-4 sm:gap-6">
                <div className="text-sm text-gray-400 shrink-0 pt-0.5">
                  当前状态
                </div>
                <div className="flex-1">
                  {/* Step 1: 发起提现 */}
                  <div className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center w-5 shrink-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#07C160] mt-1.5" />
                      <div className="w-0 h-12 border-l-2 border-dashed border-[#07C160] my-1" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-400 leading-tight">
                        发起提现
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {applyTime}
                      </div>
                    </div>
                  </div>

                  {/* Step 2: 银行处理中 */}
                  <div className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center w-5 shrink-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#07C160] mt-1.5" />
                      <div className="w-0 h-9 border-l-2 border-dashed border-[#07C160] my-1" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-400 leading-tight">
                        银行处理中
                      </div>
                    </div>
                  </div>

                  {/* Step 3: 银行告知已到账 */}
                  <div className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center w-5 shrink-0">
                      <div className="w-5 h-5 rounded-full bg-[#07C160] text-white flex items-center justify-center shadow-2xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-900 font-medium leading-tight">
                        银行告知已到账
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {arriveTime}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Key-Value Details */}
              <div className="pt-5 space-y-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">提现金额</span>
                  <span className="text-gray-900 font-medium font-mono">¥ {selectedRecord.amount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">服务费</span>
                  <span className="text-gray-900 font-medium font-mono">¥ 1</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">申请时间</span>
                  <span className="text-gray-900 font-medium">{applyTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">提现银行</span>
                  <span className="text-gray-900 font-medium">{bankShort}</span>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentView('RECORDS')}
                  className="px-4 py-1.5 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
                >
                  返回提现记录
                </button>
              </div>
            </div>
          );
        })()}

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

