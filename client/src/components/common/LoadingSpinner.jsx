import React from 'react';
import { Sparkles } from 'lucide-react';

const LoadingSpinner = ({ fullScreen = false, message = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div
        className="min-h-screen min-h-dvh flex flex-col items-center justify-center bg-transparent gap-4 px-4"
        role="status"
        aria-live="polite"
      >
        <div className="wl-glass p-6 flex flex-col items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-[#C93A1D]/20 border-t-[#C93A1D] animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#C93A1D]" aria-hidden="true" />
            </div>
          </div>
          <p className="text-sm font-semibold text-text-secondary">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center justify-center py-14 gap-3"
      role="status"
      aria-live="polite"
    >
      <div className="relative">
        <div className="w-10 h-10 rounded-full border-3 border-[#C93A1D]/20 border-t-[#C93A1D] animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-[#C93A1D]" aria-hidden="true" />
        </div>
      </div>
      <p className="text-xs font-semibold text-text-secondary">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
