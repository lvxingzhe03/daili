import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sliders,
  Shield,
  Percent,
  Layers,
  Building,
  CheckCircle2,
  Lock,
  Zap,
  Users,
  Store
} from 'lucide-react';

export const LevelSettingsView: React.FC = () => {
  const { currentUser } = useApp();

  const [savedMessage, setSavedMessage] = useState(false);

  const [levelConfigs, setLevelConfigs] = useState([
    {
      role: 'LEVEL_1',
      title: '一级代理商 (城市合伙人)',
      desc: '享有城市地级市独家授权，可开设二级服务商、招商代理及直辖签约门店',
      defaultGmvRate: 1.8,
      defaultFeeShare: 60,
      hardwareQuota: '无限制 / 按需下发',
      canAddAgents: true,
      canSetCommission: true,
      canDeleteStore: '需提交平台审批',
    },
    {
      role: 'LEVEL_2',
      title: '二级代理商 (区域服务商)',
      desc: '负责区县级/商圈的门店运维与硬件部署，可招募招商代理及渠道合作伙伴',
      defaultGmvRate: 0.6,
      defaultFeeShare: 20,
      hardwareQuota: '单次申领≤200套',
      canAddAgents: true,
      canSetCommission: true,
      canDeleteStore: '需提交平台审批',
    },
    {
      role: 'INVESTMENT_AGENT',
      title: '招商代理 (专业拓店合伙人)',
      desc: '聚焦线下餐饮门店开发与签约入驻，获得直拓门店持续交易流水提成',
      defaultGmvRate: 0.4,
      defaultFeeShare: 12,
      hardwareQuota: '单次申领≤50套',
      canAddAgents: false,
      canSetCommission: false,
      canDeleteStore: '需提交平台审批',
    },
    {
      role: 'PARTNER',
      title: '合作伙伴 (渠道BD/转介绍)',
      desc: '通过社会化资源转介绍餐饮商家入驻，获得长期被动分润',
      defaultGmvRate: 0.3,
      defaultFeeShare: 10,
      hardwareQuota: '根据商户需求下发',
      canAddAgents: false,
      canSetCommission: false,
      canDeleteStore: '需提交平台审批',
    },
  ]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-orange-600" />
          <h2 className="text-lg font-bold text-gray-900">
            拼就乐 · 代理商层级权限与分账扣点规则配置
          </h2>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          全局定义各层级代理商的默认分账扣点费率、硬件音箱申领额度与上下级管理权限
        </p>
      </div>

      {savedMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>分润与层级规则已保存生效，新建代理及门店将采用最新默认配置。</span>
        </div>
      )}

      {/* Level Cards */}
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {levelConfigs.map((cfg, idx) => (
            <div
              key={cfg.role}
              className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4"
            >
              <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">{cfg.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{cfg.desc}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800">
                  第 {idx + 1} 梯队
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-100 space-y-1">
                  <label className="font-semibold text-gray-700 block text-[11px]">
                    默认流水提成 (GMV %)
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      value={cfg.defaultGmvRate}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setLevelConfigs(prev =>
                          prev.map((c, i) => (i === idx ? { ...c, defaultGmvRate: val } : c))
                        );
                      }}
                      className="w-20 px-2 py-1 border border-orange-300 rounded-lg text-xs font-bold text-orange-700 bg-white"
                    />
                    <span className="font-bold text-xs text-gray-600">%</span>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 space-y-1">
                  <label className="font-semibold text-gray-700 block text-[11px]">
                    服务费池分成比例 (%)
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="1"
                      value={cfg.defaultFeeShare}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setLevelConfigs(prev =>
                          prev.map((c, i) => (i === idx ? { ...c, defaultFeeShare: val } : c))
                        );
                      }}
                      className="w-20 px-2 py-1 border border-blue-300 rounded-lg text-xs font-bold text-blue-700 bg-white"
                    />
                    <span className="font-bold text-xs text-gray-600">%</span>
                  </div>
                </div>
              </div>

              {/* Permissions List */}
              <div className="space-y-1.5 text-[11px] text-gray-600 pt-1">
                <div className="flex justify-between">
                  <span>智能音箱申领上限:</span>
                  <strong className="text-gray-900">{cfg.hardwareQuota}</strong>
                </div>
                <div className="flex justify-between">
                  <span>开设下级代理商权限:</span>
                  <strong className={cfg.canAddAgents ? 'text-emerald-600' : 'text-gray-400'}>
                    {cfg.canAddAgents ? '允许开设' : '无权开设'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>解绑注销审批机制:</span>
                  <strong className="text-orange-600">{cfg.canDeleteStore}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Security Rule Card */}
        <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-orange-400" />
            <h4 className="font-bold text-sm">拼就乐多级分润硬性风控准则</h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            • 各级代理的提成比例总和不得超过商户签约技术服务费率（如3.0%）；<br />
            • 任何层级的解绑/删除操作，系统将强制锁定该节点关联未结算资金，并向拼就乐平台总部发起风控审批。
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            保存全局层级与分账规则
          </button>
        </div>
      </form>
    </div>
  );
};
