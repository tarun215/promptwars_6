import React, { useState } from 'react';
import {
  Users,
  Sliders,
  Sparkles,
  Info,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { CommunitySimulationScenario } from '../types';
import { SliderControl } from './common/SliderControl';
import { MetricCard } from './common/MetricCard';
import { SectionHeader } from './common/SectionHeader';

export const CommunitySimulator: React.FC = () => {
  const { simulateCommunity } = useSmogApp();

  const [scenario, setScenario] = useState<CommunitySimulationScenario>({
    carpoolParticipationPercent: 35,
    staggeredWorkHoursPercent: 40,
    biomassHeatingPhasedOutPercent: 60,
    activePurifierAdoptionPercent: 50,
  });

  const result = simulateCommunity(scenario);

  const handleScenarioChange = (key: keyof CommunitySimulationScenario, value: number) => {
    setScenario(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-sm">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-400" />
          Community Air Basin & Collective Policy Impact Simulator
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Model how community-scale behavioral coordination and sustainable alternatives alter entire urban airsheds during winter thermal inversions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sliders Panel using Reusable SliderControl */}
        <section
          role="region"
          aria-labelledby="simulation-controls-title"
          className="bg-slate-800/90 border border-slate-700 rounded-xl p-5 space-y-5"
        >
          <div className="flex items-center space-x-2 border-b border-slate-700 pb-3">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <h3 id="simulation-controls-title" className="text-sm font-bold text-white uppercase tracking-wider">
              Community Action Levers
            </h3>
          </div>

          <SliderControl
            id="carpool-slider"
            label="Carpool & Metro Modal Shift"
            value={scenario.carpoolParticipationPercent}
            min={0}
            max={100}
            unit="%"
            helperText="Replaces solo vehicular commutes with shared electric rides & metro."
            onChange={(val) => handleScenarioChange('carpoolParticipationPercent', val)}
          />

          <SliderControl
            id="staggered-slider"
            label="Staggered School & Office Shifts"
            value={scenario.staggeredWorkHoursPercent}
            min={0}
            max={100}
            unit="%"
            helperText="Flattens rush-hour cold-start idling during morning thermal inversion peak."
            onChange={(val) => handleScenarioChange('staggeredWorkHoursPercent', val)}
          />

          <SliderControl
            id="heating-slider"
            label="Clean Electric / Heat Pump Transition"
            value={scenario.biomassHeatingPhasedOutPercent}
            min={0}
            max={100}
            unit="%"
            helperText="Phases out wood, coal, and unvented fossil heating in neighborhoods."
            onChange={(val) => handleScenarioChange('biomassHeatingPhasedOutPercent', val)}
          />

          <SliderControl
            id="purifier-slider"
            label="Community Corsi-Rosenthal Box Adoption"
            value={scenario.activePurifierAdoptionPercent}
            min={0}
            max={100}
            unit="%"
            helperText="Public schools, community halls, and homes running low-cost air filtration."
            onChange={(val) => handleScenarioChange('activePurifierAdoptionPercent', val)}
          />
        </section>

        {/* Real-Time Mathematical Projections using Reusable MetricCard */}
        <section
          role="region"
          aria-labelledby="simulation-results-title"
          className="lg:col-span-2 bg-slate-800/90 border border-slate-700 rounded-xl p-6 space-y-6 flex flex-col justify-between"
        >
          <div>
            <SectionHeader
              id="simulation-results-title"
              title="Projected Airshed Outcomes"
              icon={<Sparkles className="w-4 h-4 text-emerald-400" />}
              rightAction={
                <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-800">
                  Mathematical Dispersion Model
                </span>
              }
            />

            {/* Impact Highlights with MetricCard */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard
                label="Basin PM2.5 Drop"
                value={`-${result.percentImprovement}%`}
                accentColor="emerald"
                subtitle={`From ${result.baselineBasinPm25} down to ${result.projectedBasinPm25} µg/m³`}
              />

              <MetricCard
                label="Hospital Admissions"
                value={`-${result.communityHospitalizationsPrevented}`}
                accentColor="cyan"
                subtitle="Avoided acute respiratory admissions/day"
              />

              <MetricCard
                label="CO2 Prevented"
                value={result.tonsCo2PreventedDaily}
                unit="tons/day"
                accentColor="amber"
                subtitle="City-wide greenhouse gas offset"
              />
            </div>

            {/* Sector Contribution Bars */}
            <div className="mt-6 space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Mitigation Breakdown by Intervention Sector
              </h4>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Transport Emissions Reduction (Shift & Staggering)</span>
                  <strong className="text-emerald-400">{result.breakdown.transportReduction}%</strong>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, result.breakdown.transportReduction * 2.5)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Residential Solid Fuel & Smoke Elimination</span>
                  <strong className="text-cyan-400">{result.breakdown.heatingReduction}%</strong>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, result.breakdown.heatingReduction * 2.5)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Community Clean-Air Enclave Protection Index</span>
                  <strong className="text-amber-400">{result.breakdown.indoorProtectionIndex}/100</strong>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, result.breakdown.indoorProtectionIndex)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Policy Rationale Summary */}
          <div className="mt-6 p-4 bg-emerald-950/40 border border-emerald-800/50 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <strong className="text-white text-xs block mb-0.5">Community Science Takeaway:</strong>
              <p className="text-xs text-slate-300 leading-relaxed">
                {result.policySummary}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
