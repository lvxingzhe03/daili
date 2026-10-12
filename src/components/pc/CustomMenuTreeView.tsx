import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomMenuItem, UserRole } from '../../types';
import {
  Plus,
  RotateCcw,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronRight,
  Check,
  X,
  AlertTriangle,
  FolderTree,
  Sliders,
  Settings,
  LayoutDashboard,
  Network,
  Store,
  Wallet,
  Calculator,
  ShieldCheck,
  ScrollText,
  Bell,
  Megaphone,
  Layers,
  FileText,
  Folder,
  CheckCircle2,
  Search
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Settings,
  LayoutDashboard,
  Network,
  Store,
  Wallet,
  Calculator,
  ShieldCheck,
  ScrollText,
  Bell,
  Megaphone,
  Layers,
  FileText,
  Folder,
};

const ALL_ROLES: { role: UserRole; label: string }[] = [
  { role: 'HEADQUARTERS', label: '平台总部 (超管)' },
  { role: 'LEVEL_1', label: '一级代理 (城市代理商)' },
  { role: 'LEVEL_2', label: '二级代理 (区域代理商)' },
  { role: 'INVESTMENT_AGENT', label: '普通代理 (专业拓店合伙人)' },
  { role: 'PARTNER', label: '个人创业者 (BD)' },
];

export const CustomMenuTreeView: React.FC = () => {
  const {
    customMenuTree,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem,
    moveMenuItem,
    resetMenuTree,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CustomMenuItem | null>(null);

  // Edit / Add modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);

  // Form fields
  const [formLevel, setFormLevel] = useState<1 | 2 | 3>(1);
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formParentId, setFormParentId] = useState<string>('');
  const [formSortOrder, setFormSortOrder] = useState<number>(1);
  const [formStatus, setFormStatus] = useState<'ENABLED' | 'DISABLED'>('ENABLED');
  const [formIcon, setFormIcon] = useState<string>('Settings');
  const [formPath, setFormPath] = useState('');
  const [formRoles, setFormRoles] = useState<UserRole[]>(['HEADQUARTERS']);
  const [formDescription, setFormDescription] = useState('');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleCollapse = (nodeId: string) => {
    setCollapsedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  // Open modal for creating Level 1
  const handleOpenAddLevel1 = () => {
    setIsEditing(false);
    setEditingNodeId(null);
    setFormLevel(1);
    setFormName('');
    setFormCode('');
    setFormParentId('');
    setFormSortOrder(customMenuTree.length + 1);
    setFormStatus('ENABLED');
    setFormIcon('Settings');
    setFormPath('');
    setFormRoles(['HEADQUARTERS']);
    setFormDescription('');
    setIsModalOpen(true);
  };

  // Open modal for creating child (Level 2 or 3)
  const handleOpenAddChild = (parent: CustomMenuItem) => {
    setIsEditing(false);
    setEditingNodeId(null);
    const nextLevel = (parent.level + 1) as 2 | 3;
    setFormLevel(nextLevel);
    setFormName('');
    setFormCode('');
    setFormParentId(parent.id);
    setFormSortOrder((parent.children?.length || 0) + 1);
    setFormStatus('ENABLED');
    setFormIcon(parent.icon || 'Folder');
    setFormPath('');
    setFormRoles(parent.roles || ['HEADQUARTERS']);
    setFormDescription('');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEdit = (item: CustomMenuItem) => {
    setIsEditing(true);
    setEditingNodeId(item.id);
    setFormLevel(item.level);
    setFormName(item.name);
    setFormCode(item.code);
    setFormParentId(item.parentId || '');
    setFormSortOrder(item.sortOrder);
    setFormStatus(item.status);
    setFormIcon(item.icon || 'Settings');
    setFormPath(item.path || '');
    setFormRoles(item.roles || ['HEADQUARTERS']);
    setFormDescription(item.description || '');
    setIsModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('请输入菜单名称');
      return;
    }
    if (!formCode.trim()) {
      alert('请输入菜单唯一标识 [Code]');
      return;
    }

    if (isEditing && editingNodeId) {
      updateMenuItem(editingNodeId, {
        name: formName.trim(),
        code: formCode.trim().toLowerCase(),
        sortOrder: Number(formSortOrder) || 1,
        status: formStatus,
        icon: formIcon,
        path: formPath.trim(),
        roles: formRoles,
        description: formDescription.trim(),
      });
      showToast(`已成功修改菜单【${formName}】配置`);
    } else {
      addMenuItem(
        {
          name: formName.trim(),
          code: formCode.trim().toLowerCase(),
          level: formLevel,
          sortOrder: Number(formSortOrder) || 1,
          status: formStatus,
          icon: formIcon,
          path: formPath.trim(),
          roles: formRoles,
          description: formDescription.trim(),
          parentId: formParentId || undefined,
        },
        formParentId || undefined
      );
      showToast(`已成功新增【${formName}】菜单目录`);
    }

    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMenuItem(deleteTarget.id);
    showToast(`已删除菜单【${deleteTarget.name}】`);
    setDeleteTarget(null);
  };

  // Filter nodes based on search query
  const matchesSearch = (item: CustomMenuItem, q: string): boolean => {
    if (!q) return true;
    const matchSelf =
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q));
    if (matchSelf) return true;
    if (item.children) {
      return item.children.some(c => matchesSearch(c, q));
    }
    return false;
  };

  const filteredTree = customMenuTree.filter(item =>
    matchesSearch(item, searchQuery.toLowerCase().trim())
  );

  // Flattened candidate parents for dropdown
  const level1Nodes = customMenuTree;
  const level2Nodes = customMenuTree.flatMap(n => n.children || []);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner / Header (Matching User Screenshot) */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-gray-900">
              后台自定义菜单（树形结构目录配置）
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">
              平台管理员权限
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            管理与重组后台左侧导航树形模块，可控制层级从属、显示权重、图标并实时同步权限 · 点击“编辑”以弹窗形式展现
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
          <button
            type="button"
            onClick={handleOpenAddLevel1}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>新增一级主目录</span>
          </button>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>重置默认菜单</span>
          </button>
        </div>
      </div>

      {/* Search & Statistics Bar */}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索菜单名称或标识如 [system]、[dashboard]..."
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-slate-500 font-medium shrink-0">
          <span>
            共 <strong className="text-slate-800 font-bold">{customMenuTree.length}</strong> 个一级目录
          </span>
          <span>·</span>
          <span>
            <strong className="text-slate-800 font-bold">
              {customMenuTree.reduce((acc, n) => acc + (n.children?.length || 0), 0)}
            </strong> 个二级分组
          </span>
          <span>·</span>
          <span>
            <strong className="text-slate-800 font-bold">
              {customMenuTree.reduce(
                (acc, n) =>
                  acc + (n.children?.reduce((cAcc, c) => cAcc + (c.children?.length || 0), 0) || 0),
                0
              )}
            </strong> 个三级功能菜单
          </span>
        </div>
      </div>

      {/* Tree Nodes List */}
      <div className="space-y-4">
        {filteredTree.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
            未找到与“{searchQuery}”匹配的菜单项
          </div>
        ) : (
          filteredTree.map(level1 => {
            const isL1Collapsed = collapsedNodes[level1.id];
            const L1Icon = (level1.icon && ICON_MAP[level1.icon]) || FolderTree;

            return (
              <div
                key={level1.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3.5 transition-all"
              >
                {/* Level 1 Header Box (Exact Style from Screenshot) */}
                <div className="rounded-xl border border-slate-200/90 p-3 bg-white hover:bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors">
                  {/* Left: Badge + Name + [code] */}
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => toggleCollapse(level1.id)}
                      className="text-slate-400 hover:text-slate-600 p-0.5"
                      title={isL1Collapsed ? '展开子级' : '折叠子级'}
                    >
                      {isL1Collapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <span className="bg-blue-600 text-white font-bold text-xs px-2.5 py-0.5 rounded-full inline-flex items-center justify-center shrink-0 shadow-2xs">
                      一级
                    </span>

                    <div className="flex items-center gap-1.5">
                      <L1Icon className="w-4 h-4 text-slate-700" />
                      <span className="font-extrabold text-sm text-slate-900">
                        {level1.name}
                      </span>
                    </div>

                    <span className="text-xs text-slate-400 font-mono font-medium">
                      [{level1.code}]
                    </span>

                    {level1.roles && level1.roles.length < 5 && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-blue-50 text-blue-700 font-medium">
                        {level1.roles.length === 1 && level1.roles[0] === 'HEADQUARTERS'
                          ? '平台管理员专属'
                          : `${level1.roles.length}个角色可见`}
                      </span>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                    <span className="text-xs px-2.5 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-slate-600 font-mono font-medium">
                      排序权重: {level1.sortOrder}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        updateMenuItem(level1.id, {
                          status: level1.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
                        })
                      }
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                        level1.status === 'ENABLED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          level1.status === 'ENABLED' ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <span>{level1.status === 'ENABLED' ? '已启用' : '已禁用'}</span>
                    </button>

                    {/* Order adjustment ▲ ▼ */}
                    <div className="inline-flex items-center rounded-md border border-slate-200 overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => moveMenuItem(level1.id, 'UP')}
                        className="px-1.5 py-1 text-slate-600 hover:bg-slate-100 text-[10px] cursor-pointer"
                        title="上移"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => moveMenuItem(level1.id, 'DOWN')}
                        className="px-1.5 py-1 text-slate-600 hover:bg-slate-100 text-[10px] border-l border-slate-200 cursor-pointer"
                        title="下移"
                      >
                        ▼
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenAddChild(level1)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>新增子级</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(level1)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>编辑</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(level1)}
                      className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>删除</span>
                    </button>
                  </div>
                </div>

                {/* Level 2 Children Container */}
                {!isL1Collapsed && level1.children && level1.children.length > 0 && (
                  <div className="space-y-3.5 pl-3 sm:pl-6 border-l-2 border-slate-100 ml-3">
                    {level1.children.map(level2 => {
                      const isL2Collapsed = collapsedNodes[level2.id];

                      return (
                        <div key={level2.id} className="space-y-2.5">
                          {/* Level 2 Header Box */}
                          <div className="rounded-xl border border-slate-200/90 p-3 bg-white hover:bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs transition-colors">
                            {/* Left: Badge + Name + [code] */}
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => toggleCollapse(level2.id)}
                                className="text-slate-400 hover:text-slate-600 p-0.5"
                                title={isL2Collapsed ? '展开三级' : '折叠三级'}
                              >
                                {isL2Collapsed ? (
                                  <ChevronRight className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <span className="bg-amber-500 text-white font-bold text-xs px-2.5 py-0.5 rounded-md inline-flex items-center justify-center shrink-0 shadow-2xs">
                                二级
                              </span>

                              <span className="font-bold text-sm text-slate-800">
                                {level2.name}
                              </span>

                              <span className="text-xs text-slate-400 font-mono font-medium">
                                [{level2.code}]
                              </span>
                            </div>

                            {/* Right: Actions */}
                            <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                              <span className="text-xs px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-slate-600 font-mono font-medium">
                                排序: {level2.sortOrder}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateMenuItem(level2.id, {
                                    status: level2.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
                                  })
                                }
                                className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                                  level2.status === 'ENABLED'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    level2.status === 'ENABLED' ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                />
                                <span>{level2.status === 'ENABLED' ? '启用' : '禁用'}</span>
                              </button>

                              <div className="inline-flex items-center rounded-md border border-slate-200 overflow-hidden bg-white">
                                <button
                                  type="button"
                                  onClick={() => moveMenuItem(level2.id, 'UP')}
                                  className="px-1.5 py-1 text-slate-600 hover:bg-slate-100 text-[10px] cursor-pointer"
                                  title="上移"
                                >
                                  ▲
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveMenuItem(level2.id, 'DOWN')}
                                  className="px-1.5 py-1 text-slate-600 hover:bg-slate-100 text-[10px] border-l border-slate-200 cursor-pointer"
                                  title="下移"
                                >
                                  ▼
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleOpenAddChild(level2)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>新增子级</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEdit(level2)}
                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>编辑</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setDeleteTarget(level2)}
                                className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>删除</span>
                              </button>
                            </div>
                          </div>

                          {/* Level 3 Rows Container with Left Dashed Guide Line (Exact from Screenshot) */}
                          {!isL2Collapsed && level2.children && level2.children.length > 0 && (
                            <div className="ml-5 border-l-2 border-dashed border-slate-200 pl-4 space-y-2.5 my-2">
                              {level2.children.map(level3 => {
                                return (
                                  <div
                                    key={level3.id}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 shadow-2xs hover:border-slate-300 transition-all"
                                  >
                                    {/* Left: Badge + Name + [code] */}
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                      <span className="bg-purple-600 text-white font-bold text-xs px-2.5 py-0.5 rounded-md inline-flex items-center justify-center shrink-0 shadow-2xs">
                                        三级
                                      </span>

                                      <span className="font-semibold text-xs text-slate-800">
                                        {level3.name}
                                      </span>

                                      <span className="text-xs text-slate-400 font-mono font-medium">
                                        [{level3.code}]
                                      </span>
                                    </div>

                                    {/* Right: Actions */}
                                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                                      <span className="text-xs px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-slate-600 font-mono font-medium">
                                        排序: {level3.sortOrder}
                                      </span>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateMenuItem(level3.id, {
                                            status:
                                              level3.status === 'ENABLED' ? 'DISABLED' : 'ENABLED',
                                          })
                                        }
                                        className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                                          level3.status === 'ENABLED'
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                            : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                                        }`}
                                      >
                                        <span
                                          className={`w-1.5 h-1.5 rounded-full ${
                                            level3.status === 'ENABLED'
                                              ? 'bg-emerald-500'
                                              : 'bg-slate-400'
                                          }`}
                                        />
                                        <span>{level3.status === 'ENABLED' ? '启用' : '禁用'}</span>
                                      </button>

                                      <div className="inline-flex items-center rounded-md border border-slate-200 overflow-hidden bg-white">
                                        <button
                                          type="button"
                                          onClick={() => moveMenuItem(level3.id, 'UP')}
                                          className="px-1.5 py-1 text-slate-600 hover:bg-slate-100 text-[10px] cursor-pointer"
                                          title="上移"
                                        >
                                          ▲
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => moveMenuItem(level3.id, 'DOWN')}
                                          className="px-1.5 py-1 text-slate-600 hover:bg-slate-100 text-[10px] border-l border-slate-200 cursor-pointer"
                                          title="下移"
                                        >
                                          ▼
                                        </button>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleOpenEdit(level3)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                                      >
                                        <Edit2 className="w-3 h-3" />
                                        <span>编辑</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => setDeleteTarget(level3)}
                                        className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        <span>删除</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Edit / Add Modal ("点击编辑以弹窗形式展现") */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-lg text-white font-bold text-xs flex items-center justify-center ${
                    formLevel === 1
                      ? 'bg-blue-600'
                      : formLevel === 2
                      ? 'bg-amber-500'
                      : 'bg-purple-600'
                  }`}
                >
                  {formLevel === 1 ? '一' : formLevel === 2 ? '二' : '三'}
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    {isEditing ? '编辑菜单目录配置' : '新增菜单目录'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    配置树形目录层级、唯一标识 Code、展示权重及角色授权
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSaveModal} className="p-5 space-y-4 text-xs">
              {/* Level indicator */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { level: 1 as const, label: '一级主目录', color: 'border-blue-500 text-blue-600' },
                  { level: 2 as const, label: '二级分组目录', color: 'border-amber-500 text-amber-600' },
                  { level: 3 as const, label: '三级功能菜单', color: 'border-purple-500 text-purple-600' },
                ].map(item => (
                  <button
                    key={item.level}
                    type="button"
                    disabled={isEditing}
                    onClick={() => {
                      setFormLevel(item.level);
                      if (item.level === 1) setFormParentId('');
                    }}
                    className={`p-2 rounded-xl border text-center font-bold text-xs transition-all ${
                      formLevel === item.level
                        ? `bg-slate-50 ${item.color} ring-2 ring-slate-200 shadow-2xs`
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    } ${isEditing ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Parent selector if Level 2 or 3 */}
              {formLevel > 1 && (
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    所属上级目录 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formParentId}
                    onChange={e => setFormParentId(e.target.value)}
                    required
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  >
                    <option value="">-- 请选择上级目录 --</option>
                    {formLevel === 2 &&
                      level1Nodes.map(p => (
                        <option key={p.id} value={p.id}>
                          一级: {p.name} [{p.code}]
                        </option>
                      ))}
                    {formLevel === 3 &&
                      level2Nodes.map(p => (
                        <option key={p.id} value={p.id}>
                          二级: {p.name} [{p.code}]
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Name & Code */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    菜单名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="如: 系统设置, 广告管理"
                    required
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    菜单标识 [Code] <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={e => setFormCode(e.target.value)}
                    placeholder="如: system, ads_management"
                    required
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Sort Order & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">排序权重 (数字)</label>
                  <input
                    type="number"
                    value={formSortOrder}
                    onChange={e => setFormSortOrder(Number(e.target.value))}
                    min={1}
                    max={999}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">启用状态</label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  >
                    <option value="ENABLED">● 已启用</option>
                    <option value="DISABLED">● 已禁用</option>
                  </select>
                </div>
              </div>

              {/* Icon selector */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">导航图标 (Lucide)</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {Object.keys(ICON_MAP).map(iconKey => {
                    const CurIcon = ICON_MAP[iconKey];
                    return (
                      <button
                        key={iconKey}
                        type="button"
                        onClick={() => setFormIcon(iconKey)}
                        className={`p-1.5 rounded-lg border flex items-center gap-1 transition-all cursor-pointer ${
                          formIcon === iconKey
                            ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                        title={iconKey}
                      >
                        <CurIcon className="w-3.5 h-3.5" />
                        <span className="text-[10px]">{iconKey}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role Permissions */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  权限开放角色 (多选)
                </label>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  {ALL_ROLES.map(({ role, label }) => {
                    const isChecked = formRoles.includes(role);
                    return (
                      <label
                        key={role}
                        className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => {
                            if (e.target.checked) {
                              setFormRoles(prev => [...prev, role]);
                            } else {
                              setFormRoles(prev => prev.filter(r => r !== role));
                            }
                          }}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span>{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">菜单功能说明</label>
                <textarea
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  rows={2}
                  placeholder="简述该菜单模块的功能与业务职责..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  保存菜单配置
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm">确认删除此菜单项？</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  您即将删除【{deleteTarget.name}】[{deleteTarget.code}]
                </p>
              </div>
            </div>

            {deleteTarget.children && deleteTarget.children.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-[11px] leading-relaxed">
                <strong>注意：</strong> 该目录包含{' '}
                <strong className="font-bold underline">{deleteTarget.children.length}</strong>{' '}
                个下级子菜单，删除父级将同时移除所有所属子级，请确认是否继续！
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 hover:bg-slate-100"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm">重置后台菜单为系统预设？</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  将重置所有自定义层级与权重，恢复包含系统设置、数据大盘在内的出厂树形目录
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 hover:bg-slate-100"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMenuTree();
                  setResetConfirmOpen(false);
                  showToast('已成功恢复系统默认后台导航树形目录');
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
