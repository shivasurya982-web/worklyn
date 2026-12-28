import React from 'react';
import { Sparkles } from 'lucide-react';
import GlassCard from './GlassCard';

const EmptyState = ({
  icon: Icon = Sparkles,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <GlassCard
      hover={false}
      className={`text-center py-14 sm:py-16 px-6 flex flex-col items-center justify-center ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-white/65 border border-white/80 text-accent-main flex items-center justify-center mb-5 shadow-xs">
        <Icon className="w-8 h-8" aria-hidden="true" />
      </div>
      {title && (
        <h3 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight mb-2">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-sm text-text-secondary max-w-sm mx-auto leading-relaxed font-medium">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </GlassCard>
  );
};

export default EmptyState;
