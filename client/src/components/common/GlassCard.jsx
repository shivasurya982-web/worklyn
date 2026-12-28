import React from 'react';

const GlassCard = ({
  children,
  className = '',
  hover = true,
  goldBorder = false,
  orangeBorder = false,
  ...props
}) => {
  const accentRing =
    goldBorder || orangeBorder ? 'ring-1 ring-[#C93A1D]/15' : '';

  return (
    <div
      className={`wl-glass p-6 sm:p-7 overflow-hidden ${
        hover ? 'wl-card-interactive' : ''
      } ${accentRing} ${className}`}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export default GlassCard;
