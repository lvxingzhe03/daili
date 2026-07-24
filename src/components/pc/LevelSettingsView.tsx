import React from 'react';
import { useApp } from '../../context/AppContext';
import { Sliders, Shield, Crown, Building2, Users, UserCheck, Store, Check, Lock } from 'lucide-react';

export const LevelSettingsView: React.FC = () => {
  const { currentUser } = useApp();

  const roleLevelsConfig = [
    {
      level: 'LEVEL_1',
      title: '一级代理商 (城市合伙人)',
      desc: '平台最高级别渠道代理，享有全省/全市独家与优先报备权限',
      defaultSplit: '80%',
      maxSplitCap: '85%',
      canAdd: ['二级代理商(服务商)', '合作伙伴(BD)', '商户门店'],
      dataScope: '可无限向下穿透管辖所有直属及间接属下代理与门店的数据',
      icon: Building2,
      badgeColor: 'bg-orange-100 text-orange-800'
    },
    {
      level: 'LEVEL_2',
      title: '二级代理商 (金牌/银牌服务商)',
      desc: '区域/街道级深耕服务商，协助一级合伙人拓展区县业务',
      defaultSplit: '10% ~ 15% (级差)',
      maxSplitCap: '20%',
      canAdd: ['合作伙伴(BD)', '商户门店'],
      dataScope: '管辖本服务商绑定的渠道BD专员与拓展门店',
      icon: Users,
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    {
      level: 'PARTNER',
      title: '合作伙伴 / 居间拓展BD',
      desc: '个人或微型团队拓展者，专职邀约与辅导门店0元入驻',
      defaultSplit: '5% + ¥0.3/单',
      maxSplitCap: '10%',
      canAdd: ['商户门店'],
      dataScope: '仅看自身拓展上线的餐饮商户订单分润明细',
      icon: UserCheck,
      badgeColor: 'bg-emerald-100 text-emerald-800'
    },
    {
      level: 'STORE',
      title: '签约商户 / 餐饮门店',
      desc: '拼就乐终端餐饮与饮品商家，免费申领桌面喇叭套件',
      defaultSplit: '平台抽点3%',
      maxSplitCap: '5%',
      canAdd: ['转介绍同行门店'],
      dataScope: '仅查看本店的账单、喇叭设备状态与每日净收入',
      icon: Store,
      badgeColor: 'bg-purple-100 text-purple-800'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-orange-600" />
            代理体系级别与分润权限规则配置
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            各等级权限定义与分润极值上限约束（仅超级管理员与高阶代理可查阅）
          </p>
        </div>

        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full border border-emerald-200 flex items-center gap-1">
          <Shield className="w-3.5 h-3.5" /> 多级隔离规则已锁定
        </span>
      </div>

      {/* Role Config Cards */}
      <div className="space-y-4">
        {roleLevelsConfig.map(cfg => {
          const Icon = cfg.icon;
          return (
            <div key={cfg.level} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 border border-orange-100">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-sm">{cfg.title}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${cfg.badgeColor}`}>
                        {cfg.level}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{cfg.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="text-gray-400">基准分润: </span>
                    <strong className="text-orange-600 font-black">{cfg.defaultSplit}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400">最高设上限: </span>
                    <strong className="text-gray-800 font-bold">{cfg.maxSplitCap}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200/80">
                  <div className="font-semibold text-gray-700 mb-1 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> 允许向下招商/添加的角色:
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {cfg.canAdd.map(item => (
                      <span key={item} className="px-2 py-0.5 bg-white border border-gray-300 rounded text-gray-800 font-medium text-[11px]">
                        + {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200/80">
                  <div className="font-semibold text-gray-700 mb-1 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-orange-600" /> 数据权限边界下穿规则:
                  </div>
                  <p className="text-gray-600 text-[11px] leading-relaxed">{cfg.dataScope}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
