import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole, UserAccount, BusinessSplitRules } from '../../types';
import {
  X,
  UserPlus,
  Shield,
  Building,
  Percent,
  Layers,
  Sparkles,
  Speaker,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  HelpCircle,
  Utensils,
  Bike,
  Monitor,
  Trash2,
  Plus,
  Search
} from 'lucide-react';

interface AddAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetParent?: UserAccount;
}

interface RoleSplitRow {
  id: string;
  role: UserRole;
  agentName: string;
  dineInType: 'GUARANTEED' | 'PERCENTAGE';
  dineInMode: 'ORDER_FIXED' | 'PERCENTAGE';
  dineInVal: number;
  dineInDesc: string;
  
  takeawayType: 'GUARANTEED' | 'PERCENTAGE';
  takeawayMode: 'PORTION_FIXED' | 'ORDER_FIXED' | 'PERCENTAGE';
  takeawayVal: number;
  takeawayDesc: string;

  cashierType: 'PREMIUM_SHARE' | 'PERCENTAGE';
  cashierMode: 'PERCENTAGE' | 'ORDER_FIXED';
  cashierVal: number;
  cashierDesc: string;
}

export const AddAgentModal: React.FC<AddAgentModalProps> = ({
  isOpen,
  onClose,
  presetParent
}) => {
  const { currentUser, accounts, addAccount } = useApp();

  const [role, setRole] = useState<UserRole>('LEVEL_2');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('广东省·深圳市·南山区');
  const [parentId, setParentId] = useState(
    presetParent ? presetParent.id : currentUser.role === 'HEADQUARTERS' ? 'usr_l1_sz' : currentUser.id
  );

  // Business Suite Commission Split Configuration by Business Line
  const [businessSplits, setBusinessSplits] = useState<RoleSplitRow[]>([
    {
      id: 'split_1',
      role: 'LEVEL_1',
      agentName: '深圳福田总代',
      dineInType: 'GUARANTEED',
      dineInMode: 'ORDER_FIXED',
      dineInVal: 1,
      dineInDesc: '默认仅从到店抽奖订单固定分润',
      takeawayType: 'GUARANTEED',
      takeawayMode: 'PORTION_FIXED',
      takeawayVal: 1,
      takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
      cashierType: 'PREMIUM_SHARE',
      cashierMode: 'PERCENTAGE',
      cashierVal: 50,
      cashierDesc: '从平台收银业务溢价中按比例分润 50%（扣除费率后）',
    }
  ]);

  // Allowed store fee range & hardware quota
  const [minStoreCommission, setMinStoreCommission] = useState<number>(0.025);
  const [maxStoreCommission, setMaxStoreCommission] = useState<number>(0.040);
  const [initialDeviceQuota, setInitialDeviceQuota] = useState<number>(100);

  // Settlement info
  const [settlementType, setSettlementType] = useState<'微信商户号' | '银行账户' | '支付宝'>('微信商户号');
  const [settlementAccount, setSettlementAccount] = useState('');

  if (!isOpen) return null;

  const level1Accounts = accounts.filter(a => a.role === 'LEVEL_1');
  const level2Accounts = accounts.filter(a => a.role === 'LEVEL_2');

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole === 'LEVEL_1') {
      setInitialDeviceQuota(500);
      setMinStoreCommission(0.025);
      setMaxStoreCommission(0.045);
      setParentId('');
      setBusinessSplits([
        {
          id: 'split_1',
          role: 'LEVEL_1',
          agentName: name || '城市总代',
          dineInType: 'GUARANTEED',
          dineInMode: 'ORDER_FIXED',
          dineInVal: 1.5,
          dineInDesc: '默认仅从到店抽奖订单固定分润',
          takeawayType: 'GUARANTEED',
          takeawayMode: 'PORTION_FIXED',
          takeawayVal: 1.5,
          takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
          cashierType: 'PREMIUM_SHARE',
          cashierMode: 'PERCENTAGE',
          cashierVal: 60,
          cashierDesc: '从平台收银业务溢价中按比例分润 60%（扣除费率后）',
        }
      ]);
    } else if (newRole === 'LEVEL_2') {
      setInitialDeviceQuota(200);
      setMinStoreCommission(0.025);
      setMaxStoreCommission(0.040);
      setParentId(level1Accounts[0]?.id || currentUser.id);
      setBusinessSplits([
        {
          id: 'split_1',
          role: 'LEVEL_2',
          agentName: name || '区域服务商',
          dineInType: 'GUARANTEED',
          dineInMode: 'ORDER_FIXED',
          dineInVal: 0.8,
          dineInDesc: '默认仅从到店抽奖订单固定分润',
          takeawayType: 'GUARANTEED',
          takeawayMode: 'PORTION_FIXED',
          takeawayVal: 0.8,
          takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
          cashierType: 'PREMIUM_SHARE',
          cashierMode: 'PERCENTAGE',
          cashierVal: 40,
          cashierDesc: '从平台收银业务溢价中按比例分润 40%（扣除费率后）',
        }
      ]);
    } else if (newRole === 'INVESTMENT_AGENT') {
      setInitialDeviceQuota(100);
      setMinStoreCommission(0.028);
      setMaxStoreCommission(0.035);
      setParentId(level2Accounts[0]?.id || level1Accounts[0]?.id || currentUser.id);
      setBusinessSplits([
        {
          id: 'split_1',
          role: 'INVESTMENT_AGENT',
          agentName: name || '招商拓店专员',
          dineInType: 'GUARANTEED',
          dineInMode: 'ORDER_FIXED',
          dineInVal: 0.5,
          dineInDesc: '默认仅从到店抽奖订单固定分润',
          takeawayType: 'GUARANTEED',
          takeawayMode: 'PORTION_FIXED',
          takeawayVal: 0.5,
          takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
          cashierType: 'PREMIUM_SHARE',
          cashierMode: 'PERCENTAGE',
          cashierVal: 30,
          cashierDesc: '从平台收银业务溢价中按比例分润 30%（扣除费率后）',
        }
      ]);
    } else if (newRole === 'PARTNER') {
      setInitialDeviceQuota(50);
      setMinStoreCommission(0.030);
      setMaxStoreCommission(0.035);
      setParentId(level2Accounts[0]?.id || level1Accounts[0]?.id || currentUser.id);
      setBusinessSplits([
        {
          id: 'split_1',
          role: 'PARTNER',
          agentName: name || '渠道合作伙伴',
          dineInType: 'GUARANTEED',
          dineInMode: 'ORDER_FIXED',
          dineInVal: 0.3,
          dineInDesc: '默认仅从到店抽奖订单固定分润',
          takeawayType: 'GUARANTEED',
          takeawayMode: 'PORTION_FIXED',
          takeawayVal: 0.3,
          takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
          cashierType: 'PREMIUM_SHARE',
          cashierMode: 'PERCENTAGE',
          cashierVal: 20,
          cashierDesc: '从平台收银业务溢价中按比例分润 20%（扣除费率后）',
        }
      ]);
    }
  };

  const getLevelName = (r: UserRole) => {
    switch (r) {
      case 'LEVEL_1':
        return '一级代理商 (城市合伙人)';
      case 'LEVEL_2':
        return '二级代理商 (区域服务商)';
      case 'INVESTMENT_AGENT':
        return '招商代理 (专业拓店合伙人)';
      case 'PARTNER':
        return '合作伙伴 (渠道BD/转介绍)';
      default:
        return '代理商';
    }
  };

  const handleAddSplitRow = () => {
    const newId = `split_${Date.now()}`;
    setBusinessSplits(prev => [
      ...prev,
      {
        id: newId,
        role: 'INVESTMENT_AGENT',
        agentName: '拓店合伙人',
        dineInType: 'GUARANTEED',
        dineInMode: 'ORDER_FIXED',
        dineInVal: 0.5,
        dineInDesc: '默认仅从到店抽奖订单固定分润',
        takeawayType: 'GUARANTEED',
        takeawayMode: 'PORTION_FIXED',
        takeawayVal: 0.5,
        takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
        cashierType: 'PREMIUM_SHARE',
        cashierMode: 'PERCENTAGE',
        cashierVal: 30,
        cashierDesc: '从平台收银业务溢价中按比例分润 30%（扣除费率后）',
      }
    ]);
  };

  const handleRemoveSplitRow = (id: string) => {
    if (businessSplits.length <= 1) return;
    setBusinessSplits(prev => prev.filter(r => r.id !== id));
  };

  const updateSplitRow = (id: string, updates: Partial<RoleSplitRow>) => {
    setBusinessSplits(prev => prev.map(r => (r.id === id ? { ...r, ...updates } : r)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const parentAcc = accounts.find(a => a.id === parentId);
    const mainSplit = businessSplits[0] || {
      dineInVal: 1,
      takeawayVal: 1,
      cashierVal: 50,
      dineInMode: 'ORDER_FIXED',
      takeawayMode: 'PORTION_FIXED',
      cashierMode: 'PERCENTAGE',
      dineInDesc: '默认仅从到店抽奖订单固定分润',
      takeawayDesc: '默认仅从外卖抽奖商品份数固定分润',
      cashierDesc: '从平台收银业务溢价中按比例分润 50%（扣除费率后）',
    };

    const businessSplitRules: BusinessSplitRules = {
      dineIn: {
        settlementType: 'GUARANTEED',
        calcMode: mainSplit.dineInMode,
        value: mainSplit.dineInVal,
        desc: mainSplit.dineInDesc,
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        calcMode: mainSplit.takeawayMode,
        value: mainSplit.takeawayVal,
        desc: mainSplit.takeawayDesc,
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: mainSplit.cashierMode,
        value: mainSplit.cashierVal,
        desc: mainSplit.cashierDesc,
      },
    };

    // Calculate approximate GMV rate
    const approxGmvRate = role === 'LEVEL_1' ? 0.018 : role === 'LEVEL_2' ? 0.006 : role === 'INVESTMENT_AGENT' ? 0.004 : 0.003;

    addAccount({
      name,
      phone,
      role,
      levelName: getLevelName(role),
      region,
      parentId: role === 'LEVEL_1' ? undefined : parentId,
      parentName: role === 'LEVEL_1' ? undefined : parentAcc?.name,
      commissionRate: approxGmvRate,
      serviceFeeShareRate: mainSplit.cashierVal / 100,
      businessSplitRules,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-base">开设下级代理 / 招商合伙人</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-700 border border-orange-200">
                  分业务设置分润 (到店/外卖/收银机)
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                参考拼就乐管理规范 · 针对到店、外卖、收银机三大业务板块分别配置保底价结算与扣点溢价分润
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs">
          {/* Role Selection */}
          <div>
            <label className="block font-bold text-gray-700 mb-1.5">代理商层级角色</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {currentUser.role === 'HEADQUARTERS' && (
                <button
                  type="button"
                  onClick={() => handleRoleChange('LEVEL_1')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    role === 'LEVEL_1'
                      ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold ring-2 ring-orange-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="text-xs font-bold text-orange-700">🥇 一级代理商</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">城市合伙人 · 独家城市授权</div>
                </button>
              )}

              {(currentUser.role === 'HEADQUARTERS' || currentUser.role === 'LEVEL_1') && (
                <button
                  type="button"
                  onClick={() => handleRoleChange('LEVEL_2')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    role === 'LEVEL_2'
                      ? 'bg-blue-50 border-blue-500 text-blue-950 font-bold ring-2 ring-blue-500/20'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="text-xs font-bold text-blue-700">🥈 二级代理商</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">区域服务商 · 辖区网络运维</div>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleRoleChange('INVESTMENT_AGENT')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  role === 'INVESTMENT_AGENT'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-500/20'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="text-xs font-bold text-emerald-700">🤝 招商代理</div>
                <div className="text-[10px] text-gray-500 mt-0.5">专业拓店合伙人 · 拓店流水提成</div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('PARTNER')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  role === 'PARTNER'
                    ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold ring-2 ring-amber-500/20'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="text-xs font-bold text-amber-700">👥 合作伙伴</div>
                <div className="text-[10px] text-gray-500 mt-0.5">渠道BD/推荐人 · 被动持续分润</div>
              </button>
            </div>
          </div>

          {/* Basic Contact Info */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                主体名称 / 代理人姓名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="例如: 粤东商业发展中心"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                联系手机号码 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="例如: 13900139999"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">授权负责区域</label>
              <input
                type="text"
                value={region}
                onChange={e => setRegion(e.target.value)}
                placeholder="广东省·深圳市·南山区"
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
            </div>
          </div>

          {/* Parent Node */}
          {role !== 'LEVEL_1' && (
            <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-200">
              <label className="block font-bold text-gray-700 mb-1">直属上级代理节点</label>
              <select
                value={parentId}
                onChange={e => setParentId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs bg-white"
              >
                {role === 'LEVEL_2'
                  ? level1Accounts.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.levelName})
                      </option>
                    ))
                  : [...level2Accounts, ...level1Accounts].map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.levelName})
                      </option>
                    ))}
              </select>
            </div>
          )}

          {/* Business Split Settings (Exact matching uploaded screenshot Snipaste_2026-08-26_16-24-01.png) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900 text-xs">业务分润规则配置 (分业务设置)</span>
                <span className="text-[10px] text-gray-400">参考拼就乐管理规范 · 到店/外卖/收银机不同业务模式</span>
              </div>
              <button
                type="button"
                onClick={handleAddSplitRow}
                className="text-xs text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200"
              >
                <Plus className="w-3.5 h-3.5" />
                新增角色分润配置
              </button>
            </div>

            {/* Split Rows */}
            <div className="space-y-3">
              {businessSplits.map((row, idx) => (
                <div
                  key={row.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs space-y-3 relative"
                >
                  {/* Top Bar for this Split Row */}
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-500 font-medium">角色：</span>
                        <select
                          value={row.role}
                          onChange={e => updateSplitRow(row.id, { role: e.target.value as any })}
                          className="px-2.5 py-1 border border-gray-300 rounded-lg text-xs font-bold text-gray-800 bg-white"
                        >
                          <option value="LEVEL_1">🥇 一级代理商</option>
                          <option value="LEVEL_2">🥈 二级代理商</option>
                          <option value="INVESTMENT_AGENT">🤝 招商代理</option>
                          <option value="PARTNER">👥 合作伙伴</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-500 font-medium">分润账号：</span>
                        <div className="relative">
                          <input
                            type="text"
                            value={row.agentName}
                            onChange={e => updateSplitRow(row.id, { agentName: e.target.value })}
                            placeholder="搜索/选择代理商账号"
                            className="pl-2.5 pr-7 py-1 border border-gray-300 rounded-lg text-xs font-bold text-gray-800 bg-white w-44"
                          />
                          <Search className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-2" />
                        </div>
                      </div>
                    </div>

                    {businessSplits.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSplitRow(row.id)}
                        className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="删除该业务分润配置"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* 3 Business Cards: 到店业务 / 外卖业务 / 收银机业务 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* 1. 到店业务 */}
                    <div className="p-3 bg-emerald-50/40 rounded-xl border border-emerald-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
                          <Utensils className="w-4 h-4 text-emerald-600" />
                          <span>1. 到店业务</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          保底价结算
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={row.dineInMode}
                          onChange={e => updateSplitRow(row.id, { dineInMode: e.target.value as any })}
                          className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                        >
                          <option value="ORDER_FIXED">按订单 (元/单)</option>
                          <option value="PERCENTAGE">按比例 (%)</option>
                        </select>

                        <div className="flex items-center gap-1 flex-1">
                          <input
                            type="number"
                            step="0.1"
                            value={row.dineInVal}
                            onChange={e => updateSplitRow(row.id, { dineInVal: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-700 bg-white text-center"
                          />
                          <span className="text-xs font-bold text-gray-600">
                            {row.dineInMode === 'ORDER_FIXED' ? '元' : '%'}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-400 leading-tight">
                        {row.dineInDesc}
                      </p>
                    </div>

                    {/* 2. 外卖业务 */}
                    <div className="p-3 bg-emerald-50/40 rounded-xl border border-emerald-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
                          <Bike className="w-4 h-4 text-emerald-600" />
                          <span>2. 外卖业务</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          保底价结算
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={row.takeawayMode}
                          onChange={e => updateSplitRow(row.id, { takeawayMode: e.target.value as any })}
                          className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                        >
                          <option value="PORTION_FIXED">按份数 (元/份)</option>
                          <option value="ORDER_FIXED">按订单 (元/单)</option>
                          <option value="PERCENTAGE">按比例 (%)</option>
                        </select>

                        <div className="flex items-center gap-1 flex-1">
                          <input
                            type="number"
                            step="0.1"
                            value={row.takeawayVal}
                            onChange={e => updateSplitRow(row.id, { takeawayVal: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-700 bg-white text-center"
                          />
                          <span className="text-xs font-bold text-gray-600">
                            {row.takeawayMode === 'PORTION_FIXED' ? '元' : row.takeawayMode === 'ORDER_FIXED' ? '元' : '%'}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-400 leading-tight">
                        {row.takeawayDesc}
                      </p>
                    </div>

                    {/* 3. 收银机业务 */}
                    <div className="p-3 bg-blue-50/40 rounded-xl border border-blue-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-gray-900 text-xs">
                          <Monitor className="w-4 h-4 text-blue-600" />
                          <span>3. 收银机业务</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                          扣点溢价分润
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={row.cashierMode}
                          onChange={e => updateSplitRow(row.id, { cashierMode: e.target.value as any })}
                          className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white font-medium"
                        >
                          <option value="PERCENTAGE">按比例 (%)</option>
                          <option value="ORDER_FIXED">按订单 (元/单)</option>
                        </select>

                        <div className="flex items-center gap-1 flex-1">
                          <input
                            type="number"
                            step="1"
                            value={row.cashierVal}
                            onChange={e => updateSplitRow(row.id, { cashierVal: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 border border-blue-300 rounded-lg text-xs font-bold text-blue-700 bg-white text-center"
                          />
                          <span className="text-xs font-bold text-gray-600">
                            {row.cashierMode === 'PERCENTAGE' ? '%' : '元'}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-400 leading-tight">
                        {row.cashierDesc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hardware & Range Config */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
            <div>
              <label className="block font-semibold text-gray-800 mb-1 text-[11px]">
                下辖新门店签约扣点指导区间
              </label>
              <div className="flex items-center gap-1 text-xs font-bold text-gray-700">
                <input
                  type="number"
                  step="0.001"
                  value={minStoreCommission}
                  onChange={e => setMinStoreCommission(Number(e.target.value))}
                  className="w-16 px-1.5 py-1 border border-gray-300 rounded bg-white text-center"
                />
                <span>~</span>
                <input
                  type="number"
                  step="0.001"
                  value={maxStoreCommission}
                  onChange={e => setMaxStoreCommission(Number(e.target.value))}
                  className="w-16 px-1.5 py-1 border border-gray-300 rounded bg-white text-center"
                />
                <span className="text-[11px] text-gray-500 font-normal">
                  ({(minStoreCommission * 100).toFixed(1)}% ~ {(maxStoreCommission * 100).toFixed(1)}%)
                </span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-800 mb-1 text-[11px] flex items-center gap-1">
                <Speaker className="w-3.5 h-3.5 text-blue-600" />
                初始调配桌牌收款音箱额度 (套)
              </label>
              <input
                type="number"
                min="10"
                max="1000"
                value={initialDeviceQuota}
                onChange={e => setInitialDeviceQuota(Number(e.target.value))}
                className="w-full px-2.5 py-1 border border-gray-300 rounded-lg text-xs font-bold bg-white"
              />
            </div>
          </div>

          {/* Settlement Account Info */}
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
            <span className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-orange-600" />
              代理商分润结算收款账户 (T+1 自动划账)
            </span>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1 text-[11px]">结算渠道</label>
                <select
                  value={settlementType}
                  onChange={e => setSettlementType(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                >
                  <option value="微信商户号">微信商户号 (直联分账)</option>
                  <option value="银行账户">银行对公/银行卡账户</option>
                  <option value="支付宝">企业支付宝</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-gray-700 mb-1 text-[11px]">结算账号 / 商户号</label>
                <input
                  type="text"
                  placeholder="请输入银行卡号或微信特约商户号"
                  value={settlementAccount}
                  onChange={e => setSettlementAccount(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-mono bg-white"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer Controls */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              确认开通并生效分账规则
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
