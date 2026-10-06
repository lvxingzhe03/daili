import React from 'react';

interface IsometricCitySceneProps {
  className?: string;
}

export const IsometricCityScene: React.FC<IsometricCitySceneProps> = ({ className = '' }) => {
  return (
    <div className={`relative w-full aspect-[16/10.5] max-w-[760px] select-none pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 1000 620"
        className="w-full h-full drop-shadow-sm overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* ================================================================= */}
          {/* Markers: Directional Sleek Arrow Heads (箭头定义)                  */}
          {/* ================================================================= */}
          <marker
            id="roseArrow"
            viewBox="0 0 12 12"
            refX="9"
            refY="6"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M1,2 L11,6 L1,10 L3,6 Z" fill="#f43f5e" />
          </marker>

          <marker
            id="softArrowFade"
            viewBox="0 0 12 12"
            refX="9"
            refY="6"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M1,2 L11,6 L1,10 L3,6 Z" fill="#fda4af" opacity="0.6" />
          </marker>

          {/* ================================================================= */}
          {/* Pale, Muted, Soft Gradients (色彩淡化 · 雅致科技风格)             */}
          {/* ================================================================= */}

          {/* Diorama Ground Plane Gradients */}
          <linearGradient id="softGroundGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#f8fafc" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f1f5f9" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="softGroundEdgeLeft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.7" />
          </linearGradient>

          <linearGradient id="softGroundEdgeRight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.6" />
          </linearGradient>

          {/* Cloud Gradients: Soft Off-White to Pale Rose (淡雅云图标) */}
          <linearGradient id="cloudBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#fff5f5" />
            <stop offset="100%" stopColor="#fee2e2" />
          </linearGradient>

          <linearGradient id="cloudRimLight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#fecdd3" stopOpacity="0.4" />
          </linearGradient>

          <radialGradient id="cloudAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fda4af" stopOpacity="0.22" />
            <stop offset="60%" stopColor="#fecdd3" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#fee2e2" stopOpacity="0" />
          </radialGradient>

          {/* Connection Data Stream Gradients (淡雅流光线条) */}
          <linearGradient id="dataBeamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#f43f5e" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#fda4af" stopOpacity="0.8" />
          </linearGradient>

          <linearGradient id="dataTrailFade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.2" />
          </linearGradient>

          {/* Architectural Wall Surfaces (Muted Tones) */}
          <linearGradient id="wallLight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>

          <linearGradient id="wallMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>

          <linearGradient id="roofLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>

          {/* Store Warm Soft Interior Glow */}
          <linearGradient id="storeWarmSoft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#fef3c7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0.7" />
          </linearGradient>

          {/* Pastel Awning Colors (色彩淡化) */}
          <linearGradient id="awningRose" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f87171" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.75" />
          </linearGradient>

          <linearGradient id="awningPeach" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0.75" />
          </linearGradient>

          <linearGradient id="awningButter" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#facc15" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#eab308" stopOpacity="0.75" />
          </linearGradient>

          {/* Pastel Greenery Lawn */}
          <linearGradient id="lawnSoft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bbf7d0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#86efac" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="treeSoft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="60%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>

          {/* Soft Shadows & Halos */}
          <filter id="softDioramaShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="20" stdDeviation="18" floodColor="#64748b" floodOpacity="0.06" />
          </filter>

          <filter id="softCardShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0f172a" floodOpacity="0.08" />
          </filter>

          <filter id="cloudSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#fda4af" floodOpacity="0.2" />
          </filter>

          <filter id="nodeHalo" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#f43f5e" floodOpacity="0.5" />
          </filter>
        </defs>

        {/* ========================================================================= */}
        {/* 1. Base Platform & Subtle Digital Grid (淡化背景基底)                     */}
        {/* ========================================================================= */}
        <g filter="url(#softDioramaShadow)">
          {/* 3D Extrusion Edge Thickness */}
          <polygon points="70,340 500,580 500,596 70,356" fill="url(#softGroundEdgeLeft)" />
          <polygon points="500,580 930,340 930,356 500,596" fill="url(#softGroundEdgeRight)" />

          {/* Main Top Isometric Platform Surface */}
          <polygon
            points="500,90 930,340 500,580 70,340"
            fill="url(#softGroundGrad)"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />

          {/* Inner Decorative Pavement Margin */}
          <polygon
            points="500,122 885,340 500,550 115,340"
            fill="#ffffff"
            stroke="#f1f5f9"
            strokeWidth="1"
            opacity="0.8"
          />
        </g>

        {/* Soft Grid Coordinate Lines & Pedestrian Pathways */}
        <g opacity="0.45">
          <line x1="240" y1="210" x2="680" y2="460" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="6 6" />
          <line x1="760" y1="210" x2="320" y2="460" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="6 6" />
          <line x1="500" y1="125" x2="500" y2="540" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="160" y1="340" x2="840" y2="340" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
        </g>

        {/* Soft Lawn Greenery Plots (淡绿草坪) */}
        <polygon points="170,360 280,425 245,445 135,380" fill="url(#lawnSoft)" rx="6" />
        <polygon points="650,445 770,375 805,395 685,465" fill="url(#lawnSoft)" rx="6" />

        {/* ========================================================================= */}
        {/* 2. 多个箭头 (Multiple Directional Arrows Cascading from Admin Apex)       */}
        {/* ========================================================================= */}
        {/* All Arrows originate at the top apex under the Headquarters Administrator (x: 500, y: 135) */}
        <g>
          {/* Arrow 1: Admin/Cloud Apex -> Store 1 (Top-Left: 连锁茶饮店 x: 230, y: 236) */}
          <path
            d="M500,135 C380,120 290,170 230,236"
            fill="none"
            stroke="url(#dataTrailFade)"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            markerEnd="url(#softArrowFade)"
          />
          <path
            d="M500,135 C380,120 290,170 230,236"
            fill="none"
            stroke="url(#dataBeamGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            markerEnd="url(#roseArrow)"
            className="animate-dash-stream"
          />

          {/* Arrow 2: Admin/Cloud Apex -> Store 2 (Mid-Left: 特色餐饮馆 x: 190, y: 386) */}
          <path
            d="M500,135 C340,150 240,250 190,386"
            fill="none"
            stroke="url(#dataTrailFade)"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            markerEnd="url(#softArrowFade)"
          />
          <path
            d="M500,135 C340,150 240,250 190,386"
            fill="none"
            stroke="url(#dataBeamGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            markerEnd="url(#roseArrow)"
            className="animate-dash-stream"
          />

          {/* Arrow 3: Admin/Cloud Apex -> Store 3 (Center-Front: 品牌旗舰餐厅 x: 490, y: 380) */}
          <path
            d="M500,135 C515,220 500,300 490,380"
            fill="none"
            stroke="url(#dataTrailFade)"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            markerEnd="url(#softArrowFade)"
          />
          <path
            d="M500,135 C515,220 500,300 490,380"
            fill="none"
            stroke="url(#dataBeamGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            markerEnd="url(#roseArrow)"
            className="animate-dash-stream"
          />

          {/* Arrow 4: Admin/Cloud Apex -> Store 4 (Center-Right: 连锁快餐店 x: 670, y: 396) */}
          <path
            d="M500,135 C610,160 660,270 670,396"
            fill="none"
            stroke="url(#dataTrailFade)"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            markerEnd="url(#softArrowFade)"
          />
          <path
            d="M500,135 C610,160 660,270 670,396"
            fill="none"
            stroke="url(#dataBeamGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            markerEnd="url(#roseArrow)"
            className="animate-dash-stream"
          />

          {/* Arrow 5: Admin/Cloud Apex -> Store 5 (Top-Right: 精品烘焙坊 x: 790, y: 236) */}
          <path
            d="M500,135 C620,120 720,160 790,236"
            fill="none"
            stroke="url(#dataTrailFade)"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            markerEnd="url(#softArrowFade)"
          />
          <path
            d="M500,135 C620,120 720,160 790,236"
            fill="none"
            stroke="url(#dataBeamGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            markerEnd="url(#roseArrow)"
            className="animate-dash-stream"
          />

          {/* Arrow 6: Admin/Cloud Apex -> Store 6 (Front-Left: 即时配送站 x: 335, y: 456) */}
          <path
            d="M500,135 C430,210 370,330 335,456"
            fill="none"
            stroke="url(#dataTrailFade)"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            markerEnd="url(#softArrowFade)"
          />
          <path
            d="M500,135 C430,210 370,330 335,456"
            fill="none"
            stroke="url(#dataBeamGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            markerEnd="url(#roseArrow)"
            className="animate-dash-stream"
          />

          {/* Flowing Data Pulses along Arrows */}
          <circle cx="340" cy="180" r="3.5" fill="#f43f5e" filter="url(#nodeHalo)" />
          <circle cx="280" cy="285" r="3.5" fill="#f43f5e" filter="url(#nodeHalo)" />
          <circle cx="495" cy="260" r="4" fill="#f43f5e" filter="url(#nodeHalo)" />
          <circle cx="620" cy="280" r="3.5" fill="#f43f5e" filter="url(#nodeHalo)" />
          <circle cx="670" cy="180" r="3.5" fill="#f43f5e" filter="url(#nodeHalo)" />
        </g>

        {/* Floating Business Tags Along the Radiating Arrows (箭头上浮动管理标签) */}
        <g className="animate-float-1">
          <g transform="translate(305, 135)">
            <rect x="0" y="0" width="84" height="22" rx="11" fill="#ffffff" stroke="#fecdd3" strokeWidth="1" filter="url(#softCardShadow)" />
            <text x="42" y="14" fill="#e11d48" fontSize="9.5" fontWeight="bold" textAnchor="middle">
              ⚡ 规则下发 ➔
            </text>
          </g>
        </g>

        <g className="animate-float-2">
          <g transform="translate(565, 230)">
            <rect x="0" y="0" width="94" height="22" rx="11" fill="#ffffff" stroke="#fecdd3" strokeWidth="1" filter="url(#softCardShadow)" />
            <text x="47" y="14" fill="#e11d48" fontSize="9.5" fontWeight="bold" textAnchor="middle">
              ¥ 实时分账归集 ➔
            </text>
          </g>
        </g>

        <g className="animate-float-3">
          <g transform="translate(680, 150)">
            <rect x="0" y="0" width="84" height="22" rx="11" fill="#ffffff" stroke="#fecdd3" strokeWidth="1" filter="url(#softCardShadow)" />
            <text x="42" y="14" fill="#e11d48" fontSize="9.5" fontWeight="bold" textAnchor="middle">
              📊 经营同步 ➔
            </text>
          </g>
        </g>

        {/* ========================================================================= */}
        {/* 3. 各个门店 (Stores at the Destination of Each Arrow)                      */}
        {/* ========================================================================= */}

        {/* ------------------------------------------------------------------------- */}
        {/* 门店 1: 连锁茶饮店 (Upper Left: x: 190, y: 200)                           */}
        {/* ------------------------------------------------------------------------- */}
        <g transform="translate(190, 200)">
          {/* Rooftop Receiving Target Node where Arrow lands */}
          <circle cx="40" cy="38" r="7" fill="#fecdd3" opacity="0.6" className="animate-ripple" />
          <circle cx="40" cy="38" r="4" fill="#f43f5e" filter="url(#nodeHalo)" />

          {/* Store Shadow */}
          <polygon points="40,30 90,55 50,75 0,50" fill="#0f172a" opacity="0.08" />
          {/* Walls */}
          <polygon points="40,25 80,45 80,95 40,75" fill="url(#wallMid)" />
          <polygon points="40,25 0,45 0,95 40,75" fill="url(#wallLight)" />
          <polygon points="40,12 80,32 40,52 0,32" fill="url(#roofLight)" stroke="#e2e8f0" strokeWidth="0.8" />
          {/* Soft Pastel Peach Awning */}
          <polygon points="40,28 75,45 70,60 35,43" fill="url(#awningPeach)" />
          <polygon points="35,43 70,60 40,56 5,39" fill="#ffffff" />
          <polygon points="40,28 5,45 0,60 35,43" fill="url(#awningPeach)" />
          {/* Warm Illuminated Glass Counter */}
          <polygon points="8,54 34,40 34,80 8,88" fill="url(#storeWarmSoft)" />
          {/* Rooftop Boba Tea Cup Icon */}
          <g transform="translate(32, -4)">
            <line x1="8" y1="2" x2="12" y2="-6" stroke="#fb923c" strokeWidth="2" strokeLinecap="round" />
            <path d="M2,6 L4,18 C4,20 6,22 10,22 C14,22 16,20 16,18 L18,6 Z" fill="#fed7aa" stroke="#ffffff" strokeWidth="1" />
          </g>
          {/* Store Tag Pill */}
          <g transform="translate(-10, 102)">
            <rect x="0" y="0" width="100" height="20" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" filter="url(#softCardShadow)" />
            <circle cx="10" cy="10" r="3" fill="#22c55e" />
            <text x="54" y="13.5" fill="#334155" fontSize="8.5" fontWeight="bold" textAnchor="middle">
              连锁茶饮 · 订单同步
            </text>
          </g>
        </g>

        {/* ------------------------------------------------------------------------- */}
        {/* 门店 2: 特色餐饮馆 (Lower Left: x: 140, y: 350)                           */}
        {/* ------------------------------------------------------------------------- */}
        <g transform="translate(140, 350)">
          {/* Rooftop Target Node */}
          <circle cx="50" cy="38" r="7" fill="#fecdd3" opacity="0.6" className="animate-ripple" />
          <circle cx="50" cy="38" r="4" fill="#f43f5e" filter="url(#nodeHalo)" />

          {/* Ground Shadow */}
          <polygon points="50,35 105,65 55,90 0,60" fill="#0f172a" opacity="0.08" />
          {/* Traditional Soft Terracotta Roof Eaves */}
          <polygon points="50,15 100,42 50,70 0,42" fill="url(#awningRose)" stroke="#fda4af" strokeWidth="0.8" />
          <polygon points="50,22 90,44 50,66 10,44" fill="#ffffff" opacity="0.9" />
          {/* Shop Walls */}
          <polygon points="50,45 90,65 90,115 50,95" fill="url(#wallMid)" />
          <polygon points="50,45 10,65 10,115 50,95" fill="url(#wallLight)" />
          {/* Dining Warm Window */}
          <polygon points="18,74 42,62 42,102 18,110" fill="url(#storeWarmSoft)" />
          {/* Outdoor Bench & Lantern */}
          <circle cx="6" cy="70" r="4" fill="#fb7185" opacity="0.8" />
          {/* Store Tag Pill */}
          <g transform="translate(2, 122)">
            <rect x="0" y="0" width="100" height="20" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" filter="url(#softCardShadow)" />
            <circle cx="10" cy="10" r="3" fill="#22c55e" />
            <text x="54" y="13.5" fill="#334155" fontSize="8.5" fontWeight="bold" textAnchor="middle">
              特色餐饮 · 实时分润
            </text>
          </g>
        </g>

        {/* ------------------------------------------------------------------------- */}
        {/* 门店 3: 品牌旗舰餐厅 (Center-Front: x: 420, y: 340)                        */}
        {/* ------------------------------------------------------------------------- */}
        <g transform="translate(420, 340)">
          {/* Rooftop Receiving Spire Node where main Arrow lands */}
          <circle cx="70" cy="42" r="9" fill="#fecdd3" opacity="0.6" className="animate-ripple" />
          <circle cx="70" cy="42" r="4.5" fill="#f43f5e" filter="url(#nodeHalo)" />

          {/* Contact Shadow */}
          <polygon points="70,45 150,90 80,130 0,85" fill="#0f172a" opacity="0.1" />

          {/* Multi-story Flagship Structure */}
          {/* 1st Floor */}
          <polygon points="70,55 140,95 140,155 70,115" fill="url(#wallMid)" />
          <polygon points="70,55 0,95 0,155 70,115" fill="url(#wallLight)" />
          {/* 2nd Floor Setback */}
          <polygon points="70,25 130,60 130,105 70,70" fill="url(#wallMid)" />
          <polygon points="70,25 10,60 10,105 70,70" fill="url(#wallLight)" />
          <polygon points="70,8 130,42 70,76 10,42" fill="url(#roofLight)" stroke="#cbd5e1" strokeWidth="0.8" />

          {/* Soft Pastel Striped Awning */}
          <polygon points="70,72 135,108 130,124 65,88" fill="url(#awningRose)" />
          <polygon points="65,88 130,124 100,114 35,78" fill="#ffffff" />
          <polygon points="70,72 5,108 0,124 65,88" fill="url(#awningRose)" />

          {/* Panoramic Warm Storefront */}
          <polygon points="12,106 60,78 60,138 12,150" fill="url(#storeWarmSoft)" />
          <line x1="20" y1="140" x2="52" y2="88" stroke="#ffffff" strokeWidth="2" opacity="0.6" strokeLinecap="round" />

          {/* Outdoor Cafe Parasol & Dining Table */}
          <g transform="translate(-18, 110)">
            <line x1="12" y1="15" x2="12" y2="35" stroke="#64748b" strokeWidth="1.5" />
            <polygon points="12,0 26,12 12,18 -2,12" fill="url(#awningRose)" />
            <ellipse cx="12" cy="38" rx="8" ry="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.8" />
          </g>

          {/* Store Tag Pill */}
          <g transform="translate(15, 162)">
            <rect x="0" y="0" width="115" height="22" rx="11" fill="#ffffff" stroke="#fecdd3" strokeWidth="1" filter="url(#softCardShadow)" />
            <circle cx="12" cy="11" r="3.5" fill="#22c55e" />
            <text x="63" y="14.5" fill="#e11d48" fontSize="9" fontWeight="900" textAnchor="middle">
              品牌旗舰总店 · 营业中
            </text>
          </g>
        </g>

        {/* ------------------------------------------------------------------------- */}
        {/* 门店 4: 连锁快餐店 (Center-Right: x: 620, y: 350)                         */}
        {/* ------------------------------------------------------------------------- */}
        <g transform="translate(620, 350)">
          {/* Rooftop Node */}
          <circle cx="50" cy="48" r="7" fill="#fecdd3" opacity="0.6" className="animate-ripple" />
          <circle cx="50" cy="48" r="4" fill="#f43f5e" filter="url(#nodeHalo)" />

          {/* Shadow */}
          <polygon points="50,40 100,68 50,92 0,65" fill="#0f172a" opacity="0.08" />
          {/* Walls */}
          <polygon points="50,30 95,55 95,110 50,85" fill="url(#wallMid)" />
          <polygon points="50,30 5,55 5,110 50,85" fill="url(#wallLight)" />
          <polygon points="50,15 95,40 50,65 5,40" fill="url(#roofLight)" stroke="#cbd5e1" strokeWidth="0.8" />
          {/* Butter-Yellow Soft Awning */}
          <polygon points="50,38 90,58 85,72 45,52" fill="url(#awningButter)" />
          <polygon points="45,52 85,72 50,68 10,48" fill="#ffffff" />
          <polygon points="50,38 10,58 5,72 45,52" fill="url(#awningButter)" />
          {/* Warm Counter */}
          <polygon points="12,65 42,48 42,95 12,104" fill="url(#storeWarmSoft)" />
          {/* Store Tag Pill */}
          <g transform="translate(0, 120)">
            <rect x="0" y="0" width="100" height="20" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" filter="url(#softCardShadow)" />
            <circle cx="10" cy="10" r="3" fill="#22c55e" />
            <text x="54" y="13.5" fill="#334155" fontSize="8.5" fontWeight="bold" textAnchor="middle">
              连锁快餐 · 资金直达
            </text>
          </g>
        </g>

        {/* ------------------------------------------------------------------------- */}
        {/* 门店 5: 精品烘焙坊 (Upper Right: x: 740, y: 195)                          */}
        {/* ------------------------------------------------------------------------- */}
        <g transform="translate(740, 195)">
          {/* Rooftop Node */}
          <circle cx="50" cy="42" r="7" fill="#fecdd3" opacity="0.6" className="animate-ripple" />
          <circle cx="50" cy="42" r="4" fill="#f43f5e" filter="url(#nodeHalo)" />

          {/* Shadow */}
          <polygon points="50,30 95,55 50,75 5,50" fill="#0f172a" opacity="0.08" />
          {/* Walls */}
          <polygon points="50,25 90,48 90,100 50,78" fill="url(#wallMid)" />
          <polygon points="50,25 10,48 10,100 50,78" fill="url(#wallLight)" />
          <polygon points="50,10 90,32 50,55 10,32" fill="url(#roofLight)" stroke="#cbd5e1" strokeWidth="0.8" />
          {/* Soft Awning */}
          <polygon points="50,30 85,48 80,62 45,45" fill="url(#awningRose)" />
          <polygon points="45,45 80,62 50,58 15,42" fill="#ffffff" />
          <polygon points="50,30 15,48 10,62 45,45" fill="url(#awningRose)" />
          {/* Storefront Window */}
          <polygon points="16,56 42,42 42,88 16,95" fill="url(#storeWarmSoft)" />
          {/* Golden Croissant Icon on Roof */}
          <g transform="translate(42, -2)">
            <ellipse cx="8" cy="6" rx="7" ry="4" fill="#fbbf24" />
            <ellipse cx="8" cy="5" rx="4" ry="2.5" fill="#fef08a" />
          </g>
          {/* Store Tag Pill */}
          <g transform="translate(2, 110)">
            <rect x="0" y="0" width="100" height="20" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" filter="url(#softCardShadow)" />
            <circle cx="10" cy="10" r="3" fill="#22c55e" />
            <text x="54" y="13.5" fill="#334155" fontSize="8.5" fontWeight="bold" textAnchor="middle">
              烘焙工坊 · 数据互联
            </text>
          </g>
        </g>

        {/* ------------------------------------------------------------------------- */}
        {/* 门店 6: 即时配送智慧站点 (Front-Left: x: 290, y: 440)                     */}
        {/* ------------------------------------------------------------------------- */}
        <g transform="translate(290, 440)">
          {/* Delivery Hub Locker */}
          <polygon points="25,12 50,26 50,70 25,56" fill="url(#wallMid)" />
          <polygon points="25,12 0,26 0,70 25,56" fill="url(#wallLight)" />
          <polygon points="25,2 50,16 25,30 0,16" fill="url(#roofLight)" stroke="#cbd5e1" strokeWidth="0.8" />
          {/* Locker Yellow & Red Grids */}
          <rect x="5" y="30" width="15" height="8" rx="1" fill="#f59e0b" opacity="0.85" />
          <rect x="5" y="42" width="15" height="8" rx="1" fill="#ef4444" opacity="0.75" />

          {/* Mini Red Delivery Scooter Parked Alongside */}
          <g transform="translate(38, 30)">
            <ellipse cx="18" cy="20" rx="12" ry="4" fill="#0f172a" opacity="0.12" />
            {/* Wheels */}
            <circle cx="8" cy="18" r="4.5" fill="#334155" />
            <circle cx="26" cy="15" r="4.5" fill="#334155" />
            {/* Body */}
            <path d="M7,15 L16,10 L24,10 L26,12" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            {/* Rear Food Box */}
            <rect x="4" y="6" width="8" height="8" rx="1.5" fill="#f43f5e" />
          </g>

          {/* Store Tag Pill */}
          <g transform="translate(-15, 78)">
            <rect x="0" y="0" width="96" height="18" rx="9" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" filter="url(#softCardShadow)" />
            <circle cx="9" cy="9" r="2.5" fill="#22c55e" />
            <text x="51" y="12.5" fill="#334155" fontSize="8" fontWeight="bold" textAnchor="middle">
              外卖站 · 骑士接单
            </text>
          </g>
        </g>

        {/* Ambient Trees & Street Polish */}
        <g>
          <g transform="translate(145, 330)">
            <ellipse cx="8" cy="20" rx="6" ry="3" fill="#0f172a" opacity="0.1" />
            <rect x="7" y="10" width="2" height="10" fill="#78350f" />
            <circle cx="8" cy="8" r="8" fill="url(#treeSoft)" />
          </g>
          <g transform="translate(620, 320)">
            <ellipse cx="8" cy="20" rx="6" ry="3" fill="#0f172a" opacity="0.1" />
            <rect x="7" y="10" width="2" height="10" fill="#78350f" />
            <circle cx="8" cy="8" r="8" fill="url(#treeSoft)" />
          </g>
          <g transform="translate(860, 310)">
            <ellipse cx="8" cy="20" rx="6" ry="3" fill="#0f172a" opacity="0.1" />
            <rect x="7" y="10" width="2" height="10" fill="#78350f" />
            <circle cx="8" cy="8" r="8" fill="url(#treeSoft)" />
          </g>
        </g>

        {/* ========================================================================= */}
        {/* 4. 总部管理云 (Headquarters Cloud Hub Base)                                */}
        {/* ========================================================================= */}
        <g transform="translate(500, 130)">
          {/* Soft Radial Ambient Aura Behind the Cloud */}
          <circle cx="0" cy="10" r="95" fill="url(#cloudAuraGrad)" />

          {/* Continuous Concentric Radio Waves Radiating to All Stores (广播波纹) */}
          <ellipse cx="0" cy="15" rx="65" ry="32" fill="none" stroke="#fda4af" strokeWidth="1.5" opacity="0.4" className="animate-ripple" />
          <ellipse cx="0" cy="15" rx="95" ry="46" fill="none" stroke="#fecdd3" strokeWidth="1.2" opacity="0.25" className="animate-ripple" />
          <ellipse cx="0" cy="15" rx="125" ry="60" fill="none" stroke="#fee2e2" strokeWidth="1" opacity="0.15" />

          {/* 3D Volumetric Soft Cloud Silhouette (淡化雅致高质感白/淡粉云) */}
          <g filter="url(#cloudSoftGlow)">
            {/* Outer Cloud Base Form */}
            <path
              d="M-55,20 C-68,20 -78,10 -78,-3 C-78,-16 -68,-26 -55,-26 C-53,-26 -51,-25 -49,-24 C-46,-40 -32,-52 -15,-52 C-3,-52 8,-46 14,-36 C19,-42 27,-46 36,-46 C50,-46 62,-35 63,-21 C72,-19 78,-11 78,-1 C78,11 68,20 55,20 Z"
              fill="url(#cloudBodyGrad)"
              stroke="url(#cloudRimLight)"
              strokeWidth="2.5"
            />
            {/* Specular White Rim Highlight */}
            <path
              d="M-48,-24 C-45,-38 -32,-48 -15,-48 C-4,-48 6,-43 12,-34"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.9"
            />
            <path
              d="M20,-42 C28,-42 36,-38 42,-30"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
          </g>

          {/* Cloud Center Technology Symbol: Platform Server Hub Core */}
          <g transform="translate(0, -6)">
            <circle cx="0" cy="0" r="14" fill="#ffffff" stroke="#fecdd3" strokeWidth="1.5" />
            <path d="M-6,5 L-6,-2 L0,-6 L6,-2 L6,5 Z" fill="#f43f5e" opacity="0.85" />
            <rect x="-2" y="0" width="4" height="5" fill="#ffffff" />
          </g>

          {/* Headquarters Cloud Platform Title Badge */}
          <g transform="translate(0, 34)">
            <rect
              x="-76"
              y="-11"
              width="152"
              height="22"
              rx="11"
              fill="#ffffff"
              stroke="#fecdd3"
              strokeWidth="1.2"
              filter="url(#softCardShadow)"
            />
            <circle cx="-58" cy="0" r="3" fill="#22c55e" />
            <text x="3" y="3.5" fill="#e11d48" fontSize="9.5" fontWeight="900" textAnchor="middle" letterSpacing="0.8">
              拼就乐 · 总部管理云
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};
