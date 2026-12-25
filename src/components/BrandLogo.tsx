import React, { useState } from 'react';

interface BrandLogoProps {
  variant?: 'dark-bg' | 'light-bg';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Displays the official ONIT logo without cropping or modifying it.
 * Falls back cleanly to a matching vector mark if the local image is unavailable.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark-bg',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const heightClass = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-14' : 'h-11';
  const wrapClass =
    variant === 'light-bg'
      ? 'inline-flex items-center rounded-xl bg-onit-black px-3 py-1.5 shadow-sm'
      : 'inline-flex items-center';

  if (!imgFailed) {
    return (
      <span className={`${wrapClass} ${className}`}>
        <img
          src="/onit-logo.png"
          alt="Everything OniT Logo"
          className={`${heightClass} w-auto object-contain select-none`}
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 64 64"
        className={size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10'}
        aria-hidden="true"
      >
        <path
          d="M32 6L6 28h8v26h36V28h8L32 6z"
          fill="#0D7C7B"
        />
        <circle cx="32" cy="35" r="14" fill="#FFFFFF" />
        <rect x="24" y="27" width="6" height="6" fill="#0A0F14" />
        <rect x="34" y="27" width="6" height="6" fill="#0A0F14" />
        <rect x="24" y="37" width="6" height="6" fill="#0A0F14" />
        <rect x="32" y="35" width="3" height="3" fill="#0A0F14" />
        <rect x="37" y="37" width="3" height="6" fill="#0A0F14" />
        <rect x="32" y="40" width="3" height="3" fill="#0A0F14" />
      </svg>
      <span className="leading-none">
        <span className="block text-[10px] font-bold tracking-wider uppercase text-onit-cyan">
          Everything
        </span>
        <span
          className={`block font-display font-extrabold tracking-tight ${
            size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl'
          } ${variant === 'dark-bg' ? 'text-white' : 'text-onit-black'}`}
        >
          On<span className="text-onit-cyan">i</span>T
        </span>
      </span>
    </span>
  );
};
