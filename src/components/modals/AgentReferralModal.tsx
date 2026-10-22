import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, AgentReferralRecord, UserRole } from '../../types';
import { formatAgentId } from '../../utils/permissionUtils';
import {
  X,
  Plus,
  Search,
  Trash2,
  Check,
  AlertCircle,
  UserPlus,
} from 'lucide-react';

interface AgentReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAgent: UserAccount | null;
}

const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  HEADQUARTERS: '拼就乐平台总部',
  LEVEL_1: '一级代理 (城市代理商)',
  LEVEL_2: '二级代理 (区域代理商)',
  INVESTMENT_AGENT: '普通代理 (专业拓店合伙人)',
  PARTNER: '个人创业者 (BD)',
};

export const AgentReferralModal: React.FC<AgentReferralModalProps> = ({
  isOpen,
  onClose,
  targetAgent,
}) => {
  const {
    accounts,
    stores,
    viewMode,
    agentReferrals,
    addAgentReferral,
    deleteAgentReferral,
  } = useApp();

  const isMobile = viewMode === 'MOBILE';

  // 是否展开“+ 添加介绍人”面板
  const [isAdding, setIsAdding] = useState(false);

  // 搜索方式二选一：'ID' (代理商编号) | 'PHONE' (代理手机号)
  const [searchMode, setSearchMode] = useState<'ID' | 'PHONE'>('ID');
  const [searchInput, setSearchInput] = useState('');
  // 是否已经点击“搜索”按钮执行了检索（严格遵循“先搜索，再加入”）
  const [hasSearched, setHasSearched] = useState(false);
  const [searchedCandidates, setSearchedCandidates] = useState<UserAccount[]>([]);
  const [lastSearchedQuery, setLastSearchedQuery] = useState('');

  // 删除确认弹窗目标记录
  const [deleteConfirmRecord, setDeleteConfirmRecord] = useState<AgentReferralRecord | null>(null);
  const [deleteBlockError, setDeleteBlockError] = useState<string | null>(null);

  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsAdding(false);
      setSearchInput('');
      setHasSearched(false);
      setSearchedCandidates([]);
      setLastSearchedQuery('');
      setDeleteConfirmRecord(null);
      setDeleteBlockError(null);
      setFeedbackMsg(null);
    }
  }, [isOpen, targetAgent?.id]);

  // 系统中所有代理商列表
  const allAgentAccounts = useMemo(() => {
    return accounts.filter(a => a.accountType !== 'SUB_OPERATOR');
  }, [accounts]);

  const targetPCode = useMemo(
    () => (targetAgent ? formatAgentId(targetAgent.id) : ''),
    [targetAgent]
  );

  // 当前本层代理作为接收方的推荐管理列表
  const currentAgentReferrals = useMemo(() => {
    if (!targetAgent) return [];
    return agentReferrals.filter(
      r =>
        r.receiverAgentId === targetAgent.id ||
        r.receiverAgentCode === targetPCode
    );
  }, [agentReferrals, targetAgent, targetPCode]);

  if (!isOpen || !targetAgent) return null;

  // 检查某个推荐人是否已经在任意门店参与了分润（如果推荐人已经分润了，提示“需先移除推荐人分润才能删除”）
  const checkReferrerHasActiveSplit = (record: AgentReferralRecord): boolean => {
    const refId = (record.referrerId || '').trim();
    const refCode = (record.referrerCode || '').trim().toUpperCase();
    const refName = (record.referrerName || '').trim();

    return stores.some(store => {
      const list = store.splitBeneficiaries || [];
      return list.some(b => {
        const bAccId = (b.accountId || '').trim();
        const bCode = formatAgentId(bAccId).toUpperCase();
        const bName = (b.accountName || '').trim();

        if (refId && bAccId === refId) return true;
        if (refCode && (bAccId.toUpperCase() === refCode || bCode === refCode)) return true;
        if (bAccId === record.id) return true;
        if (refName && bName && (bName === refName || bName.includes(refName) || refName.includes(bName))) {
          return true;
        }
        return false;
      });
    });
  };

  // 第一步：点击“搜索”按钮，仅检索匹配代理商并展示结果列表，不直接自动存入
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      setFeedbackMsg({
        type: 'error',
        text:
          searchMode === 'ID'
            ? '请输入要搜索的代理商编号（如 P10789）'
            : '请输入要搜索的代理手机号（如 13800138001）',
      });
      setHasSearched(false);
      setSearchedCandidates([]);
      return;
    }

    const qUpper = q.toUpperCase();
    const matches = allAgentAccounts
      .filter(a => a.id !== targetAgent.id)
      .filter(a => {
        const pCode = formatAgentId(a.id).toUpperCase();
        const rawId = a.id.toUpperCase();
        const phone = (a.phone || '').trim();
        if (searchMode === 'ID') {
          return pCode.includes(qUpper) || rawId.includes(qUpper);
        } else {
          return phone.includes(q);
        }
      });

    setLastSearchedQuery(q);
    setHasSearched(true);
    setSearchedCandidates(matches);

    if (matches.length === 0) {
      setFeedbackMsg({
        type: 'error',
        text: `未找到匹配的代理商（搜索值：${q}），请核对${
          searchMode === 'ID' ? '代理商编号' : '代理手机号'
        }`,
      });
    } else {
      setFeedbackMsg(null);
    }
  };

  // 第二步：在搜索结果中点击“加入”按钮，将选定的介绍人加入推荐管理列表
  const handleJoinReferrer = (referrer: UserAccount) => {
    const refPCode = formatAgentId(referrer.id);
    const alreadyExists = currentAgentReferrals.some(
      r => r.referrerId === referrer.id || r.referrerCode === refPCode
    );
    if (alreadyExists) {
      setFeedbackMsg({
        type: 'error',
        text: `介绍人「${referrer.name}（代理商编号: ${refPCode}）」已在当前推荐列表中`,
      });
      return;
    }

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const nowStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const newRecord: Omit<AgentReferralRecord, 'id' | 'createdAt'> & {
      createdAt?: string;
    } = {
      referrerType: 'AGENT',
      referrerId: referrer.id,
      referrerCode: refPCode,
      referrerName: referrer.name,
      referrerPhone: referrer.phone || '-',
      referrerRoleName: ROLE_DISPLAY_NAMES[referrer.role] || '代理商',
      receiverAgentId: targetAgent.id,
      receiverAgentCode: targetPCode,
      receiverAgentName: targetAgent.name,
      receiverAgentRoleName: ROLE_DISPLAY_NAMES[targetAgent.role] || '代理商',
      referredAgentId: targetAgent.id,
      referredAgentCode: targetPCode,
      referredAgentName: targetAgent.name,
      referredAgentPhone: targetAgent.phone || '-',
      referredAgentRole: targetAgent.role,
      referredAgentLevelName: ROLE_DISPLAY_NAMES[targetAgent.role] || '代理商',
      referredAgentRegion: targetAgent.region || '本辖区',
      cooperationFee: 0,
      rewardPolicyDesc: '转介绍记录存档（不做分账处理）',
      rewardAmount: 0,
      rewardStatus: 'SETTLED',
      createdAt: nowStr,
    };

    addAgentReferral(newRecord);
    setSearchInput('');
    setHasSearched(false);
    setSearchedCandidates([]);
    setLastSearchedQuery('');
    setIsAdding(false);
    setFeedbackMsg({
      type: 'success',
      text: `已成功加入介绍人「${referrer.name}（代理商编号: ${refPCode}）」至推荐管理列表`,
    });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 3000);
  };

  // 点击推荐列表中的删除按钮 -> 打开二次确认弹窗
  const handleTriggerDelete = (record: AgentReferralRecord) => {
    setDeleteConfirmRecord(record);
    setDeleteBlockError(null);
    setFeedbackMsg(null);
  };

  // 在二次确认弹窗中点击“确认删除”
  const handleConfirmDelete = () => {
    if (!deleteConfirmRecord) return;

    // 校验该推荐人是否已经参与分润
    const hasSplit = checkReferrerHasActiveSplit(deleteConfirmRecord);
    if (hasSplit) {
      setDeleteBlockError('需先移除推荐人分润才能删除');
      setFeedbackMsg({
        type: 'error',
        text: '需先移除推荐人分润才能删除',
      });
      return;
    }

    const deletedName = deleteConfirmRecord.referrerName;
    deleteAgentReferral(deleteConfirmRecord.id);
    setDeleteConfirmRecord(null);
    setDeleteBlockError(null);
    setFeedbackMsg({
      type: 'success',
      text: `已删除介绍人「${deletedName}」的推荐记录`,
    });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 3000);
  };

  return (
    <div
      className={
        isMobile
          ? 'fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-end justify-center z-[90] p-0 mobile-bottom-sheet-overlay animate-fade-in'
          : 'fixed inset-0 bg-black/35 backdrop-blur-[2px] flex items-center justify-center z-[90] p-4 animate-fade-in'
      }
      onClick={onClose}
    >
      <div
        className={
          isMobile
            ? 'bg-white rounded-t-[24px] rounded-b-none shadow-2xl w-full h-[95%] max-h-[95%] flex flex-col overflow-hidden border-t border-neutral-200 relative'
            : 'bg-white rounded-[24px] shadow-2xl w-full max-w-2xl max-h-[84vh] flex flex-col overflow-hidden border border-neutral-200/80 relative'
        }
        onClick={e => e.stopPropagation()}
      >
        {/* 顶部栏：极简黑白灰风格（参考设置面板） */}
        <div
          className={`${
            isMobile ? 'px-4 pt-4 pb-3' : 'px-7 pt-6 pb-4'
          } flex items-center justify-between gap-3 bg-white shrink-0`}
        >
          <div className="min-w-0 pr-1">
            <h2
              className={`${
                isMobile ? 'text-base' : 'text-xl'
              } font-bold text-neutral-900 tracking-tight whitespace-nowrap`}
            >
              推荐管理
            </h2>
            <p className="text-xs text-neutral-500 mt-1 truncate">
              本层接收代理：{targetAgent.name}（代理商编号: {targetPCode}）· 仅记录推荐关系，不做分账处理
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* 加号 + 按钮：点击展开/收起添加介绍人 (防止文字换行错位) */}
            <button
              type="button"
              onClick={() => {
                setIsAdding(prev => !prev);
                setFeedbackMsg(null);
                setHasSearched(false);
                setSearchedCandidates([]);
              }}
              className={`h-9 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border shrink-0 whitespace-nowrap select-none ${
                isAdding
                  ? 'bg-neutral-900 text-white border-neutral-900 shadow-xs'
                  : 'bg-[#F3F4F6] hover:bg-neutral-200/80 text-neutral-800 border-neutral-200/80'
              }`}
              title="点击通过代理商编号或代理手机号搜索并添加介绍人"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap inline-block">添加介绍人</span>
            </button>

            {/* 右上角圆形关闭按钮 */}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white hover:bg-neutral-100 border border-neutral-200/90 shadow-xs flex items-center justify-center text-neutral-700 transition-colors cursor-pointer shrink-0"
              title="关闭"
            >
              <X className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* 主体内容区 */}
        <div
          className={`flex-1 overflow-y-auto ${
            isMobile ? 'px-5 pb-5' : 'px-7 pb-7'
          } space-y-5`}
        >
          {/* 状态反馈提示（黑白灰极简风） */}
          {feedbackMsg && (
            <div
              className={`px-4 py-3 rounded-2xl text-xs font-medium flex items-center justify-between ${
                feedbackMsg.type === 'success'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-900 border border-neutral-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedbackMsg.type === 'success' ? (
                  <Check className="w-4 h-4 text-neutral-300 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-neutral-700 shrink-0" />
                )}
                <span className="font-semibold">{feedbackMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackMsg(null)}
                className="text-neutral-400 hover:text-neutral-600 ml-2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* 添加介绍人面板（点击 + 号展开，先搜索，再加入） */}
          {isAdding && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-neutral-500">
                  添加介绍人（先搜索代理商，再点击加入推荐列表）
                </span>
                <span className="text-[11px] text-neutral-400">
                  接收方：{targetAgent.name} ({targetPCode})
                </span>
              </div>

              <div className="bg-[#F3F4F6] rounded-2xl p-4 space-y-3.5">
                {/* 搜索方式二选一：代理商编号 / 代理手机号 */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-sm font-medium text-neutral-800">
                    检索方式（二选一）
                  </span>

                  <div className="inline-flex items-center bg-neutral-200/80 p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode('ID');
                        setHasSearched(false);
                        setSearchedCandidates([]);
                        setFeedbackMsg(null);
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        searchMode === 'ID'
                          ? 'bg-white text-neutral-900 shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      代理商编号
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode('PHONE');
                        setHasSearched(false);
                        setSearchedCandidates([]);
                        setFeedbackMsg(null);
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        searchMode === 'PHONE'
                          ? 'bg-white text-neutral-900 shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      代理手机号
                    </button>
                  </div>
                </div>

                {/* 搜索输入框 + 搜索按钮（先搜索，再加入） */}
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={e => {
                        setSearchInput(e.target.value);
                        setHasSearched(false);
                        if (feedbackMsg) setFeedbackMsg(null);
                      }}
                      placeholder={
                        searchMode === 'ID'
                          ? '输入介绍人代理商编号（例如：P10789、P20881）'
                          : '输入介绍人代理手机号（例如：13800138001）'
                      }
                      className="w-full pl-9 pr-3.5 py-2.5 bg-white rounded-xl border border-neutral-200/90 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-500 transition-colors"
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs sm:text-sm font-medium shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    搜索
                  </button>
                </form>

                {/* 搜索结果展示区：必须先点击“搜索”，再展示匹配项并提供“加入”按钮 */}
                <div className="pt-1 border-t border-neutral-200/80">
                  {!hasSearched ? (
                    <div className="text-[11px] text-neutral-500 py-1.5">
                      请输入介绍人的{searchMode === 'ID' ? '代理商编号' : '代理手机号'}并点击右侧「搜索」，检索出结果后再点击「加入」
                    </div>
                  ) : searchedCandidates.length === 0 ? (
                    <div className="py-3 text-center text-xs text-neutral-500">
                      未找到匹配的代理商（搜索值：{lastSearchedQuery}），请检查输入的
                      {searchMode === 'ID' ? '代理商编号' : '代理手机号'}
                    </div>
                  ) : (
                    <div>
                      <div className="text-[11px] text-neutral-500 mb-2">
                        共搜索到 {searchedCandidates.length} 位匹配的代理商，请点击右侧「加入」存入推荐列表：
                      </div>
                      <div className="grid grid-cols-1 gap-2 max-h-44 overflow-y-auto pr-0.5">
                        {searchedCandidates.map(candidate => {
                          const cCode = formatAgentId(candidate.id);
                          const alreadyAdded = currentAgentReferrals.some(
                            r => r.referrerId === candidate.id || r.referrerCode === cCode
                          );
                          return (
                            <div
                              key={candidate.id}
                              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-neutral-200/90 text-left transition-colors"
                            >
                              <div className="min-w-0 pr-3">
                                <div className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                                  {candidate.name}
                                </div>
                                <div className="text-[11px] text-neutral-500 font-mono mt-0.5">
                                  代理商编号: {cCode} · 手机号: {candidate.phone || '-'}
                                </div>
                              </div>
                              {alreadyAdded ? (
                                <span className="px-3 py-1.5 rounded-lg bg-neutral-100 text-neutral-400 text-xs font-medium shrink-0 whitespace-nowrap">
                                  已加入
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleJoinReferrer(candidate)}
                                  className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium flex items-center gap-1 shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                                >
                                  <UserPlus className="w-3.5 h-3.5 shrink-0" />
                                  <span>加入</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 推荐管理列表（严格只列出：推荐时间 / 介绍人 / 推荐代理方） */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-neutral-500">
                推荐列表 ({currentAgentReferrals.length})
              </span>
              <span className="text-xs text-neutral-400">
                接收方为本层代理 · 不做分账处理
              </span>
            </div>

            <div className={`bg-[#F3F4F6] rounded-2xl ${isMobile ? 'p-3' : 'p-4 sm:p-5'}`}>
              {currentAgentReferrals.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <div className="text-sm font-medium text-neutral-600">
                    暂无推荐记录
                  </div>
                  <div className="text-xs text-neutral-400">
                    点击右上角「+ 添加介绍人」，通过代理商编号或代理手机号搜索后再点击加入列表
                  </div>
                </div>
              ) : isMobile ? (
                <div className="space-y-2.5">
                  {currentAgentReferrals.map(record => (
                    <div
                      key={record.id}
                      className="bg-white rounded-xl p-3 border border-neutral-200/80 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between border-b border-neutral-100 pb-1.5">
                        <span className="text-[11px] text-neutral-500 font-mono whitespace-nowrap">
                          推荐时间: {record.createdAt}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTriggerDelete(record)}
                          className="px-2 py-0.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors flex items-center gap-1 text-[11px] shrink-0 whitespace-nowrap cursor-pointer"
                          title="删除该条推荐记录"
                        >
                          <Trash2 className="w-3 h-3 shrink-0" />
                          <span>删除</span>
                        </button>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <span className="text-neutral-500 whitespace-nowrap shrink-0">介绍人:</span>
                        <div className="text-right min-w-0">
                          <div className="font-semibold text-neutral-900 truncate">
                            {record.referrerName}
                          </div>
                          <div className="text-[10px] text-neutral-500 font-mono">
                            代理商编号: {record.referrerCode} · {record.referrerPhone}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-2 pt-1 border-t border-neutral-100/80">
                        <span className="text-neutral-500 whitespace-nowrap shrink-0">推荐代理方:</span>
                        <div className="text-right min-w-0">
                          <div className="font-semibold text-neutral-900 truncate">
                            {record.receiverAgentName || targetAgent.name}
                          </div>
                          <div className="text-[10px] text-neutral-500 font-mono">
                            代理商编号: {record.receiverAgentCode || targetPCode}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-neutral-200/80">
                  {/* 表头：推荐时间 / 介绍人 / 推荐代理方 */}
                  <div className="grid grid-cols-12 pb-3 text-xs font-medium text-neutral-500">
                    <div className="col-span-4 sm:col-span-3">推荐时间</div>
                    <div className="col-span-4 sm:col-span-4">介绍人</div>
                    <div className="col-span-4 sm:col-span-5">
                      推荐代理方（本层接收方）
                    </div>
                  </div>

                  {/* 列表行 */}
                  {currentAgentReferrals.map(record => (
                    <div
                      key={record.id}
                      className="grid grid-cols-12 py-3.5 items-center gap-2 text-sm"
                    >
                      {/* 1. 推荐时间 */}
                      <div className="col-span-4 sm:col-span-3 text-xs sm:text-sm text-neutral-600 font-mono">
                        {record.createdAt}
                      </div>

                      {/* 2. 介绍人 */}
                      <div className="col-span-4 sm:col-span-4 min-w-0 pr-2">
                        <div className="font-medium text-neutral-900 text-xs sm:text-sm truncate">
                          {record.referrerName}
                        </div>
                        <div className="text-[11px] text-neutral-500 font-mono mt-0.5 truncate">
                          代理商编号: {record.referrerCode} · {record.referrerPhone}
                        </div>
                      </div>

                      {/* 3. 推荐代理方（接收方为本层代理） */}
                      <div className="col-span-4 sm:col-span-5 flex items-center justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <div className="font-medium text-neutral-900 text-xs sm:text-sm truncate">
                            {record.receiverAgentName || targetAgent.name}
                          </div>
                          <div className="text-[11px] text-neutral-500 font-mono mt-0.5 truncate">
                            代理商编号: {record.receiverAgentCode || targetPCode}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTriggerDelete(record)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 hover:bg-neutral-200/70 transition-colors shrink-0 cursor-pointer"
                          title="删除该条推荐记录"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 删除二次确认弹窗（含已分润校验提示：“需先移除推荐人分润才能删除”） */}
        {deleteConfirmRecord && (
          <div
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4 animate-fade-in"
            onClick={() => {
              setDeleteConfirmRecord(null);
              setDeleteBlockError(null);
            }}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-full max-w-sm p-5 space-y-4 text-neutral-900"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-800 shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-neutral-900">
                    确认删除推荐记录
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmRecord(null);
                    setDeleteBlockError(null);
                  }}
                  className="text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs text-neutral-600 space-y-2 leading-relaxed">
                <p>
                  您确定要从当前推荐列表中删除介绍人{' '}
                  <strong className="text-neutral-900 font-semibold">
                    「{deleteConfirmRecord.referrerName}（代理商编号: {deleteConfirmRecord.referrerCode}）」
                  </strong>{' '}
                  吗？
                </p>

                {deleteBlockError && (
                  <div className="p-3 rounded-xl bg-neutral-900 text-white text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-white shrink-0" />
                    <span>{deleteBlockError}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmRecord(null);
                    setDeleteBlockError(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  确认删除
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
