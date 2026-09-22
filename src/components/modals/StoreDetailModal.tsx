import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant } from '../../types';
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
  ShieldCheck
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
  const isMobile = viewMode === 'MOBILE';
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  if (!isOpen || !store) return null;

  const bSplits = store.businessSplitRules || {
    dineIn: { settlementType: 'GUARANTEED', calcMode: 'ORDER_FIXED', value: 1, desc: '从平台到店业务毛利池中按订单分润 1元' },
    takeaway: { settlementType: 'GUARANTEED', calcMode: 'ORDER_FIXED', value: 1, desc: '从平台外卖业务毛利池中按订单分润 1元' },
    cashier: { settlementType: 'PREMIUM_SHARE', calcMode: 'PERCENTAGE', value: 20, desc: '从收银机点单业务溢价中按比例分润 20% (扣除费率后)' },
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 flex flex-col ${
        isMobile
          ? 'max-w-[390px] w-[calc(100%-16px)] p-3.5 max-h-[82vh] text-xs'
          : 'max-w-3xl w-full p-6 max-h-[92vh]'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-base">{store.storeName}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {store.industry || store.category} · {store.isChain ? '连锁分店' : '独立单店'}
                </span>
                {store.status === 'pending_deletion' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
                    待平台解绑审批
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                {store.region} · {store.address}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 bg-orange-50/50 p-3 sm:p-3.5 rounded-2xl border border-orange-100">
            <div>
              <span className="text-[10px] sm:text-[11px] text-gray-500">预估月交易额</span>
              <div className="text-sm sm:text-base font-black text-gray-900 font-mono mt-0.5">
                ¥{store.monthlyGMV.toLocaleString()}
              </div>
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] text-gray-500">日均出单量</span>
              <div className="text-sm sm:text-base font-black text-orange-600 font-mono mt-0.5">
                {store.dailyAverageOrders} 单
              </div>
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] text-gray-500">智能桌牌音箱</span>
              <div className="text-sm sm:text-base font-black text-blue-600 font-mono mt-0.5">
                {store.deviceCount} 套
              </div>
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] text-gray-500">技术服务扣点</span>
              <div className="text-sm sm:text-base font-black text-emerald-600 font-mono mt-0.5">
                {(store.commissionRate * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* 3 Business Line Split Rules & Beneficiaries */}
          <div className="p-4 bg-white rounded-2xl border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                  <Percent className="w-4 h-4 text-orange-600" />
                  <span>商户收益分润方与三大业务分账规则</span>
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  只有商户门店享有独立分润设置 · 支持多层级代理作为分润方
                </p>
              </div>
              {onOpenSplitConfig && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSplitConfig(store);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>配置分润方</span>
                </button>
              )}
            </div>

            {store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? (
              <div className="space-y-2.5 pt-1">
                {store.splitBeneficiaries.map((b, idx) => (
                  <div key={b.id} className="p-3 bg-slate-50/80 rounded-xl border border-gray-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-orange-600 text-white text-[10px] font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <strong className="text-xs text-gray-900">{b.accountName}</strong>
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-[10px] font-bold rounded-full border border-orange-200">
                          {b.roleName}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono">ID: {b.accountId}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 text-[11px]">
                      <div className="p-2 bg-white rounded-lg border border-orange-100">
                        <span className="text-gray-400 block text-[10px]">1. 到店业务 ({b.dineIn.calcMode === 'ORDER_FIXED' ? '按订单' : b.dineIn.calcMode === 'PORTION_FIXED' ? '按份数' : '按比例'})</span>
                        <strong className="text-orange-700">
                          {b.dineIn.calcMode === 'PERCENTAGE' ? `${b.dineIn.value}%` : `¥${b.dineIn.value} /${b.dineIn.calcMode === 'ORDER_FIXED' ? '单' : '份'}`}
                        </strong>
                      </div>
                      <div className="p-2 bg-white rounded-lg border border-amber-100">
                        <span className="text-gray-400 block text-[10px]">2. 外卖业务 ({b.takeaway.calcMode === 'ORDER_FIXED' ? '按订单' : b.takeaway.calcMode === 'PORTION_FIXED' ? '按份数' : '按比例'})</span>
                        <strong className="text-amber-700">
                          {b.takeaway.calcMode === 'PERCENTAGE' ? `${b.takeaway.value}%` : `¥${b.takeaway.value} /${b.takeaway.calcMode === 'ORDER_FIXED' ? '单' : '份'}`}
                        </strong>
                      </div>
                      <div className="p-2 bg-white rounded-lg border border-blue-100">
                        <span className="text-gray-400 block text-[10px]">3. 收银机 (仅按比例)</span>
                        <strong className="text-blue-700">
                          {b.cashier.value}% 溢价
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {/* 1. 到店业务 */}
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-gray-900 text-xs flex items-center gap-1">
                    <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                    <span>1. 到店业务</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                    保底价结算
                  </span>
                </div>
                <div className="text-sm font-black text-emerald-700 font-mono">
                  {bSplits.dineIn.calcMode === 'ORDER_FIXED' ? `¥${bSplits.dineIn.value} /单` : `${bSplits.dineIn.value}%`}
                </div>
                <p className="text-[10px] text-gray-500">{bSplits.dineIn.desc}</p>
              </div>

              {/* 2. 外卖业务 */}
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-gray-900 text-xs flex items-center gap-1">
                    <Bike className="w-3.5 h-3.5 text-emerald-600" />
                    <span>2. 外卖业务</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                    保底价结算
                  </span>
                </div>
                <div className="text-sm font-black text-emerald-700 font-mono">
                  {bSplits.takeaway.calcMode === 'PORTION_FIXED' ? `¥${bSplits.takeaway.value} /份` : bSplits.takeaway.calcMode === 'ORDER_FIXED' ? `¥${bSplits.takeaway.value} /单` : `${bSplits.takeaway.value}%`}
                </div>
                <p className="text-[10px] text-gray-500">{bSplits.takeaway.desc}</p>
              </div>

              {/* 3. 收银机业务 */}
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-gray-900 text-xs flex items-center gap-1">
                    <Monitor className="w-3.5 h-3.5 text-blue-600" />
                    <span>3. 收银机业务</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">
                    扣点溢价分润
                  </span>
                </div>
                <div className="text-sm font-black text-blue-700 font-mono">
                  {bSplits.cashier.calcMode === 'PERCENTAGE' ? `${bSplits.cashier.value}%` : `¥${bSplits.cashier.value} /单`}
                </div>
                <p className="text-[10px] text-gray-500">{bSplits.cashier.desc}</p>
              </div>
            </div>
            )}
          </div>

          {/* Qualification Photos / Certificates */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2.5">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              商户营业执照与现场照片资质
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
              {store.licenseImageUrl && (
                <div className="space-y-1 text-center">
                  <img
                    src={store.licenseImageUrl}
                    alt="营业执照"
                    onClick={() => setPreviewImage(store.licenseImageUrl!)}
                    className="h-16 sm:h-20 w-full object-cover rounded-lg border border-gray-300 cursor-pointer hover:opacity-90"
                  />
                  <span className="text-[10px] text-gray-600 font-semibold block">营业执照</span>
                </div>
              )}

              {store.storeFrontImageUrl && (
                <div className="space-y-1 text-center">
                  <img
                    src={store.storeFrontImageUrl}
                    alt="门头照片"
                    onClick={() => setPreviewImage(store.storeFrontImageUrl!)}
                    className="h-16 sm:h-20 w-full object-cover rounded-lg border border-gray-300 cursor-pointer hover:opacity-90"
                  />
                  <span className="text-[10px] text-gray-600 font-semibold block">门头全景</span>
                </div>
              )}

              {store.indoorImageUrl && (
                <div className="space-y-1 text-center">
                  <img
                    src={store.indoorImageUrl}
                    alt="店内环境"
                    onClick={() => setPreviewImage(store.indoorImageUrl!)}
                    className="h-16 sm:h-20 w-full object-cover rounded-lg border border-gray-300 cursor-pointer hover:opacity-90"
                  />
                  <span className="text-[10px] text-gray-600 font-semibold block">店内环境</span>
                </div>
              )}

              {store.cashierImageUrl && (
                <div className="space-y-1 text-center">
                  <img
                    src={store.cashierImageUrl}
                    alt="收银台"
                    onClick={() => setPreviewImage(store.cashierImageUrl!)}
                    className="h-16 sm:h-20 w-full object-cover rounded-lg border border-gray-300 cursor-pointer hover:opacity-90"
                  />
                  <span className="text-[10px] text-gray-600 font-semibold block">收银台与台卡</span>
                </div>
              )}
            </div>
          </div>

          {/* Multi-tier agent binding chain */}
          <div className="p-3 sm:p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-orange-600" />
              渠道归属及代理商链路
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-400 block">一级城市代理</span>
                <span className="font-bold text-gray-900 text-xs block mt-0.5">
                  {store.level1AgentName}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-400 block">二级区域服务商</span>
                <span className="font-bold text-gray-900 text-xs block mt-0.5">
                  {store.level2AgentName || '(直辖无二级)'}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                <span className="text-[10px] text-gray-400 block">招商代理/合作伙伴</span>
                <span className="font-bold text-gray-900 text-xs block mt-0.5">
                  {store.partnerName || '(无招商BD)'}
                </span>
              </div>
            </div>
          </div>

          {/* Hardware & Settlement Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                <Speaker className="w-4 h-4 text-blue-600" />
                硬件设备配置
              </h4>
              <div className="space-y-1 text-[11px] text-gray-600">
                <div className="flex justify-between">
                  <span>主控音箱SN号:</span>
                  <span className="font-mono font-bold text-gray-900">{store.speakerSn}</span>
                </div>
                <div className="flex justify-between">
                  <span>桌牌音箱发放:</span>
                  <span className="font-bold text-orange-600">{store.deviceCount} 套</span>
                </div>
                <div className="flex justify-between">
                  <span>扫码点餐台卡:</span>
                  <span>{store.qrCodeStands} 张</span>
                </div>
                <div className="flex justify-between">
                  <span>云打印机:</span>
                  <span>{store.printerCount} 台</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-purple-600" />
                资质与打款结算
              </h4>
              <div className="space-y-1 text-[11px] text-gray-600">
                <div className="flex justify-between">
                  <span>统一信用代码:</span>
                  <span className="font-mono text-gray-800">{store.licenseNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>结算通道:</span>
                  <span className="font-bold text-gray-900">{store.settlementType}</span>
                </div>
                <div className="flex justify-between">
                  <span>结算账号:</span>
                  <span className="font-mono text-gray-800">{store.settlementAccount}</span>
                </div>
                <div className="flex justify-between">
                  <span>店长联系:</span>
                  <span>{store.contactName} ({store.phone})</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-3 mt-2 border-t border-gray-100">
          <div>
            {onOpenDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDelete(store);
                }}
                className="px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                解绑/注销门店 (需平台审批)
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
          >
            关闭详情
          </button>
        </div>

        {/* Image Preview Modal */}
        {previewImage && (
          <div
            className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setPreviewImage(null)}
          >
            <div className="relative max-w-2xl max-h-[85vh]">
              <img
                src={previewImage}
                alt="预览"
                className="max-w-full max-h-[85vh] object-contain rounded-xl"
              />
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 bg-black/60 text-white p-2 rounded-full hover:bg-black"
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
