import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount } from '../../types';
import {
  Network,
  Plus,
  Users,
  Building2,
  Crown,
  UserCheck,
  Store,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  Percent,
  Search,
  Filter,
  ShieldCheck
} from 'lucide-react';

interface HierarchyViewProps {
  onOpenAddAgent: (parentAccount?: UserAccount) => void;
  onOpenAddStore: (agentAccount?: UserAccount) => void;
}

export const HierarchyView: React.FC<HierarchyViewProps> = ({
  onOpenAddAgent,
  onOpenAddStore
}) => {
  const { currentUser, accessibleAccounts, updateCommissionRate, deleteAccount } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingRate, setEditingRate] = useState<number>(0);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    usr_platform: true,
    usr_l1_sz: true,
    usr_l2_yhai: true
  });

  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleStartEditRate = (acc: UserAccount) => {
    setEditingUserId(acc.id);
    setEditingRate(acc.commissionRate * 100);
  };

  const handleSaveRate = (userId: string) => {
    updateCommissionRate(userId, editingRate / 100);
    setEditingUserId(null);
  };

  // Build recursive agent tree
  const buildTree = (parentId: string | null): UserAccount[] => {
    return accessibleAccounts.filter(a => a.parentId === parentId);
  };

  const filteredAccounts = accessibleAccounts.filter(
    acc =>
      acc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'PLATFORM':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1"><Crown className="w-3 h-3"/> 平台总部</span>;
      case 'LEVEL_1':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-100 text-orange-800 flex items-center gap-1"><Building2 className="w-3 h-3"/> 一级代理 (城市合伙人)</span>;
      case 'LEVEL_2':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 flex items-center gap-1"><Users className="w-3 h-3"/> 二级代理 (服务商)</span>;
      case 'PARTNER':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1"><UserCheck className="w-3 h-3"/> 合作伙伴 (BD)</span>;
      case 'STORE':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800 flex items-center gap-1"><Store className="w-3 h-3"/> 商户门店</span>;
      default:
        return null;
    }
  };

  const renderAccountCardNode = (acc: UserAccount, depth: number = 0) => {
    const children = buildTree(acc.id);
    const isExpanded = expandedNodes[acc.id] ?? true;

    return (
      <div key={acc.id} className="space-y-3">
        <div
          className={`p-4 rounded-2xl border transition-all ${
            acc.id === currentUser.id
              ? 'bg-orange-50/80 border-orange-300 ring-2 ring-orange-400/20 shadow-sm'
              : 'bg-white border-gray-200 hover:border-orange-200 shadow-2xs'
          }`}
          style={{ marginLeft: `${depth * 24}px` }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {children.length > 0 && (
                <button
                  onClick={() => toggleExpand(acc.id)}
                  className="p-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              )}

              <img
                src={acc.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={acc.name}
                className="w-10 h-10 rounded-xl object-cover border border-gray-200"
              />

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-sm">{acc.name}</span>
                  {getRoleBadge(acc.role)}
                  {acc.id === currentUser.id && (
                    <span className="text-[10px] bg-orange-600 text-white font-bold px-1.5 py-0.2 rounded">
                      当前登录
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-3">
                  <span>负责人: <strong>{acc.contactName}</strong> ({acc.phone})</span>
                  <span>区域: <strong>{acc.region}</strong></span>
                  <span>城市类别: <strong>{acc.cityTier}</strong></span>
                </div>
              </div>
            </div>

            {/* Split Rate & Metrics & Action Controls */}
            <div className="flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100">
              <div className="text-right">
                <div className="text-[10px] text-gray-400">分润比例 %</div>
                {editingUserId === acc.id ? (
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      type="number"
                      value={editingRate}
                      onChange={e => setEditingRate(Number(e.target.value))}
                      className="w-16 px-1.5 py-0.5 text-xs font-bold border border-orange-400 rounded focus:outline-none"
                    />
                    <button
                      onClick={() => handleSaveRate(acc.id)}
                      className="text-xs text-white bg-orange-600 px-2 py-0.5 rounded font-medium hover:bg-orange-700"
                    >
                      保存
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-sm font-black text-orange-600">
                      {(acc.commissionRate * 100).toFixed(0)}%
                    </span>
                    {currentUser.role === 'PLATFORM' || currentUser.id === acc.parentId ? (
                      <button
                        onClick={() => handleStartEditRate(acc)}
                        className="text-gray-400 hover:text-orange-600 p-0.5"
                        title="调高/降低分润"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="text-right hidden sm:block">
                <div className="text-[10px] text-gray-400">管辖门店 / 累计收益</div>
                <div className="text-xs font-bold text-gray-800">
                  {acc.storesCount}家 / ¥{acc.totalEarned.toLocaleString()}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                {acc.role !== 'STORE' && (
                  <button
                    onClick={() => onOpenAddAgent(acc)}
                    className="px-2.5 py-1 text-xs font-medium bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-lg border border-orange-200 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    加代理
                  </button>
                )}
                <button
                  onClick={() => onOpenAddStore(acc)}
                  className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-1"
                >
                  <Store className="w-3.5 h-3.5" />
                  绑门店
                </button>
                {currentUser.role === 'PLATFORM' && acc.id !== 'usr_platform' && (
                  <button
                    onClick={() => deleteAccount(acc.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                    title="移除该节点"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Child Sub-agents recursively */}
        {isExpanded && children.length > 0 && (
          <div className="space-y-3 relative before:absolute before:left-3 before:top-0 before:bottom-3 before:w-0.5 before:bg-orange-200/60">
            {children.map(child => renderAccountCardNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Network className="w-5 h-5 text-orange-600" />
            代理与合作伙伴架构树 (多级隔离视图)
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            层级关系: 平台总部 ➔ 一级代理商(城市合伙人) ➔ 二级代理商(服务商) ➔ 合作伙伴(BD) ➔ 签约商户门店
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索代理名称/负责人/区域..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 text-xs bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 w-64"
            />
          </div>

          <button
            onClick={() => onOpenAddAgent()}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-colors shadow-xs flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            新增直属代理
          </button>
        </div>
      </div>

      {/* Main Agent Tree Cards */}
      <div className="space-y-4">
        {searchTerm ? (
          <div className="space-y-3">
            <div className="text-xs text-gray-500 font-medium">搜索结果 ({filteredAccounts.length}条):</div>
            {filteredAccounts.map(acc => renderAccountCardNode(acc, 0))}
          </div>
        ) : (
          buildTree(currentUser.parentId || null).length > 0 ? (
            buildTree(currentUser.parentId || null).map(topAcc => renderAccountCardNode(topAcc, 0))
          ) : (
            renderAccountCardNode(currentUser, 0)
          )
        )}
      </div>
    </div>
  );
};
