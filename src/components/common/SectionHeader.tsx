import React from 'react';

export interface SectionHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  rightAction?: React.ReactNode;
  id?: string;
}

/**
 * Reusable SectionHeader component.
 * Provides unified heading typography and accessibility across tabs.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  icon,
  rightAction,
  id,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-3 mb-4">
      <div className="flex items-start space-x-3">
        {icon && (
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg shrink-0 mt-0.5">
            {icon}
          </div>
        )}
        <div>
          <h3 id={id} className="text-base sm:text-lg font-bold text-white tracking-wide">
            {title}
          </h3>
          {description && (
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      {rightAction && <div className="shrink-0">{rightAction}</div>}
    </div>
  );
};
