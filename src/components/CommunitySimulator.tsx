import React, { useState } from 'react';
import {
  Users,
  Sliders,
  Sparkles,
  Info,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { CommunitySimulationScenario } from '../types';

export const CommunitySimulator: React.FC = () => {
  const { simulateCommunity } = useSmogApp();

  const [scenario, setScenario] = useState<CommunitySimulationScenario>({
    carpoolParticipationPercent: 35,
    staggeredWorkHoursPercent: 40,
    biomassHeatingPhasedOutPercent: 60,
    activePurifierAdoptionPercent: 50,
  });

  const result = simulateCommunity(scenario);

  return (
    <div className="space-y-6">
      {/* Intro */}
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
        {/* Sliders Panel */}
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

          {/* Lever 1: Carpool & Transit */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <label htmlFor="carpool-slider">Carpool & Metro Modal Shift</label>
              <span className="text-emerald-400 font-mono">{scenario.carpoolParticipationPercent}%</span>
            </div>
            <input
              id="carpool-slider"
              type="range"
              min="0"
              max="100"
              value={scenario.carpoolParticipationPercent}
              onChange={(e) => setScenario({ ...scenario, carpoolParticipationPercent: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-0.5">
              Replaces solo vehicular commutes with shared electric rides & metro.
            </p>
          </div>

          {/* Lever 2: Staggered Work Hours */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <label htmlFor="staggered-slider">Staggered School & Office Shifts</label>
              <span className="text-emerald-400 font-mono">{scenario.staggeredWorkHoursPercent}%</span>
            </div>
            <input
              id="staggered-slider"
              type="range"
              min="0"
              max="100"
              value={scenario.staggeredWorkHoursPercent}
              onChange={(e) => setScenario({ ...scenario, staggeredWorkHoursPercent: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-0.5">
              Flattens rush-hour cold-start idling during morning thermal inversion peak.
            </p>
          </div>

          {/* Lever 3: Clean Heating */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <label htmlFor="heating-slider">Clean Electric / Heat Pump Transition</label>
              <span className="text-emerald-400 font-mono">{scenario.biomassHeatingPhasedOutPercent}%</span>
            </div>
            <input
              id="heating-slider"
              type="range"
              min="0"
              max="100"
              value={scenario.biomassHeatingPhasedOutPercent}
              onChange={(e) => setScenario({ ...scenario, biomassHeatingPhasedOutPercent: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-0.5">
              Phases out wood, coal, and unvented fossil heating in neighborhoods.
            </p>
          </div>

          {/* Lever 4: DIY Purifiers */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
              <label htmlFor="purifier-slider">Community Corsi-Rosenthal Box Adoption</label>
              <span className="text-emerald-400 font-mono">{scenario.activePurifierAdoptionPercent}%</span>
            </div>
            <input
              id="purifier-slider"
              type="range"
              min="0"
              max="100"
              value={scenario.activePurifierAdoptionPercent}
              onChange={(e) => setScenario({ ...scenario, activePurifierAdoptionPercent: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-0.5">
              Public schools, community halls, and homes running low-cost air filtration.
            </p>
          </div>
        </section>

        {/* Real-Time Mathematical Projections */}
        <section
          role="region"
          aria-labelledby="simulation-results-title"
          className="lg:col-span-2 bg-slate-800/90 border border-slate-700 rounded-xl p-6 space-y-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
              <h3 id="simulation-results-title" className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Projected Airshed Outcomes
              </h3>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-800">
                Mathematical Dispersion Model
              </span>
            </div>

            {/* Impact Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* PM2.5 Drop */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4 text-center">
                <span className="text-xs text-slate-400 uppercase font-semibold block">Basin PM2.5 Drop</span>
                <span className="text-3xl font-extrabold text-emerald-400 mt-1 block">
                  -{result.percentImprovement}%
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  From {result.baselineBasinPm25} down to <strong className="text-white">{result.projectedBasinPm25} µg/m³</strong>
                </span>
              </div>

              {/* Health Impact */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4 text-center">
                <span className="text-xs text-slate-400 uppercase font-semibold block">Hospital Admissions</span>
                <span className="text-3xl font-extrabold text-cyan-400 mt-1 block">
                  -{result.communityHospitalizationsPrevented}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Avoided acute respiratory admissions/day
                </span>
              </div>

              {/* CO2 Prevented */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4 text-center">
                <span className="text-xs text-slate-400 uppercase font-semibold block">CO2 Prevented</span>
                <span className="text-3xl font-extrabold text-amber-400 mt-1 block">
                  {result.tonsCo2PreventedDaily} <span className="text-sm font-normal text-slate-400">tons/day</span>
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  City-wide greenhouse gas offset
                </span>
              </div>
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
