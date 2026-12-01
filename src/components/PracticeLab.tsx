import React, { useState } from 'react';
import {
  GraduationCap,
  Calculator,
  Table,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  BookOpen,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Flame,
  Shield,
  Layers,
  Send
} from 'lucide-react';
import { IFT_COLUMNS, resolveIFT } from '../data/qrdc';
import { GLOSSARY_TERMS } from '../data/glossary';

interface FreeResponseQuestion {
  id: string;
  category: string;
  prompt: string;
  scenarioContext: string;
  requiredKeywords: string[];
  bonusKeywords: string[];
  ruleCitation: string;
  idealAnswer: string;
  hint: string;
}

const FREE_RESPONSE_QUESTIONS: FreeResponseQuestion[] = [
  {
    id: 'fr-1',
    category: 'Infantry Movement',
    prompt: 'Your 7-4-7 squad is in Open Ground and wants to move 1 hex into an adjacent building while an enemy squad has clear LOS. What movement declaration should you make, and what exact defensive fire modifier does it prevent?',
    scenarioContext: 'Hex K4 (Open Ground) moving to L4 (Building) under German observation.',
    requiredKeywords: ['assault', 'ffnam'],
    bonusKeywords: ['-1', 'drm', '1 hex', 'first fire non-assault'],
    ruleCitation: 'ASLSK #3 §3.3.1 & §3.3.3',
    idealAnswer: 'Declare Assault Movement. Because the squad moves only 1 hex and does not expend all its MF, it avoids the -1 FFNAM (First Fire Non-Assault Movement) DRM, preventing the enemy from getting the devastating -2 DRM (-1 FFMO + -1 FFNAM) in Defensive First Fire.',
    hint: 'Think about moving only 1 single hex to negate the Non-Assault Movement modifier.'
  },
  {
    id: 'fr-2',
    category: 'Rout & Interdiction',
    prompt: 'During the Rout Phase, your broken squad is in Open Ground with an unbroken enemy squad within normal range and clear LOS. The nearest woods are 1 hex away. How can you move into the woods without triggering Interdiction?',
    scenarioContext: 'Broken 4-4-7 under DM in Open Ground N7 with German watchers in N5. Woods in N8.',
    requiredKeywords: ['low crawl'],
    bonusKeywords: ['6 mf', 'interdiction', 'immune', 'nmc', 'all mf'],
    ruleCitation: 'ASLSK #3 §3.6',
    idealAnswer: 'Declare Low Crawl. By using Low Crawl, the broken unit expends its entire 6 MF allowance to move 1 single hex into Woods N8. Units moving by Low Crawl are 100% immune to Interdiction (the automatic Normal Morale Check triggered by routing in open ground in LOS of unbroken enemies).',
    hint: 'What special 1-hex rout declaration expends your entire 6 MF allowance to make you immune to Interdiction?'
  },
  {
    id: 'fr-3',
    category: 'Fire Groups & Cowering',
    prompt: 'Why would two adjacent squads form a Fire Group against an enemy in a stone building, and what tactical penalty do they risk if no unbroken leader directs them?',
    scenarioContext: 'Two American squads in N5 and O6 firing on German squad in Stone Building P5 (+3 TEM).',
    requiredKeywords: ['fire group', 'cower'],
    bonusKeywords: ['pbf', 'doubles', 'column', 'left', 'prep fire', 'leader'],
    ruleCitation: 'ASLSK #3 §3.2.2 & §3.2.2.1',
    idealAnswer: 'They form a Fire Group to combine firepower (e.g. 7 + 6 = 13 FP, doubled at PBF to 26 FP) to reach a high IFT column (24 FP) capable of overcoming the heavy +3 TEM cover. However, if no unbroken leader directs the attack and they roll doubles, they COWER: the attack shifts one column left on the IFT, and both squads are marked Prep Fired.',
    hint: 'Consider combined firepower on the IFT and what happens when doubles are rolled without leader direction.'
  },
  {
    id: 'fr-4',
    category: 'Anti-Rule-Bleed Guard',
    prompt: 'A player experienced in full ASL claims they can bypass a woods obstacle hex along its hexside for 1 MF. Explain why this is strictly forbidden in ASLSK #3.',
    scenarioContext: 'Moving past a woods hex without entering its interior.',
    requiredKeywords: ['bypass', 'not exist'],
    bonusKeywords: ['starter kit', 'rule bleed', 'hex-to-hex', 'forbidden'],
    ruleCitation: 'ASLSK #3 §3.3.1 (Anti-Rule-Bleed)',
    idealAnswer: 'Hexside bypass does not exist in ASLSK! In the ASL Starter Kit rulebook, units must move hex-to-hex and pay the full movement cost of the terrain within each hex. Hexside bypass is a full ASL rule that is excluded from ASLSK to simplify movement mechanics.',
    hint: 'Does hexside bypass exist anywhere in ASLSK Starter Kit rules?'
  },
  {
    id: 'fr-5',
    category: 'Defensive First Fire & Residual',
    prompt: 'When your squad executes Defensive First Fire against an enemy entering an adjacent open ground hex, what marker is placed in the target hex, and how is its firepower value determined?',
    scenarioContext: 'German 4-6-7 in J3 firing at Russian squad entering J4.',
    requiredKeywords: ['residual', 'half'],
    bonusKeywords: ['column', 'ift', 'max 12', 'first fire', 'pbf'],
    ruleCitation: 'ASLSK #3 §3.3.5',
    idealAnswer: 'A Residual Firepower counter is placed directly in the target hex. Its strength is equal to HALF the IFT column used in the attack (rounded down, maximum 12). For example, an 8 FP attack leaves a 4 Residual FP counter in the hex, which attacks any subsequent enemy entering that hex.',
    hint: 'What type of fire is left behind in the hex to attack subsequent moving units?'
  }
];

export const PracticeLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'MOVEMENT' | 'IFT' | 'TABLES' | 'QUIZ' | 'GLOSSARY'>('MOVEMENT');

  // Module 1: Movement Calculator State
  const [moveTerrainA, setMoveTerrainA] = useState('Open Ground');
  const [moveTerrainB, setMoveTerrainB] = useState('Woods');
  const [moveTerrainC, setMoveTerrainC] = useState('Stone Building');
  const [hasLeaderBonus, setHasLeaderBonus] = useState(false);
  const [isDoubleTimeCX, setIsDoubleTimeCX] = useState(false);

  // Module 2: IFT Resolver Practice State
  const [iftSquadFP, setIftSquadFP] = useState<number>(4);
  const [iftNumSquads, setIftNumSquads] = useState<number>(1);
  const [iftIsPBF, setIftIsPBF] = useState<boolean>(false);
  const [iftIsLongRange, setIftIsLongRange] = useState<boolean>(false);
  const [iftTEM, setIftTEM] = useState<number>(0);
  const [iftLeaderDRM, setIftLeaderDRM] = useState<number>(0);
  const [iftSimulatedRoll, setIftSimulatedRoll] = useState<number>(7);
  const [iftIsDoubles, setIftIsDoubles] = useState<boolean>(false);

  // Module 3: Table Matcher State
  const [tableQuestionIdx, setTableQuestionIdx] = useState(0);
  const [tableSelectedOption, setTableSelectedOption] = useState<string | null>(null);
  const [tableScore, setTableScore] = useState(0);

  // Module 4: Free Response Quiz State
  const [quizIdx, setQuizIdx] = useState(0);
  const [userText, setUserText] = useState('');
  const [feedback, setFeedback] = useState<{
    grade: 'EXCELLENT' | 'GOOD' | 'NEEDS_WORK';
    title: string;
    message: string;
  } | null>(null);

  // Module 5: Glossary Flashcard State
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // --- Calculations for Movement Lab ---
  const terrainCostMap: Record<string, number> = {
    'Open Ground': 1,
    'Woods': 2,
    'Stone Building': 2,
    'Wood Building': 2,
    'Brush': 2,
    'Road': 1
  };
  const totalCost = (terrainCostMap[moveTerrainA] || 1) + (terrainCostMap[moveTerrainB] || 1) + (terrainCostMap[moveTerrainC] || 1);
  const baseAllowance = 4;
  const totalAllowance = baseAllowance + (hasLeaderBonus ? 2 : 0) + (isDoubleTimeCX ? 2 : 0);
  const canMakeMove = totalAllowance >= totalCost;

  // --- Calculations for IFT Lab ---
  const rawBaseFP = iftSquadFP * iftNumSquads;
  const multiplier = iftIsPBF ? 2 : iftIsLongRange ? 0.5 : 1;
  const effectiveFP = rawBaseFP * multiplier;
  const netDRM = iftTEM + iftLeaderDRM;
  const finalDR = iftSimulatedRoll + netDRM;
  const iftResult = resolveIFT(effectiveFP, finalDR, iftIsDoubles, iftLeaderDRM < 0);

  // --- Table Quiz Data ---
  const TABLE_QUESTIONS = [
    {
      q: 'You need to determine if an 88mm Gun scores a hit on a moving Sherman Tank at range 4.',
      correct: 'To Hit Table (Vehicle Target Type - VTT)',
      options: [
        'Infantry Fire Table (IFT)',
        'To Hit Table (Vehicle Target Type - VTT)',
        'Close Combat Table (CCT)',
        'Terrain Effects Chart (TEC)'
      ],
      explanation: 'Ordnance targeting a vehicle resolves on the To Hit Table using the Vehicle Target Type (VTT) [ASLSK#3 §6.0].'
    },
    {
      q: 'A German squad in good order and an American squad are in the same hex at the end of the Advance Phase.',
      correct: 'Close Combat Table (CCT)',
      options: [
        'Infantry Fire Table (IFT)',
        'Close Combat Table (CCT)',
        'To Kill Table (TK)',
        'Morale Check Matrix'
      ],
      explanation: 'Hand-to-hand combat in the same hex is resolved on the Close Combat Table (CCT) using firepower odds [ASLSK#3 §3.8].'
    },
    {
      q: 'You want to check the protective modifier (TEM) and movement cost for entering a Stone Building hex.',
      correct: 'Terrain Effects Chart (TEC)',
      options: [
        'Infantry Fire Table (IFT)',
        'Terrain Effects Chart (TEC)',
        'To Hit DRM Table',
        'Cowering Column Table'
      ],
      explanation: 'The Quick Reference Data Card (QRDC) Terrain Effects Chart (TEC) lists the TEM, MF cost, and obstacle attributes for all terrain types [ASLSK#3 §3.1].'
    },
    {
      q: 'An infantry squad with an LMG fires small arms at an enemy unit caught moving in open ground.',
      correct: 'Infantry Fire Table (IFT)',
      options: [
        'To Hit Table (ITT)',
        'Infantry Fire Table (IFT)',
        'Close Combat Table (CCT)',
        'To Kill Table (TK)'
      ],
      explanation: 'All non-ordnance small arms and machine gun attacks resolve directly on the Infantry Fire Table (IFT) [ASLSK#3 §3.2.2].'
    },
    {
      q: 'After scoring a hull hit with a 75L gun on a T-34 tank, you must determine if the tank is destroyed or immobilized.',
      correct: 'To Kill Table (TK) vs Armor Factor (AF)',
      options: [
        'Infantry Fire Table (IFT)',
        'To Kill Table (TK) vs Armor Factor (AF)',
        'Close Combat Table (CCT)',
        'Residual Firepower Chart'
      ],
      explanation: 'Weapon To Kill number minus the target vehicle Armor Factor determines the Final TK# on 2d6 [ASLSK#3 §7.9].'
    }
  ];

  // --- Free Response Grader ---
  const handleGradeFreeResponse = () => {
    const q = FREE_RESPONSE_QUESTIONS[quizIdx];
    const textLower = userText.toLowerCase().trim();

    if (textLower.length < 5) {
      setFeedback({
        grade: 'NEEDS_WORK',
        title: 'Response too brief',
        message: 'Please write out a full tactical explanation including the rule name or mechanic.'
      });
      return;
    }

    const matchedRequired = q.requiredKeywords.filter((kw) => textLower.includes(kw));
    const matchedBonus = q.bonusKeywords.filter((kw) => textLower.includes(kw));

    if (matchedRequired.length === q.requiredKeywords.length && matchedBonus.length >= 1) {
      setFeedback({
        grade: 'EXCELLENT',
        title: 'Outstanding Tactical Answer! [ASLSK Master]',
        message: `Your answer demonstrates complete mastery of ${q.ruleCitation}. You correctly identified the critical mechanics (${matchedRequired.join(', ')} and ${matchedBonus.join(', ')}). ${q.idealAnswer}`
      });
    } else if (matchedRequired.length > 0) {
      setFeedback({
        grade: 'GOOD',
        title: 'Solid Response — Constructive Refinement',
        message: `You correctly highlighted the core principle (${matchedRequired.join(', ')}). To elevate your answer to tournament-level precision, also note: ${q.idealAnswer} (${q.ruleCitation}).`
      });
    } else {
      setFeedback({
        grade: 'NEEDS_WORK',
        title: 'Concept Needs Refinement',
        message: `Hint: ${q.hint}. Keep in mind the rules outlined in ${q.ruleCitation}. Try explaining with specific ASLSK terms.`
      });
    }
  };

  const glossaryKeys = Object.keys(GLOSSARY_TERMS);
  const currentGlossaryTerm = glossaryKeys[flashcardIdx];
  const currentGlossaryData = GLOSSARY_TERMS[currentGlossaryTerm];

  return (
    <div className="bg-[#121519] min-h-screen text-neutral-100 p-4 max-w-7xl mx-auto flex flex-col space-y-4">
      {/* Header */}
      <div className="bg-[#181d24] border border-wargame-border rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-bold text-black shadow-lg">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-military text-xl font-bold tracking-wide text-amber-400 flex items-center space-x-2">
              <span>TACTICAL PRACTICE & ADAPTIVE RULES LAB</span>
              <span className="text-[10px] bg-neutral-800 text-amber-300 border border-neutral-700 px-2 py-0.5 rounded font-mono uppercase">
                Interactive Wargaming Laboratory
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              Calculate movement expenditures, master IFT columns, drill QRDC tables, and test free-response tactics
            </p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap gap-1 bg-neutral-900/90 p-1 rounded-xl border border-neutral-700 text-xs font-bold">
          <button
            onClick={() => setActiveTab('MOVEMENT')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'MOVEMENT' ? 'bg-amber-600 text-black shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>1. Movement Calculator</span>
          </button>

          <button
            onClick={() => setActiveTab('IFT')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'IFT' ? 'bg-amber-600 text-black shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>2. IFT & Firepower</span>
          </button>

          <button
            onClick={() => setActiveTab('TABLES')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'TABLES' ? 'bg-amber-600 text-black shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>3. QRDC Table Drill</span>
          </button>

          <button
            onClick={() => setActiveTab('QUIZ')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'QUIZ' ? 'bg-amber-600 text-black shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>4. Free-Response Quiz</span>
          </button>

          <button
            onClick={() => setActiveTab('GLOSSARY')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'GLOSSARY' ? 'bg-amber-600 text-black shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>5. Vocabulary Flashcards</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MOVEMENT EXPENDITURE CALCULATOR */}
      {activeTab === 'MOVEMENT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 bg-[#181d24] border border-wargame-border rounded-xl p-5 shadow-xl flex flex-col space-y-4">
            <div className="border-b border-neutral-700/80 pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-military font-bold text-base text-amber-400">
                  INTERACTIVE MOVEMENT FACTOR (MF) PATH CALCULATOR
                </h3>
                <p className="text-xs text-neutral-400">
                  Select terrain along a 3-hex movement route and audit squad allowance vs terrain costs [ASLSK#3 §3.3.1]
                </p>
              </div>
            </div>

            {/* Path Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Hex 1 */}
              <div className="bg-neutral-900/90 p-3 rounded-lg border border-neutral-700 flex flex-col space-y-2">
                <span className="text-[10px] text-amber-400 font-bold uppercase">Step 1: First Hex</span>
                <select
                  value={moveTerrainA}
                  onChange={(e) => setMoveTerrainA(e.target.value)}
                  className="bg-neutral-800 text-white font-mono text-xs p-2 rounded border border-neutral-600"
                >
                  <option value="Open Ground">Open Ground (1 MF)</option>
                  <option value="Road">Road (1 MF)</option>
                  <option value="Woods">Woods (2 MF)</option>
                  <option value="Stone Building">Stone Building (2 MF)</option>
                  <option value="Wood Building">Wood Building (2 MF)</option>
                  <option value="Brush">Brush (2 MF)</option>
                </select>
                <span className="text-[11px] text-neutral-400 font-mono">
                  Cost: <strong>{terrainCostMap[moveTerrainA]} MF</strong>
                </span>
              </div>

              {/* Hex 2 */}
              <div className="bg-neutral-900/90 p-3 rounded-lg border border-neutral-700 flex flex-col space-y-2">
                <span className="text-[10px] text-amber-400 font-bold uppercase">Step 2: Second Hex</span>
                <select
                  value={moveTerrainB}
                  onChange={(e) => setMoveTerrainB(e.target.value)}
                  className="bg-neutral-800 text-white font-mono text-xs p-2 rounded border border-neutral-600"
                >
                  <option value="Open Ground">Open Ground (1 MF)</option>
                  <option value="Road">Road (1 MF)</option>
                  <option value="Woods">Woods (2 MF)</option>
                  <option value="Stone Building">Stone Building (2 MF)</option>
                  <option value="Wood Building">Wood Building (2 MF)</option>
                  <option value="Brush">Brush (2 MF)</option>
                </select>
                <span className="text-[11px] text-neutral-400 font-mono">
                  Cost: <strong>{terrainCostMap[moveTerrainB]} MF</strong>
                </span>
              </div>

              {/* Hex 3 */}
              <div className="bg-neutral-900/90 p-3 rounded-lg border border-neutral-700 flex flex-col space-y-2">
                <span className="text-[10px] text-amber-400 font-bold uppercase">Step 3: Third Hex</span>
                <select
                  value={moveTerrainC}
                  onChange={(e) => setMoveTerrainC(e.target.value)}
                  className="bg-neutral-800 text-white font-mono text-xs p-2 rounded border border-neutral-600"
                >
                  <option value="Open Ground">Open Ground (1 MF)</option>
                  <option value="Road">Road (1 MF)</option>
                  <option value="Woods">Woods (2 MF)</option>
                  <option value="Stone Building">Stone Building (2 MF)</option>
                  <option value="Wood Building">Wood Building (2 MF)</option>
                  <option value="Brush">Brush (2 MF)</option>
                </select>
                <span className="text-[11px] text-neutral-400 font-mono">
                  Cost: <strong>{terrainCostMap[moveTerrainC]} MF</strong>
                </span>
              </div>
            </div>

            {/* Movement Modifiers Toggles */}
            <div className="flex flex-wrap items-center gap-3 bg-neutral-900/80 p-3 rounded-lg border border-neutral-800">
              <label className="flex items-center space-x-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={hasLeaderBonus}
                  onChange={(e) => setHasLeaderBonus(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span className="font-bold text-neutral-200">+2 MF Leader Movement Bonus [ASLSK#3 §3.3.1]</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={isDoubleTimeCX}
                  onChange={(e) => setIsDoubleTimeCX(e.target.checked)}
                  className="rounded accent-amber-500"
                />
                <span className="font-bold text-amber-300">+2 MF Double Time (CX Exhaustion) [ASLSK#3 §3.3.1]</span>
              </label>
            </div>

            {/* Calculation Result Dashboard */}
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-700 flex flex-col space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">TOTAL REQUIRED COST</span>
                  <div className="text-2xl font-black font-mono text-white">{totalCost} MF</div>
                </div>

                <div className="text-center">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">AVAILABLE ALLOWANCE</span>
                  <div className="text-2xl font-black font-mono text-amber-400">{totalAllowance} MF</div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">LEGAL MOVE?</span>
                  <div>
                    {canMakeMove ? (
                      <span className="px-3 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold font-mono text-xs">
                        ✓ LEGAL MOVE
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded bg-red-950 text-red-300 border border-red-700 font-bold font-mono text-xs">
                        ⛔ INSUFFICIENT MF
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-xs text-neutral-300 pt-2 border-t border-neutral-800">
                <strong>Tactical Summary:</strong>{' '}
                {canMakeMove
                  ? `The unit expends ${totalCost} MF out of ${totalAllowance} MF available. ${
                      isDoubleTimeCX
                        ? 'Note: Double Time inflicts a permanent CX counter (+1 DRM to attacks).'
                        : 'Completed in Good Order with zero exhaustion penalty!'
                    }`
                  : `Movement requires ${totalCost} MF, but the unit only has ${totalAllowance} MF. The squad would be stranded in the second hex! To complete this move, stack with an unbroken leader (+2 MF) or declare Double Time.`}
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Quick Rule Reference Card */}
          <div className="lg:col-span-4 bg-[#181d24] border border-wargame-border rounded-xl p-5 shadow-xl flex flex-col space-y-3 text-xs">
            <h4 className="font-military font-bold text-amber-400 flex items-center space-x-1.5 text-sm">
              <Shield className="w-4 h-4 text-amber-500" />
              <span>ASLSK #3 MOVEMENT DOCTRINE</span>
            </h4>
            <div className="space-y-2 text-neutral-300 leading-relaxed">
              <div className="bg-neutral-900/90 p-2.5 rounded border border-neutral-800">
                <strong className="text-white block font-mono">1. Base Allowance:</strong>
                All Good Order infantry possess exactly 4 MF [ASLSK#3 §3.3.1].
              </div>
              <div className="bg-neutral-900/90 p-2.5 rounded border border-neutral-800">
                <strong className="text-white block font-mono">2. Leader Bonus:</strong>
                Moving stacked with an unbroken leader grants +2 MF (total 6 MF) without CX [ASLSK#3 §3.3.1].
              </div>
              <div className="bg-neutral-900/90 p-2.5 rounded border border-neutral-800">
                <strong className="text-white block font-mono">3. Double Time (CX):</strong>
                Adds +2 MF, but inflicts a CX counter (+1 DRM to all fire attacks and CC) [ASLSK#3 §3.3.1].
              </div>
              <div className="bg-neutral-900/90 p-2.5 rounded border border-neutral-800">
                <strong className="text-red-300 block font-mono">4. Anti-Rule-Bleed:</strong>
                Hexside bypass DOES NOT EXIST in ASLSK! Units must move hex-to-hex.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: IFT & FIREPOWER RESOLVER */}
      {activeTab === 'IFT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-[#181d24] border border-wargame-border rounded-xl p-5 shadow-xl flex flex-col space-y-4">
            <div className="border-b border-neutral-700/80 pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-military font-bold text-base text-amber-400">
                  INTERACTIVE IFT FIREPOWER & DRM RESOLVER
                </h3>
                <p className="text-xs text-neutral-400">
                  Configure attacking squads, range, cover, and leader DRM to compute columns and combat results
                </p>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[10px] text-neutral-400 uppercase font-bold block mb-1">Squad FP Rating</label>
                <select
                  value={iftSquadFP}
                  onChange={(e) => setIftSquadFP(Number(e.target.value))}
                  className="w-full bg-neutral-900 p-2 rounded border border-neutral-700 font-mono text-white"
                >
                  <option value={4}>4 FP (German 4-6-7 / Russian 4-4-7)</option>
                  <option value={6}>6 FP (American 6-6-6 / German 5-4-8)</option>
                  <option value={7}>7 FP (American 7-4-7 Paratrooper)</option>
                  <option value={2}>2 FP (Half Squad)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase font-bold block mb-1">Number of Squads (FG)</label>
                <select
                  value={iftNumSquads}
                  onChange={(e) => setIftNumSquads(Number(e.target.value))}
                  className="w-full bg-neutral-900 p-2 rounded border border-neutral-700 font-mono text-white"
                >
                  <option value={1}>1 Squad (Single Unit)</option>
                  <option value={2}>2 Squads (Multi-Unit Fire Group)</option>
                  <option value={3}>3 Squads (Multi-Unit Fire Group)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase font-bold block mb-1">Target Terrain (TEM)</label>
                <select
                  value={iftTEM}
                  onChange={(e) => setIftTEM(Number(e.target.value))}
                  className="w-full bg-neutral-900 p-2 rounded border border-neutral-700 font-mono text-white"
                >
                  <option value={0}>Open Ground (+0 TEM)</option>
                  <option value={1}>Woods (+1 TEM)</option>
                  <option value={2}>Wood Building (+2 TEM)</option>
                  <option value={3}>Stone Building (+3 TEM)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase font-bold block mb-1">Range Multiplier</label>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setIftIsPBF(!iftIsPBF);
                      if (!iftIsPBF) setIftIsLongRange(false);
                    }}
                    className={`flex-1 py-1.5 px-2 rounded text-[11px] font-bold border transition-colors ${
                      iftIsPBF ? 'bg-amber-600 text-black border-amber-400' : 'bg-neutral-900 text-neutral-300 border-neutral-700'
                    }`}
                  >
                    PBF (x2)
                  </button>
                  <button
                    onClick={() => {
                      setIftIsLongRange(!iftIsLongRange);
                      if (!iftIsLongRange) setIftIsPBF(false);
                    }}
                    className={`flex-1 py-1.5 px-2 rounded text-[11px] font-bold border transition-colors ${
                      iftIsLongRange ? 'bg-amber-600 text-black border-amber-400' : 'bg-neutral-900 text-neutral-300 border-neutral-700'
                    }`}
                  >
                    Long (x0.5)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase font-bold block mb-1">Leader Direction</label>
                <select
                  value={iftLeaderDRM}
                  onChange={(e) => setIftLeaderDRM(Number(e.target.value))}
                  className="w-full bg-neutral-900 p-2 rounded border border-neutral-700 font-mono text-white"
                >
                  <option value={0}>No Leader (0 DRM)</option>
                  <option value={-1}>9-1 Leader (-1 DRM)</option>
                  <option value={-2}>9-2 Leader (-2 DRM)</option>
                  <option value={1}>Conscript / CX (+1 DRM)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase font-bold block mb-1">Simulated 2d6 Roll</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="range"
                    min={2}
                    max={12}
                    value={iftSimulatedRoll}
                    onChange={(e) => setIftSimulatedRoll(Number(e.target.value))}
                    className="flex-1 accent-amber-500"
                  />
                  <span className="font-mono font-bold text-amber-300 w-6 text-center">{iftSimulatedRoll}</span>
                </div>
                <label className="flex items-center space-x-1.5 mt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={iftIsDoubles}
                    onChange={(e) => setIftIsDoubles(e.target.checked)}
                    className="rounded accent-red-500"
                  />
                  <span className="text-[10px] text-red-300">Doubles (Cower check)</span>
                </label>
              </div>
            </div>

            {/* Resolved Results Card */}
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-700 flex flex-col space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="bg-neutral-800/80 p-2 rounded">
                  <span className="text-[10px] text-neutral-400 block">RAW FP</span>
                  <span className="font-mono font-black text-white text-base">{effectiveFP} FP</span>
                </div>
                <div className="bg-neutral-800/80 p-2 rounded">
                  <span className="text-[10px] text-neutral-400 block">IFT COLUMN</span>
                  <span className="font-mono font-black text-amber-400 text-base">{iftResult.column} FP</span>
                </div>
                <div className="bg-neutral-800/80 p-2 rounded">
                  <span className="text-[10px] text-neutral-400 block">FINAL DR (Roll+DRM)</span>
                  <span className="font-mono font-black text-white text-base">
                    {iftSimulatedRoll} {netDRM >= 0 ? `+ ${netDRM}` : `- ${Math.abs(netDRM)}`} = {finalDR}
                  </span>
                </div>
                <div className="bg-neutral-800/80 p-2 rounded">
                  <span className="text-[10px] text-neutral-400 block">IFT RESULT</span>
                  <span className="font-mono font-black text-emerald-400 text-lg">{iftResult.result}</span>
                </div>
              </div>

              {iftResult.isCowering && (
                <div className="bg-red-950/80 text-red-300 p-2 rounded border border-red-700 text-xs flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>
                    <strong>Cowering Triggered:</strong> Original doubles without unbroken leader shifted attack 1 column left! Both squads are marked Prep Fired [ASLSK#3 §3.2.2].
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Cols: IFT Matrix Preview */}
          <div className="lg:col-span-5 bg-[#181d24] border border-wargame-border rounded-xl p-5 shadow-xl flex flex-col space-y-3 text-xs">
            <h4 className="font-military font-bold text-amber-400 flex items-center space-x-1.5 text-sm">
              <Table className="w-4 h-4 text-amber-500" />
              <span>IFT COLUMN MATRIX PREVIEW</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] font-mono text-center border-collapse">
                <thead>
                  <tr className="bg-neutral-900 text-amber-400">
                    <th className="p-1 border border-neutral-700">Roll</th>
                    <th className={`p-1 border border-neutral-700 ${iftResult.column === 4 ? 'bg-amber-600 text-black' : ''}`}>4 FP</th>
                    <th className={`p-1 border border-neutral-700 ${iftResult.column === 8 ? 'bg-amber-600 text-black' : ''}`}>8 FP</th>
                    <th className={`p-1 border border-neutral-700 ${iftResult.column === 12 ? 'bg-amber-600 text-black' : ''}`}>12 FP</th>
                    <th className={`p-1 border border-neutral-700 ${iftResult.column === 24 ? 'bg-amber-600 text-black' : ''}`}>24 FP</th>
                  </tr>
                </thead>
                <tbody>
                  {[4, 5, 6, 7, 8, 9, 10].map((dr) => (
                    <tr key={dr} className={dr === finalDR ? 'bg-amber-900/40 text-amber-200 font-bold' : 'text-neutral-300'}>
                      <td className="p-1 border border-neutral-800 bg-neutral-950/60 font-bold">{dr}</td>
                      <td className={`p-1 border border-neutral-800 ${iftResult.column === 4 && dr === finalDR ? 'bg-emerald-600 text-white font-black' : ''}`}>
                        {resolveIFT(4, dr).result}
                      </td>
                      <td className={`p-1 border border-neutral-800 ${iftResult.column === 8 && dr === finalDR ? 'bg-emerald-600 text-white font-black' : ''}`}>
                        {resolveIFT(8, dr).result}
                      </td>
                      <td className={`p-1 border border-neutral-800 ${iftResult.column === 12 && dr === finalDR ? 'bg-emerald-600 text-white font-black' : ''}`}>
                        {resolveIFT(12, dr).result}
                      </td>
                      <td className={`p-1 border border-neutral-800 ${iftResult.column === 24 && dr === finalDR ? 'bg-emerald-600 text-white font-black' : ''}`}>
                        {resolveIFT(24, dr).result}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TABLE CONSULTATION DRILL */}
      {activeTab === 'TABLES' && (
        <div className="bg-[#181d24] border border-wargame-border rounded-xl p-6 shadow-xl flex flex-col space-y-5 max-w-3xl mx-auto w-full">
          <div className="border-b border-neutral-700/80 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-military font-bold text-base text-amber-400">
                WHICH QRDC TABLE DO YOU CONSULT?
              </h3>
              <p className="text-xs text-neutral-400">
                Master rapid navigation between IFT, TEC, CCT, and Ordnance To Hit / To Kill tables
              </p>
            </div>
            <span className="font-mono text-xs font-bold bg-neutral-900 text-amber-400 border border-neutral-700 px-2.5 py-1 rounded">
              Question {tableQuestionIdx + 1} of {TABLE_QUESTIONS.length}
            </span>
          </div>

          {/* Question Prompt */}
          <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-700 text-sm font-semibold text-white">
            {TABLE_QUESTIONS[tableQuestionIdx].q}
          </div>

          {/* Multiple Choice Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TABLE_QUESTIONS[tableQuestionIdx].options.map((opt, idx) => {
              const isSelected = tableSelectedOption === opt;
              const isCorrect = opt === TABLE_QUESTIONS[tableQuestionIdx].correct;

              return (
                <button
                  key={idx}
                  onClick={() => setTableSelectedOption(opt)}
                  className={`p-3 rounded-lg border text-left text-xs font-bold font-mono transition-all ${
                    tableSelectedOption
                      ? isCorrect
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-200'
                        : isSelected
                        ? 'bg-red-950 border-red-500 text-red-200'
                        : 'bg-neutral-900/60 border-neutral-800 text-neutral-500'
                      : isSelected
                      ? 'bg-amber-600 text-black border-amber-400'
                      : 'bg-neutral-900 text-neutral-200 border-neutral-700 hover:border-neutral-500'
                  }`}
                >
                  <span className="block text-[10px] text-neutral-400 uppercase">Option {String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation Banner */}
          {tableSelectedOption && (
            <div className={`p-3 rounded-lg border text-xs ${
              tableSelectedOption === TABLE_QUESTIONS[tableQuestionIdx].correct
                ? 'bg-emerald-950/80 text-emerald-200 border-emerald-700'
                : 'bg-red-950/80 text-red-200 border-red-700'
            }`}>
              <strong>{tableSelectedOption === TABLE_QUESTIONS[tableQuestionIdx].correct ? '✓ Correct! ' : '✕ Incorrect. '}</strong>
              {TABLE_QUESTIONS[tableQuestionIdx].explanation}
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-2">
            <button
              onClick={() => {
                setTableQuestionIdx((q) => Math.max(0, q - 1));
                setTableSelectedOption(null);
              }}
              disabled={tableQuestionIdx === 0}
              className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-300 disabled:opacity-50 text-xs font-bold"
            >
              Previous
            </button>
            <button
              onClick={() => {
                setTableQuestionIdx((q) => (q + 1) % TABLE_QUESTIONS.length);
                setTableSelectedOption(null);
              }}
              className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold font-military tracking-wide"
            >
              Next Question
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: FREE-RESPONSE TACTICAL QUIZ */}
      {activeTab === 'QUIZ' && (
        <div className="bg-[#181d24] border border-wargame-border rounded-xl p-6 shadow-xl flex flex-col space-y-5 max-w-3xl mx-auto w-full">
          <div className="border-b border-neutral-700/80 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-military font-bold text-base text-amber-400">
                TACTICAL FREE-RESPONSE EVALUATOR
              </h3>
              <p className="text-xs text-neutral-400">
                Write your tactical answer in plain text. The tutor analyzes your reasoning and provides constructive feedback.
              </p>
            </div>
            <span className="font-mono text-xs font-bold bg-neutral-900 text-amber-400 border border-neutral-700 px-2.5 py-1 rounded">
              Scenario {quizIdx + 1} of {FREE_RESPONSE_QUESTIONS.length}
            </span>
          </div>

          {/* Question & Context */}
          <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-700 flex flex-col space-y-2">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
              {FREE_RESPONSE_QUESTIONS[quizIdx].category}
            </span>
            <p className="text-sm font-semibold text-white">
              {FREE_RESPONSE_QUESTIONS[quizIdx].prompt}
            </p>
            <span className="text-[11px] text-neutral-400 italic">
              Context: {FREE_RESPONSE_QUESTIONS[quizIdx].scenarioContext}
            </span>
          </div>

          {/* User Textarea */}
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] text-neutral-400 uppercase font-bold">Your Tactical Explanation:</label>
            <textarea
              rows={4}
              value={userText}
              onChange={(e) => setUserText(e.target.value)}
              placeholder="State what action you take, which specific movement or fire declaration applies, and what exact DRM or rule mechanic is involved..."
              className="w-full bg-neutral-900 p-3 rounded-xl border border-neutral-700 font-sans text-xs text-white focus:outline-none focus:border-amber-500"
            />
            <div className="flex justify-between items-center pt-1">
              <button
                onClick={() => setUserText(FREE_RESPONSE_QUESTIONS[quizIdx].hint)}
                className="text-[11px] text-amber-400 hover:text-amber-300 underline"
              >
                Need a hint?
              </button>
              <button
                onClick={handleGradeFreeResponse}
                className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-black font-military font-bold text-xs tracking-wider rounded-lg shadow-lg flex items-center space-x-1.5 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>SUBMIT FOR TACTICAL EVALUATION</span>
              </button>
            </div>
          </div>

          {/* Feedback Card */}
          {feedback && (
            <div
              className={`p-4 rounded-xl border flex flex-col space-y-1.5 animate-in fade-in ${
                feedback.grade === 'EXCELLENT'
                  ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
                  : feedback.grade === 'GOOD'
                  ? 'bg-amber-950/80 border-amber-600 text-amber-200'
                  : 'bg-red-950/80 border-red-700 text-red-200'
              }`}
            >
              <div className="flex items-center space-x-2 font-bold text-sm">
                {feedback.grade === 'EXCELLENT' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                <span>{feedback.title}</span>
              </div>
              <p className="text-xs leading-relaxed">{feedback.message}</p>
            </div>
          )}

          {/* Pagination */}
          <div className="flex justify-between items-center pt-2 border-t border-neutral-800">
            <button
              onClick={() => {
                setQuizIdx((i) => Math.max(0, i - 1));
                setUserText('');
                setFeedback(null);
              }}
              disabled={quizIdx === 0}
              className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-300 disabled:opacity-50 text-xs font-bold"
            >
              Previous Scenario
            </button>
            <button
              onClick={() => {
                setQuizIdx((i) => (i + 1) % FREE_RESPONSE_QUESTIONS.length);
                setUserText('');
                setFeedback(null);
              }}
              className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold font-military tracking-wide"
            >
              Next Scenario
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: VOCABULARY FLASHCARDS */}
      {activeTab === 'GLOSSARY' && (
        <div className="bg-[#181d24] border border-wargame-border rounded-xl p-6 shadow-xl flex flex-col items-center space-y-5 max-w-xl mx-auto w-full">
          <div className="w-full border-b border-neutral-700/80 pb-3 flex items-center justify-between">
            <h3 className="font-military font-bold text-base text-amber-400">
              ASLSK ACRONYMS & VOCABULARY FLASHCARDS
            </h3>
            <span className="font-mono text-xs font-bold text-neutral-400">
              {flashcardIdx + 1} / {glossaryKeys.length}
            </span>
          </div>

          {/* Flashcard Box */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full h-56 bg-gradient-to-br from-[#161a20] to-[#202731] border-2 border-amber-500/60 rounded-2xl shadow-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-[1.02] text-center select-none"
          >
            {!isFlipped ? (
              <div className="flex flex-col items-center space-y-2">
                <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-mono">ASLSK Term</span>
                <span className="text-3xl font-black font-military text-amber-400">{currentGlossaryTerm}</span>
                <span className="text-xs text-neutral-400 font-mono italic">Click to flip and reveal full definition</span>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-2 text-left">
                <span className="text-xs font-black text-amber-300 font-mono">{currentGlossaryData.name}</span>
                <p className="text-xs text-neutral-200 leading-relaxed text-center">{currentGlossaryData.definition}</p>
                <span className="text-[10px] text-amber-400 font-bold bg-neutral-900 px-2 py-0.5 rounded border border-neutral-700 font-mono">
                  {currentGlossaryData.citation}
                </span>
              </div>
            )}
          </div>

          {/* Card Navigation */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                setFlashcardIdx((i) => (i - 1 + glossaryKeys.length) % glossaryKeys.length);
                setIsFlipped(false);
              }}
              className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold"
            >
              Previous Card
            </button>
            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-amber-500 text-amber-400 text-xs font-bold font-mono"
            >
              {isFlipped ? 'Show Term' : 'Flip Card'}
            </button>
            <button
              onClick={() => {
                setFlashcardIdx((i) => (i + 1) % glossaryKeys.length);
                setIsFlipped(false);
              }}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold font-military tracking-wide"
            >
              Next Card
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
