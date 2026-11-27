import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  subtitle?: string;
  trend?: string;
  trendPositive?: boolean;
  statusLabel?: string;
  statusClass?: string;
  accentColor?: string;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subValue,
  subtitle,
  trend,
  trendPositive = true,
  statusLabel,
  statusClass,
  icon,
  footer,
}) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-slate-700 transition-colors">
    <div className="flex items-center justify-between text-slate-400 mb-2">
      <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      {icon && <div className="text-slate-400">{icon}</div>}
    </div>
    <div className="flex items-baseline space-x-2">
      <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
      {subValue && <span className="text-xs text-slate-400">{subValue}</span>}
    </div>
    {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    {(trend || statusLabel || footer) && (
      <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
        {trend && (
          <span className={trendPositive ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
            {trend}
          </span>
        )}
        {statusLabel && (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusClass || 'bg-slate-800 text-slate-300'}`}>
            {statusLabel}
          </span>
        )}
        {footer}
      </div>
    )}
  </div>
);

export const RiskBadge: React.FC<{ risk: 'extreme' | 'high' | 'moderate' | 'low' }> = ({ risk }) => {
  const styles: Record<string, string> = {
    extreme: 'bg-rose-950 text-rose-300 border-rose-800',
    high: 'bg-orange-950 text-orange-300 border-orange-800',
    moderate: 'bg-amber-950 text-amber-300 border-amber-800',
    low: 'bg-emerald-950 text-emerald-300 border-emerald-800',
  };
  return (
    <span
      role="status"
      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${styles[risk] || styles.low}`}
    >
      {risk} Risk
    </span>
  );
};

export const SectionHeader: React.FC<{
  icon?: LucideIcon;
  iconColor?: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, iconColor = 'text-emerald-400', title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
    <div>
      <h2 className="text-xl font-bold text-white flex items-center gap-2">
        {Icon && <Icon className={`w-5 h-5 ${iconColor}`} aria-hidden="true" />}
        {title}
      </h2>
      <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
    </div>
    {action && <div className="flex items-center gap-2">{action}</div>}
  </div>
);

export const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  description?: string;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, step = 1, unit = '', description, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center text-xs">
      <label className="font-medium text-slate-300">{label}</label>
      <span className="font-mono text-emerald-400 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
        {value} {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={`${label}: ${value} ${unit}`}
      onChange={e => onChange(Number(e.target.value))}
      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
    />
    {description && <p className="text-[11px] text-slate-400">{description}</p>}
  </div>
);
