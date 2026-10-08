import * as XLSX from 'xlsx';
import { SplitOrderRecord, UserAccount } from '../types';

export interface ExportDateRange {
  startDate?: string;
  endDate?: string;
  rangeName?: string;
}

export function exportSplitOrdersToExcel(
  orders: SplitOrderRecord[],
  currentUser: UserAccount,
  dateRange?: ExportDateRange
): { success: boolean; count: number; filename: string } {
  const isHQ = currentUser.role === 'HEADQUARTERS';

  // Format data rows
  const dataRows = orders.map((order, idx) => {
    // Current role split amount
    const channelPartnerFee = +(order.channelPartnerAmount ?? (order.partnerAmount > 0 ? +(order.partnerAmount * 0.5).toFixed(2) : 0)).toFixed(2);
    const agentSplitTotal = +(order.level1Amount + order.level2Amount + order.partnerAmount + channelPartnerFee).toFixed(2);
    // 平台毛收入 = 订单金额 - 门店货款 - 代理分账 - 商家平台入驻费
    const entryFee = order.merchantEntryFee ?? order.holographicDetail?.withheldCosts?.merchantEntryFee ?? +(Math.max(1, (order.orderAmount - order.storePayoutAmount) * 0.05)).toFixed(2);
    const platformGrossRevenue = Math.max(0, +(order.orderAmount - order.storePayoutAmount - agentSplitTotal - entryFee).toFixed(2));

    let myAmount = 0;
    if (currentUser.role === 'LEVEL_1') myAmount = order.level1Amount;
    else if (currentUser.role === 'LEVEL_2') myAmount = order.level2Amount;
    else if (currentUser.role === 'INVESTMENT_AGENT') myAmount = order.partnerAmount;
    else if (currentUser.role === 'PARTNER') {
      myAmount = channelPartnerFee;
    } else {
      myAmount = platformGrossRevenue;
    }

    // Business type text
    let businessTypeText = '到店抽奖固定分润';
    if (order.businessType === 'TAKEAWAY' || order.id.endsWith('2') || order.id.endsWith('5') || order.id.endsWith('8')) {
      businessTypeText = '外卖抽奖份数分润';
    } else if (order.businessType === 'CASHIER' || order.id.endsWith('0') || order.id.endsWith('3') || order.id.endsWith('6') || order.id.endsWith('9')) {
      businessTypeText = '智能收银溢价分成';
    }

    const row: Record<string, string | number> = {
      '序号': idx + 1,
      '支付单号/流水号': order.orderNo,
      '分账结算时间': order.splitTime || order.createdAt,
      '就餐餐饮门店': order.storeName,
      '业务分润类型': businessTypeText,
      '订单总额GMV(元)': +order.orderAmount.toFixed(2),
      '平台技术服务费(元)': +order.serviceFee.toFixed(2),
      '代理分账总计(元)': agentSplitTotal,
      '平台毛收入(元)': platformGrossRevenue,
      '一级代理商分成(元)': +order.level1Amount.toFixed(2),
      '二级代理商分成(元)': +order.level2Amount.toFixed(2),
      '招商代理分成(元)': +order.partnerAmount.toFixed(2),
      '渠道伙伴分成(元)': channelPartnerFee,
      '终端门店结算入账(元)': +order.storePayoutAmount.toFixed(2),
    };

    if (!isHQ) {
      row[`本级【${currentUser.levelName}】收益(元)`] = +myAmount.toFixed(2);
    }

    row['结算渠道与状态'] = order.splitChannel || '银盛已分账';

    return row;
  });

  // Calculate totals
  const totalGMV = orders.reduce((acc, o) => acc + o.orderAmount, 0);
  const totalServiceFee = orders.reduce((acc, o) => acc + o.serviceFee, 0);
  const totalL1 = orders.reduce((acc, o) => acc + o.level1Amount, 0);
  const totalL2 = orders.reduce((acc, o) => acc + o.level2Amount, 0);
  const totalPartner = orders.reduce((acc, o) => acc + o.partnerAmount, 0);
  const totalChannel = orders.reduce(
    (acc, o) => acc + (o.channelPartnerAmount ?? (o.partnerAmount > 0 ? +(o.partnerAmount * 0.5).toFixed(2) : 0)),
    0
  );
  const totalStore = orders.reduce((acc, o) => acc + o.storePayoutAmount, 0);
  const totalMyAmount = orders.reduce((acc, o) => {
    if (currentUser.role === 'LEVEL_1') return acc + o.level1Amount;
    if (currentUser.role === 'LEVEL_2') return acc + o.level2Amount;
    if (currentUser.role === 'INVESTMENT_AGENT') return acc + o.partnerAmount;
    if (currentUser.role === 'PARTNER') {
      return acc + (o.channelPartnerAmount ?? (o.partnerAmount > 0 ? +(o.partnerAmount * 0.5).toFixed(2) : 0));
    }
    return acc + o.platformAmount;
  }, 0);

  const totalAgentSplit = +(totalL1 + totalL2 + totalPartner + totalChannel).toFixed(2);
  const totalPlatformGrossRevenue = Math.max(0, +(totalGMV - totalStore - totalAgentSplit).toFixed(2));

  // Summary Row
  const summaryRow: Record<string, string | number> = {
    '序号': '【合计汇总】',
    '支付单号/流水号': `共 ${orders.length} 笔订单`,
    '分账结算时间': dateRange?.rangeName || (dateRange?.startDate ? `${dateRange.startDate} 至 ${dateRange.endDate || '今'}` : '全部历史'),
    '就餐餐饮门店': '-',
    '业务分润类型': '-',
    '订单总额GMV(元)': +totalGMV.toFixed(2),
    '平台技术服务费(元)': +totalServiceFee.toFixed(2),
    '代理分账总计(元)': totalAgentSplit,
    '平台毛收入(元)': totalPlatformGrossRevenue,
    '一级代理商分成(元)': +totalL1.toFixed(2),
    '二级代理商分成(元)': +totalL2.toFixed(2),
    '招商代理分成(元)': +totalPartner.toFixed(2),
    '渠道伙伴分成(元)': +totalChannel.toFixed(2),
    '终端门店结算入账(元)': +totalStore.toFixed(2),
  };

  if (!isHQ) {
    summaryRow[`本级【${currentUser.levelName}】收益(元)`] = +totalMyAmount.toFixed(2);
  }

  summaryRow['结算渠道与状态'] = '全部清算完成';

  dataRows.push(summaryRow);

  // Create sheet
  const worksheet = XLSX.utils.json_to_sheet(dataRows);

  // Set column widths
  const colWidths = [
    { wch: 8 },  // 序号
    { wch: 22 }, // 支付单号
    { wch: 20 }, // 时间
    { wch: 28 }, // 门店
    { wch: 18 }, // 业务类型
    { wch: 16 }, // GMV
    { wch: 16 }, // 平台服务费
    { wch: 16 }, // 一级
    { wch: 16 }, // 二级
    { wch: 16 }, // 招商
    { wch: 16 }, // 渠道
    { wch: 18 }, // 终端门店
    ...(!isHQ ? [{ wch: 20 }] : []), // 本级收益
    { wch: 16 }, // 状态
  ];
  worksheet['!cols'] = colWidths;

  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '分账结算明细报表');

  // Generate filename
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rangeTag = dateRange?.rangeName ? `_${dateRange.rangeName}` : (dateRange?.startDate ? `_${dateRange.startDate}_${dateRange.endDate || '今'}` : '');
  const filename = `拼就乐分账结算明细_${currentUser.name.replace(/[\/\\?%*:|"<>]/g, '')}_${dateStr}${rangeTag}.xlsx`;

  // Write file to trigger download
  XLSX.writeFile(workbook, filename);

  return {
    success: true,
    count: orders.length,
    filename,
  };
}
