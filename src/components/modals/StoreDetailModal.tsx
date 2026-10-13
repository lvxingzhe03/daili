import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant } from '../../types';
import { formatStoreId } from '../../utils/permissionUtils';
import {
  X,
  Store,
  Speaker,
  MapPin,
  Building2,
  Percent,
  CheckCircle2,
  Layers,
  CreditCard,
  Calendar,
  Phone,
  User,
  Sliders,
  DollarSign,
  Utensils,
  Bike,
  Monitor,
  Image as ImageIcon,
  ShieldCheck,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface StoreDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreMerchant | null;
  onOpenSplitConfig?: (store: StoreMerchant) => void;
  onOpenDelete?: (store: StoreMerchant) => void;
}

export const StoreDetailModal: React.FC<StoreDetailModalProps> = ({
  isOpen,
  onClose,
  store,
  onOpenSplitConfig,
  onOpenDelete
}) => {
  const { viewMode } = useApp();
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileDevice = viewMode === 'MOBILE' || windowWidth < 768;
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  if (!isOpen || !store) return null;

  const bSplits = store.businessSplitRules || {
    dineIn: { settlementType: 'GUARANTEED', calcMode: 'ORDER_FIXED', value: 1, desc: '从平台到店业务毛利池中按订单分润 1元' },
    takeaway: { settlementType: 'GUARANTEED', calcMode: 'ORDER_FIXED', value: 1, desc: '从平台外卖业务毛利池中按订单分润 1元' },
    cashier: { settlementType: 'PREMIUM_SHARE', calcMode: 'PERCENTAGE', value: 20, desc: '从收银机点单业务溢价中按比例分润 20% (扣除费率后)' },
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div
        className={`bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 relative flex flex-col overflow-hidden text-gray-800 transition-all ${
          isMobileDevice
            ? 'w-full max-w-[430px] max-h-[92vh] text-xs'
            : 'w-full max-w-3xl max-h-[92vh] text-xs'
        }`}
      >
        {/* Pinned Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0 shadow-xs">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate max-w-[190px] sm:max-w-xs whitespace-nowrap">
                  {store.storeName}
                </h3>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0 whitespace-nowrap">
                  {formatStoreId(store.id)}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 whitespace-nowrap">
                  {store.industry || store.category} · {store.isChain ? '连锁' : '单店'}
                </span>
                {(() => {
                  const getStatus = (s: string) => {
                    if (s === '营业中' || s === '待开业' || s === '暂停营业' || s === '店铺关闭') return s;
                    if (s === 'pending_audit') return '待开业';
                    if (s === 'suspended') return '暂停营业';
                    if (s === 'pending_deletion') return '店铺关闭';
                    return '营业中';
                  };
                  const status = getStatus(store.status);
                  const colorMap: Record<string, string> = {
                    '营业中': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    '待开业': 'bg-blue-50 text-blue-700 border-blue-200',
                    '暂停营业': 'bg-amber-50 text-amber-700 border-amber-200',
                    '店铺关闭': 'bg-gray-100 text-gray-600 border-gray-300',
                  };
                  return (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap ${colorMap[status]}`}>
                      {status}
                    </span>
                  );
                })()}
              </div>
              <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5 truncate whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="truncate">{store.region} · {store.address}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-3.5 sm:space-y-4 pr-2">
          {/* 1. Key Metrics 4-Grid (Completely Horizontal labels and values) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 bg-gradient-to-br from-orange-50/70 to-amber-50/40 p-3 sm:p-3.5 rounded-2xl border border-orange-100/90 shadow-2xs">
            <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-orange-100/60">
              <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">本月流水</span>
              <div className="text-sm sm:text-base font-black text-gray-900 font-mono mt-0.5 truncate whitespace-nowrap">
                ¥{store.monthlyGMV.toLocaleString()}
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-orange-100/60">
              <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">日均出单量</span>
              <div className="text-sm sm:text-base font-black text-orange-600 font-mono mt-0.5 truncate whitespace-nowrap">
                {store.dailyAverageOrders} 单
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-orange-100/60">
              <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">硬件设备</span>
              <div className="text-sm sm:text-base font-black text-blue-600 font-mono mt-0.5 truncate whitespace-nowrap">
                {store.deviceCount} 套
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-xs p-2.5 rounded-xl border border-orange-100/60">
              <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">技术服务扣点</span>
              <div className="text-sm sm:text-base font-black text-emerald-600 font-mono mt-0.5 truncate whitespace-nowrap">
                {(store.commissionRate * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* 2. 3 Business Line Split Rules & Beneficiaries */}
          <div className="p-3.5 sm:p-4 bg-white rounded-2xl border border-gray-200/90 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-gray-100">
              <div className="min-w-0">
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap">
                  <Percent className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>商户分润方与三大业务分账规则</span>
                </h4>
                <p className="text-[10px] sm:text-[11px] text-gray-500 mt-0.5 whitespace-nowrap">
                  支持多层级代理作为独立分润方 · 银盛支付实时分账划拨
                </p>
              </div>
              {onOpenSplitConfig && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSplitConfig(store);
                  }}
                  className="self-start sm:self-auto px-3 py-1.5 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 active:scale-95 rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>配置分润方</span>
                </button>
              )}
            </div>

            {store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? (
              <div className="space-y-2.5 pt-1">
                {store.splitBeneficiaries.map((b, idx) => (
                  <div key={b.id} className="p-3 bg-slate-50/90 rounded-xl border border-gray-200/80 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-orange-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <strong className="text-xs text-gray-900 truncate">{b.accountName}</strong>
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-[10px] font-bold rounded-full border border-orange-200 shrink-0 whitespace-nowrap">
                          {b.roleName}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">ID: {b.accountId}</span>
                    </div>

                    {/* Rates row: strictly 1 column on mobile, or 3 columns on PC */}
                    <div className={isMobileDevice ? 'grid grid-cols-1 gap-1.5 text-xs' : 'grid grid-cols-3 gap-2 text-xs'}>
                      <div className="p-2 bg-white rounded-lg border border-purple-100 flex items-center justify-between">
                        <span className="text-gray-600 whitespace-nowrap">
                          1. 到店业务 ({b.dineIn.calcMode === 'ORDER_FIXED' ? '按订单' : b.dineIn.calcMode === 'PORTION_FIXED' ? '按份数' : '按比例'})
                        </span>
                        <strong className="text-purple-700 font-bold whitespace-nowrap">
                          {b.dineIn.calcMode === 'PERCENTAGE' ? `${b.dineIn.value}%` : `¥${b.dineIn.value}/${b.dineIn.calcMode === 'ORDER_FIXED' ? '单' : '份'}`}
                          {b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' && (
                            <span className="ml-1 text-[10px] text-purple-600 font-normal">
                              (+直购{b.dineIn.directValue}%)
                            </span>
                          )}
                        </strong>
                      </div>

                      <div className="p-2 bg-white rounded-lg border border-pink-100 flex items-center justify-between">
                        <span className="text-gray-600 whitespace-nowrap">
                          2. 外卖业务 ({b.takeaway.calcMode === 'ORDER_FIXED' ? '按订单' : b.takeaway.calcMode === 'PORTION_FIXED' ? '按份数' : '按比例'})
                        </span>
                        <strong className="text-pink-700 font-bold whitespace-nowrap">
                          {b.takeaway.calcMode === 'PERCENTAGE' ? `${b.takeaway.value}%` : `¥${b.takeaway.value}/${b.takeaway.calcMode === 'ORDER_FIXED' ? '单' : '份'}`}
                          {b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' && (
                            <span className="ml-1 text-[10px] text-pink-600 font-normal">
                              (+直购{b.takeaway.directValue}%)
                            </span>
                          )}
                        </strong>
                      </div>

                      <div className="p-2 bg-white rounded-lg border border-blue-100 flex items-center justify-between">
                        <span className="text-gray-600 whitespace-nowrap">3. 收银机 (按比例)</span>
                        <strong className="text-blue-700 font-bold whitespace-nowrap">
                          {b.cashier.value}% 溢价
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={isMobileDevice ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-3 gap-2.5'}>
                {/* 1. 到店业务 */}
                <div className="p-2.5 sm:p-3 bg-purple-50/60 rounded-xl border border-purple-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-gray-900 text-xs flex items-center gap-1 whitespace-nowrap">
                      <Utensils className="w-3.5 h-3.5 text-purple-600" />
                      <span>1. 到店业务</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded whitespace-nowrap">
                      保底价结算
                    </span>
                  </div>
                  <div className="text-sm font-black text-purple-700 font-mono whitespace-nowrap">
                    {bSplits.dineIn.calcMode === 'ORDER_FIXED' ? `¥${bSplits.dineIn.value} /单` : `${bSplits.dineIn.value}%`}
                  </div>
                  <p className="text-[10px] text-gray-500 line-clamp-1">{bSplits.dineIn.desc}</p>
                </div>

                {/* 2. 外卖业务 */}
                <div className="p-2.5 sm:p-3 bg-pink-50/60 rounded-xl border border-pink-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-gray-900 text-xs flex items-center gap-1 whitespace-nowrap">
                      <Bike className="w-3.5 h-3.5 text-pink-600" />
                      <span>2. 外卖业务</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-pink-100 text-pink-800 rounded whitespace-nowrap">
                      保底价结算
                    </span>
                  </div>
                  <div className="text-sm font-black text-pink-700 font-mono whitespace-nowrap">
                    {bSplits.takeaway.calcMode === 'PORTION_FIXED' ? `¥${bSplits.takeaway.value} /份` : bSplits.takeaway.calcMode === 'ORDER_FIXED' ? `¥${bSplits.takeaway.value} /单` : `${bSplits.takeaway.value}%`}
                  </div>
                  <p className="text-[10px] text-gray-500 line-clamp-1">{bSplits.takeaway.desc}</p>
                </div>

                {/* 3. 收银机业务 */}
                <div className="p-2.5 sm:p-3 bg-blue-50/60 rounded-xl border border-blue-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-gray-900 text-xs flex items-center gap-1 whitespace-nowrap">
                      <Monitor className="w-3.5 h-3.5 text-blue-600" />
                      <span>3. 收银机业务</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded whitespace-nowrap">
                      扣点溢价分润
                    </span>
                  </div>
                  <div className="text-sm font-black text-blue-700 font-mono whitespace-nowrap">
                    {bSplits.cashier.calcMode === 'PERCENTAGE' ? `${bSplits.cashier.value}%` : `¥${bSplits.cashier.value} /单`}
                  </div>
                  <p className="text-[10px] text-gray-500 line-clamp-1">{bSplits.cashier.desc}</p>
                </div>
              </div>
            )}
          </div>

          {/* 3. Qualification Photos / Certificates */}
          <div className="p-3.5 sm:p-4 bg-gray-50 rounded-2xl border border-gray-200/90 space-y-2.5">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              商户营业执照与现场照片资质
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
              {store.licenseImageUrl && (
                <div className="space-y-1 text-center group cursor-pointer" onClick={() => setPreviewImage(store.licenseImageUrl!)}>
                  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white aspect-4/3">
                    <img
                      src={store.licenseImageUrl}
                      alt="营业执照"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-[10px] text-gray-600 font-semibold block whitespace-nowrap">营业执照</span>
                </div>
              )}

              {store.storeFrontImageUrl && (
                <div className="space-y-1 text-center group cursor-pointer" onClick={() => setPreviewImage(store.storeFrontImageUrl!)}>
                  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white aspect-4/3">
                    <img
                      src={store.storeFrontImageUrl}
                      alt="门头照片"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-[10px] text-gray-600 font-semibold block whitespace-nowrap">门头全景</span>
                </div>
              )}

              {store.indoorImageUrl && (
                <div className="space-y-1 text-center group cursor-pointer" onClick={() => setPreviewImage(store.indoorImageUrl!)}>
                  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white aspect-4/3">
                    <img
                      src={store.indoorImageUrl}
                      alt="店内环境"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-[10px] text-gray-600 font-semibold block whitespace-nowrap">店内环境</span>
                </div>
              )}

              {store.cashierImageUrl && (
                <div className="space-y-1 text-center group cursor-pointer" onClick={() => setPreviewImage(store.cashierImageUrl!)}>
                  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white aspect-4/3">
                    <img
                      src={store.cashierImageUrl}
                      alt="收银台"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-[10px] text-gray-600 font-semibold block whitespace-nowrap">收银台与台卡</span>
                </div>
              )}
            </div>
          </div>

          {/* 4. Multi-tier Agent Binding Chain */}
          <div className="p-3.5 sm:p-4 bg-gray-50 rounded-2xl border border-gray-200/90 space-y-2">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
              <Layers className="w-4 h-4 text-orange-600" />
              渠道归属及代理商链路
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
              <div className="bg-white p-2.5 rounded-xl border border-gray-200 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 whitespace-nowrap">一级城市代理商:</span>
                <span className="font-bold text-gray-900 text-xs truncate max-w-[160px]">
                  {store.level1AgentName}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-200 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 whitespace-nowrap">二级区域代理商:</span>
                <span className="font-bold text-gray-900 text-xs truncate max-w-[160px]">
                  {store.level2AgentName || '(直辖无二级)'}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-200 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 whitespace-nowrap">普通代理/创业者:</span>
                <span className="font-bold text-gray-900 text-xs truncate max-w-[160px]">
                  {store.partnerName || '(无招商BD)'}
                </span>
              </div>
            </div>
          </div>

          {/* 5. Hardware & Settlement Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <div className="p-3 sm:p-3.5 bg-gray-50 rounded-2xl border border-gray-200/90 space-y-2">
              <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
                <Speaker className="w-4 h-4 text-blue-600" />
                硬件设备配置
              </h4>
              <div className="space-y-1.5 text-[11px] text-gray-600">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">主控音箱SN号:</span>
                  <span className="font-mono font-bold text-gray-900 whitespace-nowrap">{store.speakerSn}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">桌牌音箱发放:</span>
                  <span className="font-bold text-orange-600 whitespace-nowrap">{store.deviceCount} 套</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">扫码点餐台卡:</span>
                  <span className="font-medium text-gray-800 whitespace-nowrap">{store.qrCodeStands} 张</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">云打印机:</span>
                  <span className="font-medium text-gray-800 whitespace-nowrap">{store.printerCount} 台</span>
                </div>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 bg-gray-50 rounded-2xl border border-gray-200/90 space-y-2">
              <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
                <CreditCard className="w-4 h-4 text-purple-600" />
                资质与打款结算
              </h4>
              <div className="space-y-1.5 text-[11px] text-gray-600">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">统一信用代码:</span>
                  <span className="font-mono text-gray-800 text-[10px] truncate max-w-[150px] whitespace-nowrap">{store.licenseNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">结算通道:</span>
                  <span className="font-bold text-gray-900 whitespace-nowrap">{store.settlementType}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">结算账号:</span>
                  <span className="font-mono text-gray-800 break-all text-[10px]">{store.settlementAccount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 whitespace-nowrap">店长联系:</span>
                  <span className="font-medium text-gray-800 whitespace-nowrap">{store.contactName} ({store.phone})</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Footer Actions */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-gray-100 bg-white flex items-center justify-between gap-2 shrink-0">
          <div>
            {onOpenDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDelete(store);
                }}
                className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                解绑门店
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onOpenSplitConfig && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSplitConfig(store);
                }}
                className="px-3.5 py-2 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
              >
                分润设置
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              关闭
            </button>
          </div>
        </div>

        {/* Image Preview Modal */}
        {previewImage && (
          <div
            className="fixed inset-0 z-60 bg-black/85 flex items-center justify-center p-4 animate-in fade-in"
            onClick={() => setPreviewImage(null)}
          >
            <div className="relative max-w-xl max-h-[85vh] w-full" onClick={e => e.stopPropagation()}>
              <img
                src={previewImage}
                alt="资质照片预览"
                className="max-w-full max-h-[80vh] mx-auto object-contain rounded-2xl shadow-2xl border border-white/20"
              />
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-2 rounded-full cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
