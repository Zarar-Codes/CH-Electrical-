import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', compact = false }) => {
  const isLight = variant === 'light';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="4"
          fill={isLight ? '#FED800' : '#181818'}
          stroke={isLight ? '#FED800' : '#181818'}
          strokeWidth="1.5"
        />
        <path
          d="M20.8 7.5L11.8 19.3H18.1L15.4 28.5L24.5 16.5H18.2L20.8 7.5Z"
          fill={isLight ? '#181818' : '#FED800'}
        />
      </svg>
      <span
        className={`font-display font-bold tracking-tight whitespace-nowrap ${
          compact ? 'text-base' : 'text-[17px]'
        } ${isLight ? 'text-white' : 'text-[#181818]'}`}
      >
        CH Electrical Contractor
      </span>
    </span>
  );
};
