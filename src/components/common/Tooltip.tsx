import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle } from 'lucide-react';

export const TOOLTIP_TEXTS = {
  // 首页 - 数据概览中心
  BALANCE: '代理商综合账户可提现金额+拼就乐账户可提现金额',
  MONTH_GMV: '旗下所有门店成交订单的总金额',
  STORES_DEVICES: '旗下入驻成功的所有门店和硬件数量',
  SUB_AGENTS: '旗下拥有的代理商数量',

  // 平台收入与净存入
  PLATFORM_GROSS_REVENUE: '订单总额-门店应结货款-平台代垫成本收回=平台毛收入',
  PLATFORM_NET_DEPOSIT: '订单总额-门店应结货款-平台代垫成本收回-代理分账=平台实际净存入',

  // 结算中心 - 今日与昨日分润收益
  TODAY_INCOME: '统计今日辖下入驻门店产生的订单分润总额。当日数据仅供实时参考，实际分润将按 T+1 规则结算入账（遇节假日顺延）。',
  YESTERDAY_INCOME: '昨日全天（00:00~24:00）旗下所有门店产生的到店、外卖及收银分润汇总收益，已全量完成银盛对账清算并结转入账',

  // 收益提现 - 综合账户说明
  SYNTHETIC_ACCOUNT: '综合账户走银盛通道，每笔提现银盛（第三方支付公司）收取1元服务费，比如：申请提现100元，银盛收取1元手续费，实际到账99元',
} as const;

interface TooltipProps {
  content: string;
  children?: React.ReactNode;
  position?: 'top' | 'bottom';
  className?: string;
  iconClassName?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position,
  className = '',
  iconClassName = 'w-3.5 h-3.5 text-gray-400 hover:text-gray-600 transition-colors',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    arrowLeft: number;
    isBelow: boolean;
    isInsidePhone: boolean;
  }>({ top: 0, left: 0, arrowLeft: 0, isBelow: false, isInsidePhone: false });

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const phoneScreen = triggerRef.current.closest('.mobile-phone-screen');
    const phoneRect = phoneScreen ? phoneScreen.getBoundingClientRect() : null;
    const tooltipEl = tooltipRef.current;
    const tooltipWidth = tooltipEl ? tooltipEl.offsetWidth : (phoneRect ? 260 : 280);
    const tooltipHeight = tooltipEl ? tooltipEl.offsetHeight : 38;

    // Bounds (either phone screen bounds or window viewport bounds)
    const boundTop = phoneRect ? phoneRect.top + 42 : 62;
    const boundBottom = phoneRect ? phoneRect.bottom - 20 : window.innerHeight - 16;
    const boundLeft = phoneRect ? phoneRect.left + 10 : 12;
    const boundRight = phoneRect ? phoneRect.right - 10 : window.innerWidth - 12;

    const spaceAbove = rect.top - boundTop;
    const spaceBelow = boundBottom - rect.bottom;

    // Decide whether to show below or above
    let isBelow = false;
    if (position === 'bottom') {
      isBelow = true;
    } else if (position === 'top') {
      isBelow = spaceAbove < tooltipHeight + 12 && spaceBelow > spaceAbove;
    } else {
      isBelow = spaceAbove < tooltipHeight + 14;
    }

    // Calculate Y coordinate
    let top = isBelow ? rect.bottom + 8 : rect.top - tooltipHeight - 8;

    // Viewport vertical clamping to guarantee visibility
    const minTop = boundTop + 4;
    const maxTop = Math.max(minTop, boundBottom - tooltipHeight);
    top = Math.max(minTop, Math.min(top, maxTop));

    // Calculate X and clamp to bounds
    const iconCenterX = rect.left + rect.width / 2;
    const rawLeft = iconCenterX - tooltipWidth / 2;
    const maxLeft = Math.max(boundLeft, boundRight - tooltipWidth);
    const clampedLeft = Math.max(boundLeft, Math.min(rawLeft, maxLeft));

    // Arrow relative to tooltip container
    const arrowLeft = Math.max(14, Math.min(iconCenterX - clampedLeft, tooltipWidth - 14));

    setCoords({
      top,
      left: clampedLeft,
      arrowLeft,
      isBelow,
      isInsidePhone: Boolean(phoneRect),
    });
  };

  useEffect(() => {
    if (isVisible) {
      calculatePosition();
      const handleScrollOrResize = () => {
        calculatePosition();
      };
      window.addEventListener('scroll', handleScrollOrResize, true);
      window.addEventListener('resize', handleScrollOrResize);
      return () => {
        window.removeEventListener('scroll', handleScrollOrResize, true);
        window.removeEventListener('resize', handleScrollOrResize);
      };
    }
  }, [isVisible]);

  useLayoutEffect(() => {
    if (isVisible) {
      calculatePosition();
    }
  }, [isVisible, content]);

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {children}
      {/* 仅在鼠标移动到“圆圈+问号”的地方才有悬停提示 */}
      <span
        ref={triggerRef}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onClick={(e) => {
          e.stopPropagation();
          setIsVisible((prev) => !prev);
        }}
        className="inline-flex items-center justify-center cursor-help shrink-0 p-0.5 rounded-full hover:bg-gray-100 transition-colors"
      >
        <HelpCircle className={iconClassName} />
      </span>

      {/* 使用 React Portal 挂载到 body，彻底杜绝 overflow 遮挡与边界裁剪 */}
      {isVisible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              zIndex: 999999,
            }}
            className={`pointer-events-none px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200/90 rounded-lg shadow-xl whitespace-normal leading-relaxed animate-in fade-in duration-150 select-none ${
              coords.isInsidePhone
                ? 'max-w-[330px] text-left text-[11px]'
                : 'max-w-[320px] sm:max-w-[420px] text-left sm:text-center'
            }`}
          >
            {content}
            {/* 白底小箭头与灰色边框，指示圆圈问号图标 */}
            <span
              style={{ left: `${coords.arrowLeft}px` }}
              className={`absolute -translate-x-1/2 w-2 h-2 bg-white rotate-45 ${
                coords.isBelow
                  ? '-top-1 border-t border-l border-gray-200/90'
                  : '-bottom-1 border-b border-r border-gray-200/90'
              }`}
            />
          </div>,
          document.body
        )}
    </span>
  );
};
