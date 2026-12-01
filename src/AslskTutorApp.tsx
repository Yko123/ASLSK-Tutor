import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HexBoard } from './components/HexBoard';
import { CounterView } from './components/CounterView';
import { DiceRoller } from './components/DiceRoller';
import { QRDCViewer } from './components/QRDCViewer';
import { RulebookViewer } from './components/RulebookViewer';
import { ScenarioBrowser } from './components/ScenarioBrowser';
import { TutorFeedbackPanel } from './components/TutorFeedbackPanel';
import { PhaseTracker } from './components/PhaseTracker';
import { TUTORIAL_CURRICULUM } from './data/curriculum';
import { OFFICIAL_SCENARIOS, ASLScenario } from './data/scenarios';
import { HexState, Phase, UserAction, ValidationResult, DiceRollResult, AnyCounter, MarkerCounter, MMCCounter, SMCCounter, SWCounter } from './types/wargame';
import { TERRAIN_DATA, IFT_COLUMNS } from './data/qrdc';
import { calculateLOS } from './utils/los';
import { CombatResolutionModal, CombatDetails } from './components/CombatResolutionModal';
import { PracticeLab } from './components/PracticeLab';
import { SyllabusLessonView } from './components/SyllabusLessonView';
import { CounterBankTray } from './components/CounterBankTray';
import { COURSE_SYLLABUS } from './data/syllabusData';
import { 
  GraduationCap, 
  Map, 
  Table, 
  BookOpen, 
  ShieldAlert, 
  Sparkles, 
  RefreshCw,
  Crosshair,
  Flame,
  Award,
  Target,
  X,
  Dices,
  Calculator,
  Layers,
  RotateCcw
} from 'lucide-react';

export type TutorTabView = 'SYLLABUS' | 'SIMULATOR' | 'PRACTICE' | 'QRDC' | 'RULEBOOK' | 'SCENARIOS';

const VALID_TABS: TutorTabView[] = ['SYLLABUS', 'SIMULATOR', 'PRACTICE', 'QRDC', 'RULEBOOK', 'SCENARIOS'];

export function AslskTutorApp() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('tab')?.toUpperCase() as TutorTabView | undefined;
  const [activeView, setActiveView] = useState<TutorTabView>(
    initialParam && VALID_TABS.includes(initialParam) ? initialParam : 'SYLLABUS'
  );

  useEffect(() => {
    const paramTab = searchParams.get('tab')?.toUpperCase() as TutorTabView | undefined;
    if (paramTab && VALID_TABS.includes(paramTab) && paramTab !== activeView) {
      setActiveView(paramTab);
    }
  }, [searchParams]);

  const handleSelectView = (tab: TutorTabView) => {
    setActiveView(tab);
    setSearchParams({ tab }, { replace: true });
  };
  const [activeMode, setActiveMode] = useState<'TUTORIAL' | 'SCENARIO_PLAY'>('TUTORIAL');
  
  // Syllabus & Lesson state
  const [currentLessonId, setCurrentLessonId] = useState<string>('lesson-1-1');
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  // Step & Scenario state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<ASLScenario | null>(OFFICIAL_SCENARIOS[0]);

  // Turn & Phase state
  const [turnNumber, setTurnNumber] = useState(1);
  const [currentPhase, setCurrentPhase] = useState<Phase>('MPh');

  // Hexboard state
  const [hexes, setHexes] = useState<Record<string, HexState>>({});
  const [selectedHexId, setSelectedHexId] = useState<string | null>(null);
  const [selectedCounterId, setSelectedCounterId] = useState<string | null>(null);

  // Line of Sight (LOS) state
  const [isLosMode, setIsLosMode] = useState(false);
  const [losFirerHex, setLosFirerHex] = useState<string | null>(null);
  const [losTargetHex, setLosTargetHex] = useState<string | null>(null);

  // Combat Resolution Modal State
  const [activeCombat, setActiveCombat] = useState<CombatDetails | null>(null);

  // Interactive Drill Formations
  const [selectedFgUnits, setSelectedFgUnits] = useState<string[]>(['us-squad-n5', 'us-squad-o6']);
  const [dffTargetHex, setDffTargetHex] = useState<string>('J4');

  // Dice & Combat state
  const [lastDiceRoll, setLastDiceRoll] = useState<DiceRollResult | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  const currentStep = TUTORIAL_CURRICULUM[currentStepIndex];

  // Helper to construct HexState with terrain metadata
  const buildHexState = (col: string, row: number, terrainType: any, counters: AnyCounter[] = []): HexState => {
    const rawData = TERRAIN_DATA[terrainType] || TERRAIN_DATA['Open Ground'];
    return {
      coordinate: { col, row },
      terrain: {
        type: terrainType,
        tem: terrainType === 'Stone Building' ? 3 : terrainType === 'Wood Building' ? 2 : terrainType === 'Woods' ? 1 : 0,
        mfCost: terrainType === 'Woods' || terrainType === 'Stone Building' || terrainType === 'Wood Building' || terrainType === 'Brush' ? 2 : 1,
        mpCostTracked: 1,
        mpCostArmoredCar: 3,
        hindrance: terrainType === 'Grain' || terrainType === 'Brush' || terrainType === 'Orchard' ? 1 : 0,
        isObstacle: terrainType === 'Woods' || terrainType === 'Stone Building' || terrainType === 'Wood Building',
        rallyBonus: terrainType === 'Woods' || terrainType === 'Stone Building' || terrainType === 'Wood Building',
        elevation: terrainType === 'Hill' ? 1 : 0
      },
      counters
    };
  };

  // Generate standard 10x10 hex mapboard
  const buildInitialMap = (customHexes?: Record<string, { terrain: any; counters: AnyCounter[] }>) => {
    const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];
    const rows = [1, 2, 3, 4, 5, 6, 7, 8];
    const newHexes: Record<string, HexState> = {};

    cols.forEach((col) => {
      rows.forEach((row) => {
        const id = `${col}${row}`;
        if (customHexes && customHexes[id]) {
          newHexes[id] = buildHexState(col, row, customHexes[id].terrain, customHexes[id].counters);
        } else {
          // Default varied wargame countryside terrain
          let defaultTerrain = 'Open Ground';
          if ((col === 'D' && row === 3) || (col === 'G' && row === 3) || (col === 'N' && row === 8)) {
            defaultTerrain = 'Woods';
          } else if ((col === 'H' && row === 3) || (col === 'P' && row === 5) || (col === 'E' && row === 3) || (col === 'G' && row === 6)) {
            defaultTerrain = 'Stone Building';
          } else if ((col === 'L' && row === 5) || (col === 'J' && row === 3) || (col === 'N' && row === 5)) {
            defaultTerrain = 'Wood Building';
          } else if (col === 'G' && row === 6) {
            defaultTerrain = 'Grain';
          } else if (row === 4 && (col === 'C' || col === 'D' || col === 'E')) {
            defaultTerrain = 'Road';
          }
          newHexes[id] = buildHexState(col, row, defaultTerrain, []);
        }
      });
    });

    return newHexes;
  };

  // Counter Bank & Deployment Handlers
  const handleDeployCounter = (counter: AnyCounter, hexId: string) => {
    setHexes(prev => {
      const hex = prev[hexId] || buildHexState(hexId[0], parseInt(hexId.slice(1)), 'Open Ground');
      return {
        ...prev,
        [hexId]: {
          ...hex,
          counters: [...hex.counters, counter]
        }
      };
    });
    setSelectedCounterId(counter.id);
  };

  const handleFlipCounter = (counterId: string, hexId: string) => {
    setHexes(prev => {
      const hex = prev[hexId];
      if (!hex) return prev;
      const updatedCounters = hex.counters.map(c => {
        if (c.id === counterId) {
          if (c.kind === 'MMC') {
            const mmc = c as MMCCounter;
            const nextBroken = !mmc.isBroken;
            return {
              ...mmc,
              isBroken: nextBroken,
              isDM: nextBroken
            };
          } else if (c.kind === 'SMC') {
            const smc = c as SMCCounter;
            const nextBroken = !smc.isBroken;
            return {
              ...smc,
              isBroken: nextBroken,
              isDM: nextBroken
            };
          } else if (c.kind === 'SW') {
            const sw = c as SWCounter;
            return {
              ...sw,
              isMalf: !sw.isMalf
            };
          }
        }
        return c;
      });
      return {
        ...prev,
        [hexId]: {
          ...hex,
          counters: updatedCounters
        }
      };
    });
  };

  const handleDeleteCounter = (counterId: string, hexId: string) => {
    setHexes(prev => {
      const hex = prev[hexId];
      if (!hex) return prev;
      return {
        ...prev,
        [hexId]: {
          ...hex,
          counters: hex.counters.filter(c => c.id !== counterId)
        }
      };
    });
    if (selectedCounterId === counterId) {
      setSelectedCounterId(null);
    }
  };

  const handleClearHex = (hexId: string) => {
    setHexes(prev => {
      const hex = prev[hexId];
      if (!hex) return prev;
      return {
        ...prev,
        [hexId]: {
          ...hex,
          counters: []
        }
      };
    });
    setSelectedCounterId(null);
  };

  // Load active step into board
  useEffect(() => {
    if (activeMode === 'TUTORIAL') {
      const step = TUTORIAL_CURRICULUM[currentStepIndex];
      setHexes(buildInitialMap(step.initialHexes));
      setValidationResult(null);
      setSelectedHexId(Object.keys(step.initialHexes)[0]);
      const firstCounter = step.initialHexes[Object.keys(step.initialHexes)[0]]?.counters[0];
      if (firstCounter) {
        setSelectedCounterId(firstCounter.id);
      }
      // Set appropriate phase for drill
      if (step.stage === 'Movement') setCurrentPhase('MPh');
      else if (step.stage === 'Fire') setCurrentPhase('PFPh');
      else if (step.stage === 'DefensiveFire') setCurrentPhase('DFPh');
      else if (step.stage === 'Rout') setCurrentPhase('RtPh');
      else if (step.stage === 'AdvanceCC') setCurrentPhase('CCPh');
      else if (step.stage === 'Ordnance' || step.stage === 'Vehicles') setCurrentPhase('PFPh');
    }
  }, [currentStepIndex, activeMode]);

  // Load selected scenario into board
  const handleLoadScenario = (scen: ASLScenario) => {
    setSelectedScenario(scen);
    setActiveMode('SCENARIO_PLAY');
    setHexes(buildInitialMap(scen.boardPreset.hexes));
    setTurnNumber(1);
    setCurrentPhase('RPh');
    setValidationResult(null);
  };

  // Perform user action on hexboard
  const handlePerformAction = (action: UserAction) => {
    // If in tutorial mode, run the tutor evaluator
    if (activeMode === 'TUTORIAL') {
      const res = currentStep.evaluator(action, Object.values(hexes));
      setValidationResult(res);

      if (res.isValid) {
        if (!completedSteps.includes(currentStep.id)) {
          setCompletedSteps([...completedSteps, currentStep.id]);
        }
      }
    }

    // Update physical counter placement if move was executed
    if (action.type === 'MOVE' && action.toHex && hexes[action.fromHex] && hexes[action.toHex]) {
      const sourceCounters = hexes[action.fromHex].counters;
      let movingCounters: AnyCounter[] = [];

      if (action.moveEntireStack) {
        movingCounters = [...sourceCounters];
      } else if (action.unitIds && action.unitIds.length > 0) {
        movingCounters = sourceCounters.filter((c) => action.unitIds!.includes(c.id));
      } else if (action.unitId) {
        // Also handle stack move when using leader bonus in stack
        if (action.useLeaderBonus && sourceCounters.length > 1) {
          movingCounters = [...sourceCounters];
        } else {
          const single = sourceCounters.find((c) => c.id === action.unitId);
          if (single) movingCounters = [single];
        }
      }

      if (movingCounters.length > 0) {
        const movingIds = new Set(movingCounters.map((c) => c.id));
        setHexes((prev) => {
          const updated = { ...prev };
          // Remove from source
          updated[action.fromHex] = {
            ...updated[action.fromHex],
            counters: updated[action.fromHex].counters.filter((c) => !movingIds.has(c.id))
          };
          // Add to target
          updated[action.toHex!] = {
            ...updated[action.toHex!],
            counters: [...updated[action.toHex!].counters, ...movingCounters]
          };
          return updated;
        });
        setSelectedHexId(action.toHex);
        if (movingCounters[0]) {
          setSelectedCounterId(movingCounters[0].id);
        }
      }
    }

    // Trigger Combat Resolution Modal if a combat attack is initiated
    if (action.type === 'FIRE' || action.type === 'DEFENSIVE_FIRE' || action.type === 'CLOSE_COMBAT') {
      const targetHexId = action.targetHex || losTargetHex || 'P5';
      const fromHexId = action.fromHex || selectedHexId || 'N5';
      const targetState = hexes[targetHexId];
      const targetCounters = targetState ? targetState.counters.filter((c) => c.kind !== 'Marker') : [];

      if (action.type === 'CLOSE_COMBAT') {
        const firers = hexes[fromHexId]?.counters.filter((c) => (c as any).nationality === 'German') || [];
        const targets = hexes[targetHexId]?.counters.filter((c) => (c as any).nationality === 'American') || [];
        setActiveCombat({
          combatType: 'CLOSE_COMBAT',
          firerUnits: firers,
          firerHex: fromHexId,
          targetHex: targetHexId,
          targetUnits: targets,
          baseFP: 4,
          multiplier: 1,
          effectiveFP: 4,
          initialColumn: 1,
          targetTEM: 0,
          netDRM: 0,
          drmBreakdown: [{ label: 'Close Combat in Building', value: 0 }],
          hasLeader: false
        });
      } else if (action.type === 'DEFENSIVE_FIRE') {
        const firers = hexes[fromHexId]?.counters.filter((c) => c.kind !== 'Marker') || [];
        setActiveCombat({
          combatType: 'DEFENSIVE_FIRE',
          firerUnits: firers,
          firerHex: fromHexId,
          targetHex: targetHexId,
          targetUnits: targetCounters,
          baseFP: 4,
          multiplier: 2,
          effectiveFP: 8,
          initialColumn: 8,
          targetTEM: 0,
          netDRM: -2,
          drmBreakdown: [
            { label: 'Point Blank Fire (PBF)', value: 0 },
            { label: 'FFMO (Open Ground)', value: -1 },
            { label: 'FFNAM (Non-Assault)', value: -1 }
          ],
          hasLeader: false
        });
      } else {
        // Normal IFT Fire attack (including Drill 3, Drill 4, etc.)
        let baseFP = 4;
        let mult = 1;
        let col = 4;
        let tem = targetState?.terrain.tem || 0;
        let drmItems = [{ label: 'Target TEM', value: tem }];
        let participatingUnits: AnyCounter[] = [];

        if (action.fireGroupUnitIds && action.fireGroupUnitIds.length > 0) {
          baseFP = 0;
          if (action.fireGroupUnitIds.includes('us-squad-n5')) baseFP += 7;
          if (action.fireGroupUnitIds.includes('us-squad-o6')) baseFP += 6;
          mult = 2; // PBF adjacent to P5
          const totalEff = baseFP * mult;
          col = 1;
          for (const c of IFT_COLUMNS) {
            if (totalEff >= c) col = c;
            else break;
          }
          tem = 3;
          drmItems = [{ label: 'PBF (x2 FP multiplier)', value: 0 }, { label: 'Stone Building TEM', value: 3 }];
          participatingUnits = [
            hexes['N5']?.counters.find((c) => c.id === 'us-squad-n5'),
            hexes['O6']?.counters.find((c) => c.id === 'us-squad-o6')
          ].filter(Boolean) as AnyCounter[];
        } else {
          const firerCounter = hexes[fromHexId]?.counters.find((c) => c.id === action.unitId) || hexes[fromHexId]?.counters[0];
          baseFP = (firerCounter as any)?.fp || 4;
          participatingUnits = firerCounter ? [firerCounter] : [];
          col = 4;
        }

        setActiveCombat({
          combatType: 'IFT',
          firerUnits: participatingUnits,
          firerHex: fromHexId,
          targetHex: targetHexId,
          targetUnits: targetCounters,
          baseFP,
          multiplier: mult,
          effectiveFP: baseFP * mult,
          initialColumn: col,
          targetTEM: tem,
          netDRM: tem,
          drmBreakdown: drmItems,
          hasLeader: false
        });
      }
    }
  };

  // Helper to casualty reduce a squad to a half-squad [ASLSK #3 §3.2.2]
  function reduceMMCToHalfSquad(mmc: MMCCounter): MMCCounter | null {
    if (mmc.isHalfSquad) {
      return null; // A half-squad cannot be reduced further; it is eliminated
    }

    let hsName = `${mmc.nationality} Half-Squad`;
    let hsFP = Math.max(1, Math.floor(mmc.fp / 2));
    let hsRange = mmc.range;
    let hsMorale = mmc.morale;
    let hsBrokenMorale = mmc.brokenMorale;
    let hsClass = mmc.classType;

    if (mmc.nationality === 'American') {
      if (mmc.fp === 7 && mmc.range === 4) {
        hsName = 'US 3-4-7 Half-Squad';
        hsFP = 3;
        hsRange = 4;
        hsMorale = 7;
        hsBrokenMorale = 8;
      } else if (mmc.fp === 6 && mmc.range === 6) {
        hsName = 'US 3-4-6 Half-Squad';
        hsFP = 3;
        hsRange = 6;
        hsMorale = 7;
        hsBrokenMorale = 8;
      } else if (mmc.fp === 4 && mmc.range === 4) {
        hsName = 'US 2-4-7 Half-Squad';
        hsFP = 2;
        hsRange = 4;
        hsMorale = 7;
        hsBrokenMorale = 8;
      } else {
        hsName = `US ${hsFP}-${hsRange}-${hsMorale} Half-Squad`;
      }
    } else if (mmc.nationality === 'German') {
      if (mmc.fp === 4 && mmc.range === 6) {
        hsName = 'German 2-4-8 Half-Squad';
        hsFP = 2;
        hsRange = 4;
        hsMorale = 7;
        hsBrokenMorale = 8;
      } else if (mmc.fp === 5 && mmc.range === 4) {
        hsName = 'German 2-3-8 Half-Squad';
        hsFP = 2;
        hsRange = 3;
        hsMorale = 8;
        hsBrokenMorale = 8;
      } else if (mmc.fp === 8 && mmc.range === 3) {
        hsName = 'German 3-3-8 Half-Squad';
        hsFP = 3;
        hsRange = 3;
        hsMorale = 8;
        hsBrokenMorale = 8;
      } else {
        hsName = `German ${hsFP}-${hsRange}-${hsMorale} Half-Squad`;
      }
    } else if (mmc.nationality === 'Russian') {
      if (mmc.fp === 4 && mmc.range === 4) {
        hsName = 'Russian 2-3-7 Half-Squad';
        hsFP = 2;
        hsRange = 3;
        hsMorale = 7;
        hsBrokenMorale = 8;
      } else if (mmc.fp === 6 && mmc.range === 2) {
        hsName = 'Russian 3-2-8 Half-Squad';
        hsFP = 3;
        hsRange = 2;
        hsMorale = 8;
        hsBrokenMorale = 8;
      } else {
        hsName = `Russian ${hsFP}-${hsRange}-${hsMorale} Half-Squad`;
      }
    } else if (mmc.nationality === 'British') {
      hsName = 'British 2-4-8 Half-Squad';
      hsFP = 2;
      hsRange = 4;
      hsMorale = 8;
      hsBrokenMorale = 8;
    }

    return {
      ...mmc,
      id: `${mmc.id}-hs-${Date.now()}`,
      name: hsName,
      fp: hsFP,
      range: hsRange,
      morale: hsMorale,
      brokenMorale: hsBrokenMorale,
      classType: hsClass,
      isHalfSquad: true,
      isBroken: false,
      isPinned: false,
      isDM: false
    };
  }

  // Complete combat resolution from modal and apply physical counters
  const handleCompleteCombat = (result: {
    iftResult?: string;
    finalDR: number;
    defenderStatus: 'UNHARMED' | 'PINNED' | 'BROKEN' | 'ELIMINATED' | 'REDUCED' | 'REDUCED_BROKEN';
    residualFPPlaced?: number;
    targetHex: string;
    firerHex: string;
    isMelee?: boolean;
  }) => {
    setHexes((prev) => {
      const updated = { ...prev };
      const targetState = updated[result.targetHex];
      const firerState = updated[result.firerHex];

      if (targetState) {
        const firerNationality = firerState?.counters.find(c => c.kind !== 'Marker')?.nationality;

        if (result.defenderStatus === 'ELIMINATED') {
          updated[result.targetHex] = {
            ...targetState,
            counters: targetState.counters.filter((c) => c.kind === 'Marker' || (firerNationality && c.nationality === firerNationality))
          };
        } else if (result.defenderStatus === 'REDUCED') {
          // Replace full squad with Good Order Half-Squad
          updated[result.targetHex] = {
            ...targetState,
            counters: targetState.counters.flatMap((c: AnyCounter): AnyCounter[] => {
              if (c.kind === 'MMC') {
                const hs = reduceMMCToHalfSquad(c as MMCCounter);
                return hs ? [hs] : [];
              }
              return [c];
            })
          };
        } else if (result.defenderStatus === 'REDUCED_BROKEN') {
          // Replace full squad with Broken Half-Squad (+ DM marker)
          const dmMarker: MarkerCounter = {
            id: 'dm-' + Date.now(),
            kind: 'Marker',
            type: 'DM'
          };
          const nonDMCounters = targetState.counters.filter(c => !(c.kind === 'Marker' && (c as MarkerCounter).type === 'DM'));
          updated[result.targetHex] = {
            ...targetState,
            counters: [
              ...nonDMCounters.flatMap((c: AnyCounter): AnyCounter[] => {
                if (c.kind === 'MMC') {
                  const hs = reduceMMCToHalfSquad(c as MMCCounter);
                  return hs ? [{ ...hs, isBroken: true, isDM: true }] : [];
                }
                return [c];
              }),
              dmMarker
            ]
          };
        } else if (result.defenderStatus === 'BROKEN') {
          const dmMarker: MarkerCounter = {
            id: 'dm-' + Date.now(),
            kind: 'Marker',
            type: 'DM'
          };
          const nonDMCounters = targetState.counters.filter(c => !(c.kind === 'Marker' && (c as MarkerCounter).type === 'DM'));
          updated[result.targetHex] = {
            ...targetState,
            counters: [
              ...nonDMCounters.map((c) => {
                if (c.kind === 'MMC') return { ...c, isBroken: true, isDM: true };
                if (c.kind === 'SMC') return { ...c, isBroken: true, isDM: true };
                return c;
              }),
              dmMarker
            ]
          };
        } else if (result.defenderStatus === 'PINNED') {
          const pinMarker: MarkerCounter = {
            id: 'pin-' + Date.now(),
            kind: 'Marker',
            type: 'Pin'
          };
          const nonPinCounters = targetState.counters.filter(c => !(c.kind === 'Marker' && (c as MarkerCounter).type === 'Pin'));
          updated[result.targetHex] = {
            ...targetState,
            counters: [
              ...nonPinCounters.map((c) => {
                if (c.kind === 'MMC') return { ...c, isPinned: true };
                return c;
              }),
              pinMarker
            ]
          };
        }

        // Place Residual FP if any
        if (result.residualFPPlaced && result.residualFPPlaced > 0) {
          const marker: MarkerCounter = {
            id: 'res-' + Date.now(),
            kind: 'Marker',
            type: 'ResidualFP',
            value: result.residualFPPlaced
          };
          updated[result.targetHex].counters = [...updated[result.targetHex].counters, marker];
        }

        // Place Melee counter if contested and survived
        if (result.isMelee) {
          const meleeMarker: MarkerCounter = {
            id: 'melee-' + Date.now(),
            kind: 'Marker',
            type: 'Melee'
          };
          updated[result.targetHex].counters = [...updated[result.targetHex].counters, meleeMarker];
        }
      }

      // Mark firers with PrepFire or FirstFire
      if (firerState) {
        const markerType = activeCombat?.combatType === 'DEFENSIVE_FIRE' ? 'FirstFire' : 'PrepFire';
        const fireMarker: MarkerCounter = {
          id: 'fire-' + Date.now(),
          kind: 'Marker',
          type: markerType
        };
        updated[result.firerHex] = {
          ...firerState,
          counters: [...firerState.counters, fireMarker]
        };
      }

      return updated;
    });

    setActiveCombat(null);
  };

  // Next tutor drill step
  const handleNextStep = () => {
    if (currentStepIndex < TUTORIAL_CURRICULUM.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handleResetStep = () => {
    const step = TUTORIAL_CURRICULUM[currentStepIndex];
    setHexes(buildInitialMap(step.initialHexes));
    setValidationResult(null);
  };

  // Find selected counter object
  const activeCounter = selectedHexId
    ? hexes[selectedHexId]?.counters.find((c) => c.id === selectedCounterId) || null
    : null;

  return (
    <div className="aslsk-tutor-shell min-h-screen bg-[#121519] text-gray-100 flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="bg-[#181d24] border-b border-wargame-border px-6 py-3 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-military font-bold text-black text-xl shadow-lg border border-amber-400">
            ASL
          </div>
          <div>
            <h1 className="font-military text-lg font-bold tracking-wide text-amber-400 flex items-center space-x-2">
              <span>ASLSK ADAPTIVE RULE TUTOR & SIMULATOR</span>
              <span className="text-[10px] font-mono bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded uppercase">
                ASLSK #3 Authoritative Grounding
              </span>
            </h1>
            <p className="text-xs text-neutral-400">
              Interactive in-game hex simulations, instant rule verification & zero rule bleed
            </p>
          </div>
        </div>

        {/* Global Navigation Tabs */}
        <nav className="flex space-x-1.5 bg-neutral-900/90 p-1 rounded-xl border border-neutral-700 text-xs overflow-x-auto">
          <button
            onClick={() => handleSelectView('SYLLABUS')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeView === 'SYLLABUS'
                ? 'bg-amber-600 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Lessons</span>
          </button>

          <button
            onClick={() => handleSelectView('SIMULATOR')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeView === 'SIMULATOR'
                ? 'bg-amber-600 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Hex Simulator</span>
          </button>

          <button
            onClick={() => handleSelectView('PRACTICE')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeView === 'PRACTICE'
                ? 'bg-amber-600 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Practice Lab</span>
          </button>

          <button
            onClick={() => handleSelectView('QRDC')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeView === 'QRDC'
                ? 'bg-amber-600 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Reference Tables</span>
          </button>

          <button
            onClick={() => handleSelectView('RULEBOOK')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeView === 'RULEBOOK'
                ? 'bg-amber-600 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Rulebook</span>
          </button>

          <button
            onClick={() => handleSelectView('SCENARIOS')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap ${
              activeView === 'SCENARIOS'
                ? 'bg-amber-600 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Scenarios</span>
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 max-w-7xl mx-auto w-full flex flex-col space-y-4">
        {/* Phase Tracker HUD (Always Visible) */}
        <PhaseTracker
          currentPhase={currentPhase}
          onSetPhase={setCurrentPhase}
          turnNumber={turnNumber}
          attackerSide={
            activeMode === 'TUTORIAL'
              ? currentStep.stage === 'Movement'
                ? 'American'
                : 'German'
              : selectedScenario?.attacker || 'Allies'
          }
          defenderSide={
            activeMode === 'TUTORIAL'
              ? currentStep.stage === 'Movement'
                ? 'German'
                : 'Russian'
              : selectedScenario?.defender || 'Axis'
          }
        />

        {/* VIEW 0: LESSONS & SYLLABUS */}
        {activeView === 'SYLLABUS' && (
          <SyllabusLessonView
            currentLessonId={currentLessonId}
            onSelectLesson={(lessonId, drillStepId) => {
              setCurrentLessonId(lessonId);
              if (drillStepId) {
                const stepIdx = TUTORIAL_CURRICULUM.findIndex(s => s.id === drillStepId);
                if (stepIdx !== -1) {
                  setCurrentStepIndex(stepIdx);
                }
              }
            }}
            onLaunchHexDrill={(drillStepId) => {
              const stepIdx = TUTORIAL_CURRICULUM.findIndex(s => s.id === drillStepId);
              if (stepIdx !== -1) {
                setCurrentStepIndex(stepIdx);
              }
              setActiveView('SIMULATOR');
            }}
            completedLessons={completedLessons}
            onMarkLessonCompleted={(lessonId) => {
              if (!completedLessons.includes(lessonId)) {
                setCompletedLessons(prev => [...prev, lessonId]);
              }
            }}
          />
        )}

        {/* VIEW 1: HEX SIMULATOR & ADAPTIVE TUTOR WORKSPACE */}
        {activeView === 'SIMULATOR' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 8 Cols: Interactive Hex Board & Combat Action Bar */}
            <div className="lg:col-span-8 flex flex-col space-y-4">
              {/* Linked Lesson Header Banner */}
              <div className="bg-[#171e29] border border-neutral-700/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-md">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-neutral-400">TACTICAL DRILL:</span>
                  <span className="font-bold text-white font-military">{currentStep.title}</span>
                  <span className="font-mono text-[11px] text-amber-400">[{currentStep.ruleCitation}]</span>
                </div>
                <button
                  onClick={() => {
                    const allLessons = COURSE_SYLLABUS.chapters.flatMap(ch => ch.lessons);
                    const match = allLessons.find(l => l.drillStepId === currentStep.id || l.drillStepIds?.includes(currentStep.id));
                    if (match) {
                      setCurrentLessonId(match.id);
                    }
                    setActiveView('SYLLABUS');
                  }}
                  className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded-lg text-amber-300 font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>View Lesson Article & Quiz</span>
                </button>
              </div>

              {/* Counter Bank & Deployment Tray */}
              <CounterBankTray
                selectedHexId={selectedHexId}
                selectedCounter={activeCounter}
                onDeployCounter={handleDeployCounter}
                onFlipCounter={handleFlipCounter}
                onDeleteCounter={handleDeleteCounter}
                onClearHex={handleClearHex}
              />

              <HexBoard
                hexes={hexes}
                selectedHexId={selectedHexId}
                onSelectHex={setSelectedHexId}
                selectedCounterId={selectedCounterId}
                onSelectCounter={setSelectedCounterId}
                onPerformAction={handlePerformAction}
                isLosMode={isLosMode}
                onToggleLosMode={() => setIsLosMode(!isLosMode)}
                losFirerHex={losFirerHex}
                losTargetHex={losTargetHex}
                onSetLosFirer={setLosFirerHex}
                onSetLosTarget={setLosTargetHex}
                currentPhase={currentPhase}
              />

              {/* Combat Action Dispatcher Strip */}
              <div className="bg-[#181d23] border border-wargame-border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-neutral-400 uppercase text-[11px]">
                    SIMULATE ACTION:
                  </span>
                  {activeCounter && (
                    <div className="flex items-center space-x-2 bg-neutral-900 px-2.5 py-1 rounded border border-neutral-700">
                      <CounterView counter={activeCounter} size="sm" />
                      <span className="font-bold text-amber-300 font-mono">
                        {(activeCounter as any).name || (activeCounter as any).type} in {selectedHexId}
                      </span>
                    </div>
                  )}
                </div>

                {/* Dynamic Contextual Drill Quick Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {currentStepIndex === 0 && (
                    <>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'MOVE',
                            unitId: 'us-squad-1',
                            fromHex: 'K4',
                            toHex: 'L4',
                            declaredAssaultMove: true
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Assault Move to L4</span>
                      </button>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'MOVE',
                            unitId: 'us-squad-1',
                            fromHex: 'K4',
                            toHex: 'L4',
                            declaredAssaultMove: false
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-900/80 hover:bg-red-800 text-red-200 border border-red-700 font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Normal Move to L4 (Vulnerable)</span>
                      </button>
                    </>
                  )}

                  {currentStepIndex === 1 && (
                    <>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'MOVE',
                            unitId: 'rus-squad-1',
                            unitIds: ['rus-squad-1', 'rus-ldr-1'],
                            moveEntireStack: true,
                            fromHex: 'E3',
                            toHex: 'I3',
                            useLeaderBonus: true,
                            declaredDoubleTime: false
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Move Stack with 9-1 Leader to I3 (6 MF)</span>
                      </button>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'MOVE',
                            unitId: 'rus-squad-1',
                            unitIds: ['rus-squad-1'],
                            moveEntireStack: false,
                            fromHex: 'E3',
                            toHex: 'I3',
                            useLeaderBonus: false,
                            declaredDoubleTime: false
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-900/80 hover:bg-red-800 text-red-200 border border-red-700 font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Move Squad Alone (4 MF - Fails)</span>
                      </button>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'MOVE',
                            unitId: 'rus-ldr-1',
                            unitIds: ['rus-ldr-1'],
                            moveEntireStack: false,
                            fromHex: 'E3',
                            toHex: 'I3',
                            useLeaderBonus: false,
                            declaredDoubleTime: false
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Move Leader Alone to I3</span>
                      </button>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'MOVE',
                            unitId: 'rus-squad-1',
                            unitIds: ['rus-squad-1'],
                            moveEntireStack: false,
                            fromHex: 'E3',
                            toHex: 'I3',
                            useLeaderBonus: false,
                            declaredDoubleTime: true
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-700/80 hover:bg-amber-600 text-amber-100 border border-amber-600 font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Move Squad Alone with Double Time (Incurs CX)</span>
                      </button>
                    </>
                  )}

                  {currentStepIndex === 2 && (() => {
                    const activeFirerHex = selectedHexId || 'G2';
                    const activeTargetHex = losTargetHex || 'E2';
                    const targetLOS = calculateLOS(activeFirerHex, activeTargetHex, hexes);

                    return (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Target Selection Pills */}
                        <div className="flex items-center space-x-1.5 bg-neutral-900/90 p-1 rounded-lg border border-neutral-700">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider pl-1">
                            TARGETS:
                          </span>
                          <button
                            onClick={() => {
                              setLosFirerHex('G2');
                              setLosTargetHex('E2');
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              activeTargetHex === 'E2'
                                ? 'bg-emerald-600 text-white shadow ring-1 ring-emerald-400'
                                : 'bg-neutral-800 text-neutral-300 hover:text-white'
                            }`}
                            title="Clear LOS across Open Ground, +0 TEM"
                          >
                            🎯 E2 (Clear · +0 TEM)
                          </button>
                          <button
                            onClick={() => {
                              setLosFirerHex('G2');
                              setLosTargetHex('G4');
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              activeTargetHex === 'G4'
                                ? 'bg-red-800 text-white shadow ring-1 ring-red-400'
                                : 'bg-neutral-800 text-neutral-300 hover:text-white'
                            }`}
                            title="Blocked by Woods in G3 [ASLSK#3 §3.2.1]"
                          >
                            ⛔ G4 (Woods G3 Obstacle)
                          </button>
                          <button
                            onClick={() => {
                              setLosFirerHex('G2');
                              setLosTargetHex('H3');
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              activeTargetHex === 'H3'
                                ? 'bg-amber-800 text-white shadow ring-1 ring-amber-400'
                                : 'bg-neutral-800 text-neutral-300 hover:text-white'
                            }`}
                            title="Clear LOS, but +3 Stone Building TEM"
                          >
                            🏛️ H3 (+3 Stone TEM)
                          </button>
                        </div>

                        {/* Live Target & LOS Feedback pill */}
                        <div className="flex items-center space-x-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-700">
                          <span className="text-neutral-400 text-[11px] font-bold">LOS TO {activeTargetHex}:</span>
                          {targetLOS.isBlocked ? (
                            <span className="bg-red-950 text-red-300 border border-red-700 px-2 py-0.5 rounded text-[11px] font-bold">
                              ⛔ BLOCKED ({targetLOS.blockedByTerrain} {targetLOS.blockedByHexId})
                            </span>
                          ) : (
                            <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded text-[11px] font-bold">
                              ✓ CLEAR (R:{targetLOS.range} · +{targetLOS.targetTEM} TEM)
                            </span>
                          )}
                        </div>

                        {/* Universal Fire Button */}
                        <button
                          onClick={() =>
                            handlePerformAction({
                              type: 'FIRE',
                              unitId: 'ger-squad-g2',
                              fromHex: 'G2',
                              targetHex: activeTargetHex,
                              attackType: 'IFT'
                            })
                          }
                          className={`flex items-center space-x-1.5 px-3 py-1.5 font-bold rounded-lg font-military tracking-wide shadow-lg transition-all ${
                            targetLOS.isBlocked
                              ? 'bg-red-900/80 hover:bg-red-800 text-red-200 border border-red-600'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                          title={`Attempt Fire from G2 to ${activeTargetHex}`}
                        >
                          <Flame className="w-4 h-4" />
                          <span>
                            {targetLOS.isBlocked
                              ? `Attempt Fire at ${activeTargetHex} (Blocked)`
                              : `Execute Prep Fire at ${activeTargetHex}`}
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  {/* Universal Fire Button for any targeted hex across any phase */}
                  {losTargetHex && activeCounter && currentStepIndex !== 2 && (
                    <button
                      onClick={() =>
                        handlePerformAction({
                          type: 'FIRE',
                          unitId: activeCounter.id,
                          fromHex: selectedHexId || '',
                          targetHex: losTargetHex,
                          attackType: 'IFT'
                        })
                      }
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg font-military tracking-wide transition-colors"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>Fire at {losTargetHex} (IFT)</span>
                    </button>
                  )}

                  {/* Drill 4: Interactive Fire Group Builder with Planned Firepower Audit */}
                  {currentStepIndex === 3 && (() => {
                    const isN5Selected = selectedFgUnits.includes('us-squad-n5');
                    const isO6Selected = selectedFgUnits.includes('us-squad-o6');

                    let baseFP = 0;
                    if (isN5Selected) baseFP += 7;
                    if (isO6Selected) baseFP += 6;
                    const pbfFP = baseFP * 2;

                    let col = 0;
                    for (const c of IFT_COLUMNS) {
                      if (pbfFP >= c) col = c;
                      else break;
                    }

                    return (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Unit Selector Chips for Fire Group Formation */}
                        <div className="flex items-center space-x-1.5 bg-neutral-900/90 p-1 rounded-lg border border-neutral-700">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider pl-1">
                            DECLARE FG UNITS:
                          </span>
                          <button
                            onClick={() => {
                              if (isN5Selected) {
                                setSelectedFgUnits(selectedFgUnits.filter((id) => id !== 'us-squad-n5'));
                              } else {
                                setSelectedFgUnits([...selectedFgUnits, 'us-squad-n5']);
                              }
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              isN5Selected
                                ? 'bg-emerald-600 text-white shadow ring-1 ring-emerald-400'
                                : 'bg-neutral-800 text-neutral-400 hover:text-white'
                            }`}
                          >
                            {isN5Selected ? '✓' : '+'} Squad N5 (7 FP)
                          </button>

                          <button
                            onClick={() => {
                              if (isO6Selected) {
                                setSelectedFgUnits(selectedFgUnits.filter((id) => id !== 'us-squad-o6'));
                              } else {
                                setSelectedFgUnits([...selectedFgUnits, 'us-squad-o6']);
                              }
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              isO6Selected
                                ? 'bg-emerald-600 text-white shadow ring-1 ring-emerald-400'
                                : 'bg-neutral-800 text-neutral-400 hover:text-white'
                            }`}
                          >
                            {isO6Selected ? '✓' : '+'} Squad O6 (6 FP)
                          </button>
                        </div>

                        {/* Planned Firepower Display */}
                        <div className="flex items-center space-x-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-700 text-[11px]">
                          <span className="text-neutral-400 font-bold">PLANNED FIREPOWER:</span>
                          <span className="text-white font-mono font-bold">
                            {baseFP} Base FP &times; 2 (PBF) = <strong className="text-amber-400">{pbfFP} FP</strong>
                          </span>
                          <span className="text-neutral-500">|</span>
                          <span className="text-neutral-300">
                            Column: <strong className="text-emerald-400 font-mono">{col > 0 ? `${col} FP` : 'None'}</strong>
                          </span>
                          <span className="text-neutral-500">|</span>
                          <span className="text-amber-300">Target P5 (+3 TEM)</span>
                        </div>

                        {/* Action Execution Button */}
                        <button
                          onClick={() => {
                            handlePerformAction({
                              type: 'FIRE',
                              unitId: 'us-squad-n5',
                              fromHex: 'N5',
                              targetHex: 'P5',
                              attackType: 'IFT',
                              fireGroupUnitIds: selectedFgUnits
                            });
                          }}
                          disabled={selectedFgUnits.length === 0}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 font-bold rounded-lg font-military tracking-wide shadow-lg transition-all ${
                            selectedFgUnits.length >= 2
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : selectedFgUnits.length === 1
                              ? 'bg-amber-700 hover:bg-amber-600 text-white'
                              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                          }`}
                        >
                          <Flame className="w-4 h-4" />
                          <span>
                            {selectedFgUnits.length >= 2
                              ? 'Declare Combined Fire Group Attack on P5 (24 FP)'
                              : selectedFgUnits.length === 1
                              ? 'Fire Single Squad (12 FP Column - Suboptimal)'
                              : 'Select Units to Form Fire Group'}
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  {/* Drill 5: Defensive First Fire with Explicit Location & Factors */}
                  {currentStepIndex === 4 && (() => {
                    const activeDffTarget = losTargetHex || dffTargetHex || 'J4';
                    const isJ4 = activeDffTarget === 'J4';

                    return (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Stated Location of Fire */}
                        <div className="flex items-center space-x-1.5 bg-neutral-900/90 p-1 rounded-lg border border-neutral-700">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider pl-1">
                            STATE TARGET LOCATION:
                          </span>
                          <button
                            onClick={() => {
                              setDffTargetHex('J4');
                              setLosTargetHex('J4');
                              setLosFirerHex('J3');
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              isJ4
                                ? 'bg-emerald-600 text-white shadow ring-1 ring-emerald-400'
                                : 'bg-neutral-800 text-neutral-300 hover:text-white'
                            }`}
                          >
                            🎯 Hex J4 (Russian squad entering Open Ground)
                          </button>
                          <button
                            onClick={() => {
                              setDffTargetHex('J2');
                              setLosTargetHex('J2');
                              setLosFirerHex('J3');
                            }}
                            className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                              activeDffTarget === 'J2'
                                ? 'bg-red-800 text-white shadow ring-1 ring-red-400'
                                : 'bg-neutral-800 text-neutral-300 hover:text-white'
                            }`}
                            title="No enemy unit moved here"
                          >
                            ⛔ Hex J2 (No Movement)
                          </button>
                        </div>

                        {/* DFF Factors & Residual FP calculation preview */}
                        <div className="flex items-center space-x-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-700 text-[11px]">
                          <span className="text-neutral-400 font-bold">DFF AUDIT:</span>
                          <span className="text-white font-mono">
                            4 FP &times; 2 (PBF) = <strong>8 FP Column</strong>
                          </span>
                          <span className="text-neutral-500">|</span>
                          <span className="text-emerald-400 font-bold">-2 DRM (-1 FFMO, -1 FFNAM)</span>
                          <span className="text-neutral-500">|</span>
                          <span className="text-sky-300 font-mono">
                            Residual FP: <strong>4 FP Counter</strong>
                          </span>
                        </div>

                        {/* Action Button */}
                        <button
                          onClick={() => {
                            handlePerformAction({
                              type: 'DEFENSIVE_FIRE',
                              unitId: 'ger-dff-j3',
                              fromHex: 'J3',
                              targetHex: activeDffTarget
                            });
                          }}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 font-bold rounded-lg font-military tracking-wide shadow-lg transition-all ${
                            isJ4
                              ? 'bg-amber-600 hover:bg-amber-500 text-black'
                              : 'bg-red-900/80 hover:bg-red-800 text-red-200 border border-red-700'
                          }`}
                        >
                          <Flame className="w-4 h-4" />
                          <span>
                            {isJ4
                              ? 'Declare Defensive First Fire on J4 (8 FP @ -2 DRM)'
                              : `Declare Fire on ${activeDffTarget} (Illegal)`}
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  {currentStepIndex === 5 && (
                    <>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'ROUT',
                            unitId: 'rus-broken-n7',
                            fromHex: 'N7',
                            toHex: 'N8',
                            declaredLowCrawl: true
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Low Crawl to Woods N8 (Safe)</span>
                      </button>
                      <button
                        onClick={() =>
                          handlePerformAction({
                            type: 'ROUT',
                            unitId: 'rus-broken-n7',
                            fromHex: 'N7',
                            toHex: 'N8',
                            declaredLowCrawl: false
                          })
                        }
                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-900/80 hover:bg-red-800 text-red-200 border border-red-700 font-bold rounded-lg font-military tracking-wide transition-colors"
                      >
                        <span>Normal Rout to N8 (Triggers Interdiction)</span>
                      </button>
                    </>
                  )}

                  {/* Drill 7: Advance into Contested Hex G6 & Resolve Close Combat */}
                  {currentStepIndex === 6 && (() => {
                    const isGermanInG6 = hexes['G6']?.counters.some((c) => c.id === 'ger-cc-g5');
                    const isGermanInG5 = hexes['G5']?.counters.some((c) => c.id === 'ger-cc-g5');

                    return (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Advance Phase Button (if still in G5) */}
                        {isGermanInG5 && (
                          <button
                            onClick={() => {
                              handlePerformAction({
                                type: 'MOVE',
                                unitId: 'ger-cc-g5',
                                fromHex: 'G5',
                                toHex: 'G6'
                              });
                            }}
                            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg font-military tracking-wide transition-colors shadow-lg"
                          >
                            <span>⚔️ Advance German Squad into Stone Building G6 (Initiate CC)</span>
                          </button>
                        )}

                        {/* Close Combat Initiation (once both units are in G6) */}
                        {isGermanInG6 && (
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center space-x-1.5 bg-red-950/90 text-amber-200 px-2.5 py-1 rounded-lg border border-red-700 font-mono text-[11px] animate-pulse">
                              <span>⚔️ CONTESTED HEX G6:</span>
                              <strong>German 4-6-7 (4 FP) vs American 4-4-7 (4 FP) | Odds: 1:1</strong>
                            </div>
                            <button
                              onClick={() => {
                                handlePerformAction({
                                  type: 'CLOSE_COMBAT',
                                  unitId: 'ger-cc-g5',
                                  fromHex: 'G6',
                                  targetHex: 'G6'
                                });
                              }}
                              className="flex items-center space-x-1.5 px-3 py-1.5 bg-purple-700 hover:bg-purple-600 text-white font-bold rounded-lg font-military tracking-wide transition-colors shadow-lg"
                            >
                              <Dices className="w-4 h-4" />
                              <span>Resolve Close Combat on CCT (1:1 Odds · Kill # 5)</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {currentStepIndex === 7 && (
                    <button
                      onClick={() =>
                        handlePerformAction({
                          type: 'FIRE',
                          unitId: 'ger-88-gun',
                          fromHex: 'M5',
                          targetHex: 'N5',
                          attackType: 'VTT'
                        })
                      }
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg font-military tracking-wide transition-colors shadow-lg"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Fire 88mm Gun on VTT at Sherman</span>
                    </button>
                  )}

                  {currentStepIndex === 8 && (
                    <button
                      onClick={() =>
                        handlePerformAction({
                          type: 'FIRE',
                          unitId: 'ger-pz4-c5',
                          fromHex: 'C5',
                          targetHex: 'F5',
                          attackType: 'VTT'
                        })
                      }
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg font-military tracking-wide transition-colors shadow-lg"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Resolve 75L Gun vs T-34/85 on TK Table</span>
                    </button>
                  )}

                  {/* Universal General Actions */}
                  {activeCounter && selectedHexId && (
                    <button
                      onClick={() => handleFlipCounter(activeCounter.id, selectedHexId)}
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-cyan-300 font-bold rounded-lg text-[11px] border border-cyan-800/60 transition-colors shadow-sm"
                      title="Flip between Good Order and Broken / Malfunction side"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Flip Counter</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (activeCounter && selectedHexId) {
                        handlePerformAction({
                          type: 'FIRE',
                          unitId: activeCounter.id,
                          fromHex: selectedHexId,
                          targetHex: losTargetHex || 'G4',
                          attackType: 'IFT'
                        });
                      }
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold rounded-lg text-[11px] border border-neutral-700 transition-colors"
                  >
                    <Flame className="w-3 h-3 text-red-400" />
                    <span>Fire (IFT)</span>
                  </button>

                  <button
                    onClick={() => {
                      if (activeCounter && selectedHexId) {
                        handlePerformAction({
                          type: 'FIRE',
                          unitId: activeCounter.id,
                          fromHex: selectedHexId,
                          targetHex: losTargetHex || 'N5',
                          attackType: 'VTT'
                        });
                      }
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold rounded-lg text-[11px] border border-neutral-700 transition-colors"
                  >
                    <Crosshair className="w-3 h-3 text-amber-400" />
                    <span>Ordnance (VTT)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Adaptive Tutor Drillmaster Panel & Dice Roller */}
            <div className="lg:col-span-4 flex flex-col space-y-4">
              <TutorFeedbackPanel
                currentStep={currentStep}
                validationResult={validationResult}
                onNextStep={handleNextStep}
                onResetStep={handleResetStep}
                hasNextStep={currentStepIndex < TUTORIAL_CURRICULUM.length - 1}
                onOpenSyllabusLesson={() => {
                  const allLessons = COURSE_SYLLABUS.chapters.flatMap(ch => ch.lessons);
                  const match = allLessons.find(l => l.drillStepId === currentStep.id || l.drillStepIds?.includes(currentStep.id));
                  if (match) {
                    setCurrentLessonId(match.id);
                  }
                  setActiveView('SYLLABUS');
                }}
              />

              <DiceRoller
                onRoll={(res) => setLastDiceRoll(res)}
                lastRoll={lastDiceRoll}
              />
            </div>
          </div>
        )}

        {/* VIEW 2: QRDC & COMBAT TABLES */}
        {activeView === 'QRDC' && <QRDCViewer />}

        {/* VIEW 3: AUTHORITATIVE RULEBOOK & RULE BLEED GUARD */}
        {activeView === 'RULEBOOK' && <RulebookViewer />}

        {/* VIEW 4: SCENARIOS & FULL CURRICULUM */}
        {activeView === 'SCENARIOS' && (
          <ScenarioBrowser
            activeMode={activeMode}
            onSelectMode={setActiveMode}
            currentStepIndex={currentStepIndex}
            onSelectStep={(idx) => {
              setCurrentStepIndex(idx);
              setActiveMode('TUTORIAL');
              setActiveView('SIMULATOR');
            }}
            completedSteps={completedSteps}
            selectedScenario={selectedScenario}
            onSelectScenario={(scen) => {
              handleLoadScenario(scen);
              setActiveView('SIMULATOR');
            }}
          />
        )}

        {/* VIEW 5: TACTICAL PRACTICE & ADAPTIVE RULES LAB */}
        {activeView === 'PRACTICE' && <PracticeLab />}
      </main>

      {/* Interactive Combat Resolution Modal */}
      {activeCombat && (
        <CombatResolutionModal
          combat={activeCombat}
          onClose={() => setActiveCombat(null)}
          onCompleteCombat={handleCompleteCombat}
        />
      )}

      {/* Footer */}
      <footer className="bg-[#14181d] border-t border-wargame-border px-6 py-3 text-center text-xs text-neutral-500 flex flex-wrap items-center justify-between">
        <div>
          Advanced Squad Leader Starter Kit #3 (ASLSK #3) Rule Tutor • William & Mary Prompt Engineering
        </div>
        <div className="font-mono text-neutral-400">
          Strict ASLSK #3 Grounding • Anti-Rule-Bleed Engine Active
        </div>
      </footer>
    </div>
  );
}

export default AslskTutorApp;
