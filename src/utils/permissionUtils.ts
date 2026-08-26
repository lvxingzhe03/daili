import { UserAccount, StoreMerchant, UserRole } from '../types';

export function getAccessibleSubAccounts(currentUser: UserAccount, allAccounts: UserAccount[]): UserAccount[] {
  if (currentUser.role === 'HEADQUARTERS') {
    return allAccounts.filter(a => a.id !== currentUser.id);
  }

  if (currentUser.role === 'LEVEL_1') {
    // Level 1 can see their Level 2s, and downstream Investment Agents/Partners
    const directL2s = allAccounts.filter(a => a.parentId === currentUser.id);
    const directL2Ids = new Set(directL2s.map(a => a.id));
    const subPartners = allAccounts.filter(a => a.parentId && directL2Ids.has(a.parentId));
    return [...directL2s, ...subPartners];
  }

  if (currentUser.role === 'LEVEL_2') {
    // Level 2 can see their direct Investment Agents and Partners
    return allAccounts.filter(a => a.parentId === currentUser.id);
  }

  // INVESTMENT_AGENT & PARTNER have no sub-agents
  return [];
}

export function getAccessibleStores(currentUser: UserAccount, allStores: StoreMerchant[], allAccounts: UserAccount[]): StoreMerchant[] {
  if (currentUser.role === 'HEADQUARTERS') {
    return allStores;
  }

  if (currentUser.role === 'LEVEL_1') {
    return allStores.filter(s => s.level1AgentId === currentUser.id);
  }

  if (currentUser.role === 'LEVEL_2') {
    return allStores.filter(s => s.level2AgentId === currentUser.id);
  }

  if (currentUser.role === 'INVESTMENT_AGENT' || currentUser.role === 'PARTNER') {
    return allStores.filter(s => s.partnerId === currentUser.id);
  }

  return [];
}

export function formatRoleBadge(role: UserRole): { text: string; bg: string; color: string } {
  switch (role) {
    case 'HEADQUARTERS':
      return { text: '拼就乐总部', bg: 'bg-purple-50 border-purple-200', color: 'text-purple-700' };
    case 'LEVEL_1':
      return { text: '一级城市合伙人', bg: 'bg-orange-50 border-orange-200', color: 'text-orange-700' };
    case 'LEVEL_2':
      return { text: '二级服务商', bg: 'bg-blue-50 border-blue-200', color: 'text-blue-700' };
    case 'INVESTMENT_AGENT':
      return { text: '招商代理 (拓店)', bg: 'bg-emerald-50 border-emerald-200', color: 'text-emerald-700' };
    case 'PARTNER':
      return { text: '合作伙伴 (BD渠道)', bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' };
    default:
      return { text: '代理商', bg: 'bg-gray-50 border-gray-200', color: 'text-gray-700' };
  }
}
