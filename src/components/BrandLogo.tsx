import React, { useId } from 'react';

interface BrandLogoProps {
  badgeText?: string;
  hideBadgeOnSmall?: boolean;
  size?: 'sm' | 'md';
  variant?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  badgeText = 'Korba',
  hideBadgeOnSmall = true,
  size = 'md',
  variant = 'light',
}) => {
  const uid = useId().replace(/:/g, '');
  const frameGradId = `mg-frame-${uid}`;
  const roofGradId = `mg-roof-${uid}`;
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const isDark = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0 drop-shadow-xs`}
      >
        <defs>
          <linearGradient id={frameGradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C6E600" />
            <stop offset="100%" stopColor="#F0A000" />
          </linearGradient>
          <linearGradient id={roofGradId} x1="9" y1="8" x2="31" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5B700" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <path
          d="M12.5 2.5H27.5L37.5 12.5V27.5L27.5 37.5H12.5L2.5 27.5V12.5L12.5 2.5Z"
          fill={isDark ? '#1F2329' : '#14161A'}
        />
        <path
          d="M13 4.2H27L35.8 13V27L27 35.8H13L4.2 27V13L13 4.2Z"
          stroke={`url(#${frameGradId})`}
          strokeWidth="1.6"
        />
        <path
          d="M9.5 15L20 8L30.5 15"
          stroke={`url(#${roofGradId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="7.2" y="18.2" width="2.6" height="9" rx="1.2" fill="#C6E600" />
        <rect x="30.2" y="18.2" width="2.6" height="9" rx="1.2" fill="#C6E600" />
        <path
          d="M13 27.5V17.4L20 23.4L27 17.4V27.5"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight text-base whitespace-nowrap ${
            isDark ? 'text-white' : 'text-[#14161A]'
          }`}
        >
          Muscle <span className={isDark ? 'text-[#D4F018]' : 'text-lime-700'}>Garage</span>
        </span>
        <span
          className={`text-[10px] font-mono font-medium uppercase tracking-wider whitespace-nowrap mt-0.5 ${
            isDark ? 'text-amber-300/80' : 'text-stone-500'
          }`}
        >
          Strength Club
        </span>
      </span>

      {badgeText && (
        <span
          className={`${
            hideBadgeOnSmall ? 'hidden xl:inline' : 'inline-block'
          } text-xs font-mono font-medium px-2 py-0.5 rounded-md whitespace-nowrap tabular-nums border ${
            isDark
              ? 'text-[#D4F018] bg-[#222814] border-[#4D5E18]'
              : 'text-amber-800 bg-amber-100/80 border-amber-300'
          }`}
        >
          {badgeText}
        </span>
      )}
    </span>
  );
};
