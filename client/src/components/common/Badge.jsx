import React from 'react';

const Badge = ({ children, variant = 'default', size = 'sm', className = '' }) => {
  const variants = {
    default: 'bg-white/65 text-[#2A1517] border-white/85',
    gold: 'bg-[#C93A1D]/10 text-[#9B2912] border-[#C93A1D]/25',
    orange: 'bg-[#C93A1D]/10 text-[#9B2912] border-[#C93A1D]/25',
    blue: 'bg-[#C93A1D]/10 text-[#9B2912] border-[#C93A1D]/25',
    success: 'bg-emerald-600/12 text-emerald-900 border-emerald-600/25',
    danger: 'bg-red-600/12 text-red-900 border-red-600/25',
    warning: 'bg-amber-500/15 text-amber-950 border-amber-600/30',
    verified: 'bg-[#147A4B] text-white border-[#147A4B] shadow-xs',
  };

  const sizes = {
    xs: 'px-2.5 py-0.5 text-[11px] font-semibold',
    sm: 'px-3 py-1 text-xs font-semibold',
    md: 'px-3.5 py-1.5 text-xs font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${
        variants[variant] || variants.default
      } ${sizes[size] || sizes.sm} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
