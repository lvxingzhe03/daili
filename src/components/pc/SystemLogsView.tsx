import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SystemLogItem, SystemLogType, SystemLogLevel, SystemLogStatus } from '../../types';
import {
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Info,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Laptop,
  Globe,
  Lock,
  User,
  Activity,
  ArrowUpDown,
  Zap,
  Check
} from 'lucide-react';

export const SystemLogsView: React.FC = () => {
  const { systemLogs, addSystemLog, resolveAnomalyLog, accounts, currentUser } = useApp();

  // Filters
  const [selectedType, setSelectedType] = useState<SystemLogType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('ALL');
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<SystemLogLevel | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<SystemLogStatus | 'ALL'>('ALL');
  const [dateRange, setDateRange] = useState<'ALL' | 'TODAY' | '3DAYS' | '7DAYS'>('ALL');

  // Detail Modal
  const [selectedLog, setSelectedLog] = useState<SystemLogItem | null>(null);
  const [resolveNote, setResolveNote] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Modules list from existing logs
  const modulesList = useMemo(() => {
    const set = new Set<string>();
    systemLogs.forEach(l => {
      if (l.module) set.add(l.module);
    });
    return Array.from(set);
  }, [systemLogs]);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return systemLogs.filter(log => {
      // Type
      if (selectedType !== 'ALL' && log.logType !== selectedType) return false;

      // Account
      if (selectedAccountId !== 'ALL' && log.accountId !== selectedAccountId) return false;

      // Module
      if (selectedModule !== 'ALL' && log.module !== selectedModule) return false;

      // Level
      if (selectedLevel !== 'ALL' && log.level !== selectedLevel) return false;

      // Status
      if (selectedStatus !== 'ALL' && log.status !== selectedStatus) return false;

      // Date Range (simple mock match)
      if (dateRange === 'TODAY' && !log.timestamp.startsWith('2026-09-22')) return false;
      if (dateRange === '3DAYS' && !log.timestamp.startsWith('2026-09-2')) return false;

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          log.accountName.toLowerCase().includes(q) ||
          log.accountId.toLowerCase().includes(q) ||
          log.action.toLowerCase().includes(q) ||
          log.detail.toLowerCase().includes(q) ||
          log.traceId.toLowerCase().includes(q) ||
          log.ipAddress.toLowerCase().includes(q) ||
          (log.interceptRule && log.interceptRule.toLowerCase().includes(q));
        if (!match) return false;
      }

      return true;
    });
  }, [systemLogs, selectedType, selectedAccountId, selectedModule, selectedLevel, selectedStatus, dateRange, searchQuery]);

  // Metric counts
  const operationCount = useMemo(() => systemLogs.filter(l => l.logType === 'OPERATION').length, [systemLogs]);
  const interceptCount = useMemo(() => systemLogs.filter(l => l.logType === 'INTERCEPT').length, [systemLogs]);
  const anomalyCount = useMemo(() => systemLogs.filter(l => l.logType === 'ANOMALY').length, [systemLogs]);
  const pendingAnomalyCount = useMemo(() => systemLogs.filter(l => l.logType === 'ANOMALY' && l.status === 'FLAGGED').length, [systemLogs]);

  // Handle Refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('审计日志已同步刷新至最新状态');
    }, 450);
  };

  // Mock Trigger Risk Interception
  const handleSimulateIntercept = () => {
    addSystemLog({
      accountId: currentUser.id,
      accountName: currentUser.name,
      accountRole: currentUser.role,
      logType: 'INTERCEPT',
      level: 'DANGER',
      module: '风控与拦截',
      action: '单笔提现超限熔断拦截',
      detail: `检测到账号【${currentUser.name}】尝试发起单笔超限提现请求（¥98,000.00），触发平台《日累计大额结算风控保护机制》，系统已实时自动阻断该操作，未扣减商户资金。`,
      ipAddress: '113.88.23.102 (广东深圳南山电信)',
      device: 'Chrome 128 / macOS Sequoia',
      status: 'BLOCKED',
      riskScore: 91,
      interceptRule: 'R-WITHDRAW-LIMIT-006: 代理商单笔与日累计提现熔断保护规则',
      metadata: { requestedAmount: 98000, dailyLimit: 50000, blockedAt: new Date().toISOString() },
    });
    showToast('已模拟触发1条风控熔断拦截记录！可在拦截列表中查看追踪。');
  };

  // Mock Trigger Anomaly
  const handleSimulateAnomaly = () => {
    addSystemLog({
      accountId: 'device_spk_9921',
      accountName: '探鱼·鲜青椒烤鱼 (深圳海岸城店)',
      accountRole: 'MERCHANT',
      logType: 'ANOMALY',
      level: 'WARNING',
      module: '硬件与设备',
      action: '智能音箱扫码网络抖动异常',
      detail: '设备 (SN: PJL-SPK-SZ-9921) 连续上报3次网络高延迟（>2800ms），可能导致收银实时语音播报延迟。',
      ipAddress: '183.14.30.155 (商户WiFi内网)',
      device: 'IoT-Speaker-Firmware v3.2.1',
      status: 'FLAGGED',
      riskScore: 62,
      interceptRule: 'R-DEVICE-LATENCY-004: 收款硬件网络延迟抖动告警',
      metadata: { sn: 'PJL-SPK-SZ-9921', avgLatencyMs: 2950 },
    });
    showToast('已模拟生成1条硬件网络异常状况！已加入异常排查流水。');
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['日志ID', 'TraceID', '时间', '操作账号', '账号角色', '类型', '级别', '业务模块', '动作', '详细说明', 'IP地址', '终端设备', '状态', '风险分值', '触发规则'];
    const rows = filteredLogs.map(l => [
      l.id,
      l.traceId,
      l.timestamp,
      l.accountName,
      l.accountRole,
      l.logType === 'OPERATION' ? '操作日志' : l.logType === 'INTERCEPT' ? '风控拦截' : '异常状况',
      l.level,
      l.module,
      `"${l.action.replace(/"/g, '""')}"`,
      `"${l.detail.replace(/"/g, '""')}"`,
      l.ipAddress,
      `"${l.device.replace(/"/g, '""')}"`,
      l.status,
      l.riskScore || 0,
      `"${(l.interceptRule || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `系统安全审计日志_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('系统审计日志已成功导出为CSV文件');
  };

  // Resolve Anomaly
  const handleResolveAnomaly = () => {
    if (!selectedLog) return;
    resolveAnomalyLog(selectedLog.id, resolveNote);
    setSelectedLog(prev => prev ? { ...prev, status: 'RESOLVED', detail: `${prev.detail}【处置说明: ${resolveNote || '已核实处置'}】` } : null);
    setResolveNote('');
    showToast('异常状况已成功标记为已处置闭环！');
  };

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 p-3.5 bg-slate-900 text-white text-xs font-semibold rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <ScrollText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">系统日志与安全追溯中心</h2>
              <p className="text-xs text-slate-500">
                实时追溯全系统各账号操作日志、风控拦截信息及设备/资金异常状况，构建完备数据安全审计链
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-orange-600' : ''}`} />
            <span>刷新日志</span>
          </button>

          <button
            type="button"
            onClick={handleSimulateIntercept}
            className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="模拟产生1笔风控越权拦截事件"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            <span>模拟风控拦截</span>
          </button>

          <button
            type="button"
            onClick={handleSimulateAnomaly}
            className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="模拟产生1笔硬件/网络异常状况"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>模拟异常状况</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出审计日志</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => setSelectedType('OPERATION')}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            selectedType === 'OPERATION'
              ? 'border-blue-500 ring-2 ring-blue-100 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-700">账号操作日志</span>
            <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900">{operationCount}</span>
            <span className="text-[11px] text-blue-600 font-semibold">记录在案</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">追溯商户签约、分润配置、资金提现等</p>
        </div>

        <div
          onClick={() => setSelectedType('INTERCEPT')}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            selectedType === 'INTERCEPT'
              ? 'border-red-500 ring-2 ring-red-100 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-red-700">风控拦截信息</span>
            <div className="w-6 h-6 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-red-600">{interceptCount}</span>
            <span className="text-[11px] text-red-600 font-semibold">100% 阻断</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">异地越权、比例超限、超频套现防护</p>
        </div>

        <div
          onClick={() => setSelectedType('ANOMALY')}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            selectedType === 'ANOMALY'
              ? 'border-amber-500 ring-2 ring-amber-100 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-amber-800">异常状况预警</span>
            <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-amber-700">{anomalyCount}</span>
            {pendingAnomalyCount > 0 && (
              <span className="text-[11px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded">
                {pendingAnomalyCount}起待排查
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">硬件心跳离线、网络抖动、退款激增</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold text-slate-700">审计防护状态</span>
            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-600">正常运作</span>
            <span className="text-[11px] text-emerald-700 font-semibold">全账号覆盖</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">银盛直连通道白名单与操作双因校验生效中</p>
        </div>
      </div>

      {/* Filter and Query Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
        {/* Quick Type Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSelectedType('ALL')}
              className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-colors ${
                selectedType === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              全部系统日志 ({systemLogs.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('OPERATION')}
              className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-colors flex items-center gap-1 ${
                selectedType === 'OPERATION' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>账号操作日志</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded-full font-bold">
                {operationCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('INTERCEPT')}
              className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-colors flex items-center gap-1 ${
                selectedType === 'INTERCEPT' ? 'bg-white text-red-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>风控拦截信息</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-red-100 text-red-800 rounded-full font-bold">
                {interceptCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('ANOMALY')}
              className={`px-3 py-1.5 text-xs rounded-md font-semibold transition-colors flex items-center gap-1 ${
                selectedType === 'ANOMALY' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>异常状况追溯</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded-full font-bold">
                {anomalyCount}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">快捷时间：</span>
            {(['ALL', 'TODAY', '3DAYS'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setDateRange(t)}
                className={`px-2.5 py-1 rounded text-xs font-semibold ${
                  dateRange === t ? 'bg-orange-100 text-orange-800' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t === 'ALL' ? '全部' : t === 'TODAY' ? '今日' : '近3天'}
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Condition Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          {/* Search Box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索账号名、账号ID、动作、TraceID、IP..."
              className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Account Filter */}
          <div>
            <select
              value={selectedAccountId}
              onChange={e => setSelectedAccountId(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">全部操作账号 ({accounts.length}+)</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.levelName})
                </option>
              ))}
            </select>
          </div>

          {/* Module Filter */}
          <div>
            <select
              value={selectedModule}
              onChange={e => setSelectedModule(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">全部业务模块</option>
              {modulesList.map(mod => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value as any)}
              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">全部处置状态</option>
              <option value="SUCCESS">执行成功 (SUCCESS)</option>
              <option value="BLOCKED">风控已阻断 (BLOCKED)</option>
              <option value="FLAGGED">异常待处置 (FLAGGED)</option>
              <option value="RESOLVED">异常已解除 (RESOLVED)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Log Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-slate-800">日志追溯明细流水</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
              共 {filteredLogs.length} 条记录
            </span>
          </div>
          <span className="text-[11px] text-slate-400">点击任意单条记录可展开完整追踪画像与审计载荷</span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <ScrollText className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-xs font-semibold">未检索到匹配的系统日志记录</p>
            <p className="text-[11px]">请调整搜索关键词或重置筛选条件</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">时间 / Trace ID</th>
                  <th className="py-3 px-3">操作账号 / 角色</th>
                  <th className="py-3 px-3">日志类型</th>
                  <th className="py-3 px-3">业务模块 / 具体动作</th>
                  <th className="py-3 px-3">追溯详情说明</th>
                  <th className="py-3 px-3">IP地址 / 客户端终端</th>
                  <th className="py-3 px-3">状态</th>
                  <th className="py-3 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredLogs.map(log => {
                  const isIntercept = log.logType === 'INTERCEPT';
                  const isAnomaly = log.logType === 'ANOMALY';
                  const isFlagged = log.status === 'FLAGGED';

                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                        isIntercept ? 'bg-red-50/20' : isAnomaly && isFlagged ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      {/* Time & Trace */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 whitespace-nowrap">{log.timestamp}</div>
                        <div className="text-[10px] font-mono text-slate-400">{log.traceId}</div>
                      </td>

                      {/* Account & Role */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{log.accountName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded font-medium">
                            {log.accountRole}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">{log.accountId}</span>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {log.logType === 'OPERATION' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            操作日志
                          </span>
                        ) : log.logType === 'INTERCEPT' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 flex items-center gap-1 w-fit">
                            <ShieldAlert className="w-3 h-3 text-red-600" />
                            <span>风控拦截</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            <span>异常状况</span>
                          </span>
                        )}
                      </td>

                      {/* Module & Action */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{log.action}</div>
                        <div className="text-[11px] text-slate-500">{log.module}</div>
                      </td>

                      {/* Detail */}
                      <td className="py-3 px-3 max-w-xs sm:max-w-md">
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{log.detail}</p>
                        {log.interceptRule && (
                          <div className="text-[10px] text-red-600 font-medium mt-0.5 flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{log.interceptRule}</span>
                          </div>
                        )}
                      </td>

                      {/* IP & Device */}
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        <div className="text-[11px] font-mono text-slate-700">{log.ipAddress}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{log.device}</div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {log.status === 'SUCCESS' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                            已执行
                          </span>
                        ) : log.status === 'BLOCKED' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800">
                            已阻断
                          </span>
                        ) : log.status === 'FLAGGED' ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                            待处置
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                            已解除
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            setSelectedLog(log);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>审计画像</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                    selectedLog.logType === 'INTERCEPT'
                      ? 'bg-red-100 text-red-600'
                      : selectedLog.logType === 'ANOMALY'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-blue-100 text-blue-600'
                  }`}
                >
                  {selectedLog.logType === 'INTERCEPT' ? (
                    <ShieldAlert className="w-5 h-5" />
                  ) : selectedLog.logType === 'ANOMALY' ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <ScrollText className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    {selectedLog.action} (日志详情)
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                    <span className="font-mono">TraceID: {selectedLog.traceId}</span>
                    <span>•</span>
                    <span>{selectedLog.timestamp}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-xs text-slate-700 max-h-[75vh] overflow-y-auto">
              {/* Status Banner */}
              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                  selectedLog.status === 'BLOCKED'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : selectedLog.status === 'FLAGGED'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {selectedLog.status === 'BLOCKED' ? (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  ) : selectedLog.status === 'FLAGGED' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  <div>
                    <span className="font-bold text-xs">
                      {selectedLog.status === 'BLOCKED'
                        ? '风控规则触发，请求已被硬性阻断'
                        : selectedLog.status === 'FLAGGED'
                        ? '监测到系统/设备异常，等待运维排查处置'
                        : '操作执行合规成功，已记入防篡改日志'}
                    </span>
                    <p className="text-[11px] opacity-80 mt-0.5">
                      {selectedLog.interceptRule || '通过平台安全准入与银盛通道风控规则检查'}
                    </p>
                  </div>
                </div>

                {selectedLog.riskScore !== undefined && (
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-slate-500 font-medium">风险评估分值</div>
                    <div
                      className={`text-lg font-black font-mono ${
                        selectedLog.riskScore > 70
                          ? 'text-red-600'
                          : selectedLog.riskScore > 30
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {selectedLog.riskScore} / 100
                    </div>
                  </div>
                )}
              </div>

              {/* Identity & Scope Info */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-600" />
                  <span>主体身份与追溯账号</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-400 block">操作账号名</span>
                    <span className="font-bold text-slate-900">{selectedLog.accountName}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">账号角色 / 级别</span>
                    <span className="font-semibold text-slate-800">{selectedLog.accountRole}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">系统账号ID</span>
                    <span className="font-mono text-slate-600">{selectedLog.accountId}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">网络IP地址</span>
                    <span className="font-mono text-slate-800">{selectedLog.ipAddress}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[11px] text-slate-400 block">终端设备 / 浏览器环境</span>
                    <span className="font-mono text-slate-600 text-[11px] truncate block">{selectedLog.device}</span>
                  </div>
                </div>
              </div>

              {/* Detail Content */}
              <div className="space-y-2">
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-slate-600" />
                  <span>追溯事件详细描述</span>
                </div>
                <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 text-slate-700 leading-relaxed text-xs">
                  {selectedLog.detail}
                </div>
              </div>

              {/* Metadata Payload */}
              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div className="space-y-2">
                  <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-slate-600" />
                    <span>审计载荷参数 (Payload)</span>
                  </div>
                  <pre className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}

              {/* Anomaly Resolution Action */}
              {selectedLog.logType === 'ANOMALY' && selectedLog.status === 'FLAGGED' && (
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2.5">
                  <div className="font-bold text-amber-900 text-xs flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>人工处置异常状况</span>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    若已通过电话核实或实地运维排查解决，可填写处置说明并将该异常标记为已解除：
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={resolveNote}
                      onChange={e => setResolveNote(e.target.value)}
                      placeholder="输入处置说明（例如：已重启门店WiFi与音箱，心跳恢复正常）"
                      className="flex-1 px-3 py-1.5 bg-white border border-amber-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="button"
                      onClick={handleResolveAnomaly}
                      className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shrink-0 shadow-xs"
                    >
                      标记已处置
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">
                PJL-SECURITY-AUDIT-V2.5 • 保障数据不可篡改
              </span>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
