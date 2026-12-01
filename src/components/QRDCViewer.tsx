import React, { useState } from 'react';
import { IFT_COLUMNS, IFT_DATA, resolveIFT, TERRAIN_DATA, CLOSE_COMBAT_ODDS } from '../data/qrdc';
import { Table, Shield, Crosshair, MapPin, Calculator } from 'lucide-react';

export const QRDCViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'IFT' | 'TEC' | 'CCT' | 'TH_TK'>('IFT');

  // IFT Interactive Calculator state
  const [calcFP, setCalcFP] = useState(8);
  const [calcDR, setCalcDR] = useState(7);
  const [calcTEM, setCalcTEM] = useState(0);
  const [calcFFMO, setCalcFFMO] = useState(false);
  const [calcFFNAM, setCalcFFNAM] = useState(false);
  const [calcLeaderDRM, setCalcLeaderDRM] = useState(0);
  const [calcDoubles, setCalcDoubles] = useState(false);

  // Compute final modified DR
  const totalDRM = calcTEM + (calcFFMO ? -1 : 0) + (calcFFNAM ? -1 : 0) + calcLeaderDRM;
  const finalDR = calcDR + totalDRM;
  const iftResult = resolveIFT(calcFP, finalDR, calcDoubles, calcLeaderDRM !== 0);

  return (
    <div className="bg-[#1b2027] border border-wargame-border rounded-xl overflow-hidden shadow-2xl flex flex-col">
      {/* Tab Navigation */}
      <div className="bg-[#14181d] border-b border-wargame-border px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-amber-400 font-military tracking-wide font-bold text-sm">
          <Table className="w-4 h-4 text-amber-500" />
          <span>QUICK REFERENCE DATA CARD (QRDC)</span>
        </div>

        <div className="flex space-x-1 bg-neutral-900 p-1 rounded-lg border border-neutral-700 text-xs">
          <button
            onClick={() => setActiveTab('IFT')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'IFT'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Infantry Fire Table (IFT)
          </button>
          <button
            onClick={() => setActiveTab('TEC')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'TEC'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Terrain Effects (TEC)
          </button>
          <button
            onClick={() => setActiveTab('CCT')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'CCT'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Close Combat (CCT)
          </button>
          <button
            onClick={() => setActiveTab('TH_TK')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'TH_TK'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            To Hit & To Kill
          </button>
        </div>
      </div>

      <div className="p-4 overflow-y-auto max-h-[600px]">
        {/* TAB 1: IFT & INTERACTIVE CALCULATOR */}
        {activeTab === 'IFT' && (
          <div className="space-y-4">
            {/* Interactive Calculator Box */}
            <div className="bg-neutral-900/90 border border-amber-500/40 rounded-xl p-4 shadow-lg">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs mb-3">
                <Calculator className="w-4 h-4" />
                <span>IFT LIVE COMBAT SIMULATOR & DRM EVALUATOR</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
                <div>
                  <label className="text-neutral-400 block mb-1">Combined Firepower (FP):</label>
                  <select
                    value={calcFP}
                    onChange={(e) => setCalcFP(Number(e.target.value))}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-white font-mono"
                  >
                    {[1, 2, 4, 6, 8, 12, 16, 20, 24, 30, 36].map((fp) => (
                      <option key={fp} value={fp}>
                        {fp} FP Column
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Dice Roll (Original 2d6):</label>
                  <input
                    type="number"
                    min="2"
                    max="12"
                    value={calcDR}
                    onChange={(e) => setCalcDR(Number(e.target.value))}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Terrain Modifier (TEM):</label>
                  <select
                    value={calcTEM}
                    onChange={(e) => setCalcTEM(Number(e.target.value))}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-white font-mono"
                  >
                    <option value={0}>Open Ground (+0)</option>
                    <option value={1}>Woods (+1)</option>
                    <option value={2}>Wood Building (+2)</option>
                    <option value={3}>Stone Building (+3)</option>
                    <option value={-1}>Air Burst (-1)</option>
                  </select>
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Leader DRM:</label>
                  <select
                    value={calcLeaderDRM}
                    onChange={(e) => setCalcLeaderDRM(Number(e.target.value))}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-white font-mono"
                  >
                    <option value={0}>No Leader (0)</option>
                    <option value={-1}>8-1 / 9-1 Leader (-1 DRM)</option>
                    <option value={-2}>9-2 / 10-2 Leader (-2 DRM)</option>
                    <option value={1}>Poor Leader (+1 DRM)</option>
                  </select>
                </div>
              </div>

              {/* DRM Toggles */}
              <div className="flex flex-wrap gap-4 text-xs border-t border-neutral-800 pt-3">
                <label className="flex items-center space-x-1.5 cursor-pointer text-neutral-300">
                  <input
                    type="checkbox"
                    checked={calcFFMO}
                    onChange={(e) => setCalcFFMO(e.target.checked)}
                    className="rounded accent-amber-500"
                  />
                  <span>-1 First Fire Open Ground (FFMO)</span>
                </label>

                <label className="flex items-center space-x-1.5 cursor-pointer text-neutral-300">
                  <input
                    type="checkbox"
                    checked={calcFFNAM}
                    onChange={(e) => setCalcFFNAM(e.target.checked)}
                    className="rounded accent-amber-500"
                  />
                  <span>-1 Non-Assault Movement (FFNAM)</span>
                </label>

                <label className="flex items-center space-x-1.5 cursor-pointer text-neutral-300">
                  <input
                    type="checkbox"
                    checked={calcDoubles}
                    onChange={(e) => setCalcDoubles(e.target.checked)}
                    className="rounded accent-amber-500"
                  />
                  <span>Rolled Doubles (Check Cowering)</span>
                </label>
              </div>

              {/* Resolved Outcome Output */}
              <div className="mt-3 bg-neutral-950 p-3 rounded-lg border border-amber-500/60 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-neutral-400 font-mono">
                    Original DR: {calcDR} | Total DRM: {totalDRM > 0 ? `+${totalDRM}` : totalDRM} | Final DR: <strong className="text-white">{finalDR}</strong>
                  </div>
                  <div className="text-xs text-neutral-200 mt-1">{iftResult.explanation}</div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 block uppercase font-bold">IFT RESULT</span>
                  <span className={`text-xl font-black font-mono px-3 py-1 rounded ${
                    iftResult.result.includes('KIA')
                      ? 'bg-red-800 text-white'
                      : iftResult.result.includes('MC')
                      ? 'bg-amber-700 text-amber-100'
                      : iftResult.result === 'PTC'
                      ? 'bg-yellow-600 text-black'
                      : 'bg-neutral-800 text-neutral-400'
                  }`}>
                    {iftResult.result}
                  </span>
                </div>
              </div>
            </div>

            {/* Complete Full IFT Matrix Table */}
            <div className="overflow-x-auto border border-neutral-700 rounded-lg">
              <table className="w-full text-center text-[11px] font-mono border-collapse">
                <thead>
                  <tr className="bg-neutral-900 text-amber-400 border-b border-neutral-700">
                    <th className="p-2 border-r border-neutral-700 text-left">DR / FP</th>
                    {IFT_COLUMNS.map((col) => (
                      <th
                        key={col}
                        className={`p-2 border-r border-neutral-700 ${
                          iftResult.column === col ? 'bg-amber-600/30 text-amber-200 font-black' : ''
                        }`}
                      >
                        {col} FP
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 16 }, (_, dr) => (
                    <tr
                      key={dr}
                      className={`border-b border-neutral-800/60 hover:bg-neutral-800/50 ${
                        iftResult.roll === dr ? 'bg-amber-950/40 font-bold' : ''
                      }`}
                    >
                      <td className="p-1.5 border-r border-neutral-700 font-bold bg-neutral-900/60 text-neutral-300">
                        {dr === 0 ? '≤ 0' : dr === 15 ? '≥ 15' : dr}
                      </td>
                      {IFT_COLUMNS.map((col) => {
                        const cell = IFT_DATA[col]?.[dr] || '-';
                        const isHit = cell !== '-';
                        return (
                          <td
                            key={`${col}-${dr}`}
                            className={`p-1.5 border-r border-neutral-800 ${
                              isHit
                                ? cell.includes('KIA')
                                  ? 'text-red-400 font-bold'
                                  : cell.includes('MC')
                                  ? 'text-amber-300 font-semibold'
                                  : 'text-yellow-400'
                                : 'text-neutral-600'
                            }`}
                          >
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: TERRAIN EFFECTS CHART (TEC) */}
        {activeTab === 'TEC' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(TERRAIN_DATA).map(([key, data]) => (
                <div
                  key={key}
                  className="bg-neutral-900/80 border border-neutral-700 p-3 rounded-lg text-xs"
                >
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5 mb-2">
                    <span className="font-bold text-amber-400 text-sm font-military tracking-wide">
                      {data.name}
                    </span>
                    <span className="bg-neutral-800 px-2 py-0.5 rounded text-neutral-300 font-mono">
                      TEM: {data.tem}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-neutral-300 font-mono mb-2">
                    <div>
                      <span className="text-[10px] text-neutral-400 block">INFANTRY MF:</span>
                      <span>{data.mfCost}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-400 block">TRACKED MP:</span>
                      <span>{data.mpCostTracked}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-400 block">HINDRANCE:</span>
                      <span>{data.hindrance}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-400 block">RALLY BONUS:</span>
                      <span className={data.rallyBonus.includes('Yes') ? 'text-emerald-400' : ''}>
                        {data.rallyBonus}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-400 italic bg-neutral-950 p-2 rounded">
                    {data.notes}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CLOSE COMBAT TABLE (CCT) */}
        {activeTab === 'CCT' && (
          <div className="space-y-4 text-xs">
            <div className="bg-neutral-900 border border-neutral-700 p-4 rounded-xl">
              <h4 className="text-amber-400 font-bold mb-2 text-sm font-military">
                CLOSE COMBAT TABLE (CCT) [ASLSK#3 §3.8]
              </h4>
              <p className="text-neutral-300 mb-3">
                Cross-reference odds ratio (Attacker FP : Defender FP) with 2d6 DR. If DR ≤ Kill Number, target is eliminated!
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-center border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-neutral-800 text-neutral-200">
                      <th className="p-2 border border-neutral-700">Odds Ratio</th>
                      {CLOSE_COMBAT_ODDS.map((item) => (
                        <th key={item.odds} className="p-2 border border-neutral-700">
                          {item.odds}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-neutral-900 text-amber-300 font-bold">
                      <td className="p-2 border border-neutral-700 text-neutral-400">Kill Number</td>
                      {CLOSE_COMBAT_ODDS.map((item) => (
                        <td key={item.odds} className="p-2 border border-neutral-700 text-base">
                          {item.killNum}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-neutral-900/60 p-3 rounded-lg border border-neutral-800 space-y-1 text-neutral-300">
              <span className="font-bold text-amber-400 block mb-1">Key Close Combat DRMs:</span>
              <div>• Ambush occurred: -1 DRM to ambusher, +1 DRM to ambushee [ASLSK#3 §3.8]</div>
              <div>• Attacker CX: +1 DRM</div>
              <div>• Unbroken Leader directing: applies leadership DRM (-1, -2)</div>
              <div>• Defending against vehicle with no friendly infantry: -1 DRM</div>
            </div>
          </div>
        )}

        {/* TAB 4: ORDNANCE TO HIT & TO KILL */}
        {activeTab === 'TH_TK' && (
          <div className="space-y-4 text-xs">
            <div className="bg-neutral-900 border border-neutral-700 p-4 rounded-xl">
              <h4 className="text-amber-400 font-bold mb-2 text-sm font-military">
                ORDNANCE TO HIT PROCESS [ASLSK#3 §6.0]
              </h4>
              <p className="text-neutral-300 mb-2">
                1. Select Target Type: Infantry Target Type (ITT), Area Target Type (ATT), or Vehicle Target Type (VTT).
              </p>
              <p className="text-neutral-300 mb-2">
                2. Base TH# on VTT: Range 1-6 = 10, Range 7-12 = 9 (or 8 depending on gun velocity L/LL), Range 13-18 = 8.
              </p>
              <p className="text-neutral-300 mb-2">
                3. Rate of Fire (ROF): If colored die ≤ weapon ROF, gun maintains ROF and may fire again.
              </p>
              <p className="text-neutral-300">
                4. Critical Hit: Natural 2 ("snake eyes") doubles weapon HE FP on ITT or doubles TK number on VTT!
              </p>
            </div>

            <div className="bg-neutral-900 border border-neutral-700 p-4 rounded-xl">
              <h4 className="text-amber-400 font-bold mb-2 text-sm font-military">
                AFV TO KILL PROCESS [ASLSK#3 §7.9]
              </h4>
              <p className="text-neutral-300 mb-2">
                • Hit Location: Colored die &lt; White die = <strong className="text-amber-300">Turret Hit</strong>; Colored die ≥ White die = <strong className="text-emerald-300">Hull Hit</strong>.
              </p>
              <p className="text-neutral-300 mb-2">
                • Final TK# = Base Ammo TK# - Target Armor Factor (AF).
              </p>
              <p className="text-neutral-300">
                • Final DR &lt; Final TK# = Destroyed (Flip to Wreck). Final DR = Final TK# = Immobilized.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
