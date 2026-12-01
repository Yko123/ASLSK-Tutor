import React, { useState } from 'react';
import { AnyCounter, MMCCounter, SMCCounter, SWCounter, MarkerCounter, Nationality } from '../types/wargame';
import { 
  Package, 
  RotateCcw, 
  Trash2, 
  Plus, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp,
  Layers,
  Sparkles
} from 'lucide-react';
import { CounterView } from './CounterView';

interface CounterBankTrayProps {
  selectedHexId: string | null;
  selectedCounter: AnyCounter | null;
  onDeployCounter: (counter: AnyCounter, hexId: string) => void;
  onFlipCounter: (counterId: string, hexId: string) => void;
  onDeleteCounter: (counterId: string, hexId: string) => void;
  onClearHex: (hexId: string) => void;
}

export const CounterBankTray: React.FC<CounterBankTrayProps> = ({
  selectedHexId,
  selectedCounter,
  onDeployCounter,
  onFlipCounter,
  onDeleteCounter,
  onClearHex
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'MMC' | 'SMC' | 'SW' | 'MARKER'>('MMC');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Preset Counter Templates
  const mmcPresets: Partial<MMCCounter>[] = [
    { nationality: 'American', name: 'US 7-4-7 Paratrooper', fp: 7, range: 4, morale: 7, brokenMorale: 8, classType: 'E', isAssaultFire: true, smokeExponent: 3, isSelfRally: true },
    { nationality: 'American', name: 'US 6-6-6 First Line', fp: 6, range: 6, morale: 7, brokenMorale: 8, classType: '1', isAssaultFire: false },
    { nationality: 'American', name: 'US 3-4-7 Half-Squad', fp: 3, range: 4, morale: 7, brokenMorale: 8, classType: 'E', isHalfSquad: true },
    { nationality: 'German', name: 'German 4-6-7 First Line', fp: 4, range: 6, morale: 7, brokenMorale: 8, classType: '1' },
    { nationality: 'German', name: 'German 5-4-8 Second Line', fp: 5, range: 4, morale: 8, brokenMorale: 8, classType: '2', isAssaultFire: true },
    { nationality: 'German', name: 'German 8-3-8 Assault Eng.', fp: 8, range: 3, morale: 8, brokenMorale: 8, classType: 'E', isAssaultFire: true, smokeExponent: 3 },
    { nationality: 'German', name: 'German 2-4-8 Half-Squad', fp: 2, range: 4, morale: 7, brokenMorale: 8, classType: '1', isHalfSquad: true },
    { nationality: 'Russian', name: 'Russian 4-4-7 First Line', fp: 4, range: 4, morale: 7, brokenMorale: 8, classType: '1' },
    { nationality: 'Russian', name: 'Russian 6-2-8 Assault', fp: 6, range: 2, morale: 8, brokenMorale: 8, classType: 'E', isAssaultFire: true },
    { nationality: 'Russian', name: 'Russian 2-3-7 Half-Squad', fp: 2, range: 3, morale: 7, brokenMorale: 8, classType: '1', isHalfSquad: true },
    { nationality: 'British', name: 'British 4-5-8 First Line', fp: 4, range: 5, morale: 8, brokenMorale: 8, classType: '1', isAssaultFire: true }
  ];

  const smcPresets: Partial<SMCCounter>[] = [
    { nationality: 'American', name: 'US 9-2 Leader', morale: 9, brokenMorale: 9, leadershipDRM: -2 },
    { nationality: 'American', name: 'US 8-1 Leader', morale: 8, brokenMorale: 8, leadershipDRM: -1 },
    { nationality: 'German', name: 'German 9-1 Leader', morale: 9, brokenMorale: 9, leadershipDRM: -1 },
    { nationality: 'German', name: 'German 8-0 Leader', morale: 8, brokenMorale: 8, leadershipDRM: 0 },
    { nationality: 'Russian', name: 'Russian 9-1 Leader', morale: 9, brokenMorale: 9, leadershipDRM: -1 },
    { nationality: 'Russian', name: 'Russian 8-1 Leader', morale: 8, brokenMorale: 8, leadershipDRM: -1 },
    { nationality: 'Russian', name: 'Russian 7-0 Leader', morale: 7, brokenMorale: 7, leadershipDRM: 0 }
  ];

  const swPresets: Partial<SWCounter>[] = [
    { nationality: 'American', name: 'US BAZ 43', swType: 'BAZ', fp: 8, range: 4, portageCost: 1, breakdownNum: 11 },
    { nationality: 'German', name: 'German MMG', swType: 'MMG', fp: 4, range: 10, rof: 2, portageCost: 1, breakdownNum: 11 },
    { nationality: 'German', name: 'German LMG', swType: 'LMG', fp: 3, range: 8, rof: 1, portageCost: 1, breakdownNum: 11 },
    { nationality: 'German', name: 'German HMG', swType: 'HMG', fp: 5, range: 12, rof: 2, portageCost: 2, breakdownNum: 12 },
    { nationality: 'German', name: 'Panzerfaust (PF)', swType: 'PF', fp: 16, range: 3, portageCost: 0, breakdownNum: 12 },
    { nationality: 'Russian', name: 'Russian LMG', swType: 'LMG', fp: 2, range: 6, rof: 1, portageCost: 1, breakdownNum: 11 },
    { nationality: 'Russian', name: 'Russian MMG', swType: 'MMG', fp: 4, range: 10, rof: 2, portageCost: 1, breakdownNum: 11 },
    { nationality: 'German', name: 'Flamethrower (FT)', swType: 'FT', fp: 24, range: 1, portageCost: 2, breakdownNum: 10 },
    { nationality: 'American', name: 'Demolition Charge (DC)', swType: 'DC', fp: 30, range: 1, portageCost: 1, breakdownNum: 12 }
  ];

  const markerPresets: { type: MarkerCounter['type']; label: string; value?: number | string; colorClass: string }[] = [
    { type: 'PrepFire', label: 'Prep Fire', colorClass: 'bg-amber-600' },
    { type: 'FirstFire', label: 'First Fire', colorClass: 'bg-amber-400 text-black' },
    { type: 'FinalFire', label: 'Final Fire', colorClass: 'bg-red-700' },
    { type: 'ResidualFP', label: '2 Residual FP', value: 2, colorClass: 'bg-sky-200 text-sky-950' },
    { type: 'ResidualFP', label: '4 Residual FP', value: 4, colorClass: 'bg-sky-200 text-sky-950' },
    { type: 'ResidualFP', label: '6 Residual FP', value: 6, colorClass: 'bg-sky-200 text-sky-950' },
    { type: 'DM', label: 'Desperation Morale (DM)', colorClass: 'bg-red-600' },
    { type: 'Pin', label: 'Pin Counter', colorClass: 'bg-yellow-400 text-black' },
    { type: 'CX', label: 'CX (Double Time)', colorClass: 'bg-neutral-800 text-yellow-300' },
    { type: 'Melee', label: '⚔️ Melee Marker', colorClass: 'bg-red-800 text-amber-200' }
  ];

  const handleDeployMMC = (p: Partial<MMCCounter>) => {
    if (!selectedHexId) {
      showFeedback('⚠️ Select a hex on the board first to deploy this counter!');
      return;
    }
    const counter: MMCCounter = {
      id: `mmc-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      kind: 'MMC',
      nationality: p.nationality || 'American',
      name: p.name || 'Squad',
      fp: p.fp || 4,
      range: p.range || 6,
      morale: p.morale || 7,
      brokenMorale: p.brokenMorale || 8,
      classType: p.classType || '1',
      isHalfSquad: p.isHalfSquad,
      isAssaultFire: p.isAssaultFire,
      smokeExponent: p.smokeExponent,
      isSelfRally: p.isSelfRally,
      isBroken: false,
      isPinned: false,
      isCX: false,
      isPrepFired: false,
      isFirstFired: false,
      isFinalFired: false,
      isDM: false,
      isMelee: false,
      spentMF: 0,
      possessedSWIds: []
    };
    onDeployCounter(counter, selectedHexId);
    showFeedback(`✓ Deployed ${counter.name} to Hex ${selectedHexId}!`);
  };

  const handleDeploySMC = (p: Partial<SMCCounter>) => {
    if (!selectedHexId) {
      showFeedback('⚠️ Select a hex on the board first to deploy this leader!');
      return;
    }
    const counter: SMCCounter = {
      id: `smc-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      kind: 'SMC',
      nationality: p.nationality || 'American',
      name: p.name || 'Leader',
      morale: p.morale || 9,
      brokenMorale: p.brokenMorale || 9,
      leadershipDRM: p.leadershipDRM ?? -1,
      isBroken: false,
      isPinned: false,
      isWounded: false,
      isCX: false,
      isPrepFired: false,
      isFirstFired: false,
      isFinalFired: false,
      isDM: false,
      isMelee: false,
      spentMF: 0,
      possessedSWIds: []
    };
    onDeployCounter(counter, selectedHexId);
    showFeedback(`✓ Deployed ${counter.name} to Hex ${selectedHexId}!`);
  };

  const handleDeploySW = (p: Partial<SWCounter>) => {
    if (!selectedHexId) {
      showFeedback('⚠️ Select a hex on the board first to deploy this weapon!');
      return;
    }
    const counter: SWCounter = {
      id: `sw-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      kind: 'SW',
      nationality: p.nationality || 'German',
      name: p.name || 'Support Weapon',
      swType: p.swType || 'LMG',
      fp: p.fp || 4,
      range: p.range || 8,
      portageCost: p.portageCost ?? 1,
      rof: p.rof,
      breakdownNum: p.breakdownNum || 11,
      isMalf: false
    };
    onDeployCounter(counter, selectedHexId);
    showFeedback(`✓ Deployed ${counter.name} to Hex ${selectedHexId}!`);
  };

  const handleDeployMarker = (m: typeof markerPresets[0]) => {
    if (!selectedHexId) {
      showFeedback('⚠️ Select a hex on the board first to place this marker!');
      return;
    }
    const counter: MarkerCounter = {
      id: `marker-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      kind: 'Marker',
      type: m.type,
      value: m.value
    };
    onDeployCounter(counter, selectedHexId);
    showFeedback(`✓ Placed ${m.label} on Hex ${selectedHexId}!`);
  };

  return (
    <div className="bg-[#151921] border border-neutral-700/80 rounded-xl shadow-xl overflow-hidden transition-all">
      {/* Header Strip & Toggle */}
      <div className="px-4 py-2.5 bg-[#1a212c] flex items-center justify-between border-b border-neutral-700/60">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-white font-military tracking-wide">
            COUNTER BANK & DEPLOYMENT TRAY
          </span>
          <span className="text-[10px] font-mono bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded border border-neutral-700">
            {selectedHexId ? `Target: Hex ${selectedHexId}` : 'Click hex on board to target'}
          </span>
        </div>

        {/* Selected Counter Quick Controls */}
        <div className="flex items-center gap-2">
          {selectedCounter && selectedHexId && (
            <>
              {/* FLIP COUNTER BUTTON */}
              <button
                onClick={() => onFlipCounter(selectedCounter.id, selectedHexId)}
                className="px-2.5 py-1 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/50 rounded-lg text-xs font-mono font-bold text-amber-300 flex items-center gap-1 transition-all shadow-sm"
                title="Flip counter between Good Order and Broken/Malfunctioned side"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  Flip Counter ({((selectedCounter as any).isBroken || (selectedCounter as any).isMalf) ? 'To Good Order' : 'To Broken Side'})
                </span>
              </button>

              {/* DELETE SELECTED COUNTER */}
              <button
                onClick={() => onDeleteCounter(selectedCounter.id, selectedHexId)}
                className="p-1.5 bg-red-950/60 hover:bg-red-900 border border-red-700 rounded-lg text-red-300 transition-all"
                title="Remove selected counter from hex"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {selectedHexId && (
            <button
              onClick={() => onClearHex(selectedHexId)}
              className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg text-[11px] font-mono text-neutral-400 hover:text-white transition-all"
              title="Clear all counters in this hex"
            >
              Clear Hex
            </button>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg text-xs font-mono text-amber-400 flex items-center gap-1 transition-all"
          >
            <span>{isOpen ? 'Collapse Tray' : 'Open Counter Bank'}</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Temporary Feedback Banner */}
      {feedbackMsg && (
        <div className="bg-amber-500/20 border-b border-amber-500/40 px-4 py-1 text-xs font-mono text-amber-300 flex items-center gap-2 animate-in fade-in">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Expandable Tray Contents */}
      {isOpen && (
        <div className="p-4 space-y-3 bg-[#11151c] animate-in fade-in">
          {/* Sub-Category Tabs */}
          <div className="flex gap-2 border-b border-neutral-800 pb-2">
            <button
              onClick={() => setActiveTab('MMC')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'MMC' ? 'bg-amber-500 text-black shadow' : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
              }`}
            >
              Squads (MMC)
            </button>
            <button
              onClick={() => setActiveTab('SMC')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'SMC' ? 'bg-amber-500 text-black shadow' : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
              }`}
            >
              Leaders (SMC)
            </button>
            <button
              onClick={() => setActiveTab('SW')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'SW' ? 'bg-amber-500 text-black shadow' : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
              }`}
            >
              Support Weapons (SW)
            </button>
            <button
              onClick={() => setActiveTab('MARKER')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                activeTab === 'MARKER' ? 'bg-amber-500 text-black shadow' : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
              }`}
            >
              Informational Markers
            </button>
          </div>

          {/* MMC Squads Palette */}
          {activeTab === 'MMC' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {mmcPresets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDeployMMC(p)}
                  className="p-2 bg-[#171d26] hover:bg-[#202936] border border-neutral-800 hover:border-amber-500/70 rounded-lg text-left transition-all flex flex-col justify-between group shadow-sm"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-200 group-hover:text-amber-300">
                    <span className="truncate">{p.name}</span>
                    <Plus className="w-3 h-3 text-neutral-500 group-hover:text-amber-400 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mt-1 pt-1 border-t border-neutral-800">
                    <span>{p.fp}-{p.range}-{p.morale}</span>
                    <span className="text-amber-400 font-bold">{p.classType}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* SMC Leaders Palette */}
          {activeTab === 'SMC' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {smcPresets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDeploySMC(p)}
                  className="p-2 bg-[#171d26] hover:bg-[#202936] border border-neutral-800 hover:border-amber-500/70 rounded-lg text-left transition-all flex flex-col justify-between group shadow-sm"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-200 group-hover:text-amber-300">
                    <span className="truncate">{p.name}</span>
                    <Plus className="w-3 h-3 text-neutral-500 group-hover:text-amber-400 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mt-1 pt-1 border-t border-neutral-800">
                    <span>Morale: {p.morale}</span>
                    <span className="text-emerald-400 font-bold">{p.leadershipDRM} DRM</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* SW Support Weapons Palette */}
          {activeTab === 'SW' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {swPresets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDeploySW(p)}
                  className="p-2 bg-[#171d26] hover:bg-[#202936] border border-neutral-800 hover:border-amber-500/70 rounded-lg text-left transition-all flex flex-col justify-between group shadow-sm"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-neutral-200 group-hover:text-amber-300">
                    <span className="truncate">{p.name}</span>
                    <Plus className="w-3 h-3 text-neutral-500 group-hover:text-amber-400 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mt-1 pt-1 border-t border-neutral-800">
                    <span>{p.fp} FP &bull; R{p.range}</span>
                    <span className="text-amber-400">{p.rof ? `ROF ${p.rof}` : `${p.portageCost}PP`}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Markers Palette */}
          {activeTab === 'MARKER' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {markerPresets.map((m, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDeployMarker(m)}
                  className={`p-2 rounded-lg text-xs font-mono font-bold border border-neutral-700/80 shadow transition-all flex items-center justify-between hover:scale-102 ${m.colorClass}`}
                >
                  <span>{m.label}</span>
                  <Plus className="w-3.5 h-3.5 shrink-0 opacity-80" />
                </button>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span>Click any counter above to spawn it in the selected hex on the map.</span>
            <span>ASLSK #3 Authoritative Counter Set</span>
          </div>
        </div>
      )}
    </div>
  );
};
