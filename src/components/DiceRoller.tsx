import React, { useState } from 'react';
import { DiceRollResult } from '../types/wargame';
import { Dices, Sparkles, AlertTriangle } from 'lucide-react';

interface DiceRollerProps {
  onRoll: (result: DiceRollResult) => void;
  lastRoll?: DiceRollResult | null;
}

export const DiceRoller: React.FC<DiceRollerProps> = ({ onRoll, lastRoll }) => {
  const [isRolling, setIsRolling] = useState(false);
  const [customColored, setCustomColored] = useState(3);
  const [customWhite, setCustomWhite] = useState(4);
  const [isManualMode, setIsManualMode] = useState(false);

  const rollDice = () => {
    setIsRolling(true);
    setTimeout(() => {
      const c = Math.floor(Math.random() * 6) + 1;
      const w = Math.floor(Math.random() * 6) + 1;
      const total = c + w;
      const isSnakeEyes = c === 1 && w === 1;
      const isBoxcars = c === 6 && w === 6;
      const cowered = c === w && !isSnakeEyes;

      onRoll({
        coloredDie: c,
        whiteDie: w,
        total,
        isSnakeEyes,
        isBoxcars,
        cowered
      });
      setIsRolling(false);
    }, 350);
  };

  const applyManualRoll = () => {
    const total = customColored + customWhite;
    const isSnakeEyes = customColored === 1 && customWhite === 1;
    const isBoxcars = customColored === 6 && customWhite === 6;
    const cowered = customColored === customWhite && !isSnakeEyes;

    onRoll({
      coloredDie: customColored,
      whiteDie: customWhite,
      total,
      isSnakeEyes,
      isBoxcars,
      cowered
    });
  };

  return (
    <div className="bg-[#1b2027] border border-wargame-border rounded-xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3 border-b border-neutral-700/80 pb-2">
        <div className="flex items-center space-x-2 text-amber-400 font-military tracking-wide text-sm font-bold">
          <Dices className="w-5 h-5 text-amber-500" />
          <span>ASLSK TACTICAL 2d6 COMBAT ROLLER</span>
        </div>
        <button
          onClick={() => setIsManualMode(!isManualMode)}
          className="text-[11px] text-neutral-400 hover:text-white underline font-mono"
        >
          {isManualMode ? 'Random Roller' : 'Manual Entry'}
        </button>
      </div>

      <div className="flex flex-col items-center justify-center py-2">
        {/* Dice Display */}
        <div className="flex items-center space-x-5 mb-4">
          {/* Colored (Red) Die */}
          <div className="flex flex-col items-center">
            <div
              className={`w-14 h-14 bg-gradient-to-br from-red-600 to-red-800 rounded-xl border-2 border-red-400/80 shadow-lg flex items-center justify-center text-white text-2xl font-black font-mono transition-transform ${
                isRolling ? 'rotate-180 scale-90' : 'hover:scale-105'
              }`}
            >
              {lastRoll ? lastRoll.coloredDie : 3}
            </div>
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider mt-1">
              Colored (Red)
            </span>
          </div>

          <span className="text-xl font-bold text-neutral-500 font-mono">+</span>

          {/* White Die */}
          <div className="flex flex-col items-center">
            <div
              className={`w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-300 rounded-xl border-2 border-gray-400 shadow-lg flex items-center justify-center text-neutral-900 text-2xl font-black font-mono transition-transform ${
                isRolling ? '-rotate-180 scale-90' : 'hover:scale-105'
              }`}
            >
              {lastRoll ? lastRoll.whiteDie : 4}
            </div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider mt-1">
              White Die
            </span>
          </div>

          <span className="text-xl font-bold text-neutral-500 font-mono">=</span>

          {/* Total Result */}
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-neutral-900 rounded-xl border-2 border-amber-500/80 shadow-lg flex items-center justify-center text-amber-400 text-2xl font-black font-mono">
              {lastRoll ? lastRoll.total : 7}
            </div>
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mt-1">
              Total DR
            </span>
          </div>
        </div>

        {/* Tactical Roll Status Badges */}
        {lastRoll && (
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {lastRoll.isSnakeEyes && (
              <span className="flex items-center space-x-1 px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-600 text-xs font-bold animate-bounce">
                <Sparkles className="w-3.5 h-3.5" />
                <span>SNAKE EYES (1,1): Critical Hit / Potential Hero!</span>
              </span>
            )}
            {lastRoll.isBoxcars && (
              <span className="flex items-center space-x-1 px-2.5 py-1 rounded bg-red-950 text-red-300 border border-red-600 text-xs font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>BOXCARS (6,6): Breakdown / Casualty Reduction!</span>
              </span>
            )}
            {lastRoll.cowered && (
              <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-600 text-xs font-bold">
                Doubles Rolled: Cowering Check (1 column shift left if no leader) [ASLSK#3 §3.2.2]
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 text-[11px] font-mono">
              Hit Location:{' '}
              {lastRoll.coloredDie < lastRoll.whiteDie
                ? 'TURRET HIT (Colored < White)'
                : 'HULL HIT (Colored ≥ White)'}
            </span>
          </div>
        )}

        {/* Roller Action / Manual Sliders */}
        {!isManualMode ? (
          <button
            onClick={rollDice}
            disabled={isRolling}
            className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold font-military tracking-wider rounded-lg shadow-lg transition-all active:scale-98 text-sm"
          >
            {isRolling ? 'ROLLING DICE...' : 'ROLL 2d6 COMBAT DICE'}
          </button>
        ) : (
          <div className="w-full bg-neutral-900/80 p-3 rounded-lg border border-neutral-700 flex flex-col space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-red-400 font-bold">Colored Die:</span>
              <input
                type="range"
                min="1"
                max="6"
                value={customColored}
                onChange={(e) => setCustomColored(Number(e.target.value))}
                className="w-32 accent-red-500"
              />
              <span className="font-mono font-bold text-white w-4 text-right">
                {customColored}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-300 font-bold">White Die:</span>
              <input
                type="range"
                min="1"
                max="6"
                value={customWhite}
                onChange={(e) => setCustomWhite(Number(e.target.value))}
                className="w-32 accent-gray-300"
              />
              <span className="font-mono font-bold text-white w-4 text-right">
                {customWhite}
              </span>
            </div>
            <button
              onClick={applyManualRoll}
              className="mt-2 py-1.5 bg-neutral-700 hover:bg-neutral-600 text-white font-bold text-xs rounded transition-colors"
            >
              Set Manual Roll ({customColored + customWhite})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
