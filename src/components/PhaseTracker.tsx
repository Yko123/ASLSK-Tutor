import React from 'react';
import { Phase } from '../types/wargame';
import { ChevronRight, ShieldAlert } from 'lucide-react';

interface PhaseTrackerProps {
  currentPhase: Phase;
  onSetPhase: (phase: Phase) => void;
  turnNumber: number;
  attackerSide: string;
  defenderSide: string;
}

const PHASES: { id: Phase; label: string; name: string; desc: string }[] = [
  { id: 'RPh', label: '1. RPh', name: 'Rally', desc: 'Rally broken units & repair weapons' },
  { id: 'PFPh', label: '2. PFPh', name: 'Prep Fire', desc: 'Attacker fires at full FP' },
  { id: 'MPh', label: '3. MPh', name: 'Movement', desc: 'Attacker moves; Defender fires DFF' },
  { id: 'DFPh', label: '4. DFPh', name: 'Defensive Fire', desc: 'Defender executes Final Fire' },
  { id: 'AFPh', label: '5. AFPh', name: 'Advancing Fire', desc: 'Attacker non-prep-fired units fire at half FP' },
  { id: 'RtPh', label: '6. RtPh', name: 'Rout', desc: 'Broken units rout to nearest woods/building' },
  { id: 'APh', label: '7. APh', name: 'Advance', desc: 'Unbroken infantry advance 1 hex' },
  { id: 'CCPh', label: '8. CCPh', name: 'Close Combat', desc: 'Hand-to-hand combat in shared hexes' }
];

export const PhaseTracker: React.FC<PhaseTrackerProps> = ({
  currentPhase,
  onSetPhase,
  turnNumber,
  attackerSide,
  defenderSide
}) => {
  const currentIndex = PHASES.findIndex((p) => p.id === currentPhase);

  const handleNextPhase = () => {
    const nextIdx = (currentIndex + 1) % PHASES.length;
    onSetPhase(PHASES[nextIdx].id);
  };

  return (
    <div className="bg-[#181d23] border border-wargame-border rounded-xl p-3 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-700/80 pb-2 mb-2">
        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-amber-600 text-black px-2 py-0.5 rounded font-mono font-black">
            TURN {turnNumber}
          </div>
          <div className="text-neutral-300 font-mono">
            Attacker: <strong className="text-amber-400">{attackerSide}</strong> | Defender:{' '}
            <strong className="text-neutral-400">{defenderSide}</strong>
          </div>
        </div>

        <button
          onClick={handleNextPhase}
          className="flex items-center space-x-1 bg-neutral-800 hover:bg-neutral-700 text-amber-300 px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors border border-neutral-700"
        >
          <span>Advance Phase</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Phase Step Strip */}
      <div className="grid grid-cols-4 md:grid-cols-8 gap-1.5">
        {PHASES.map((p, idx) => {
          const isActive = p.id === currentPhase;
          const isPassed = idx < currentIndex;

          return (
            <button
              key={p.id}
              onClick={() => onSetPhase(p.id)}
              className={`p-1.5 rounded-lg text-left transition-all border ${
                isActive
                  ? 'bg-amber-600 text-black border-amber-400 font-bold shadow-md'
                  : isPassed
                  ? 'bg-neutral-900/90 text-neutral-400 border-neutral-800 hover:border-neutral-700'
                  : 'bg-neutral-900/50 text-neutral-500 border-neutral-800/60 hover:text-neutral-300'
              }`}
              title={p.desc}
            >
              <div className="text-[10px] font-mono leading-none">{p.label}</div>
              <div className="text-[11px] font-military tracking-wide truncate mt-0.5">
                {p.name}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
