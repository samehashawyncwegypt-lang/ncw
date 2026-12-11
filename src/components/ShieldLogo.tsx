import React from 'react';

interface ShieldLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ShieldLogo: React.FC<ShieldLogoProps> = ({ size = 'md', className = '' }) => {
  const dims =
    size === 'lg'
      ? 'w-28 h-28 md:w-32 md:h-32'
      : size === 'sm'
      ? 'w-10 h-10'
      : 'w-14 h-14';

  return (
    <div className={`inline-flex items-center justify-center shrink-0 ${dims} ${className}`}>
      <svg
        viewBox="0 0 120 132"
        className="w-full h-full object-contain drop-shadow-md"
        role="img"
        aria-label="شعار جمعية رعاية العاملين بالمجلس القومي للمرأة"
      >
        <defs>
          <linearGradient id="shieldNavyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#153462" />
            <stop offset="55%" stopColor="#0D2240" />
            <stop offset="100%" stopColor="#071326" />
          </linearGradient>
          <linearGradient id="shieldGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#C99A2E" />
            <stop offset="100%" stopColor="#9C7216" />
          </linearGradient>
        </defs>
        {/* Outer Gold Shield */}
        <path
          d="M60 6 L108 22 C108 66 96 100 60 124 C24 100 12 66 12 22 Z"
          fill="url(#shieldGoldGrad)"
        />
        {/* Inner Royal Navy Shield */}
        <path
          d="M60 13 L101 27 C101 65 90 95 60 116 C30 95 19 65 19 27 Z"
          fill="url(#shieldNavyGrad)"
        />
        {/* Subtle Gold Inner Rim */}
        <path
          d="M60 19 L95 31 C95 63 85 90 60 109 C35 90 25 63 25 31 Z"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeOpacity="0.55"
        />
        {/* Crown / Crescent Accent */}
        <path
          d="M42 42 Q60 32 78 42"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="60" cy="34" r="3.5" fill="#D4AF37" />
        {/* Emblem Text */}
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fill="#D4AF37"
          fontFamily="Cairo, Arial, sans-serif"
          fontWeight="800"
          fontSize="22"
          letterSpacing="1"
        >
          NCW
        </text>
        <text
          x="60"
          y="87"
          textAnchor="middle"
          fill="#F6F8FC"
          fontFamily="Cairo, Arial, sans-serif"
          fontWeight="700"
          fontSize="11"
        >
          5042 / 2002
        </text>
      </svg>
    </div>
  );
};
