import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MasterAccountPresetView } from './MasterAccountPresetView';
import { SubAccountPresetManager } from './SubAccountPresetManager';
import { Building2, Users, ShieldCheck, Sparkles } from 'lucide-react';

export const AgentAccountPresetManager: React.FC = () => {
  const { subAccountPresets, viewMode } = useApp();
  const [presetSubTab, setPresetSubTab] = useState<'MASTER' | 'SUB'>('MASTER');
  const isMobile = viewMode === 'MOBILE';

  return (
    <div className="space-y-4">
      {/* Sub Tabs Navigation: 主账号权限预设管理 vs 子账号权限预设管理 */}
      <div className="bg-white p-2 sm:p-2.5 rounded-2xl border border-gray-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div
          className={`flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl w-full ${
            isMobile ? 'grid grid-cols-2' : 'sm:w-auto'
          }`}
        >
          <button
            type="button"
            onClick={() => setPresetSubTab('MASTER')}
            className={`flex-1 sm:flex-initial ${
              isMobile ? 'px-2 py-1.5 text-[11px] gap-1' : 'px-4 py-2 text-xs gap-2'
            } rounded-lg font-bold transition-all flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0 ${
              presetSubTab === 'MASTER'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Building2 className={`${isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`} />
            <span className="whitespace-nowrap">{isMobile ? '主账号预设' : '主账号权限预设管理'}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${
                presetSubTab === 'MASTER'
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              1{isMobile ? '' : ' 个预设'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPresetSubTab('SUB')}
            className={`flex-1 sm:flex-initial ${
              isMobile ? 'px-2 py-1.5 text-[11px] gap-1' : 'px-4 py-2 text-xs gap-2'
            } rounded-lg font-bold transition-all flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0 ${
              presetSubTab === 'SUB'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className={`${isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`} />
            <span className="whitespace-nowrap">{isMobile ? '子账号预设' : '子账号权限预设管理'}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${
                presetSubTab === 'SUB'
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {subAccountPresets.length}{isMobile ? '' : ' 个预设'}
            </span>
          </button>
        </div>

        {/* Quick status pill */}
        {!isMobile && (
          <div className="hidden md:flex items-center gap-2 text-xs text-gray-500 pr-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            {presetSubTab === 'MASTER'
              ? '当前正在配置：代理商法定主体主账号全权预设（仅此 1 项核心预设）'
              : `当前正在配置：代理商机构内部员工子账号岗位权限预设（共 ${subAccountPresets.length} 个模板）`}
          </span>
        </div>
        )}
      </div>

      {/* Tab Panels */}
      {presetSubTab === 'MASTER' && <MasterAccountPresetView />}
      {presetSubTab === 'SUB' && <SubAccountPresetManager />}
    </div>
  );
};
