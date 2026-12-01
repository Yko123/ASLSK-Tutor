import React, { useState } from 'react';
import { DiceRollResult, AnyCounter, MMCCounter, SMCCounter } from '../types/wargame';
import { resolveIFT, CLOSE_COMBAT_ODDS, IFT_DATA } from '../data/qrdc';
import { Dices, Flame, Shield, AlertTriangle, CheckCircle, Award, X, Sparkles } from 'lucide-react';
import { CounterView } from './CounterView';

export type DefenderCombatStatus = 'UNHARMED' | 'PINNED' | 'BROKEN' | 'ELIMINATED' | 'REDUCED' | 'REDUCED_BROKEN';

export interface CombatDetails {
  combatType: 'IFT' | 'CLOSE_COMBAT' | 'DEFENSIVE_FIRE';
  firerUnits: AnyCounter[];
  firerHex: string;
  targetHex: string;
  targetUnits: AnyCounter[];
  baseFP: number;
  multiplier: number; // e.g. 2 for PBF, 0.5 for Long Range
  effectiveFP: number;
  initialColumn: number;
  drmBreakdown: { label: string; value: number }[];
  netDRM: number;
  hasLeader: boolean;
  targetTEM: number;
}

interface CombatResolutionModalProps {
  combat: CombatDetails;
  onClose: () => void;
  onCompleteCombat: (result: {
    iftResult?: string;
    finalDR: number;
    defenderStatus: DefenderCombatStatus;
    residualFPPlaced?: number;
    targetHex: string;
    firerHex: string;
    isMelee?: boolean;
  }) => void;
}

export const CombatResolutionModal: React.FC<CombatResolutionModalProps> = ({
  combat,
  onClose,
  onCompleteCombat
}) => {
  // Steps: 1. Review Planned Firepower -> 2. Roll Combat Dice -> 3. Cross-reference Table -> 4. Defender Morale Check (if applicable) -> 5. Summary & Map Update
  const [step, setStep] = useState<'AUDIT' | 'ROLL' | 'TABLE' | 'MORALE_CHECK' | 'COMPLETE'>('AUDIT');

  // Combat Dice State
  const [combatRoll, setCombatRoll] = useState<DiceRollResult | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [cowered, setCowered] = useState(false);
  const [finalColumn, setFinalColumn] = useState<number>(combat.initialColumn);
  const [tableResult, setTableResult] = useState<string>('-');

  // Defender Morale Check State
  const [defenderRoll, setDefenderRoll] = useState<DiceRollResult | null>(null);
  const [defenderStatus, setDefenderStatus] = useState<DefenderCombatStatus>('UNHARMED');

  // Handle Roll for Combat
  const handleRollCombat = () => {
    setIsRolling(true);
    setTimeout(() => {
      const c = Math.floor(Math.random() * 6) + 1;
      const w = Math.floor(Math.random() * 6) + 1;
      const total = c + w;
      const isSnakeEyes = c === 1 && w === 1;
      const isBoxcars = c === 6 && w === 6;
      const isDoubles = c === w;

      const rollRes: DiceRollResult = {
        coloredDie: c,
        whiteDie: w,
        total,
        isSnakeEyes,
        isBoxcars,
        cowered: isDoubles && !combat.hasLeader
      };

      setCombatRoll(rollRes);

      if (combat.combatType === 'CLOSE_COMBAT') {
        // Close Combat Resolution on CCT
        // Ratio of firer FP to target FP
        const targetFP = combat.targetUnits.reduce((acc, u) => acc + ((u as any).fp || 4), 0) || 4;
        const ratio = combat.baseFP / targetFP;
        let killNum = 5; // default 1:1
        for (const entry of CLOSE_COMBAT_ODDS) {
          if (ratio >= entry.ratio) {
            killNum = entry.killNum;
          }
        }

        const finalDR = total + combat.netDRM;
        if (finalDR <= killNum) {
          setTableResult(`KILL (DR ${finalDR} <= ${killNum})`);
          setDefenderStatus('ELIMINATED');
        } else {
          setTableResult(`SURVIVED (DR ${finalDR} > ${killNum}) -> MELEE`);
          setDefenderStatus('UNHARMED');
        }
        setStep('TABLE');
      } else {
        // IFT Resolution
        const finalDR = total + combat.netDRM;
        const iftRes = resolveIFT(combat.effectiveFP, finalDR, isDoubles, combat.hasLeader);
        setCowered(iftRes.isCowering);
        setFinalColumn(iftRes.column);
        setTableResult(iftRes.result);

        if (iftRes.result.includes('KIA')) {
          setDefenderStatus('ELIMINATED');
        } else if (iftRes.result === '-') {
          setDefenderStatus('UNHARMED');
        }

        setStep('TABLE');
      }
      setIsRolling(false);
    }, 400);
  };

  // Determine if Morale Check is needed
  const isKResult = tableResult.startsWith('K/');
  const needsMoraleCheck = tableResult.includes('MC') || tableResult.includes('PTC') || isKResult;
  const targetCounter = combat.targetUnits[0];
  const targetMorale = (targetCounter as MMCCounter)?.morale || 7;
  const isTargetHalfSquad = (targetCounter as MMCCounter)?.isHalfSquad || false;

  // Handle Defender Morale Check Roll
  const handleRollDefenderMorale = () => {
    setIsRolling(true);
    setTimeout(() => {
      const c = Math.floor(Math.random() * 6) + 1;
      const w = Math.floor(Math.random() * 6) + 1;
      const total = c + w;

      const rollRes: DiceRollResult = {
        coloredDie: c,
        whiteDie: w,
        total,
        isSnakeEyes: c === 1 && w === 1,
        isBoxcars: c === 6 && w === 6,
        cowered: false
      };
      setDefenderRoll(rollRes);

      // Parse MC modifier
      let mcMod = 0;
      if (tableResult === 'NMC') mcMod = 0;
      else if (tableResult === '1MC') mcMod = 1;
      else if (tableResult === '2MC') mcMod = 2;
      else if (tableResult === '3MC') mcMod = 3;
      else if (tableResult === '4MC') mcMod = 4;
      else if (isKResult) {
        mcMod = parseInt(tableResult.split('/')[1], 10) || 1;
      }

      if (tableResult === 'PTC') {
        if (total > targetMorale) {
          setDefenderStatus('PINNED');
        } else {
          setDefenderStatus('UNHARMED');
        }
      } else if (isKResult) {
        // Under ASLSK #3 §3.2.2: K/# causes immediate Casualty Reduction,
        // and all surviving units must take a #MC!
        if (isTargetHalfSquad || rollRes.isBoxcars) {
          // If already a half squad or rolls boxcars (12) on MC -> eliminated!
          setDefenderStatus('ELIMINATED');
        } else if (total + mcMod > targetMorale) {
          // Failed MC -> Reduced to Half-Squad AND Broken
          setDefenderStatus('REDUCED_BROKEN');
        } else {
          // Passed MC -> Reduced to Good Order Half-Squad
          setDefenderStatus('REDUCED');
        }
      } else {
        // Standard Morale Check (NMC, 1MC, 2MC, 3MC, 4MC)
        if (rollRes.isBoxcars) {
          // Under ASLSK §3.2.2 & §3.4: Original DR 12 on MC causes Casualty Reduction!
          if (isTargetHalfSquad) {
            setDefenderStatus('ELIMINATED');
          } else {
            setDefenderStatus('REDUCED_BROKEN');
          }
        } else if (total + mcMod > targetMorale) {
          setDefenderStatus('BROKEN');
        } else {
          setDefenderStatus('UNHARMED');
        }
      }

      setStep('COMPLETE');
      setIsRolling(false);
    }, 400);
  };

  // Residual FP to place if defensive fire
  const residualFP = combat.combatType === 'DEFENSIVE_FIRE' ? Math.min(12, Math.floor(finalColumn / 2)) : undefined;

  const handleFinish = () => {
    onCompleteCombat({
      iftResult: tableResult,
      finalDR: (combatRoll?.total || 7) + combat.netDRM,
      defenderStatus: tableResult.includes('KIA') ? 'ELIMINATED' : defenderStatus,
      residualFPPlaced: residualFP,
      targetHex: combat.targetHex,
      firerHex: combat.firerHex,
      isMelee: combat.combatType === 'CLOSE_COMBAT' && defenderStatus === 'UNHARMED'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#181d24] border border-amber-500/80 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#12161b] px-6 py-4 border-b border-neutral-700/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center font-bold text-black shadow">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-military font-bold text-lg text-amber-400 tracking-wide">
                {combat.combatType === 'CLOSE_COMBAT'
                  ? 'CLOSE COMBAT RESOLUTION (CCT) [ASLSK#3 §3.8]'
                  : combat.combatType === 'DEFENSIVE_FIRE'
                  ? 'DEFENSIVE FIRST FIRE & RESIDUAL RESOLUTION [ASLSK#3 §3.3.3]'
                  : 'TACTICAL COMBAT RESOLUTION (IFT) [ASLSK#3 §3.2.2]'}
              </h3>
              <p className="text-xs text-neutral-400">
                Authoritative ASLSK table lookup, dice roll auditing & physical counter resolution
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col space-y-5 text-xs text-neutral-200 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Planned Firepower Audit */}
          <div className="bg-[#111418] p-4 rounded-xl border border-neutral-700/80 flex flex-col space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                1. PLANNED FIREPOWER & MODIFIERS AUDIT
              </span>
              <span className="font-mono text-neutral-400">
                Hex {combat.firerHex} ➜ Hex {combat.targetHex}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-neutral-900/90 p-2.5 rounded-lg border border-neutral-800 text-center">
                <span className="text-neutral-400 block text-[10px]">BASE FIREPOWER</span>
                <span className="font-black text-base text-white font-mono">{combat.baseFP} FP</span>
                {combat.multiplier !== 1 && (
                  <span className="text-[10px] text-amber-400 block font-bold">
                    {combat.multiplier === 2 ? 'PBF (x2)' : 'Long Range (x0.5)'}
                  </span>
                )}
              </div>

              <div className="bg-neutral-900/90 p-2.5 rounded-lg border border-neutral-800 text-center">
                <span className="text-neutral-400 block text-[10px]">EFFECTIVE FP</span>
                <span className="font-black text-base text-amber-400 font-mono">
                  {combat.effectiveFP} FP
                </span>
                <span className="text-[10px] text-neutral-400 block">
                  Column: <strong className="text-white font-mono">{combat.initialColumn} FP</strong>
                </span>
              </div>

              <div className="bg-neutral-900/90 p-2.5 rounded-lg border border-neutral-800 text-center">
                <span className="text-neutral-400 block text-[10px]">DEFENDER TEM</span>
                <span className="font-black text-base text-white font-mono">
                  +{combat.targetTEM} DRM
                </span>
                <span className="text-[10px] text-neutral-400 block">Terrain Cover</span>
              </div>

              <div className="bg-neutral-900/90 p-2.5 rounded-lg border border-neutral-800 text-center">
                <span className="text-neutral-400 block text-[10px]">NET ROLL MODIFIER</span>
                <span
                  className={`font-black text-base font-mono ${
                    combat.netDRM < 0 ? 'text-emerald-400' : combat.netDRM > 0 ? 'text-amber-400' : 'text-neutral-200'
                  }`}
                >
                  {combat.netDRM > 0 ? `+${combat.netDRM}` : combat.netDRM} DRM
                </span>
                <span className="text-[10px] text-neutral-400 block">Applied to 2d6</span>
              </div>
            </div>

            {/* DRM Line Item Breakdown */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[10px] text-neutral-400 font-bold">MODIFIERS APPLIED:</span>
              {combat.drmBreakdown.map((drm, idx) => (
                <span
                  key={idx}
                  className="bg-neutral-800 px-2 py-0.5 rounded text-[11px] font-mono border border-neutral-700"
                >
                  {drm.label}: <strong className={drm.value > 0 ? 'text-amber-300' : 'text-emerald-400'}>
                    {drm.value > 0 ? `+${drm.value}` : drm.value}
                  </strong>
                </span>
              ))}
            </div>
          </div>

          {/* Section 2: Combat Dice Roll */}
          <div className="bg-[#111418] p-4 rounded-xl border border-neutral-700/80 flex flex-col items-center justify-center space-y-4">
            <div className="w-full flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                2. ROLL TACTICAL 2d6 COMBAT DICE
              </span>
              {cowered && (
                <span className="bg-red-950 text-red-300 border border-red-700 px-2 py-0.5 rounded font-bold text-[10px] flex items-center space-x-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>COWERING (Col Shift Left!) [ASLSK#3 §3.2.2]</span>
                </span>
              )}
            </div>

            {/* Dice Display */}
            <div className="flex items-center space-x-6 py-2">
              <div className="flex flex-col items-center">
                <div
                  className={`w-14 h-14 bg-gradient-to-br from-red-600 to-red-800 rounded-xl border-2 border-red-400 shadow-xl flex items-center justify-center text-white text-2xl font-black font-mono transition-transform ${
                    isRolling ? 'rotate-180 scale-90' : ''
                  }`}
                >
                  {combatRoll ? combatRoll.coloredDie : '?'}
                </div>
                <span className="text-[10px] font-bold text-red-400 mt-1 uppercase">Colored Die</span>
              </div>

              <span className="text-2xl font-black text-neutral-500 font-mono">+</span>

              <div className="flex flex-col items-center">
                <div
                  className={`w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-300 rounded-xl border-2 border-gray-400 shadow-xl flex items-center justify-center text-neutral-900 text-2xl font-black font-mono transition-transform ${
                    isRolling ? '-rotate-180 scale-90' : ''
                  }`}
                >
                  {combatRoll ? combatRoll.whiteDie : '?'}
                </div>
                <span className="text-[10px] font-bold text-gray-300 mt-1 uppercase">White Die</span>
              </div>

              <span className="text-2xl font-black text-neutral-500 font-mono">=</span>

              <div className="flex flex-col items-center">
                <div className="w-16 h-14 bg-neutral-900 rounded-xl border border-amber-500/80 shadow-xl flex items-center justify-center text-amber-300 text-2xl font-black font-mono">
                  {combatRoll ? combatRoll.total : '-'}
                </div>
                <span className="text-[10px] font-bold text-amber-400 mt-1 uppercase">Original DR</span>
              </div>

              {combatRoll && (
                <>
                  <span className="text-xl font-bold text-neutral-500 font-mono">
                    {combat.netDRM >= 0 ? `+ ${combat.netDRM}` : `- ${Math.abs(combat.netDRM)}`} =
                  </span>
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-14 bg-amber-600 rounded-xl border border-amber-400 shadow-xl flex items-center justify-center text-black text-2xl font-black font-mono">
                      {combatRoll.total + combat.netDRM}
                    </div>
                    <span className="text-[10px] font-bold text-amber-300 mt-1 uppercase">Final DR</span>
                  </div>
                </>
              )}
            </div>

            {!combatRoll && (
              <button
                onClick={handleRollCombat}
                disabled={isRolling}
                className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-military font-bold text-sm tracking-wider rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
              >
                <Dices className="w-5 h-5" />
                <span>ROLL COMBAT DICE (2d6)</span>
              </button>
            )}
          </div>

          {/* Section 3: Table Lookup & Cross-Reference Result */}
          {combatRoll && (
            <div className="bg-[#111418] p-4 rounded-xl border border-neutral-700/80 flex flex-col space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                  3. TABLE CROSS-REFERENCE RESULT
                </span>
                <span className="font-mono text-neutral-400">
                  {combat.combatType === 'CLOSE_COMBAT' ? 'Close Combat Table (CCT)' : `IFT Column: ${finalColumn} FP`}
                </span>
              </div>

              <div className="bg-neutral-900/90 p-3 rounded-lg border border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-neutral-400 block text-[10px]">COMBAT EFFECT SCORE:</span>
                  <span className="text-xl font-black font-mono text-amber-300">{tableResult}</span>
                  <span className="text-[11px] text-neutral-300 block mt-0.5">
                    {tableResult.includes('KIA')
                      ? 'Kill in Action! Target squad suffers immediate casualty elimination [ASLSK#3 §3.2.2].'
                      : isKResult
                      ? `Casualty Reduction + Morale Check (${tableResult})! Target full squad immediately suffers Casualty Reduction (reduced to a Half-Squad), and the surviving half-squad must roll a ${tableResult.split('/')[1]}MC [ASLSK#3 §3.2.2]!`
                      : tableResult.includes('MC')
                      ? `Target squad must roll Morale Check (${tableResult}) or Break [ASLSK#3 §3.2.2]!`
                      : tableResult.includes('PTC')
                      ? 'Pin Task Check: Target squad must check morale or receive Pin counter [ASLSK#3 §3.2.2].'
                      : tableResult.includes('KILL')
                      ? 'Close Combat hit! Defender eliminated in hand-to-hand combat [ASLSK#3 §3.8].'
                      : tableResult.includes('MELEE')
                      ? 'No elimination scored! Surviving units locked in Melee [ASLSK#3 §3.8].'
                      : 'No effect produced on target squad (higher roll needed on this column).'}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-neutral-400 block text-[10px]">RULE ENFORCEMENT</span>
                  <span className="font-mono text-amber-400 font-bold">
                    {combat.combatType === 'CLOSE_COMBAT' ? 'ASLSK #3 §3.8' : 'ASLSK #3 §3.2.2'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Section 4: Target Unit Morale Check Roll (if applicable) */}
          {combatRoll && needsMoraleCheck && (
            <div className="bg-[#111418] p-4 rounded-xl border border-neutral-700/80 flex flex-col space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                  4. DEFENDER MORALE CHECK ({isKResult ? `${tableResult.split('/')[1]}MC (Following Casualty Reduction)` : tableResult})
                </span>
                <span className="font-mono text-neutral-400">
                  Target Squad Morale: <strong className="text-white">{targetMorale}</strong>
                </span>
              </div>

              {isKResult && (
                <div className="bg-amber-950/40 border border-amber-600/40 rounded-lg p-2.5 flex items-center space-x-2 text-amber-200 text-[11px]">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    <strong>Casualty Reduction Applied:</strong> Target full squad is casualty reduced to a <strong>Half-Squad</strong>. The surviving half-squad must now resolve the <strong>+{tableResult.split('/')[1]} Morale Check</strong>!
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-900/90 p-3 rounded-lg border border-neutral-800">
                <div className="flex items-center space-x-3">
                  {targetCounter && <CounterView counter={targetCounter} size="sm" />}
                  <div>
                    <span className="font-bold text-white block">
                      {isKResult ? `${(targetCounter as any)?.name || 'Defender Squad'} (Reduced to Half-Squad)` : (targetCounter as any)?.name || 'Defender Squad'}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Must roll 2d6 {tableResult === 'NMC' ? '' : `+ ${isKResult ? tableResult.split('/')[1] : tableResult[0]}`} &le; Morale ({targetMorale})
                    </span>
                  </div>
                </div>

                {!defenderRoll ? (
                  <button
                    onClick={handleRollDefenderMorale}
                    disabled={isRolling}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold font-military rounded-lg tracking-wide shadow flex items-center space-x-1.5 transition-colors"
                  >
                    <Dices className="w-4 h-4" />
                    <span>ROLL DEFENDER MORALE CHECK</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-base font-black text-white">
                      Rolled: {defenderRoll.total}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded text-xs font-bold font-mono ${
                        defenderStatus === 'ELIMINATED'
                          ? 'bg-red-950 text-red-300 border border-red-700'
                          : defenderStatus === 'REDUCED_BROKEN' || defenderStatus === 'BROKEN'
                          ? 'bg-red-950 text-red-300 border border-red-700'
                          : defenderStatus === 'REDUCED'
                          ? 'bg-amber-950 text-amber-300 border border-amber-700'
                          : defenderStatus === 'PINNED'
                          ? 'bg-yellow-950 text-yellow-300 border border-yellow-700'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      }`}
                    >
                      {defenderStatus === 'ELIMINATED'
                        ? 'ELIMINATED (CASUALTY REDUCTION)'
                        : defenderStatus === 'REDUCED_BROKEN'
                        ? 'FAILED: BROKEN HALF-SQUAD (FLIP & DM)'
                        : defenderStatus === 'REDUCED'
                        ? 'PASSED: GOOD ORDER HALF-SQUAD'
                        : defenderStatus === 'BROKEN'
                        ? 'FAILED: BROKEN (FLIP & DM)'
                        : defenderStatus === 'PINNED'
                        ? 'PINNED'
                        : 'PASSED: GOOD ORDER'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Section 5: Physical Counter Placements Summary */}
          {combatRoll && (!needsMoraleCheck || defenderRoll) && (
            <div className="bg-[#111418] p-4 rounded-xl border border-neutral-700/80 flex flex-col space-y-2 animate-in fade-in">
              <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                5. PHYSICAL MAPBOARD COUNTER PLACEMENTS
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="bg-neutral-800 text-neutral-200 border border-neutral-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>
                    Firer Hex {combat.firerHex}: Placed{' '}
                    <strong className="text-amber-400">
                      {combat.combatType === 'DEFENSIVE_FIRE' ? 'First Fire' : 'Prep Fire'}
                    </strong>{' '}
                    Marker
                  </span>
                </span>

                {residualFP !== undefined && residualFP > 0 && (
                  <span className="bg-sky-950 text-sky-200 border border-sky-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                    <span>
                      Target Hex {combat.targetHex}: Placed{' '}
                      <strong className="text-sky-300">{residualFP} Residual FP</strong> Counter [ASLSK#3 §3.3.5]
                    </span>
                  </span>
                )}

                {defenderStatus === 'REDUCED' && (
                  <span className="bg-amber-950 text-amber-200 border border-amber-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>
                      Target Hex {combat.targetHex}: Reduced full squad to{' '}
                      <strong className="text-amber-300">Good Order Half-Squad</strong> [ASLSK#3 §3.2.2]
                    </span>
                  </span>
                )}

                {defenderStatus === 'REDUCED_BROKEN' && (
                  <span className="bg-red-950 text-red-200 border border-red-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>
                      Target Hex {combat.targetHex}: Reduced to{' '}
                      <strong className="text-red-300">Half-Squad</strong> + Flipped to{' '}
                      <strong className="text-red-300">Broken Side</strong> + Placed{' '}
                      <strong className="text-red-300">DM</strong> Counter [ASLSK#3 §3.2.2 & §3.6]
                    </span>
                  </span>
                )}

                {defenderStatus === 'BROKEN' && (
                  <span className="bg-red-950 text-red-200 border border-red-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>
                      Target Hex {combat.targetHex}: Flipped to{' '}
                      <strong className="text-red-300">Broken Side</strong> + Placed{' '}
                      <strong className="text-red-300">DM</strong> Counter [ASLSK#3 §3.2.2 & §3.6]
                    </span>
                  </span>
                )}

                {defenderStatus === 'PINNED' && (
                  <span className="bg-yellow-950 text-yellow-200 border border-yellow-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                    <span>
                      Target Hex {combat.targetHex}: Placed{' '}
                      <strong className="text-yellow-300">Pin</strong> Counter [ASLSK#3 §3.2.2]
                    </span>
                  </span>
                )}

                {defenderStatus === 'ELIMINATED' && (
                  <span className="bg-red-950 text-red-200 border border-red-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>
                      Target Hex {combat.targetHex}: Target Squad{' '}
                      <strong className="text-red-400">Eliminated</strong> from Mapboard [ASLSK#3 §3.2.2]
                    </span>
                  </span>
                )}

                {combat.combatType === 'CLOSE_COMBAT' && defenderStatus === 'UNHARMED' && (
                  <span className="bg-red-950 text-amber-200 border border-red-700 px-2.5 py-1 rounded text-[11px] flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-400"></span>
                    <span>
                      Contested Hex {combat.targetHex}: Placed{' '}
                      <strong className="text-amber-300">Melee Counter</strong> [ASLSK#3 §3.8]
                    </span>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#12161b] px-6 py-3.5 border-t border-neutral-700/80 flex items-center justify-between">
          <span className="text-[11px] text-neutral-400 font-mono">
            ASLSK Starter Kit #3 Tactical Engine
          </span>
          {combatRoll && (!needsMoraleCheck || defenderRoll) ? (
            <button
              onClick={handleFinish}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-military font-bold text-xs tracking-wider rounded-lg shadow-lg flex items-center space-x-1.5 transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>APPLY TO MAPBOARD & COMPLETE COMBAT</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs rounded-lg transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
