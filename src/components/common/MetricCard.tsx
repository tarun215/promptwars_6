import React from 'react';

export interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  accentColor?: 'emerald' | 'cyan' | 'rose' | 'amber' | 'purple';
  ariaLabel?: string;
}

const ACCENT_STYLES = {
  emerald: 'text-emerald-400',
  cyan: 'text-cyan-400',
  rose: 'text-rose-400',
  amber: 'text-amber-400',
  purple: 'text-purple-400',
};

/**
 * Reusable MetricCard component to display key air quality and simulation indicators.
 * Eliminates duplicated card markup across Dashboard, Simulator, and Routine views.
 */
export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  subtitle,
  icon,
  footer,
  accentColor = 'emerald',
  ariaLabel,
}) => {
  const valueColorClass = ACCENT_STYLES[accentColor] || ACCENT_STYLES.emerald;

  return (
    <div
      role="region"
      aria-label={ariaLabel || label}
      className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm flex flex-col justify-between hover:border-slate-600 transition"
    >
      <div>
        <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <span>{label}</span>
          {icon && <span className={valueColorClass} aria-hidden="true">{icon}</span>}
        </div>
        <div className="flex items-baseline space-x-1.5">
          <span className={`text-3xl sm:text-4xl font-extrabold ${valueColorClass}`}>
            {value}
          </span>
          {unit && (
            <span className="text-xs sm:text-sm font-semibold text-slate-400">
              {unit}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {footer && (
        <div className="mt-3 text-xs text-slate-300 border-t border-slate-700/60 pt-2 flex items-center justify-between">
          {footer}
        </div>
      )}
    </div>
  );
};
