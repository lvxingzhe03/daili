import React from 'react';

interface PinjiuleLogoProps {
  className?: string;
}

export const PinjiuleLogo: React.FC<PinjiuleLogoProps> = ({ className = 'w-full h-full' }) => {
  return (
    <svg
      viewBox="0 0 600 600"
      className={`${className} select-none`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Vibrant Brand Red Gradient matching official Pinjiule theme */}
        <linearGradient id="pjlRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff4738" />
          <stop offset="50%" stopColor="#ee3124" />
          <stop offset="100%" stopColor="#d61f13" />
        </linearGradient>
      </defs>

      {/* Red Rounded Square Background (Squircle) */}
      <rect width="600" height="600" rx="136" ry="136" fill="url(#pjlRedGrad)" />

      {/* 3 Bold White Characters: 黑体 "拼就乐" (Crisp, High-Clarity, Centered) */}
      <text
        x="300"
        y="358"
        fill="#ffffff"
        fontFamily="SimHei, 'PingFang SC', 'Heiti SC', 'Microsoft YaHei', sans-serif"
        fontSize="172"
        fontWeight="900"
        letterSpacing="4"
        textAnchor="middle"
        style={{
          fontFamily: "SimHei, 'PingFang SC', 'Heiti SC', 'Microsoft YaHei', sans-serif",
          fontWeight: 900
        }}
      >
        拼就乐
      </text>
    </svg>
  );
};
