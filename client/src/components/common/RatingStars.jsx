import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({
  rating = 0,
  totalReviews,
  size = 'sm',
  interactive = false,
  onChange,
}) => {
  const sizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 shrink-0">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(rating);
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(star)}
              aria-label={interactive ? `Rate ${star} out of 5 stars` : undefined}
              className={
                interactive
                  ? 'min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer hover:bg-white/60 transition-transform duration-[120ms] active:scale-[0.95]'
                  : 'cursor-default inline-flex items-center justify-center'
              }
            >
              <Star
                className={`${sizes[size] || sizes.sm} transition-transform duration-200 ${
                  filled
                    ? 'fill-[#FF8A3D] text-[#C93A1D]'
                    : 'fill-white/40 text-[#4A2521]/30'
                }`}
              />
            </button>
          );
        })}
      </div>

      {rating > 0 && !interactive && (
        <div className="inline-flex items-center gap-1.5">
          <span className="text-xs font-bold text-text-primary px-2.5 py-0.5 rounded-full bg-white/65 border border-white/80 shadow-xs">
            {Number(rating).toFixed(1)}
          </span>
          {totalReviews !== undefined && (
            <span className="text-xs font-medium text-text-muted">
              ({totalReviews})
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default RatingStars;
