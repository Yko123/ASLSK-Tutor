import React from 'react';
import { OFFICIAL_SCENARIOS, ASLScenario } from '../data/scenarios';
import { TUTORIAL_CURRICULUM } from '../data/curriculum';
import { TutorialStep } from '../types/wargame';
import { Swords, GraduationCap, Map, CheckCircle2, ChevronRight, Play } from 'lucide-react';

interface ScenarioBrowserProps {
  activeMode: 'TUTORIAL' | 'SCENARIO_PLAY';
  onSelectMode: (mode: 'TUTORIAL' | 'SCENARIO_PLAY') => void;
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
  completedSteps: string[];
  selectedScenario: ASLScenario | null;
  onSelectScenario: (scenario: ASLScenario) => void;
}

export const ScenarioBrowser: React.FC<ScenarioBrowserProps> = ({
  activeMode,
  onSelectMode,
  currentStepIndex,
  onSelectStep,
  completedSteps,
  selectedScenario,
  onSelectScenario
}) => {
  return (
    <div className="bg-[#1b2027] border border-wargame-border rounded-xl overflow-hidden shadow-2xl flex flex-col">
      {/* Header & Mode Switcher */}
      <div className="bg-[#14181d] border-b border-wargame-border px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-amber-400 font-military tracking-wide font-bold text-sm">
          <Map className="w-4 h-4 text-amber-500" />
          <span>SCENARIO & CURRICULUM SELECTOR</span>
        </div>

        <div className="flex space-x-1 bg-neutral-900 p-1 rounded-lg border border-neutral-700 text-xs">
          <button
            onClick={() => onSelectMode('TUTORIAL')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded font-medium transition-colors ${
              activeMode === 'TUTORIAL'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Rule-by-Rule Tutor Drills</span>
          </button>
          <button
            onClick={() => onSelectMode('SCENARIO_PLAY')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded font-medium transition-colors ${
              activeMode === 'SCENARIO_PLAY'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>ASLSK #3 Scenarios</span>
          </button>
        </div>
      </div>

      <div className="p-4 overflow-y-auto max-h-[560px]">
        {/* MODE 1: STEP-BY-STEP ADAPTIVE TUTOR DRILLS */}
        {activeMode === 'TUTORIAL' && (
          <div className="space-y-3">
            <div className="text-xs text-neutral-400 mb-2">
              Progressive mastery curriculum across the 3 core stages of play (Movement, Fire, Rout) + Close Combat, Ordnance, and Vehicles. Each drill simulates action on the built hex board.
            </div>

            <div className="space-y-2">
              {TUTORIAL_CURRICULUM.map((step, idx) => {
                const isCurrent = currentStepIndex === idx;
                const isCompleted = completedSteps.includes(step.id);

                return (
                  <div
                    key={step.id}
                    onClick={() => onSelectStep(idx)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                      isCurrent
                        ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/50 shadow-lg'
                        : isCompleted
                        ? 'bg-neutral-900/80 border-emerald-900/60 hover:bg-neutral-800'
                        : 'bg-neutral-900/60 border-neutral-800 hover:bg-neutral-800/80 text-neutral-400'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold font-mono text-xs ${
                          isCompleted
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-600'
                            : isCurrent
                            ? 'bg-amber-600 text-black'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.stepNumber}
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-xs">{step.title}</span>
                          <span className="text-[10px] font-mono text-amber-400 bg-black/40 px-1.5 py-0.2 rounded">
                            {step.ruleCitation}
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-400 block truncate max-w-md">
                          {step.playerObjective}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          step.stage === 'Movement'
                            ? 'bg-blue-950 text-blue-300 border border-blue-800'
                            : step.stage === 'Fire' || step.stage === 'DefensiveFire'
                            ? 'bg-red-950 text-red-300 border border-red-800'
                            : step.stage === 'Rout'
                            ? 'bg-purple-950 text-purple-300 border border-purple-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}
                      >
                        {step.stage}
                      </span>
                      <ChevronRight className="w-4 h-4 text-neutral-500" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MODE 2: ASLSK #3 OFFICIAL SCENARIOS */}
        {activeMode === 'SCENARIO_PLAY' && (
          <div className="space-y-4">
            <div className="text-xs text-neutral-400 mb-2">
              Select an official scenario from the ASLSK #3 booklet to load its mapboard layout, historical background, and victory conditions into the hex simulator.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {OFFICIAL_SCENARIOS.map((scen) => {
                const isSelected = selectedScenario?.id === scen.id;

                return (
                  <div
                    key={scen.id}
                    onClick={() => onSelectScenario(scen)}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/50 shadow-xl'
                        : 'bg-neutral-900/80 border-neutral-700/80 hover:bg-neutral-800'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="text-[11px] font-mono font-bold bg-amber-600 text-black px-1.5 py-0.5 rounded">
                          {scen.code}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-mono">
                          {scen.date}
                        </span>
                      </div>

                      <h4 className="font-bold text-base text-white font-military tracking-wide mb-1">
                        {scen.title}
                      </h4>
                      <div className="text-[11px] text-neutral-400 mb-2 flex items-center space-x-1">
                        <span>📍</span>
                        <span>{scen.location}</span>
                      </div>

                      <p className="text-neutral-300 text-[11px] line-clamp-3 mb-3 leading-relaxed">
                        {scen.historicalOverview}
                      </p>
                    </div>

                    <div className="border-t border-neutral-800 pt-2 flex items-center justify-between text-[11px]">
                      <div className="text-neutral-400">
                        Attacker:{' '}
                        <strong className="text-amber-300">{scen.attacker}</strong> vs{' '}
                        <strong className="text-neutral-200">{scen.defender}</strong>
                      </div>
                      <button className="flex items-center space-x-1 bg-amber-600 hover:bg-amber-500 text-black font-bold px-2.5 py-1 rounded text-[11px] transition-colors">
                        <Play className="w-3 h-3 fill-current" />
                        <span>Load Setup</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
