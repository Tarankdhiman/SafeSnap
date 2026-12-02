import React from 'react';
import { CHANDIGARH_ROUTE, getInterpolatedPosition, useSafeSnap } from '@/src/store/SafeSnapContext';
import { ShieldAlert, Navigation, EyeOff } from 'lucide-react';

interface StylizedMapProps {
  progress: number;
  visible?: boolean;
  duressRed?: boolean;
  reached?: boolean;
  heightClass?: string;
  hideNotice?: string;
}

export function StylizedMap({
  progress,
  visible = true,
  duressRed = false,
  reached = false,
  heightClass = 'h-64',
  hideNotice,
}: StylizedMapProps) {
  const { theme } = useSafeSnap();
  const isDark = theme === 'dark';

  const pos = getInterpolatedPosition(progress);
  const pathD = CHANDIGARH_ROUTE.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const pinColor = duressRed ? '#EF4444' : reached ? '#22C55E' : isDark ? '#EC4899' : '#DB2777';
  const pinGlow = duressRed
    ? 'rgba(239, 68, 68, 0.45)'
    : reached
      ? 'rgba(34, 197, 94, 0.45)'
      : 'rgba(236, 72, 153, 0.45)';

  const mapBg = isDark ? '#0E0E14' : '#FFF1F6';
  const blockFill = isDark ? '#14141D' : '#FFFFFF';
  const blockStroke = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(219, 39, 119, 0.14)';
  const avenueStroke = isDark ? 'rgba(249, 168, 212, 0.08)' : 'rgba(244, 114, 182, 0.25)';
  const sectorLabelFill = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(131, 24, 67, 0.38)';
  const routeTrackStroke = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(219, 39, 119, 0.18)';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-[#DB2777]/15 dark:border-white/10 bg-[#FFF1F6] dark:bg-[#0E0E14] ${heightClass}`}
    >
      {/* Stylized Chandigarh Sector Grid SVG */}
      <svg
        viewBox="0 0 360 270"
        className={`h-full w-full transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-30 grayscale'}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={duressRed ? '#EF4444' : '#EC4899'} stopOpacity={isDark ? '0.12' : '0.09'} />
            <stop offset="100%" stopColor={mapBg} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#F9A8D4' : '#F472B6'} />
            <stop offset="100%" stopColor={duressRed ? '#EF4444' : '#DB2777'} />
          </linearGradient>
        </defs>

        <rect width="360" height="270" fill={mapBg} />
        <rect width="360" height="270" fill="url(#mapGlow)" />

        {/* Chandigarh Sector Grid Blocks */}
        <g stroke={blockStroke} strokeWidth="1" fill={blockFill}>
          <rect x="20" y="20" width="90" height="65" rx="8" />
          <rect x="125" y="20" width="95" height="65" rx="8" />
          <rect x="235" y="20" width="105" height="65" rx="8" />

          <rect x="20" y="100" width="90" height="70" rx="8" />
          <rect x="125" y="100" width="95" height="70" rx="8" />
          <rect x="235" y="100" width="105" height="70" rx="8" />

          <rect x="20" y="185" width="90" height="68" rx="8" />
          <rect x="125" y="185" width="95" height="68" rx="8" />
          <rect x="235" y="185" width="105" height="68" rx="8" />
        </g>

        {/* Major Avenues */}
        <g stroke={avenueStroke} strokeWidth="4" strokeLinecap="round">
          <line x1="0" y1="92" x2="360" y2="92" />
          <line x1="0" y1="177" x2="360" y2="177" />
          <line x1="117" y1="0" x2="117" y2="270" />
          <line x1="227" y1="0" x2="227" y2="270" />
        </g>

        {/* Sector Labels */}
        <g fill={sectorLabelFill} fontSize="9" fontFamily="Plus Jakarta Sans, sans-serif">
          <text x="32" y="38">SECTOR 17</text>
          <text x="136" y="38">SECTOR 16</text>
          <text x="248" y="38">SECTOR 15</text>
          <text x="32" y="118">SECTOR 22</text>
          <text x="136" y="118">SECTOR 21</text>
          <text x="248" y="118">SECTOR 34</text>
          <text x="32" y="203">SECTOR 36</text>
          <text x="136" y="203">SECTOR 35</text>
          <text x="248" y="203">HOME ZONE</text>
        </g>

        {/* Route Polyline */}
        {visible && (
          <>
            <path
              d={pathD}
              fill="none"
              stroke={routeTrackStroke}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 6"
            />
            <path
              d={pathD}
              fill="none"
              stroke="url(#routeGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            />

            {/* Start Marker: Sector 17 Market */}
            <circle cx={64} cy={52} r={5} fill={isDark ? '#1F1F29' : '#FFFFFF'} stroke="#DB2777" strokeWidth="2" />
            <text
              x={64}
              y={42}
              textAnchor="middle"
              fill={isDark ? '#FBCFE8' : '#9D174D'}
              fontSize="8.5"
              fontWeight="600"
            >
              Sector 17
            </text>

            {/* Destination Marker: Home */}
            <g transform="translate(302, 232)">
              <circle r="11" fill="#22C55E" fillOpacity="0.22" />
              <circle r="6" fill="#22C55E" stroke={isDark ? '#0B0B0F' : '#FFFFFF'} strokeWidth="2" />
              <text
                x="0"
                y="-14"
                textAnchor="middle"
                fill={isDark ? '#86EFAC' : '#15803D'}
                fontSize="9.5"
                fontWeight="700"
              >
                🏠 Home
              </text>
            </g>

            {/* Moving Live Pin */}
            <g transform={`translate(${pos.x}, ${pos.y})`}>
              <circle
                r="18"
                fill={pinGlow}
                className={duressRed ? 'animate-ping' : 'animate-pulse-ring'}
              />
              <circle r="10" fill={pinColor} stroke="#FFFFFF" strokeWidth="2.5" />
              <circle r="3.5" fill="#FFFFFF" />
            </g>
          </>
        )}
      </svg>

      {/* Live Landmark Pill Overlay */}
      {visible ? (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 rounded-2xl bg-white/90 dark:bg-[#16161D]/90 px-3 py-1.5 backdrop-blur-md border border-[#DB2777]/15 dark:border-white/10 shadow-sm">
            {duressRed ? (
              <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444] shrink-0" />
            ) : (
              <Navigation className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6] shrink-0" />
            )}
            <span className="text-xs font-medium text-[#1F1218] dark:text-white truncate">
              {pos.landmark}
            </span>
          </div>
          <span className="rounded-2xl bg-white/90 dark:bg-[#16161D]/90 px-2.5 py-1.5 font-mono-tabular text-[10px] text-[#9D174D] dark:text-[#FBCFE8] backdrop-blur-md border border-[#DB2777]/15 dark:border-white/10 shadow-sm shrink-0">
            {pos.coordsLabel}
          </span>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFF5F8]/75 dark:bg-[#0B0B0F]/60 px-6 text-center backdrop-blur-[2px]">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/5 border border-[#F472B6]/30 dark:border-white/10">
            <EyeOff className="h-5 w-5 text-[#9D174D] dark:text-white/60" />
          </div>
          <p className="text-sm font-semibold text-[#1F1218] dark:text-white/90">
            {hideNotice || 'GPS Turned Off'}
          </p>
          <p className="mt-1 text-xs text-[#6B4C5B] dark:text-white/50">
            {hideNotice
              ? 'This contact only receives permitted Safe Snaps & arrival updates.'
              : 'Live location sharing is currently paused on this device.'}
          </p>
        </div>
      )}
    </div>
  );
}
