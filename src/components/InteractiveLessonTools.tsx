import React, { useState } from 'react';
import { Shield, Compass, Sparkles, AlertTriangle, Eye, CheckCircle2, RotateCcw, Award, Dices } from 'lucide-react';
import { TERRAIN_DATA } from '../data/qrdc';
import { GlossaryText } from './GlossaryText';

// -------------------------------------------------------------
// Tool 1: Interactive Terrain Explorer (Lesson 1.1)
// -------------------------------------------------------------
export const TerrainExplorerTool: React.FC = () => {
  const [selectedTerrain, setSelectedTerrain] = useState<string>('Stone Building');

  const terrains = [
    { name: 'Open Ground', color: '#688c58', type: 'Open', tem: '+0', mf: '1 MF', hindrance: 'None', obstacle: 'No', desc: 'Any hex devoid of printed terrain. Subject to -1 FFMO and -1 FFNAM during DFF.' },
    { name: 'Stone Building', color: '#525b68', type: 'Building', tem: '+3', mf: '2 MF', hindrance: 'None', obstacle: 'Yes', desc: 'Gray dwelling structure. Blocks same-level LOS. Supreme protective cover.' },
    { name: 'Wood Building', color: '#7a5a3a', type: 'Building', tem: '+2', mf: '2 MF', hindrance: 'None', obstacle: 'Yes', desc: 'Brown dwelling structure. Blocks same-level LOS. +2 TEM cover.' },
    { name: 'Woods', color: '#2c592c', type: 'Vegetation', tem: '+1', mf: '2 MF', hindrance: 'None', obstacle: 'Yes', desc: 'Dense forest area. Blocks same-level LOS. 2 MF to enter, +1 TEM protection.' },
    { name: 'Road', color: '#a09778', type: 'Transportation', tem: '+0', mf: '1 MF', hindrance: 'None', obstacle: 'No', desc: 'Paved/dirt road. +1 MF Road Bonus if entire Movement Phase spent on road hexsides.' },
    { name: 'Grain (In Season)', color: '#887f42', type: 'Cultivation', tem: '+0', mf: '1.5 MF', hindrance: '+1 DRM / hex', obstacle: 'No', desc: 'In season June-Sept. Adds +1 Hindrance per hex; negates -1 FFMO for moving units.' },
    { name: 'Brush', color: '#446644', type: 'Vegetation', tem: '+0', mf: '2 MF', hindrance: '+1 DRM / hex', obstacle: 'No', desc: 'Thin undergrowth. 2 MF entry cost, +1 Hindrance DRM, negates FFMO.' },
    { name: 'Orchard', color: '#4a724a', type: 'Vegetation', tem: '+0', mf: '1 MF', hindrance: '+1 DRM / hex', obstacle: 'Level diff only', desc: 'Thinly spaced trees. Hinders same-level LOS (+1 DRM); obstacle to different elevations.' },
    { name: 'Hills & Crest Line', color: '#786d4e', type: 'Elevation', tem: '+1 Height Adv.', mf: '2x COT', hindrance: 'None', obstacle: 'Yes', desc: 'Elevation level 1. Crossing crest line costs double terrain MF. +1 Height Advantage TEM.' }
  ];

  const current = terrains.find(t => t.name === selectedTerrain) || terrains[0];

  return (
    <div className="bg-[#151921] border border-neutral-700/80 rounded-xl p-5 text-neutral-200">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-700/60">
        <div>
          <h4 className="text-base font-bold text-amber-400 font-military flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-500" />
            Interactive Terrain Effects Laboratory
          </h4>
          <p className="text-xs text-neutral-400">Click any terrain swatch to inspect authentic ASLSK #3 infantry movement and defensive values.</p>
        </div>
        <span className="text-xs font-mono bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded border border-neutral-700">
          ASLSK #3 §1.1.1
        </span>
      </div>

      {/* Terrain Selector Badges */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4">
        {terrains.map(t => (
          <button
            key={t.name}
            onClick={() => setSelectedTerrain(t.name)}
            className={`p-2 rounded-lg text-xs font-semibold text-left transition-all border ${
              selectedTerrain === t.name
                ? 'border-amber-400 bg-amber-500/20 text-white shadow-md'
                : 'border-neutral-700/60 bg-neutral-800/80 text-neutral-300 hover:border-neutral-500'
            }`}
          >
            <div className="w-3.5 h-3.5 rounded-full mb-1 border border-black/40 shadow-sm" style={{ backgroundColor: t.color }} />
            <div className="truncate">{t.name}</div>
          </button>
        ))}
      </div>

      {/* Active Terrain Audit Card */}
      <div className="bg-neutral-900/90 border border-neutral-700 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-neutral-700/80" style={{ backgroundColor: current.color + '26' }}>
          <div className="w-16 h-16 rounded-2xl border-2 border-white/30 shadow-lg flex items-center justify-center font-bold text-white text-lg font-military" style={{ backgroundColor: current.color }}>
            {current.tem}
          </div>
          <span className="mt-2 text-xs font-mono font-bold text-amber-300">{current.name}</span>
          <span className="text-[10px] text-neutral-400 uppercase tracking-wider">{current.type}</span>
        </div>

        <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#1b212b] p-3 rounded-lg border border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 block uppercase">Infantry Entry</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{current.mf}</span>
          </div>
          <div className="bg-[#1b212b] p-3 rounded-lg border border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 block uppercase">Terrain TEM</span>
            <span className="text-sm font-bold text-amber-400 font-mono">{current.tem} DRM</span>
          </div>
          <div className="bg-[#1b212b] p-3 rounded-lg border border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 block uppercase">LOS Hindrance</span>
            <span className="text-sm font-bold text-blue-400 font-mono">{current.hindrance}</span>
          </div>
          <div className="bg-[#1b212b] p-3 rounded-lg border border-neutral-800">
            <span className="text-[10px] font-mono text-neutral-400 block uppercase">Blocks LOS?</span>
            <span className={`text-sm font-bold font-mono ${current.obstacle === 'Yes' ? 'text-red-400' : 'text-neutral-300'}`}>
              {current.obstacle}
            </span>
          </div>

          <div className="col-span-2 sm:col-span-4 bg-neutral-950/70 p-3 rounded-lg border border-neutral-800/80">
            <span className="text-xs text-neutral-300 leading-relaxed block">
              <strong className="text-amber-300">Tactical Ruling: </strong>
              <GlossaryText text={current.desc} />
            </span>
            <span className="text-[11px] text-amber-500 font-mono block mt-1">
              ⚠️ Anti-Bleed Rule: No hexside bypass in ASLSK. Units pay full {current.mf} to enter.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Tool 2: Interactive Counter Inspector (Lesson 1.2)
// -------------------------------------------------------------
export const CounterInspectorTool: React.FC = () => {
  const [selectedCounter, setSelectedCounter] = useState<'us_squad' | 'ger_squad' | 'rus_leader' | 'sw_mmg'>('us_squad');
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);

  const counterConfigsFront = {
    us_squad: {
      title: 'American 7-4-7 Paratrooper Squad (Good Order)',
      nationality: 'American',
      bgColor: '#4a6042',
      textColor: '#ffffff',
      silhouettes: '3 Soldiers (Full Squad)',
      elements: [
        { id: 'fp', label: '7 (Underlined Firepower)', desc: '7 Inherent Firepower. Underlined indicates Assault Fire: adds +1 FP before halving in the AFPh.' },
        { id: 'range', label: '4 (Normal Range)', desc: 'Normal Range of 4 hexes. Fires at full strength up to 4 hexes; half strength up to 8 hexes (Long Range).' },
        { id: 'morale', label: '7 (Normal Morale)', desc: 'Unit Morale rating of 7. Must roll <= 7 on 2d6 to pass Normal Morale Checks (NMC).' },
        { id: 'class', label: 'E (Elite Class)', desc: 'Elite squad quality. Not subject to green or conscript cowering penalties.' },
        { id: 'smoke', label: '3 (Smoke Exponent)', desc: 'Superscript 3 on FP. The squad can place infantry smoke in an adjacent hex on a dr <= 3 during MPh.' }
      ]
    },
    ger_squad: {
      title: 'German 4-6-7 First Line Squad (Good Order)',
      nationality: 'German',
      bgColor: '#4d5d6d',
      textColor: '#ffffff',
      silhouettes: '3 Soldiers (Full Squad)',
      elements: [
        { id: 'fp', label: '4 (Firepower)', desc: '4 Inherent Firepower on the 4 FP column of the IFT.' },
        { id: 'range', label: '6 (Normal Range)', desc: 'Long reach of 6 hexes at full FP, firing up to 12 hexes at Long Range.' },
        { id: 'morale', label: '7 (Normal Morale)', desc: '7 Morale level. Broken side has 8 Broken Morale.' },
        { id: 'class', label: '1 (First Line)', desc: 'First Line veteran personnel; reliable baseline troops.' }
      ]
    },
    rus_leader: {
      title: 'Russian 9-1 Leader (Good Order)',
      nationality: 'Russian',
      bgColor: '#7a5a3a',
      textColor: '#ffffff',
      silhouettes: '1 Officer Silhouette',
      elements: [
        { id: 'leadership', label: '-1 (Leadership DRM)', desc: 'The top number is the Leadership Modifier. Subtracted from IFT attack rolls, morale checks, and rally attempts!' },
        { id: 'morale', label: '9 (Leader Morale)', desc: 'The bottom number is the leader’s exceptional Morale rating (9). Boxed on reverse for automatic Self-Rally.' }
      ]
    },
    sw_mmg: {
      title: 'German Medium Machine Gun (Good Order)',
      nationality: 'German',
      bgColor: '#4d5d6d',
      textColor: '#ffffff',
      silhouettes: 'Weapon Support Counter',
      elements: [
        { id: 'fp_range', label: '4-10 (4 FP, 10 Range)', desc: '4 Firepower factors, 10 hexes normal range.' },
        { id: 'rof', label: 'Boxed 2 (Rate of Fire)', desc: 'ROF 2. If the colored die is 1 or 2 on the attack roll, the MMG keeps ROF and may fire again!' },
        { id: 'breakdown', label: 'B11 / X12 (Breakdown #)', desc: 'Breakdown number 11. Malfunctions on an original DR >= 11; permanently eliminated on a 12.' }
      ]
    }
  };

  const counterConfigsBroken = {
    us_squad: {
      title: 'American 7-4-7 Squad (Broken Side)',
      nationality: 'American',
      bgColor: '#2a3b25',
      textColor: '#ffffff',
      silhouettes: 'Broken Silhouette (Inverted)',
      elements: [
        { id: 'broken_morale', label: '[8] (Broken Morale Level)', desc: 'Large number in lower right. 8 Broken Morale required to rally in the Rally Phase or pass MCs while broken.' },
        { id: 'self_rally', label: 'White Box around 8 (Self-Rally)', desc: 'Boxed broken morale denotes Self-Rally capability. This elite squad can attempt to rally without a leader present in its hex!' },
        { id: 'zero_fp', label: 'Zero Firepower / No Fire', desc: 'Broken units possess zero firepower, cannot attack, cannot use Support Weapons, and cannot pin.' },
        { id: 'rout_req', label: 'Rout Phase Obligation', desc: 'Must rout 6 MF towards nearest woods or building not closer to an enemy unit during the Rout Phase.' }
      ]
    },
    ger_squad: {
      title: 'German 4-6-7 Squad (Broken Side)',
      nationality: 'German',
      bgColor: '#2e3842',
      textColor: '#ffffff',
      silhouettes: 'Broken Silhouette (Inverted)',
      elements: [
        { id: 'broken_morale', label: '8 (Broken Morale Level)', desc: '8 Broken Morale. Unit must roll 2d6 <= 8 adjusted by DRMs to rally during the Rally Phase.' },
        { id: 'no_box', label: 'Unboxed 8 (No Self-Rally)', desc: 'Lacks a box around broken morale. Cannot attempt self-rally unless no other unit rallies and taking the sole 1-MMC self-rally (+1 DRM).' },
        { id: 'casualty_risk', label: 'Casualty Reduction on 12', desc: 'Rolling 12 (boxcars) during a rally attempt results in Casualty Reduction (squad reduced to half-squad).' }
      ]
    },
    rus_leader: {
      title: 'Russian 9-1 Leader (Wounded / Broken Side)',
      nationality: 'Russian',
      bgColor: '#4a331e',
      textColor: '#ffffff',
      silhouettes: 'Wounded Officer Silhouette',
      elements: [
        { id: 'leader_broken', label: '[9] (Boxed Leader Morale)', desc: 'Leaders always possess boxed broken morale and may always attempt Self-Rally in the Rally Phase.' },
        { id: 'wounded_penalty', label: 'Wound Penalty (+1 DRM / 3 MF)', desc: 'If wounded, the leader’s leadership modifier is worsened by +1 (-1 becomes 0), and movement allowance drops to 3 MF.' },
        { id: 'lltc_rule', label: 'Leader Loss Check (LLTC)', desc: 'When a leader breaks, all Good Order units in the same hex must immediately take a Leader Loss Task Check.' }
      ]
    },
    sw_mmg: {
      title: 'German MMG (Malfunctioned Side)',
      nationality: 'German',
      bgColor: '#2e3842',
      textColor: '#ffffff',
      silhouettes: 'Malfunctioned Weapon (Broken)',
      elements: [
        { id: 'malf_slash', label: 'Red Diagonal Slash (Malfunctioned)', desc: 'Weapon malfunctioned after rolling original DR >= 11 (B11). It cannot fire or retain ROF.' },
        { id: 'repair_num', label: 'R1 (Repair Dr Required)', desc: 'During the Rally Phase, roll 1d6. A dr of 1 repairs the MMG; a dr of 6 permanently eliminates the weapon!' }
      ]
    }
  };

  const current = isFlipped ? counterConfigsBroken[selectedCounter] : counterConfigsFront[selectedCounter];

  return (
    <div className="bg-[#151921] border border-neutral-700/80 rounded-xl p-5 text-neutral-200">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-700/60">
        <div>
          <h4 className="text-base font-bold text-amber-400 font-military flex items-center gap-2">
            <Eye className="w-5 h-5 text-amber-500" />
            Interactive Counter Anatomy Inspector
          </h4>
          <p className="text-xs text-neutral-400">Select a counter and hover over its physical values to understand how to read wargame playing pieces.</p>
        </div>
        <span className="text-xs font-mono bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded border border-neutral-700">
          ASLSK #3 §1.2
        </span>
      </div>

      {/* Counter Selection Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setSelectedCounter('us_squad'); setActiveHighlight(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              selectedCounter === 'us_squad' ? 'bg-amber-500/20 border-amber-400 text-white' : 'bg-neutral-800/80 border-neutral-700 text-neutral-300'
            }`}
          >
            🇺🇸 US 7-4-7 Squad
          </button>
          <button
            onClick={() => { setSelectedCounter('ger_squad'); setActiveHighlight(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              selectedCounter === 'ger_squad' ? 'bg-amber-500/20 border-amber-400 text-white' : 'bg-neutral-800/80 border-neutral-700 text-neutral-300'
            }`}
          >
            🇩🇪 German 4-6-7 Squad
          </button>
          <button
            onClick={() => { setSelectedCounter('rus_leader'); setActiveHighlight(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              selectedCounter === 'rus_leader' ? 'bg-amber-500/20 border-amber-400 text-white' : 'bg-neutral-800/80 border-neutral-700 text-neutral-300'
            }`}
          >
            🇷🇺 Russian 9-1 Leader
          </button>
          <button
            onClick={() => { setSelectedCounter('sw_mmg'); setActiveHighlight(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              selectedCounter === 'sw_mmg' ? 'bg-amber-500/20 border-amber-400 text-white' : 'bg-neutral-800/80 border-neutral-700 text-neutral-300'
            }`}
          >
            🇩🇪 German MMG (SW)
          </button>
        </div>

        {/* Flip Counter Action Button */}
        <button
          onClick={() => { setIsFlipped(!isFlipped); setActiveHighlight(null); }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all flex items-center gap-1.5 shadow ${
            isFlipped
              ? 'bg-red-950/80 border-red-500 text-red-200 hover:bg-red-900/80'
              : 'bg-neutral-800 border-amber-500/60 text-amber-300 hover:bg-neutral-700'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isFlipped ? 'Viewing: Broken Side (Click to Flip Front)' : 'Flip to Broken / Reverse Side'}</span>
        </button>
      </div>

      {/* Counter Visual & Anatomy Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center bg-neutral-900/90 border border-neutral-700 rounded-xl p-5">
        {/* Counter Mockup Card */}
        <div className="flex flex-col items-center justify-center p-5 rounded-xl border border-neutral-700/80 bg-neutral-950">
          <div
            onClick={() => { setIsFlipped(!isFlipped); setActiveHighlight(null); }}
            title="Click to flip counter"
            className={`w-28 h-28 rounded-lg border-2 shadow-2xl relative p-2 flex flex-col justify-between font-mono select-none cursor-pointer transition-all hover:scale-105 ${
              isFlipped ? 'border-red-500 ring-2 ring-red-600/50' : 'border-black/80'
            }`}
            style={{ backgroundColor: current.bgColor, color: current.textColor }}
          >
            {/* FRONT SIDES */}
            {!isFlipped && selectedCounter === 'us_squad' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[10px] text-amber-200">US PARAS</span>
                  <span className={`px-1 rounded bg-black/40 ${activeHighlight === 'class' ? 'ring-2 ring-amber-400' : ''}`}>E</span>
                </div>
                <div className="text-center text-[10px] tracking-wider opacity-80">★★★</div>
                <div className="flex justify-between items-end text-sm font-bold">
                  <span className={`underline ${activeHighlight === 'fp' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>
                    7<sup className={`text-[9px] ${activeHighlight === 'smoke' ? 'text-amber-300 font-extrabold' : ''}`}>3</sup>
                  </span>
                  <span className={`${activeHighlight === 'range' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>4</span>
                  <span className={`${activeHighlight === 'morale' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>7</span>
                </div>
              </>
            )}

            {!isFlipped && selectedCounter === 'ger_squad' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[10px] text-blue-200">GERMAN</span>
                  <span className={`px-1 rounded bg-black/40 ${activeHighlight === 'class' ? 'ring-2 ring-amber-400' : ''}`}>1</span>
                </div>
                <div className="text-center text-[10px] tracking-wider opacity-80">★★★</div>
                <div className="flex justify-between items-end text-sm font-bold">
                  <span className={`${activeHighlight === 'fp' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>4</span>
                  <span className={`${activeHighlight === 'range' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>6</span>
                  <span className={`${activeHighlight === 'morale' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>7</span>
                </div>
              </>
            )}

            {!isFlipped && selectedCounter === 'rus_leader' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[10px] text-amber-200">LEADER</span>
                  <span className="text-[10px] opacity-70">SMC</span>
                </div>
                <div className="text-center text-[22px]">🎖️</div>
                <div className="flex justify-between items-end text-sm font-bold">
                  <span className={`px-1 rounded ${activeHighlight === 'leadership' ? 'ring-2 ring-amber-400 bg-black/50' : ''}`}>-1</span>
                  <span className={`px-1 rounded ${activeHighlight === 'morale' ? 'ring-2 ring-amber-400 bg-black/50' : ''}`}>9</span>
                </div>
              </>
            )}

            {!isFlipped && selectedCounter === 'sw_mmg' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[10px] text-neutral-300">MMG</span>
                  <span className={`px-1 rounded border border-white/60 ${activeHighlight === 'rof' ? 'ring-2 ring-amber-400 bg-amber-500/40' : ''}`}>2</span>
                </div>
                <div className="text-center text-xs tracking-wider opacity-80">4-10</div>
                <div className="flex justify-between items-end text-[10px] font-bold">
                  <span>1PP</span>
                  <span className={`${activeHighlight === 'breakdown' ? 'ring-2 ring-amber-400 rounded px-0.5' : ''}`}>B11</span>
                </div>
              </>
            )}

            {/* BROKEN / REVERSE SIDES */}
            {isFlipped && selectedCounter === 'us_squad' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[9px] bg-red-600 text-white px-1 rounded uppercase font-bold">BROKEN</span>
                  <span className="text-[9px] text-neutral-400 font-mono">ASLSK</span>
                </div>
                <div className="text-center text-xs text-red-300 font-bold opacity-80">
                  <span className="text-red-400 text-base">⚠️</span>
                  <div className="text-[9px]">NO FP</div>
                </div>
                <div className="flex justify-end items-end">
                  <span className={`text-base font-black px-1.5 py-0.5 border-2 border-white rounded bg-red-950/80 text-white ${activeHighlight === 'self_rally' || activeHighlight === 'broken_morale' ? 'ring-2 ring-amber-400' : ''}`}>
                    8
                  </span>
                </div>
              </>
            )}

            {isFlipped && selectedCounter === 'ger_squad' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[9px] bg-red-600 text-white px-1 rounded uppercase font-bold">BROKEN</span>
                  <span className="text-[9px] text-neutral-400 font-mono">ASLSK</span>
                </div>
                <div className="text-center text-xs text-red-300 font-bold opacity-80">
                  <span className="text-red-400 text-base">⚠️</span>
                  <div className="text-[9px]">NO FP</div>
                </div>
                <div className="flex justify-end items-end">
                  <span className={`text-base font-black px-1.5 py-0.5 rounded bg-red-950/80 text-white ${activeHighlight === 'broken_morale' || activeHighlight === 'no_box' ? 'ring-2 ring-amber-400' : ''}`}>
                    8
                  </span>
                </div>
              </>
            )}

            {isFlipped && selectedCounter === 'rus_leader' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[9px] bg-red-600 text-white px-1 rounded uppercase font-bold">WOUNDED</span>
                  <span className="text-[9px] text-red-300 font-mono">SMC</span>
                </div>
                <div className="text-center text-xs text-red-300 font-bold opacity-80">
                  <span className="text-base">🩹</span>
                  <div className="text-[9px]">+1 DRM</div>
                </div>
                <div className="flex justify-end items-end">
                  <span className={`text-base font-black px-1.5 py-0.5 border-2 border-white rounded bg-red-950/80 text-white ${activeHighlight === 'leader_broken' ? 'ring-2 ring-amber-400' : ''}`}>
                    9
                  </span>
                </div>
              </>
            )}

            {isFlipped && selectedCounter === 'sw_mmg' && (
              <>
                <div className="flex justify-between items-start text-xs font-bold">
                  <span className="text-[9px] bg-red-600 text-white px-1 rounded uppercase font-bold">MALF</span>
                  <span className="text-[9px] text-neutral-400 font-mono">SW</span>
                </div>
                <div className="text-center text-xs text-red-400 font-bold opacity-90 my-auto">
                  <span className="text-lg">❌</span>
                  <div className="text-[9px] text-red-300">BROKEN</div>
                </div>
                <div className="flex justify-between items-end text-[10px] font-bold">
                  <span className="text-neutral-400">1PP</span>
                  <span className={`text-xs font-bold text-amber-300 px-1 rounded bg-black/60 ${activeHighlight === 'repair_num' ? 'ring-2 ring-amber-400' : ''}`}>
                    R1
                  </span>
                </div>
              </>
            )}
          </div>
          <span className="mt-3 text-xs font-bold text-white text-center font-military">{current.title}</span>
          <span className="text-[10px] text-neutral-400">{current.silhouettes}</span>
          <span className="text-[10px] text-amber-400 font-mono mt-1">Click counter to flip</span>
        </div>

        {/* Counter Elements Interactive Inspector */}
        <div className="md:col-span-2 space-y-2">
          {current.elements.map(el => (
            <div
              key={el.id}
              onMouseEnter={() => setActiveHighlight(el.id)}
              onMouseLeave={() => setActiveHighlight(null)}
              className={`p-3 rounded-lg border transition-all cursor-pointer ${
                activeHighlight === el.id
                  ? 'border-amber-400 bg-amber-500/10 shadow-md'
                  : 'border-neutral-800 bg-[#1a202a] hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 font-mono">{el.label}</span>
                {activeHighlight === el.id && <span className="text-[10px] text-amber-400 font-bold uppercase">Active Highlight</span>}
              </div>
              <p className="text-xs text-neutral-300 mt-0.5 leading-relaxed">
                <GlossaryText text={el.desc} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Tool 3: Interactive Rally Calculator (Lesson 3.1)
// -------------------------------------------------------------
export const RallyCalculatorTool: React.FC = () => {
  const [brokenMorale, setBrokenMorale] = useState<number>(8);
  const [hasLeader, setHasLeader] = useState<boolean>(true);
  const [leaderDRM, setLeaderDRM] = useState<number>(-1);
  const [inBuilding, setInBuilding] = useState<boolean>(true);
  const [isDM, setIsDM] = useState<boolean>(true);
  const [isSelfRally, setIsSelfRally] = useState<boolean>(false);
  const [rollResult, setRollResult] = useState<{ d1: number; d2: number; total: number; passed: boolean; boxcars: boolean } | null>(null);

  const netDRM = (isDM ? 4 : 0) + (hasLeader ? leaderDRM : (isSelfRally ? 1 : 0)) + (inBuilding ? -1 : 0);
  const targetNumber = brokenMorale - netDRM;

  const rollRally = () => {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const total = d1 + d2;
    const finalDR = total + netDRM;
    const boxcars = total === 12;
    const passed = !boxcars && finalDR <= brokenMorale;
    setRollResult({ d1, d2, total, passed, boxcars });
  };

  return (
    <div className="bg-[#151921] border border-neutral-700/80 rounded-xl p-5 text-neutral-200">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-700/60">
        <div>
          <h4 className="text-base font-bold text-amber-400 font-military flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-500" />
            Interactive Rally Phase Calculator
          </h4>
          <p className="text-xs text-neutral-400">Configure broken squad variables and calculate the exact required 2d6 roll under ASLSK #3 §3.1.</p>
        </div>
        <span className="text-xs font-mono bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded border border-neutral-700">
          ASLSK #3 §3.1
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Controls */}
        <div className="space-y-3 bg-neutral-900/80 p-4 rounded-xl border border-neutral-800">
          <div>
            <label className="text-xs font-mono text-neutral-400 block mb-1">Broken Morale (printed on reverse):</label>
            <div className="flex gap-2">
              {[7, 8, 9].map(m => (
                <button
                  key={m}
                  onClick={() => setBrokenMorale(m)}
                  className={`px-3 py-1 text-xs font-bold rounded font-mono border ${brokenMorale === m ? 'bg-amber-600 border-amber-400 text-white' : 'bg-neutral-800 border-neutral-700 text-neutral-400'}`}
                >
                  Morale {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between py-1 border-t border-neutral-800">
            <span className="text-xs text-neutral-300">Desperation Morale (DM +4 DRM):</span>
            <input
              type="checkbox"
              checked={isDM}
              onChange={e => setIsDM(e.target.checked)}
              className="accent-amber-500 w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between py-1 border-t border-neutral-800">
            <span className="text-xs text-neutral-300">In Woods / Building (-1 DRM bonus):</span>
            <input
              type="checkbox"
              checked={inBuilding}
              onChange={e => setInBuilding(e.target.checked)}
              className="accent-amber-500 w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between py-1 border-t border-neutral-800">
            <span className="text-xs text-neutral-300">With 9-1 Leader (-1 DRM):</span>
            <input
              type="checkbox"
              checked={hasLeader}
              onChange={e => { setHasLeader(e.target.checked); if (e.target.checked) setIsSelfRally(false); }}
              className="accent-amber-500 w-4 h-4"
            />
          </div>

          {!hasLeader && (
            <div className="flex items-center justify-between py-1 border-t border-neutral-800">
              <span className="text-xs text-neutral-300">Self-Rally (Unboxed MMC +1 DRM):</span>
              <input
                type="checkbox"
                checked={isSelfRally}
                onChange={e => setIsSelfRally(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
            </div>
          )}
        </div>

        {/* Calculation Audit & Roll */}
        <div className="bg-neutral-900/80 p-4 rounded-xl border border-neutral-800 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-neutral-400 mb-1">Rally Formula Audit:</div>
            <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-xs space-y-1">
              <div>Base Broken Morale: <strong className="text-white">{brokenMorale}</strong></div>
              <div>Net DRM: <strong className={netDRM > 0 ? 'text-red-400' : 'text-emerald-400'}>{netDRM >= 0 ? `+${netDRM}` : netDRM}</strong> ({isDM ? '+4 DM' : 'No DM'}{hasLeader ? ', -1 Leader' : (isSelfRally ? ', +1 Self-Rally' : '')}{inBuilding ? ', -1 Terrain' : ''})</div>
              <div className="border-t border-neutral-800 pt-1 text-amber-300 font-bold">
                Max 2d6 Roll to Rally: &le; {targetNumber}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <button
              onClick={rollRally}
              className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-black font-bold font-military rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <Dices className="w-4 h-4" />
              Roll 2d6 Rally Attempt
            </button>

            {rollResult && (
              <div className={`mt-3 p-3 rounded-lg border text-center font-mono text-xs ${
                rollResult.boxcars
                  ? 'bg-red-950/80 border-red-500 text-red-200'
                  : rollResult.passed
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                  : 'bg-amber-950/80 border-amber-600 text-amber-200'
              }`}>
                <div className="font-bold text-sm">
                  Rolled [{rollResult.d1}] + [{rollResult.d2}] = {rollResult.total} (Final DR: {rollResult.total + netDRM})
                </div>
                <div>
                  {rollResult.boxcars
                    ? '💀 BOXCARS (12): Casualty Reduction! Squad reduced to Half-Squad!'
                    : rollResult.passed
                    ? '✓ RALLIED! Unit flipped back to Good Order side.'
                    : '✗ FAILED TO RALLY: Remains broken.'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
