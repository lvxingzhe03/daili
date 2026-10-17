import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SplitOrderRecord, UserAccount } from '../../types';
import { exportSplitOrdersToExcel } from '../../utils/exportExcel';
import {
  X,
  Download,
  Calendar,
  FileSpreadsheet,
  CheckCircle2,
  DollarSign,
  Store,
  Receipt,
  Sparkles,
  Info,
  Filter
} from 'lucide-react';

interface ExportSettlementModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: SplitOrderRecord[];
  currentUser: UserAccount;
}

type DatePresetType = 'ALL' | 'TODAY' | 'YESTERDAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH' | 'LAST_MONTH' | 'CUSTOM';

export const ExportSettlementModal: React.FC<ExportSettlementModalProps> = ({
  isOpen,
  onClose,
  orders,
  currentUser
}) => {
  const { viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';
  // Helpers for date strings
  const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const getOffsetDateStr = (daysOffset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return `${year}-${String(month).padStart(2, '0')}-01`;
  };

  const getLastDayOfMonth = (year: number, month: number) => {
    const lastDay = new Date(year, month, 0).getDate();
    return `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  };

  const todayStr = getTodayStr();

  // State
  const [datePreset, setDatePreset] = useState<DatePresetType>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{ count: number; filename: string } | null>(null);

  // Preset Handlers
  const handleSelectPreset = (preset: DatePresetType) => {
    setDatePreset(preset);
    setExportResult(null);

    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth() + 1;

    switch (preset) {
      case 'ALL':
        setStartDate('');
        setEndDate('');
        break;
      case 'TODAY':
        setStartDate(todayStr);
        setEndDate(todayStr);
        break;
      case 'YESTERDAY': {
        const yStr = getOffsetDateStr(-1);
        setStartDate(yStr);
        setEndDate(yStr);
        break;
      }
      case 'LAST_7_DAYS':
        setStartDate(getOffsetDateStr(-6));
        setEndDate(todayStr);
        break;
      case 'LAST_30_DAYS':
        setStartDate(getOffsetDateStr(-29));
        setEndDate(todayStr);
        break;
      case 'THIS_MONTH':
        setStartDate(getFirstDayOfMonth(currYear, currMonth));
        setEndDate(todayStr);
        break;
      case 'LAST_MONTH': {
        const prevYear = currMonth === 1 ? currYear - 1 : currYear;
        const prevMonth = currMonth === 1 ? 12 : currMonth - 1;
        setStartDate(getFirstDayOfMonth(prevYear, prevMonth));
        setEndDate(getLastDayOfMonth(prevYear, prevMonth));
        break;
      }
      case 'CUSTOM':
        // Keep current or default to last 30 days
        if (!startDate) setStartDate(getOffsetDateStr(-30));
        if (!endDate) setEndDate(todayStr);
        break;
    }
  };

  // Filter orders according to selected range
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderDateStr = order.splitTime || order.createdAt;
      if (!orderDateStr) return true;
      const orderDate = orderDateStr.split(' ')[0];

      if (startDate && orderDate < startDate) return false;
      if (endDate && orderDate > endDate) return false;
      return true;
    });
  }, [orders, startDate, endDate]);

  // Aggregate stats
  const totalGMV = useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + o.orderAmount, 0);
  }, [filteredOrders]);

  const totalMySplit = useMemo(() => {
    return filteredOrders.reduce((sum, o) => {
      if (currentUser.role === 'LEVEL_1') return sum + o.level1Amount;
      if (currentUser.role === 'LEVEL_2') return sum + o.level2Amount;
      if (currentUser.role === 'INVESTMENT_AGENT') return sum + o.partnerAmount;
      if (currentUser.role === 'PARTNER') {
        return sum + (o.channelPartnerAmount ?? (o.partnerAmount > 0 ? +(o.partnerAmount * 0.5).toFixed(2) : 0));
      }
      return sum + o.platformAmount;
    }, 0);
  }, [filteredOrders, currentUser.role]);

  const uniqueStoresCount = useMemo(() => {
    return new Set(filteredOrders.map(o => o.storeName)).size;
  }, [filteredOrders]);

  // Execute export
  const handleExecuteExport = () => {
    if (filteredOrders.length === 0) return;
    setIsExporting(true);

    let rangeName = '全部历史';
    if (datePreset === 'TODAY') rangeName = '今日';
    else if (datePreset === 'YESTERDAY') rangeName = '昨日';
    else if (datePreset === 'LAST_7_DAYS') rangeName = '近7天';
    else if (datePreset === 'LAST_30_DAYS') rangeName = '近30天';
    else if (datePreset === 'THIS_MONTH') rangeName = '本月';
    else if (datePreset === 'LAST_MONTH') rangeName = '上月';
    else if (startDate && endDate) rangeName = `${startDate}_至_${endDate}`;

    try {
      const result = exportSplitOrdersToExcel(filteredOrders, currentUser, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        rangeName
      });

      setIsExporting(false);
      setExportResult({ count: result.count, filename: result.filename });
    } catch (err) {
      console.error('Failed to export excel:', err);
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className={`bg-white shadow-2xl border border-gray-100 overflow-hidden flex flex-col ${
        isMobile
          ? 'w-full max-w-full rounded-2xl max-h-[92%] text-xs'
          : 'rounded-3xl max-w-xl w-full max-h-[90vh]'
      }`}>
        {/* Header */}
        <div className={`${isMobile ? 'p-3.5' : 'p-5 sm:p-6'} bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white flex items-center justify-between shrink-0`}>
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className={`${isMobile ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-2xl'} bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white shrink-0 shadow-xs`}>
              <FileSpreadsheet className={isMobile ? 'w-4 h-4' : 'w-6 h-6'} />
            </div>
            <div className="min-w-0">
              <h2 className={`${isMobile ? 'text-sm' : 'text-lg sm:text-xl'} font-black tracking-tight flex items-center gap-1.5 flex-wrap`}>
                <span>导出分账与结算明细</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 border border-white/30">
                  .XLSX 表格
                </span>
              </h2>
              <p className="text-[11px] text-orange-100 font-medium mt-0.5 line-clamp-1">
                支持自由选择日期范围，一键导出对账明细报表
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className={`${isMobile ? 'p-3.5 space-y-3.5' : 'p-5 sm:p-6 space-y-5'} overflow-y-auto flex-1`}>
          {/* Section 1: Date Range Selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-orange-600" />
                <span>选择结算日期范围 (代理商自选周期)</span>
              </span>
              <span className="text-[11px] font-normal text-gray-400">
                可快速选择或精确指定起止日期
              </span>
            </label>

            {/* Quick preset buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'ALL', label: '全部历史' },
                { id: 'TODAY', label: '今日' },
                { id: 'YESTERDAY', label: '昨日' },
                { id: 'LAST_7_DAYS', label: '近7天' },
                { id: 'LAST_30_DAYS', label: '近30天' },
                { id: 'THIS_MONTH', label: '本月' },
                { id: 'LAST_MONTH', label: '上月' },
                { id: 'CUSTOM', label: '自定义日期' },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPreset(item.id as DatePresetType)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    datePreset === item.id
                      ? 'bg-orange-600 text-white shadow-2xs'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Custom Date Pickers */}
            <div className="p-3.5 bg-gray-50/80 rounded-2xl border border-gray-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="text-[11px] text-gray-500 font-semibold block mb-1">
                  起始日期 (包含当日)
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => {
                    setStartDate(e.target.value);
                    setDatePreset('CUSTOM');
                    setExportResult(null);
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-gray-500 font-semibold block mb-1">
                  截止日期 (包含当日)
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => {
                    setEndDate(e.target.value);
                    setDatePreset('CUSTOM');
                    setExportResult(null);
                  }}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Data Statistics Preview Card */}
          <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-900 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-orange-600" />
                <span>当前导出数据统计与预览</span>
              </span>
              <span className="text-[11px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                {startDate && endDate ? `${startDate} ~ ${endDate}` : startDate ? `${startDate} 起` : endDate ? `截止 ${endDate}` : '全部历史记录'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-white p-2.5 rounded-xl border border-orange-100 text-center">
                <span className="text-[10px] text-gray-400 block font-medium">符合笔数</span>
                <span className="text-base font-black font-mono text-gray-900 mt-0.5 block">
                  {filteredOrders.length} <span className="text-xs font-sans font-normal text-gray-500">笔</span>
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-orange-100 text-center">
                <span className="text-[10px] text-gray-400 block font-medium">关联门店</span>
                <span className="text-base font-black font-mono text-gray-900 mt-0.5 block">
                  {uniqueStoresCount} <span className="text-xs font-sans font-normal text-gray-500">家</span>
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-orange-100 text-center">
                <span className="text-[10px] text-gray-400 block font-medium">订单GMV流水</span>
                <span className="text-base font-black font-mono text-blue-700 mt-0.5 block truncate">
                  ¥{totalGMV.toFixed(2)}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-orange-100 text-center">
                <span className="text-[10px] text-gray-400 block font-medium">当前层级分润</span>
                <span className="text-base font-black font-mono text-orange-600 mt-0.5 block truncate">
                  ¥{totalMySplit.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Export Details Info */}
          <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 text-xs text-gray-500 space-y-1.5">
            <div className="font-bold text-gray-700 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-gray-500" />
              <span>导出的 Excel 文件规范说明</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-500 pl-1 leading-relaxed">
              <li>包含完整列：支付单号、分账时间、就餐门店、业务类型、GMV、平台技术服务费、各级代理分成及门店结算款；</li>
              <li>工作表末尾附带自动汇总行，方便与银盛商户综合账单及银行对账单进行交叉比对；</li>
              <li>文件格式为通用标准 Microsoft Excel (.xlsx)，支持 WPS Office、Numbers 及各版本 Excel 完美打开。</li>
            </ul>
          </div>

          {/* Success notice banner if exported */}
          {exportResult && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 animate-fadeIn font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="flex-1">
                <p className="font-bold">Excel 报表已生成并触发下载！</p>
                <p className="text-[11px] text-emerald-600 font-mono mt-0.5">
                  已导出 {exportResult.count} 笔订单 · 文件名: {exportResult.filename}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 text-xs font-bold transition-all cursor-pointer"
          >
            关闭
          </button>

          <button
            type="button"
            disabled={filteredOrders.length === 0 || isExporting}
            onClick={handleExecuteExport}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
              filteredOrders.length === 0 || isExporting
                ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                : 'bg-orange-600 hover:bg-orange-700 active:scale-95'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>
              {isExporting
                ? '正在生成报表...'
                : `导出所选明细 (${filteredOrders.length} 笔)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
