import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer studio aperture frame */}
      <rect x="2" y="2" width="36" height="36" rx="9" fill="#09090B" />

      {/* Left crop slice */}
      <rect x="6.5" y="10" width="7.5" height="20" rx="2" fill="#27272A" />
      <path
        d="M8.5 24.5L11.5 20.5L14 23"
        stroke="#A1A1AA"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center active focal slice */}
      <rect x="16.25" y="8" width="7.5" height="24" rx="2" fill="#E11D48" />
      <circle cx="20" cy="14" r="1.5" fill="#FFFFFF" />
      <path
        d="M17.75 26L20 21.5L22.25 25"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right crop slice */}
      <rect x="26" y="10" width="7.5" height="20" rx="2" fill="#27272A" />
      <path
        d="M27.5 23L30 19.5L32 22.5"
        stroke="#A1A1AA"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Precision slice guide ticks */}
      <line x1="15.1" y1="6" x2="15.1" y2="34" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="24.9" y1="6" x2="24.9" y2="34" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
};
