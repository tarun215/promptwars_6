import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Clock,
  Shield,
  Zap,
  TrendingDown,
  CheckCircle,
  AlertCircle,
  Download,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { CommuteMode, HomeHeatingType, VulnerabilityLevel } from '../types';
import { MetricCard, RiskBadge, SliderControl, SectionHeader } from './UIComponents';

const COMMUTE_OPTIONS: { id: CommuteMode; label: string }[] = [
  { id: 'solo_car', label: 'Solo Petrol/Diesel Car' },
  { id: 'carpool', label: 'Carpool (Shared Ride)' },
  { id: 'bus', label: 'Public Transit Bus' },
  { id: 'electric_metro', label: 'Electric Metro / Train' },
  { id: 'work_from_home', label: 'Work From Home (Remote)' },
];

const HEATING_OPTIONS: { id: HomeHeatingType; label: string }[] = [
  { id: 'electric_radiator', label: 'Electric Oil-filled Radiator' },
  { id: 'heat_pump', label: 'Inverter Heat Pump' },
  { id: 'natural_gas', label: 'Natural Gas Piped Heating' },
  { id: 'biomass_wood', label: 'Biomass / Firewood / Coal' },
  { id: 'kerosene', label: 'Kerosene / Unvented Heater' },
];

const VULNERABILITY_OPTIONS: VulnerabilityLevel[] = [
  'infant',
  'elderly',
  'respiratory_asthma',
  'cardiovascular',
];

export const RoutinePlanner: React.FC = () => {
  const { profile, updateProfile, routinePlan, regenerateRoutine, isAiGenerating } = useSmogApp();
  const [showConfig, setShowConfig] = useState<boolean>(false);

  const toggleVulnerability = (vuln: VulnerabilityLevel) => {
    const exists = profile.vulnerableMembers.includes(vuln);
    const updated = exists
      ? profile.vulnerableMembers.filter(v => v !== vuln)
      : [...profile.vulnerableMembers, vuln];
    updateProfile({ vulnerableMembers: updated });
  };

  const handleExportPlan = () => {
    if (!routinePlan) return;
    const blob = new Blob([JSON.stringify(routinePlan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smogshield-routine-${profile.city.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            GenAI Low-Emission Daily Routine Planner
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Harmonizes schedule with atmospheric physics to eliminate peak smog exposure.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            aria-expanded={showConfig}
            aria-controls="household-config-panel"
          >
            {showConfig ? 'Hide Settings' : 'Customize Household'}
          </button>

          <button
            onClick={regenerateRoutine}
            disabled={isAiGenerating}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm focus:ring-2 focus:ring-emerald-400 transition flex items-center space-x-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAiGenerating ? 'animate-spin' : ''}`} />
            <span>{isAiGenerating ? 'Synthesizing...' : 'Regenerate via GenAI'}</span>
          </button>

          <button
            onClick={handleExportPlan}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700"
            title="Export Routine JSON"
            aria-label="Export Routine Plan as JSON"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showConfig && (
        <section
          id="household-config-panel"
          role="region"
          aria-label="Household Configuration"
          className="bg-slate-900 border border-emerald-500/40 rounded-xl p-5 shadow-lg space-y-4"
        >
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-emerald-400">
            Tailor Routine to Your Family & Commute
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="commute-select" className="block text-xs font-semibold text-slate-300 mb-1">
                Primary Commute Mode
              </label>
              <select
                id="commute-select"
                value={profile.primaryCommute}
                onChange={e => updateProfile({ primaryCommute: e.target.value as CommuteMode })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {COMMUTE_OPTIONS.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <SliderControl
                label="One-Way Distance"
                value={profile.commuteDistanceKm}
                min={2}
                max={50}
                unit="km"
                onChange={val => updateProfile({ commuteDistanceKm: val })}
              />
            </div>

            <div>
              <label htmlFor="heating-select" className="block text-xs font-semibold text-slate-300 mb-1">
                Winter Home Heating
              </label>
              <select
                id="heating-select"
                value={profile.heatingType}
                onChange={e => updateProfile({ heatingType: e.target.value as HomeHeatingType })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {HEATING_OPTIONS.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              High-Risk Household Members (Adjusts Safety Margins)
            </span>
            <div className="flex flex-wrap gap-2">
              {VULNERABILITY_OPTIONS.map((vuln) => {
                const isSelected = profile.vulnerableMembers.includes(vuln);
                return (
                  <button
                    key={vuln}
                    type="button"
                    onClick={() => toggleVulnerability(vuln)}
                    aria-pressed={isSelected}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {vuln.replace('_', ' ').toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Avoided PM2.5 Inhalation"
          value={`${routinePlan?.totalPm25AvoidedMicrograms ?? 280} µg`}
          icon={<TrendingDown className="w-5 h-5 text-emerald-400" />}
        />
        <MetricCard
          label="Daily CO2 Prevented"
          value={`${routinePlan?.totalCo2SavedKg.toFixed(1) ?? '3.8'} kg`}
          icon={<Zap className="w-5 h-5 text-cyan-400" />}
        />
        <MetricCard
          label="Protection Index"
          value={`+${routinePlan?.healthRiskIndexReductionPercent ?? 75}%`}
          icon={<Shield className="w-5 h-5 text-amber-400" />}
        />
      </div>

      <section role="region" aria-label="Detailed Daily Routine Timeline" className="space-y-4">
        <SectionHeader
          title="Optimized Winter Smog Daily Protocol"
          subtitle="Hour-by-hour exposure mitigation sequence"
          icon={Clock}
        />

        <div className="space-y-4">
          {routinePlan?.schedule.map((item, idx) => (
            <article
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-full bg-slate-950 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center border border-slate-800">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="text-xs font-mono font-semibold text-emerald-400 block">
                      {item.timeSlot}
                    </span>
                    <h4 className="text-base font-bold text-white">{item.activity}</h4>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <RiskBadge risk={item.outdoorRisk} />
                  <span className={`text-xs font-semibold px-2 py-1 rounded-md ${
                    item.ventilationSafe ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-950 text-slate-400 border border-slate-800'
                  }`}>
                    {item.ventilationSafe ? 'Ventilate OK' : 'Windows Sealed'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Low-Emission Alternative: </strong>
                      <span className="text-slate-300">{item.lowEmissionAlternative}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Actionable Protocol: </strong>
                      <span className="text-slate-300">{item.actionableTip}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 flex items-center justify-around font-mono text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Inhaled Dose</span>
                    <span className="text-sm font-bold text-rose-400">{item.pm25ExposureMicrograms} µg</span>
                  </div>
                  <div className="h-8 w-px bg-slate-800" />
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">CO2 Avoided</span>
                    <span className="text-sm font-bold text-emerald-400">{item.co2SavedKg.toFixed(2)} kg</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
