import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, AgentReferralRecord, UserRole } from '../../types';
import { formatAgentId, formatRoleBadge } from '../../utils/permissionUtils';
import {
  X,
  Plus,
  Search,
  Trash2,
  Check,
  AlertCircle,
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
    viewMode,
    agentReferrals,
    addAgentReferral,
    deleteAgentReferral,
  } = useApp();

  const isMobile = viewMode === 'MOBILE';

  // 是否展开“+ 添加介绍人”面板
  const [isAdding, setIsAdding] = useState(false);

  // 搜索方式二选一：'ID' (代理ID) | 'PHONE' (代理手机号)
  const [searchMode, setSearchMode] = useState<'ID' | 'PHONE'>('ID');
  const [searchInput, setSearchInput] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsAdding(false);
      setSearchInput('');
      setFeedbackMsg(null);
    }
  }, [isOpen, targetAgent?.id]);

  // 系统中所有代理商列表
  const allAgentAccounts = useMemo(() => {
    return accounts;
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

  // 实时匹配候选介绍人（排除本层代理自身）
  const matchedCandidates = useMemo(() => {
    const q = searchInput.trim().toUpperCase();
    if (!q || !targetAgent) return [];

    return allAgentAccounts
      .filter(a => a.id !== targetAgent.id)
      .filter(a => {
        const pCode = formatAgentId(a.id).toUpperCase();
        const rawId = a.id.toUpperCase();
        const phone = (a.phone || '').trim();
        if (searchMode === 'ID') {
          return pCode.includes(q) || rawId.includes(q) || phone.includes(q);
        } else {
          return phone.includes(q) || pCode.includes(q);
        }
      });
  }, [searchInput, searchMode, allAgentAccounts, targetAgent]);

  if (!isOpen || !targetAgent) return null;

  // 将选定/搜索到的介绍人自动存入管理列表（不做分账处理，接收方为本层代理）
  const handleAutoSaveReferrer = (referrer: UserAccount) => {
    const refPCode = formatAgentId(referrer.id);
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
    setIsAdding(false);
    setFeedbackMsg({
      type: 'success',
      text: `已成功添加介绍人「${referrer.name} (${refPCode})」并自动存入管理列表`,
    });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 3000);
  };

  // 点击“搜索并添加”按钮或回车时触发
  const handleSearchAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      setFeedbackMsg({
        type: 'error',
        text:
          searchMode === 'ID'
            ? '请输入要搜索的代理ID（如 P10789）'
            : '请输入要搜索的代理手机号（如 13800138001）',
      });
      return;
    }

    const qUpper = q.toUpperCase();
    // 优先精确匹配代理ID或手机号
    const exactMatch = allAgentAccounts
      .filter(a => a.id !== targetAgent.id)
      .find(a => {
        const pCode = formatAgentId(a.id).toUpperCase();
        const phone = (a.phone || '').trim();
        return (
          pCode === qUpper ||
          a.id.toUpperCase() === qUpper ||
          phone === q
        );
      });

    const targetMatch = exactMatch || matchedCandidates[0];

    if (!targetMatch) {
      setFeedbackMsg({
        type: 'error',
        text: `未找到匹配的代理商（搜索值：${q}），请核对代理ID或代理手机号`,
      });
      return;
    }

    handleAutoSaveReferrer(targetMatch);
  };

  return (
    <div
      className={
        isMobile
          ? 'fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-end justify-center z-[90] p-0 animate-fade-in'
          : 'fixed inset-0 bg-black/35 backdrop-blur-[2px] flex items-center justify-center z-[90] p-4 animate-fade-in'
      }
      onClick={onClose}
    >
      <div
        className={
          isMobile
            ? 'bg-white rounded-t-[24px] shadow-2xl w-full max-h-[86vh] flex flex-col overflow-hidden border-t border-neutral-200'
            : 'bg-white rounded-[24px] shadow-2xl w-full max-w-2xl max-h-[84vh] flex flex-col overflow-hidden border border-neutral-200/80'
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
                isMobile ? 'text-lg' : 'text-xl'
              } font-bold text-neutral-900 tracking-tight`}
            >
              推荐管理
            </h2>
            <p className="text-xs text-neutral-500 mt-1 truncate">
              本层接收代理：{targetAgent.name}（{targetPCode}）· 仅记录推荐关系，不做分账处理
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* 加号 + 按钮：点击展开/收起添加介绍人 (防止文字换行错位) */}
            <button
              type="button"
              onClick={() => {
                setIsAdding(prev => !prev);
                setFeedbackMsg(null);
              }}
              className={`h-9 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border shrink-0 whitespace-nowrap select-none ${
                isAdding
                  ? 'bg-neutral-900 text-white border-neutral-900 shadow-xs'
                  : 'bg-[#F3F4F6] hover:bg-neutral-200/80 text-neutral-800 border-neutral-200/80'
              }`}
              title="点击通过代理ID或代理手机号添加介绍人"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap inline-block">添加介绍人</span>
            </button>

            {/* 右上角圆形关闭按钮（严格参考上传图片右上角样式） */}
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
                  : 'bg-neutral-100 text-neutral-800 border border-neutral-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedbackMsg.type === 'success' ? (
                  <Check className="w-4 h-4 text-neutral-300 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-neutral-600 shrink-0" />
                )}
                <span>{feedbackMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackMsg(null)}
                className="text-neutral-400 hover:text-neutral-200 ml-2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* 添加介绍人面板（点击 + 号展开，支持搜索“代理ID”和“代理手机号”二选一，成功后自动存入列表） */}
          {isAdding && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-neutral-500">
                  添加介绍人（搜索成功后自动存入管理列表）
                </span>
                <span className="text-[11px] text-neutral-400">
                  接收方：{targetAgent.name} ({targetPCode})
                </span>
              </div>

              <div className="bg-[#F3F4F6] rounded-2xl p-4 space-y-3.5">
                {/* 搜索方式二选一：代理ID / 代理手机号（参考图片右下角胶囊切换器样式） */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-sm font-medium text-neutral-800">
                    检索方式（二选一）
                  </span>

                  <div className="inline-flex items-center bg-neutral-200/80 p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode('ID');
                        setFeedbackMsg(null);
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        searchMode === 'ID'
                          ? 'bg-white text-neutral-900 shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      代理ID
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode('PHONE');
                        setFeedbackMsg(null);
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        searchMode === 'PHONE'
                          ? 'bg-white text-neutral-900 shadow-xs'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      代理手机号
                    </button>
                  </div>
                </div>

                {/* 搜索输入框 + 确认自动存入按钮 */}
                <form onSubmit={handleSearchAndSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={e => {
                        setSearchInput(e.target.value);
                        if (feedbackMsg) setFeedbackMsg(null);
                      }}
                      placeholder={
                        searchMode === 'ID'
                          ? '输入介绍人代理ID（例如：P10789、P20881）'
                          : '输入介绍人代理手机号（例如：13800138001）'
                      }
                      className="w-full pl-9 pr-3.5 py-2.5 bg-white rounded-xl border border-neutral-200/90 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-500 transition-colors"
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs sm:text-sm font-medium shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    搜索并存入
                  </button>
                </form>

                {/* 实时搜索匹配结果或快捷选择列表（点击即自动存入管理列表） */}
                <div className="pt-1 border-t border-neutral-200/80">
                  <div className="text-[11px] text-neutral-500 mb-2">
                    {searchInput.trim()
                      ? `匹配到 ${matchedCandidates.length} 位代理商（点击即可直接存入列表）：`
                      : '可输入上方关键词搜索，或直接点击下方现有代理快速作为介绍人存入：'}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-0.5">
                    {(searchInput.trim()
                      ? matchedCandidates
                      : allAgentAccounts.filter(a => a.id !== targetAgent.id)
                    ).map(candidate => {
                      const cCode = formatAgentId(candidate.id);
                      return (
                        <button
                          key={candidate.id}
                          type="button"
                          onClick={() => handleAutoSaveReferrer(candidate)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200/80 text-left transition-colors group cursor-pointer"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="text-xs font-medium text-neutral-900 truncate">
                              {candidate.name}
                            </div>
                            <div className="text-[11px] text-neutral-500 font-mono mt-0.5">
                              ID: {cCode} · {candidate.phone || '-'}
                            </div>
                          </div>
                          <span className="text-[11px] font-medium text-neutral-500 group-hover:text-neutral-900 shrink-0">
                            + 存入
                          </span>
                        </button>
                      );
                    })}

                    {searchInput.trim() && matchedCandidates.length === 0 && (
                      <div className="col-span-2 py-3 text-center text-xs text-neutral-400">
                        未找到匹配的代理商，请检查输入的
                        {searchMode === 'ID' ? '代理ID' : '代理手机号'}
                      </div>
                    )}
                  </div>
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

            <div className="bg-[#F3F4F6] rounded-2xl p-4 sm:p-5">
              {currentAgentReferrals.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <div className="text-sm font-medium text-neutral-600">
                    暂无推荐记录
                  </div>
                  <div className="text-xs text-neutral-400">
                    点击右上角「+ 添加介绍人」，通过代理ID或代理手机号二选一检索即可自动存入列表
                  </div>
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
                          ID: {record.referrerCode} · {record.referrerPhone}
                        </div>
                      </div>

                      {/* 3. 推荐代理方（接收方为本层代理） */}
                      <div className="col-span-4 sm:col-span-5 flex items-center justify-between gap-2 min-w-0">
                        <div className="min-w-0">
                          <div className="font-medium text-neutral-900 text-xs sm:text-sm truncate">
                            {record.receiverAgentName || targetAgent.name}
                          </div>
                          <div className="text-[11px] text-neutral-500 font-mono mt-0.5 truncate">
                            ID: {record.receiverAgentCode || targetPCode}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteAgentReferral(record.id)}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 transition-colors shrink-0 cursor-pointer"
                          title="移除该条推荐记录"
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
      </div>
    </div>
  );
};
