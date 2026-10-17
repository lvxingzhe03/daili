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
  TODAY_INCOME: '今日00:00起旗下入驻门店订单实时产生的到店、外卖及收银机业务分润收益总额，每笔订单银盛自动分账秒级到账',
  YESTERDAY_INCOME: '昨日全天（00:00~24:00）旗下所有门店产生的到店、外卖及收银分润汇总收益，已全量完成银盛对账清算并结转入账',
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
  }>({ top: 0, left: 0, arrowLeft: 0, isBelow: false });

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const tooltipEl = tooltipRef.current;
    const tooltipWidth = tooltipEl ? tooltipEl.offsetWidth : 280;
    const tooltipHeight = tooltipEl ? tooltipEl.offsetHeight : 38;

    // Header bar offset (TopBar is 56px sticky at top)
    const topSafeOffset = 62;
    const spaceAbove = rect.top - topSafeOffset;
    const spaceBelow = window.innerHeight - rect.bottom - 16;

    // Decide whether to show below or above
    let isBelow = false;
    if (position === 'bottom') {
      isBelow = true;
    } else if (position === 'top') {
      // If forced top but space above is cramped by TopBar/screen top, flip to below
      isBelow = spaceAbove < tooltipHeight + 12 && spaceBelow > spaceAbove;
    } else {
      // Auto mode: show below if space above is too tight or near top edge
      isBelow = spaceAbove < tooltipHeight + 14;
    }

    // Calculate Y coordinate
    let top = isBelow ? rect.bottom + 8 : rect.top - tooltipHeight - 8;

    // Viewport vertical clamping to guarantee visibility
    const minTop = topSafeOffset + 4;
    const maxTop = Math.max(minTop, window.innerHeight - tooltipHeight - 12);
    top = Math.max(minTop, Math.min(top, maxTop));

    // Calculate X and clamp to viewport
    const iconCenterX = rect.left + rect.width / 2;
    const rawLeft = iconCenterX - tooltipWidth / 2;
    const padding = 12;
    const maxLeft = Math.max(padding, window.innerWidth - tooltipWidth - padding);
    const clampedLeft = Math.max(padding, Math.min(rawLeft, maxLeft));

    // Arrow relative to tooltip container
    const arrowLeft = Math.max(14, Math.min(iconCenterX - clampedLeft, tooltipWidth - 14));

    setCoords({
      top,
      left: clampedLeft,
      arrowLeft,
      isBelow,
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
            className="pointer-events-none px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200/90 rounded-lg shadow-xl max-w-[320px] sm:max-w-[420px] whitespace-normal leading-relaxed text-left sm:text-center animate-in fade-in duration-150 select-none"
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
