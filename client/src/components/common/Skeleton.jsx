import React from 'react';

export const SkeletonBlock = ({ className = 'h-4 w-full' }) => (
  <div
    aria-hidden="true"
    className={`rounded-2xl bg-white/55 border border-white/60 animate-shimmer ${className}`}
  />
);

export const SkeletonCard = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`wl-glass p-6 space-y-4 ${className}`}
  >
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-white/60 border border-white/75 animate-shimmer shrink-0" />
      <div className="flex-1 space-y-2.5">
        <SkeletonBlock className="h-4 w-2/3" />
        <SkeletonBlock className="h-3 w-1/2" />
      </div>
    </div>
    <SkeletonBlock className="h-16 w-full rounded-[18px]" />
    <div className="grid grid-cols-2 gap-3 pt-2">
      <SkeletonBlock className="h-11 rounded-full" />
      <SkeletonBlock className="h-11 rounded-full" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 3 }) => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading content">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="wl-glass p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-14 h-14 rounded-2xl bg-white/60 border border-white/75 animate-shimmer shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-48 max-w-full" />
            <SkeletonBlock className="h-3 w-32 max-w-full" />
          </div>
        </div>
        <div className="flex gap-2">
          <SkeletonBlock className="h-11 w-24 rounded-full" />
          <SkeletonBlock className="h-11 w-24 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export default SkeletonBlock;
