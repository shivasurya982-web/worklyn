import React from 'react';

const PremiumButton = ({
  children,
  variant = 'gold', // 'gold' | 'primary' | 'black' | 'ai' | 'outline' | 'danger' | 'ghost' | 'glass'
  size = 'md', // 'xs' | 'sm' | 'md' | 'lg'
  icon: Icon,
  loading = false,
  fullWidth = false,
  className = '',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center font-semibold rounded-full ' +
    'transition-[transform,opacity,background-color,border-color] duration-[120ms] ease-out ' +
    'active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none ' +
    'touch-manipulation select-none cursor-pointer min-h-[44px]';

  const variants = {
    gold: 'bg-[#C93A1D] text-white border border-[#C93A1D] hover:bg-[#AE3017] hover:border-[#AE3017] shadow-orange',
    primary: 'bg-[#C93A1D] text-white border border-[#C93A1D] hover:bg-[#AE3017] hover:border-[#AE3017] shadow-orange',
    ai: 'bg-[#C93A1D] text-white border border-[#C93A1D] hover:bg-[#AE3017] hover:border-[#AE3017] shadow-orange',
    black: 'bg-[#2A1517] text-white border border-[#2A1517] hover:bg-[#4A2521] hover:border-[#4A2521] shadow-sm',
    outline: 'bg-white/55 border border-white/80 text-[#2A1517] hover:bg-white/75 shadow-xs',
    glass: 'bg-white/50 border border-white/80 text-[#2A1517] hover:bg-white/75 shadow-xs',
    danger: 'bg-red-50/85 border border-red-300/80 text-[#B42318] hover:bg-[#B42318] hover:text-white hover:border-[#B42318] shadow-xs',
    ghost: 'bg-transparent text-[#4A2521] hover:text-[#2A1517] hover:bg-white/45 border border-transparent',
  };

  const sizes = {
    xs: 'px-3.5 py-2 text-xs gap-1.5',
    sm: 'px-4 py-2 text-xs gap-2',
    md: 'px-6 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3 text-sm gap-2.5',
  };

  return (
    <button
      className={`${base} ${variants[variant] ?? variants.gold} ${sizes[size] ?? sizes.md} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent shrink-0"
        />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
      <span className="truncate">{children}</span>
    </button>
  );
};

export default PremiumButton;
