import React from 'react';

export interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  helperText?: string;
  onChange: (value: number) => void;
  ariaDescribedBy?: string;
}

/**
 * Reusable accessible SliderControl component.
 * Standardizes slider inputs with labels, value display, and ARIA attributes across views.
 */
export const SliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  helperText,
  onChange,
  ariaDescribedBy,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseFloat(e.target.value);
    if (!isNaN(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-semibold text-slate-300">
        <label htmlFor={id} className="cursor-pointer">
          {label}
        </label>
        <span className="text-emerald-400 font-mono font-bold" aria-live="polite">
          {value}{unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        aria-describedby={ariaDescribedBy || (helperText ? `${id}-help` : undefined)}
        className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-900 rounded-lg"
      />
      {helperText && (
        <p id={`${id}-help`} className="text-[11px] text-slate-400 leading-tight">
          {helperText}
        </p>
      )}
    </div>
  );
};
