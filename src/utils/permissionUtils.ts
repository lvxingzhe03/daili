import { UserAccount, MerchantStore, OrderSettlement } from '../types';

/**
 * Returns all user accounts accessible by the logged in user based on data isolation permissions.
 */
export function getAccessibleAccounts(
  currentUser: UserAccount,
  allAccounts: UserAccount[]
): UserAccount[] {
  if (currentUser.role === 'PLATFORM') {
    return allAccounts;
  }

  const result: UserAccount[] = [];
  const accountMap = new Map<string, UserAccount>();
  allAccounts.forEach(acc => accountMap.set(acc.id, acc));

  // Queue for BFS traversal down the agent tree
  const queue: string[] = [currentUser.id];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const account = accountMap.get(currentId);
    if (account) {
      result.push(account);
    }

    // Find direct child accounts
    const children = allAccounts.filter(acc => acc.parentId === currentId);
    for (const child of children) {
      queue.push(child.id);
    }
  }

  return result;
}

/**
 * Returns all merchant stores accessible by the logged in user.
 */
export function getAccessibleStores(
  currentUser: UserAccount,
  allStores: MerchantStore[]
): MerchantStore[] {
  if (currentUser.role === 'PLATFORM') {
    return allStores;
  }

  if (currentUser.role === 'LEVEL_1') {
    return allStores.filter(store => store.level1AgentId === currentUser.id);
  }

  if (currentUser.role === 'LEVEL_2') {
    return allStores.filter(store => store.level2AgentId === currentUser.id);
  }

  if (currentUser.role === 'PARTNER') {
    return allStores.filter(store => store.partnerId === currentUser.id);
  }

  if (currentUser.role === 'STORE') {
    return allStores.filter(store => store.id === currentUser.id || store.storeName.includes(currentUser.name));
  }

  return [];
}

/**
 * Returns all order settlements accessible by the logged in user.
 */
export function getAccessibleOrders(
  currentUser: UserAccount,
  allOrders: OrderSettlement[],
  accessibleStores: MerchantStore[]
): OrderSettlement[] {
  if (currentUser.role === 'PLATFORM') {
    return allOrders;
  }

  const accessibleStoreIds = new Set(accessibleStores.map(s => s.id));
  return allOrders.filter(order => accessibleStoreIds.has(order.storeId));
}

/**
 * Calculates current user's specific commission earnings from accessible orders.
 */
export function calculateUserRevenue(
  currentUser: UserAccount,
  accessibleOrders: OrderSettlement[]
) {
  let todayRevenue = 0;
  let totalRevenue = 0;

  accessibleOrders.forEach(ord => {
    let earned = 0;
    if (currentUser.role === 'PLATFORM') {
      earned = ord.platformFee;
    } else if (currentUser.role === 'LEVEL_1') {
      earned = ord.level1Commission;
    } else if (currentUser.role === 'LEVEL_2') {
      earned = ord.level2Commission;
    } else if (currentUser.role === 'PARTNER') {
      earned = ord.partnerCommission + ord.referralBonus;
    } else if (currentUser.role === 'STORE') {
      earned = ord.storeNetIncome;
    }

    totalRevenue += earned;
    if (ord.createdAt.startsWith('2024-05-20')) {
      todayRevenue += earned;
    }
  });

  return {
    todayRevenue,
    totalRevenue: totalRevenue || currentUser.totalEarned
  };
}
