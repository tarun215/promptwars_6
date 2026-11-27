import React from 'react';

export type OutdoorRiskLevel = 'low' | 'moderate' | 'high' | 'extreme';

export interface RiskBadgeProps {
  level: OutdoorRiskLevel;
  className?: string;
  size?: 'sm' | 'md';
}

const RISK_BADGE_CONFIG: Record<OutdoorRiskLevel, { style: string; label: string }> = {
  low: {
    style: 'bg-emerald-950 text-emerald-300 border-emerald-800',
    label: 'Low Risk',
  },
  moderate: {
    style: 'bg-yellow-950 text-yellow-300 border-yellow-800',
    label: 'Moderate Risk',
  },
  high: {
    style: 'bg-amber-950 text-amber-300 border-amber-800',
    label: 'High Risk',
  },
  extreme: {
    style: 'bg-rose-950 text-rose-300 border-rose-800',
    label: 'Extreme Risk',
  },
};

/**
 * Reusable accessible RiskBadge component.
 * Standardizes risk status representation across schedule, dashboard, and advice cards.
 */
export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  className = '',
  size = 'md',
}) => {
  const config = RISK_BADGE_CONFIG[level] || RISK_BADGE_CONFIG.moderate;
  const sizeClasses = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      role="status"
      aria-label={`Risk level: ${config.label}`}
      className={`font-bold uppercase rounded-full border inline-flex items-center tracking-wider ${sizeClasses} ${config.style} ${className}`}
    >
      {config.label}
    </span>
  );
};
