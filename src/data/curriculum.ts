import { TutorialStep, UserAction, HexState } from '../types/wargame';
import { calculateLOS } from '../utils/los';

export const TUTORIAL_CURRICULUM: TutorialStep[] = [
  {
    id: 'step-1-movement-assault',
    stage: 'Movement',
    stepNumber: 1,
    title: 'Infantry Movement & Assault Movement',
    ruleCitation: 'ASLSK #3 §3.3.1 & §3.3.3',
    conceptExplanation: `In the Movement Phase (MPh), Good Order infantry units have 4 Movement Factors (MF). When entering a hex, a unit must expend the Movement Cost (MF) required by the terrain of that hex (e.g. Open Ground costs 1 MF, Woods cost 2 MF).
    
If a unit moves in Open Ground in LOS of an enemy unit, it is subject to harsh defensive fire modifiers: -1 First Fire Non-Assault Movement (FFNAM) and -1 First Fire Open Ground (FFMO) — totaling a devastating -2 DRM!
    
To avoid the -1 FFNAM DRM, a unit that moves only ONE hex and does not use all its MF may declare ASSAULT MOVEMENT.
    
⚠️ ASLSK Rule Bleed Warning: In full ASL, units can use "hexside bypass" for 1 MF. In ASLSK, hexside bypass DOES NOT EXIST! Units must move hex-to-hex.`,
    setupDescription: `An American 7-4-7 squad starts in Hex K4 (Open Ground). A German 4-6-7 squad is in adjacent Hex L5 (Wood Building) watching Hex L4.`,
    playerObjective: `Move your American 7-4-7 from K4 into L4 (Open Ground) using Assault Movement to avoid the -1 FFNAM DRM.`,
    hint: `Select the American squad in K4, enable the 'Assault Movement' toggle, and move into L4.`,
    allowedActions: ['MOVE'],
    initialHexes: {
      'K4': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'us-squad-1',
            kind: 'MMC',
            nationality: 'American',
            name: '7-4-7 Paratrooper',
            fp: 7,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: 'E',
            isAssaultFire: true,
            smokeExponent: 3,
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
          }
        ]
      },
      'L4': {
        terrain: 'Open Ground',
        counters: []
      },
      'L5': {
        terrain: 'Wood Building',
        counters: [
          {
            id: 'ger-squad-1',
            kind: 'MMC',
            nationality: 'German',
            name: '4-6-7 First Line',
            fp: 4,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
            isAssaultFire: false,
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
          }
        ]
      }
    },
    evaluator: (action: UserAction, _state: HexState[]) => {
      if (action.type !== 'MOVE') {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.3.1',
          message: 'Illegal Action for this Drill',
          details: 'You must practice moving the unit in the Movement Phase.'
        };
      }

      if (action.toHex !== 'L4') {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.3.1',
          message: 'Incorrect Destination Hex',
          details: `You attempted to move to ${action.toHex}. The objective is to move into Hex L4.`
        };
      }

      if (!action.declaredAssaultMove) {
        return {
          isValid: false,
          isIllegalPlay: false,
          ruleCitation: 'ASLSK #3 §3.3.1 & §3.3.3',
          message: 'Vulnerable Movement! (Miscalculation)',
          details: 'You entered Open Ground without declaring Assault Movement! In Defensive First Fire, the German squad will get BOTH -1 FFMO and -1 FFNAM (-2 DRM total), drastically increasing their chance of breaking or eliminating your squad.',
          correction: 'Toggle "Assault Movement" on before moving 1 single hex to negate the -1 FFNAM DRM.'
        };
      }

      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §3.3.1',
        message: 'Perfect Execution! [ASLSK#3 §3.3.1]',
        details: 'You expended 1 MF to enter L4 using Assault Movement. Since you only moved 1 hex and did not expend all 4 MF, the German defender only receives the -1 FFMO modifier, successfully negating the -1 FFNAM modifier.'
      };
    }
  },
  {
    id: 'step-2-movement-leader-c-x',
    stage: 'Movement',
    stepNumber: 2,
    title: 'Leader Movement Bonus & Double Time (CX)',
    ruleCitation: 'ASLSK #3 §3.3.1',
    conceptExplanation: `In ASLSK, movement allowance is strictly enforced:
1. Squad Movement Allowance: An unaccompanied infantry squad possesses only 4 MF [ASLSK#3 §3.3.1].
2. The Leader Movement Bonus: Any MMC that begins and ends its MPh stacked with an unbroken leader receives a +2 MF bonus (granting 6 MF total), provided they move together as a stack throughout the move!
3. Double Time (CX): A unit or stack may declare Double Time to gain +2 MF (up to 6 MF alone, or 8 MF with a leader). However, this inflicts a permanent CX (Counter Exhausted) marker, penalizing all attacks and CC with +1 DRM and reducing IPC by 1.

Tactical Principle: If an objective requires 6 MF (e.g. crossing woods and open ground to seize a building), an unaccompanied 4 MF squad cannot reach it and gets stranded in the open. Attempting it alone with Double Time inflicts CX. Moving the squad together with an unbroken leader provides the necessary 6 MF in Good Order without any CX penalty! Both units must move together from start to finish.`,
    setupDescription: `A Russian 4-4-7 squad stacked with a 9-1 Leader in E3 needs to reach forward Stone Building I3 (requiring exactly 6 MF: F3 [1 MF] + G3 Woods [2 MF] + H3 [1 MF] + I3 Building [2 MF] = 6 MF).`,
    playerObjective: `Move BOTH the 4-4-7 squad and the 9-1 Leader together as a combined stack from E3 to I3 using the +2 MF Leader Movement Bonus.`,
    hint: `Ensure "Move Entire Stack Together" is enabled in the hex inspector so that both the squad and leader advance together into I3.`,
    allowedActions: ['MOVE'],
    initialHexes: {
      'E3': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'rus-squad-1',
            kind: 'MMC',
            nationality: 'Russian',
            name: '4-4-7 First Line',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          },
          {
            id: 'rus-ldr-1',
            kind: 'SMC',
            nationality: 'Russian',
            name: '9-1 Leader',
            morale: 9,
            brokenMorale: 9,
            leadershipDRM: -1,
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
          }
        ]
      },
      'F3': { terrain: 'Open Ground', counters: [] },
      'G3': { terrain: 'Woods', counters: [] },
      'H3': { terrain: 'Open Ground', counters: [] },
      'I3': { terrain: 'Stone Building', counters: [] },
      'E2': { terrain: 'Woods', counters: [] },
      'F2': { terrain: 'Woods', counters: [] },
      'G2': { terrain: 'Woods', counters: [] },
      'H2': { terrain: 'Woods', counters: [] },
      'E4': { terrain: 'Woods', counters: [] },
      'F4': { terrain: 'Woods', counters: [] },
      'G4': { terrain: 'Woods', counters: [] },
      'H4': { terrain: 'Woods', counters: [] }
    },
    evaluator: (action: UserAction, _state: HexState[]) => {
      // 1. Destination Check
      if (action.toHex !== 'I3') {
        if (action.toHex === 'H3') {
          return {
            isValid: false,
            isIllegalPlay: false,
            ruleCitation: 'ASLSK #3 §3.3.1',
            message: 'Incomplete Move: Stranded in Open Ground!',
            details: 'You stopped at H3 (having spent only 4 MF). The squad is exposed in open ground! Advance all the way to Stone Building I3 (requiring 6 MF) using the leader bonus.',
            correction: 'Move the stack all the way to Stone Building I3.'
          };
        }
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.3.1',
          message: 'Target destination is Stone Building I3.',
          details: 'The tactical objective requires advancing through F3, G3 Woods, and H3 to enter Stone Building I3.'
        };
      }

      // 2. Strict Stack Verification: Did BOTH units move together?
      const isMovingBoth =
        action.moveEntireStack ||
        (action.unitIds &&
          action.unitIds.includes('rus-squad-1') &&
          action.unitIds.includes('rus-ldr-1'));

      if (!isMovingBoth) {
        // Did the leader move alone?
        if (action.unitId === 'rus-ldr-1' || (action.unitIds && !action.unitIds.includes('rus-squad-1'))) {
          return {
            isValid: false,
            isIllegalPlay: false,
            ruleCitation: 'ASLSK #3 §3.3.1',
            message: 'Failed: Leader Moved Alone (Squad Left Behind)!',
            details: 'You moved the 9-1 Leader to I3 alone, leaving the 4-4-7 squad stranded back in E3! Under ASLSK #3 §3.3.1, an MMC only receives the +2 MF bonus if it moves in a combined stack with the leader from start to finish. Moving the leader alone leaves your combat squad behind and fails the drill.',
            correction: 'Ensure "Move Entire Stack Together" is enabled, or select both units in the "UNITS IN HEX" inspector so both advance together.'
          };
        }

        // Did the squad attempt to move alone?
        if (action.unitId === 'rus-squad-1') {
          if (action.declaredDoubleTime) {
            return {
              isValid: false,
              isIllegalPlay: false,
              ruleCitation: 'ASLSK #3 §3.3.1',
              message: 'Suboptimal Play: Unnecessary CX Penalty Incurred!',
              details: 'You moved the squad alone using Double Time! While Double Time provided 6 MF to reach I3, it inflicted a permanent CX (Counter Exhausted) marker (+1 DRM to attacks and CC). Stacked with the 9-1 Leader, the squad receives the +2 MF bonus naturally with ZERO penalty!',
              correction: 'Move both the squad and 9-1 Leader together without Double Time.'
            };
          } else {
            return {
              isValid: false,
              isIllegalPlay: true,
              ruleCitation: 'ASLSK #3 §3.3.1',
              message: 'Illegal Play: Insufficient Movement Factors (4 MF < 6 MF)!',
              details: 'An unaccompanied squad possesses only 4 MF [ASLSK#3 §3.3.1]. Entering F3 (1 MF) + G3 Woods (2 MF) + H3 (1 MF) exhausts all 4 MF, leaving the squad stranded in open ground H3 unable to enter stone building I3 (2 MF). To enter I3, the squad MUST move stacked with the 9-1 Leader to receive the +2 MF bonus!',
              correction: 'Select both units to advance as a stack with the 9-1 Leader.'
            };
          }
        }
      }

      // 3. Double Time Check with Leader
      if (action.declaredDoubleTime) {
        return {
          isValid: false,
          isIllegalPlay: false,
          ruleCitation: 'ASLSK #3 §3.3.1',
          message: 'Unnecessary Double Time (CX Penalty)!',
          details: 'The stack moved together, but you declared Double Time (which gives 8 MF with leader and inflicts CX)! The 6 MF provided naturally by the leader was already sufficient to enter I3 (costing exactly 6 MF).',
          correction: 'Disable Double Time and move using the 6 MF Leader Bonus.'
        };
      }

      // 4. Perfect Coordinated Move
      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §3.3.1',
        message: 'Perfect Coordinated Stack Movement! [ASLSK#3 §3.3.1]',
        details: 'Both the Russian 4-4-7 squad and 9-1 Leader moved together: F3 Open Ground (1 MF) + G3 Woods (2 MF) + H3 Open Ground (1 MF) + I3 Stone Building (2 MF) = exactly 6 MF total. Because the squad moved stacked with the unbroken leader from start to finish, it utilized the full +2 MF Leader Bonus (6 MF total) to seize the stone building in Good Order with zero CX penalty!'
      };
    }
  },
  {
    id: 'step-3-fire-los-tem',
    stage: 'Fire',
    stepNumber: 3,
    title: 'Prep Fire Phase: Line of Sight (LOS), Obstacles & TEM',
    ruleCitation: 'ASLSK #3 §3.2.1 & §3.2.2',
    conceptExplanation: `In the Prep Fire Phase (PFPh), the ATTACKER may fire at enemy units in Line of Sight (LOS) [ASLSK#3 §3.2].
1. Line of Sight (LOS) & Obstacles: Tracing LOS requires drawing a straight, unobstructed thread from the center white dot of the firer hex to the center white dot of the target hex [ASLSK#3 §3.2.1].
   * Obstacles: Woods, Buildings, and higher elevation Hills completely block same-level LOS! Any thread traversing an obstacle hex makes fire ILLEGAL.
   * Look closely at the map: Hex G3 contains dense Woods. A thread from G2 to G4 passes directly through G3, meaning LOS to G4 is strictly BLOCKED by G3 Woods! Firing at G4 is an illegal attack under ASLSK #3 §3.2.1.
2. Terrain Effects Modifier (TEM): When LOS is clear, the defender's terrain adds a DRM to the attacker's 2d6 roll on the Infantry Fire Table (IFT) [ASLSK#3 §3.2.2]:
   * Open Ground: +0 TEM
   * Woods: +1 TEM
   * Wood Building: +2 TEM
   * Stone Building: +3 TEM (Heavy cover — drastically reduces combat results!)
3. Tactical Target Analysis:
   * Target G4: BLOCKED by Woods in G3 [ASLSK#3 §3.2.1] (Illegal Attack).
   * Target H3: Stone Building (+3 TEM) [ASLSK#3 §3.2.2] (Tactical Miscalculation: very low probability of effect).
   * Target E2: American squad in Open Ground. LOS from G2 to E2 crosses open terrain with zero obstacles and +0 TEM! This is the valid, high-payoff target.`,
    setupDescription: `A German 4-6-7 squad in G2 is preparing fire. There are three American targets: G4 (blocked by Woods in G3), H3 (sheltered in a Stone Building with +3 TEM), and E2 (caught exposed in Open Ground with clear LOS).`,
    playerObjective: `Inspect the board. Observe that G4 is blocked by Woods in G3 and H3 has heavy +3 TEM cover. Target and fire at the exposed American squad in E2 (+0 TEM) with clear LOS.`,
    hint: `Notice that G3 is Woods, which blocks LOS directly to G4! Stone building H3 adds +3 DRM to your IFT roll. Select and fire at exposed Hex E2 with clear LOS (+0 TEM)!`,
    allowedActions: ['FIRE'],
    initialHexes: {
      'G2': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'ger-squad-g2',
            kind: 'MMC',
            nationality: 'German',
            name: '4-6-7 Squad',
            fp: 4,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'G3': {
        terrain: 'Woods',
        counters: []
      },
      'G4': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'us-squad-g4',
            kind: 'MMC',
            nationality: 'American',
            name: '4-4-7 Squad (Blocked by Woods)',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'H3': {
        terrain: 'Stone Building',
        counters: [
          {
            id: 'us-squad-h3',
            kind: 'MMC',
            nationality: 'American',
            name: '4-4-7 Fortified Squad',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'E2': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'us-squad-e2',
            kind: 'MMC',
            nationality: 'American',
            name: '4-4-7 Exposed Squad',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      }
    },
    evaluator: (action: UserAction, state: HexState[]) => {
      if (action.type !== 'FIRE') {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.2',
          message: 'Action must be a Fire attack.',
          details: 'Conduct a Prep Fire attack on the valid exposed target.'
        };
      }

      // Build hex state lookup
      const hexesMap: Record<string, HexState> = {};
      state.forEach((h) => {
        hexesMap[`${h.coordinate.col}${h.coordinate.row}`] = h;
      });

      const firerHex = action.fromHex || 'G2';
      const targetHex = action.targetHex || '';

      // Test LOS using authoritative raycasting engine
      const los = calculateLOS(firerHex, targetHex, hexesMap);

      if (targetHex === 'G4' || (los.isBlocked && los.blockedByHexId === 'G3')) {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.2.1',
          message: 'Illegal Attack: Line of Sight is Blocked by Woods in G3 [ASLSK#3 §3.2.1]!',
          details: 'You cannot fire at Hex G4! Even though the squad in G4 is in Open Ground, a taut thread drawn between the center dots of G2 and G4 passes directly through Woods in Hex G3. In ASLSK, Woods are obstacles that completely block same-level LOS. Direct fire through an obstacle is strictly forbidden.',
          correction: 'Check LOS before firing! Target the exposed American squad in E2 where LOS is completely clear.'
        };
      }

      if (los.isBlocked) {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.2.1',
          message: `Illegal Attack: Line of Sight is Blocked by ${los.blockedByTerrain || 'Terrain'} in Hex ${los.blockedByHexId} [ASLSK#3 §3.2.1]!`,
          details: los.blockingReason || 'Line of Sight between firer and target is obstructed.',
          correction: 'Select a target with clear Line of Sight.'
        };
      }

      if (targetHex === 'H3' || targetHex === 'H4') {
        return {
          isValid: false,
          isIllegalPlay: false,
          ruleCitation: 'ASLSK #3 §3.2.2 & QRDC TEC',
          message: 'Tactical Miscalculation: Heavy +3 TEM Cover [ASLSK#3 §3.2.2]',
          details: 'You fired into Stone Building H3! While LOS is clear, the stone building provides a massive +3 TEM DRM to your 2d6 roll on the IFT. Your 4 FP attack is almost guaranteed to produce no effect (requiring an original roll of 4 or less on 2d6 just to score a Normal Morale Check). Look across the map for an exposed enemy unit with clear LOS!',
          correction: 'Target the exposed squad in Open Ground E2 (+0 TEM) with clear LOS.'
        };
      }

      if (targetHex === 'E2') {
        return {
          isValid: true,
          ruleCitation: 'ASLSK #3 §3.2.1 & §3.2.2',
          message: 'Devastating Fire Attack with Clear LOS! [ASLSK#3 §3.2.2]',
          details: 'German 4-6-7 squad in G2 fires at American squad in E2 at range 2 with clear LOS across open ground and +0 TEM. Resolving on the 4 FP column with zero terrain modifier puts maximum pressure on the target squad.'
        };
      }

      // Check if hex has counters
      const targetState = hexesMap[targetHex];
      if (!targetState || targetState.counters.length === 0) {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.2',
          message: `No Enemy Unit in Hex ${targetHex}`,
          details: 'In ASLSK, infantry fire attacks must be directed against an enemy-occupied hex. Select an enemy squad in E2 (Clear LOS, +0 TEM), G4 (Blocked by G3 Woods), or H3 (Stone Building, +3 TEM).'
        };
      }

      return {
        isValid: false,
        isIllegalPlay: true,
        ruleCitation: 'ASLSK #3 §3.2.1',
        message: 'Invalid Target Hex',
        details: 'Select Hex E2 for clear LOS and +0 TEM.'
      };
    }
  },
  {
    id: 'step-4-firegroup-pbf',
    stage: 'Fire',
    stepNumber: 4,
    title: 'Fire Groups & Point Blank Fire (PBF)',
    ruleCitation: 'ASLSK #3 §3.2.2 & §3.2.2.1',
    conceptExplanation: `Two key combat mechanics:
1. Point Blank Fire (PBF): Firing at an enemy unit in an adjacent hex DOUBLES your firepower (e.g. 4 FP becomes 8 FP; 6 FP becomes 12 FP)!
2. Multi-Unit Fire Group (FG): Units in the same or adjacent hexes may combine their firepower into a single attack against the same target hex.
    
⚠️ Cowering Rule: If non-leader directed units roll doubles on an IFT roll, they COWER:
- The attack drops ONE column to the left.
- Both units are marked with Prep Fire counters and cannot fire again this player turn.`,
    setupDescription: `American 7-4-7 squad in N5 and 6-6-6 squad in O6 are both adjacent to German 4-6-7 in Stone Building P5.`,
    playerObjective: `Form a multi-unit Fire Group with both American squads and attack the German squad in P5 at Point Blank Fire (PBF).`,
    hint: `Select both American squads to form a Fire Group. Their combined base FP is 7 + 6 = 13. Since P5 is adjacent, PBF doubles their FP to 26 FP, resolving on the 24 FP column!`,
    allowedActions: ['FIRE'],
    initialHexes: {
      'N5': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'us-squad-n5',
            kind: 'MMC',
            nationality: 'American',
            name: '7-4-7 Squad',
            fp: 7,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: 'E',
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
          }
        ]
      },
      'O6': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'us-squad-o6',
            kind: 'MMC',
            nationality: 'American',
            name: '6-6-6 Squad',
            fp: 6,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'P5': {
        terrain: 'Stone Building',
        counters: [
          {
            id: 'ger-squad-p5',
            kind: 'MMC',
            nationality: 'German',
            name: '4-6-7 Squad',
            fp: 4,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      }
    },
    evaluator: (action: UserAction, _state: HexState[]) => {
      if (!action.fireGroupUnitIds || action.fireGroupUnitIds.length < 2) {
        return {
          isValid: false,
          isIllegalPlay: false,
          ruleCitation: 'ASLSK #3 §3.2.2',
          message: 'Incomplete Fire Group',
          details: 'You only fired with a single squad. Combine both adjacent American squads (N5 and O6) into a Fire Group to overpower the stone building cover!'
        };
      }

      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §3.2.2 & §3.2.2.1',
        message: 'Massive Combined PBF Attack! [ASLSK#3 §3.2.2]',
        details: 'Combined base FP = 7 + 6 = 13 FP. Adjacent range qualifies for Point Blank Fire (PBF x2) = 26 FP! Resolving on the massive 24 FP column against +3 TEM of the stone building ensures high probability of breaking the German squad.'
      };
    }
  },
  {
    id: 'step-5-defensive-fire-residual',
    stage: 'DefensiveFire',
    stepNumber: 5,
    title: 'Defensive First Fire & Residual Firepower',
    ruleCitation: 'ASLSK #3 §3.3.3 & §3.3.5',
    conceptExplanation: `During the enemy's Movement Phase, the DEFENDER may interrupt an enemy unit that expends MF in LOS:
1. Defensive First Fire: The defender fires at full firepower and is marked with a First Fire counter.
2. Residual Fire: When an attack is resolved, a Residual FP counter equal to HALF the IFT column used (rounded down, max 12) is placed in the hex where the attack occurred!
3. Effect of Residual FP: Any subsequent enemy unit entering that hex triggers an immediate attack at that Residual FP strength (with no further actions needed from your units!).`,
    setupDescription: `A German 4-6-7 squad in J3 has a First Fire opportunity against an advancing Russian 4-4-7 squad entering Open Ground J4.`,
    playerObjective: `Conduct Defensive First Fire on the Russian squad in J4 to halt their advance and place Residual FP in the hex.`,
    hint: `Execute Defensive First Fire. With 4 FP at Point Blank Fire (x2 = 8 FP), you will leave a 4 Residual FP counter in J4!`,
    allowedActions: ['DEFENSIVE_FIRE'],
    initialHexes: {
      'J3': {
        terrain: 'Wood Building',
        counters: [
          {
            id: 'ger-dff-j3',
            kind: 'MMC',
            nationality: 'German',
            name: '4-6-7 Squad',
            fp: 4,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'J4': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'rus-moving-j4',
            kind: 'MMC',
            nationality: 'Russian',
            name: '4-4-7 Moving Squad',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
            isBroken: false,
            isPinned: false,
            isCX: false,
            isPrepFired: false,
            isFirstFired: false,
            isFinalFired: false,
            isDM: false,
            isMelee: false,
            spentMF: 1,
            possessedSWIds: []
          }
        ]
      }
    },
    evaluator: (action: UserAction, _state: HexState[]) => {
      if (action.type !== 'DEFENSIVE_FIRE') {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.3.3',
          message: 'Must execute Defensive First Fire.',
          details: 'Fire during enemy MPh.'
        };
      }

      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §3.3.3 & §3.3.5',
        message: 'First Fire Executed & Residual FP Placed! [ASLSK#3 §3.3.5]',
        details: 'German squad fires at 8 FP column (4 FP x 2 PBF) with -2 DRM (-1 FFMO, -1 FFNAM). Marked with First Fire counter. Half of 8 FP column leaves a 4 Residual FP counter in Hex J4 to punish any additional Russian units trying to cross!'
      };
    }
  },
  {
    id: 'step-6-rout-interdiction-lowcrawl',
    stage: 'Rout',
    stepNumber: 6,
    title: 'Rout Phase, Interdiction & Low Crawl',
    ruleCitation: 'ASLSK #3 §3.6',
    conceptExplanation: `In the Rout Phase (RtPh), broken units under Desperation Morale (DM) MUST rout away from Known Enemy Units (KEU) toward the nearest woods or building within 6 MF.
    
⚠️ Interdiction Hazard: If a broken unit enters an Open Ground hex in LOS and normal range of an unbroken enemy unit without Low Crawl, it suffers INTERDICTION: an immediate Normal Morale Check (NMC)! If it fails, it suffers Casualty Reduction (squad reduced to half squad or eliminated)!
    
🛡️ The Low Crawl Lifesaver: A broken unit may expend its ENTIRE 6 MF allowance to move ONE single hex. A unit using Low Crawl is 100% immune to Interdiction!`,
    setupDescription: `A broken Russian 4-4-7 squad (under DM) in Open Ground N7 is in LOS and range of an unbroken German squad in N5. The nearest cover is Woods N8.`,
    playerObjective: `Rout the broken Russian squad from N7 into Woods N8 using Low Crawl to prevent Interdiction elimination.`,
    hint: `Enable 'Low Crawl' and rout directly into N8.`,
    allowedActions: ['ROUT'],
    initialHexes: {
      'N5': {
        terrain: 'Wood Building',
        counters: [
          {
            id: 'ger-watcher-n5',
            kind: 'MMC',
            nationality: 'German',
            name: '4-6-7 Good Order',
            fp: 4,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'N7': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'rus-broken-n7',
            kind: 'MMC',
            nationality: 'Russian',
            name: '4-4-7 Broken Squad',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
            isBroken: true,
            isPinned: false,
            isCX: false,
            isPrepFired: false,
            isFirstFired: false,
            isFinalFired: false,
            isDM: true,
            isMelee: false,
            spentMF: 0,
            possessedSWIds: []
          }
        ]
      },
      'N8': {
        terrain: 'Woods',
        counters: []
      }
    },
    evaluator: (action: UserAction, _state: HexState[]) => {
      if (action.type !== 'ROUT') {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.6',
          message: 'Must execute a Rout move during RtPh.',
          details: 'Select the broken unit and declare rout.'
        };
      }

      if (action.toHex !== 'N8') {
        return {
          isValid: false,
          isIllegalPlay: true,
          ruleCitation: 'ASLSK #3 §3.6',
          message: 'Illegal Rout Destination',
          details: 'Broken units must rout to the nearest woods or building hex (N8).'
        };
      }

      if (!action.declaredLowCrawl) {
        return {
          isValid: false,
          isIllegalPlay: false,
          ruleCitation: 'ASLSK #3 §3.6',
          message: 'Interdiction Triggered! [ASLSK#3 §3.6]',
          details: 'You routed through Open Ground in LOS of unbroken German infantry without declaring Low Crawl! The unit must take an immediate NMC. On failure, it suffers Casualty Reduction!',
          correction: 'Declare "Low Crawl" (expending all 6 MF to move 1 hex safely) to prevent Interdiction.'
        };
      }

      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §3.6',
        message: 'Safe Rout via Low Crawl! [ASLSK#3 §3.6]',
        details: 'By using Low Crawl, the Russian squad expended its full 6 MF to enter Woods N8 without triggering Interdiction. Once reaching the woods, it safely ends its rout.'
      };
    }
  },
  {
    id: 'step-7-close-combat-ambush',
    stage: 'AdvanceCC',
    stepNumber: 7,
    title: 'Advance & Close Combat: Ambush & Odds Ratio',
    ruleCitation: 'ASLSK #3 §3.7 & §3.8',
    conceptExplanation: `In the Advance Phase (APh), unbroken infantry may advance 1 hex into an enemy-occupied hex.
    
In the Close Combat Phase (CCPh):
1. Ambush Check: In woods or buildings, both players roll 1d6. If one roll is at least 3 lower than the opponent's (taking into account drm: Conscripts +1, CX +1, Leaders -1), an AMBUSH occurs!
   * Ambusher gains -1 DRM to CC attack and gets to attack FIRST.
2. Odds Ratio: Attacker Firepower vs Defender Firepower (e.g. 8 FP vs 4 FP = 2:1 odds).
3. Close Combat Table (CCT): Cross-reference odds with 2d6 roll to find Kill Number. If original DR <= Kill Number, enemy units are eliminated!
4. Melee: If both sides survive, place a Melee counter. Units are locked in hand-to-hand combat and cannot move or fire normally next turn.`,
    setupDescription: `A German 4-6-7 squad in G5 must advance into Stone Building G6 occupied by an American 4-4-7 squad to initiate Close Combat.`,
    playerObjective: `Advance your German squad from G5 into the enemy-occupied Stone Building G6. Once inside G6, resolve Close Combat on the CCT at 1:1 odds!`,
    hint: `Click the German squad in G5 and move/advance directly into Hex G6. Then initiate Close Combat at 1:1 odds (Kill # 5).`,
    allowedActions: ['MOVE', 'CLOSE_COMBAT'],
    initialHexes: {
      'G5': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'ger-cc-g5',
            kind: 'MMC',
            nationality: 'German',
            name: '4-6-7 Assault Squad',
            fp: 4,
            range: 6,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      },
      'G6': {
        terrain: 'Stone Building',
        counters: [
          {
            id: 'us-def-g6',
            kind: 'MMC',
            nationality: 'American',
            name: '4-4-7 Squad',
            fp: 4,
            range: 4,
            morale: 7,
            brokenMorale: 8,
            classType: '1',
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
          }
        ]
      }
    },
    evaluator: (action: UserAction, state: HexState[]) => {
      // Find where German squad currently is
      let germanHex = 'G5';
      state.forEach((h) => {
        if (h.counters.some((c) => c.id === 'ger-cc-g5')) {
          germanHex = `${h.coordinate.col}${h.coordinate.row}`;
        }
      });

      if (action.type === 'MOVE') {
        if (action.toHex === 'G6') {
          return {
            isValid: true,
            ruleCitation: 'ASLSK #3 §3.7',
            message: 'Advanced into Contested Enemy Hex G6! [ASLSK#3 §3.7]',
            details: 'In the Advance Phase (APh), infantry may advance 1 hex into an enemy-occupied hex. Hex G6 is now contested! Both German and American squads occupy the stone building. Now initiate Close Combat to resolve hand-to-hand combat on the CCT.'
          };
        } else {
          return {
            isValid: false,
            isIllegalPlay: true,
            ruleCitation: 'ASLSK #3 §3.7',
            message: 'Advance into Hex G6',
            details: `You attempted to move to ${action.toHex || 'an alternate hex'}. The objective is to advance into enemy-occupied Hex G6.`
          };
        }
      }

      if (action.type === 'CLOSE_COMBAT') {
        if (germanHex !== 'G6') {
          return {
            isValid: false,
            isIllegalPlay: true,
            ruleCitation: 'ASLSK #3 §3.7 & §3.8',
            message: 'Must Advance into Hex G6 First!',
            details: 'Close Combat only takes place between opposing units occupying the SAME hex! First advance your German squad from G5 into G6, then initiate Close Combat.',
            correction: 'Advance from G5 into G6.'
          };
        }

        return {
          isValid: true,
          ruleCitation: 'ASLSK #3 §3.8',
          message: 'Close Combat Initiated on CCT! [ASLSK#3 §3.8]',
          details: 'Both German 4-6-7 and American 4-4-7 occupy Hex G6. Firepower: 4 FP vs 4 FP = 1:1 Odds. Base Kill Number is 5 on the CCT. Roll 2d6 to resolve!'
        };
      }

      return {
        isValid: false,
        isIllegalPlay: true,
        ruleCitation: 'ASLSK #3 §3.8',
        message: 'Advance into G6 then Initiate Close Combat.',
        details: 'Move into G6 and resolve CC.'
      };
    }
  },
  {
    id: 'step-8-ordnance-to-hit-rof',
    stage: 'Ordnance',
    stepNumber: 8,
    title: 'Ordnance To Hit, Covered Arc & Rate of Fire (ROF)',
    ruleCitation: 'ASLSK #3 §6.0, §6.1 & §6.10',
    conceptExplanation: `Ordnance (Guns, Mortars, LATW) does not fire directly on the IFT. It must first secure a HIT on the To Hit Table!
1. Target Types:
   - Infantry Target Type (ITT): Targets infantry in a hex.
   - Vehicle Target Type (VTT): Targets tanks/vehicles.
   - Area Target Type (ATT): Used by mortars and smoke.
2. Covered Arc (CA): A Gun has a 60° Covered Arc pointing along a hexspine. Firing outside CA requires changing CA, adding +1 to +3 TH DRM.
3. Rate of Fire (ROF): Each Gun counter displays a boxed ROF number (e.g. [3] for 88mm Flak). If the colored die of the To Hit roll is <= ROF, the gun KEEPS ROF and may fire again immediately!
4. Critical Hit: A natural roll of 2 ("snake eyes") on ATT/VTT or meeting the CH number on ITT is a Critical Hit!`,
    setupDescription: `A German 88mm Flak Gun in Hex M5 (Covered Arc facing N4/N5) has an American 76mm Sherman Tank in N5 (range 2).`,
    playerObjective: `Fire the 88mm Gun at the Sherman using the Vehicle Target Type (VTT) and check for Rate of Fire (ROF).`,
    hint: `At range 2, the 88mm Gun base TH is 10 on the VTT. Roll 2d6 to hit!`,
    allowedActions: ['FIRE'],
    initialHexes: {
      'M5': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'ger-88-gun',
            kind: 'Gun',
            nationality: 'German',
            name: '88mm Flak 18/36',
            caliber: '88L',
            velocity: 'L',
            manhandlingNum: 10,
            rof: 3,
            breakdownNum: 12,
            hasGunshield: true,
            isEmplaced: true,
            coveredArc: 0,
            isLimbered: false,
            isMalf: false
          }
        ]
      },
      'N5': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'us-sherman-n5',
            kind: 'Vehicle',
            nationality: 'American',
            name: 'M4A3(76)W Sherman',
            vehicleType: 'Tracked',
            maCaliber: '76L',
            rof: 1,
            afFront: 15,
            afSideRear: 4,
            turretType: 'T',
            mpAllowance: 15,
            spentMP: 0,
            vca: 3,
            tca: 3,
            isMotion: false,
            isButtonedUp: true,
            isBogged: false,
            isMired: false,
            isImmobilized: false,
            isShocked: false,
            isStunned: false,
            isWreck: false
          }
        ]
      }
    },
    evaluator: (action: UserAction, _state: HexState[]) => {
      if (action.attackType !== 'VTT') {
        return {
          isValid: false,
          isIllegalPlay: false,
          ruleCitation: 'ASLSK #3 §3.2.4 & §6.0',
          message: 'Incorrect Target Type',
          details: 'When firing ordnance at a vehicle, select Vehicle Target Type (VTT) to enable armor penetration calculations!'
        };
      }

      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §6.0 & §6.1',
        message: 'Ordnance Hit Secured! [ASLSK#3 §6.0]',
        details: 'German 88L gun fires on VTT at range 2. Base TH# is 10. If the colored die is 1, 2, or 3, ROF is retained! Hit proceeds to To Kill (TK) Table against the Sherman Armor Factor.'
      };
    }
  },
  {
    id: 'step-9-vehicles-armor-tokill',
    stage: 'Vehicles',
    stepNumber: 9,
    title: 'Armored Combat: Hit Location, Armor Factors & To Kill',
    ruleCitation: 'ASLSK #3 §7.0, §7.1 & §7.9',
    conceptExplanation: `ASLSK #3 introduced AFVs (Armored Fighting Vehicles). Key mechanics:
1. Hit Location:
   - If colored die < white die on the To Hit roll: TURRET HIT.
   - If colored die >= white die: HULL HIT.
2. Armor Factor (AF): Counters display Front AF over Side/Rear AF (e.g. 11 / 4).
3. To Kill (TK) Process:
   - Modified TK# = Weapon TK# - Target Armor Factor (AF).
   - Roll 2d6 on To Kill:
     * DR < Final TK#: DESTROYED (Vehicle flipped to Wreck side).
     * DR = Final TK#: IMMOBILIZED (Vehicle cannot move).
     * DR = Final TK# + 1: SHOCK / Possible Shock check!`,
    setupDescription: `A German PzKpfw IVH (75L gun, Base TK 15) scores a hull hit on a Russian T-34/85 (Front AF 11) at range 3.`,
    playerObjective: `Calculate the final TK# and roll to destroy the Russian T-34/85 tank.`,
    hint: `Base TK 15 - Front Armor Factor 11 = Final TK# 4! A roll of 3 or less eliminates the tank.`,
    allowedActions: ['FIRE'],
    initialHexes: {
      'C5': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'ger-pz4-c5',
            kind: 'Vehicle',
            nationality: 'German',
            name: 'PzKpfw IVH',
            vehicleType: 'Tracked',
            maCaliber: '75L',
            rof: 2,
            afFront: 13,
            afSideRear: 4,
            turretType: 'T',
            mpAllowance: 13,
            spentMP: 0,
            vca: 0,
            tca: 0,
            isMotion: false,
            isButtonedUp: true,
            isBogged: false,
            isMired: false,
            isImmobilized: false,
            isShocked: false,
            isStunned: false,
            isWreck: false
          }
        ]
      },
      'F5': {
        terrain: 'Open Ground',
        counters: [
          {
            id: 'rus-t34-f5',
            kind: 'Vehicle',
            nationality: 'Russian',
            name: 'T-34/85',
            vehicleType: 'Tracked',
            maCaliber: '85L',
            rof: 1,
            afFront: 11,
            afSideRear: 6,
            turretType: 'T',
            mpAllowance: 16,
            spentMP: 0,
            vca: 3,
            tca: 3,
            isMotion: false,
            isButtonedUp: true,
            isBogged: false,
            isMired: false,
            isImmobilized: false,
            isShocked: false,
            isStunned: false,
            isWreck: false
          }
        ]
      }
    },
    evaluator: (_action: UserAction, _state: HexState[]) => {
      return {
        isValid: true,
        ruleCitation: 'ASLSK #3 §7.9 & §7.10',
        message: 'Armor Penetration Calculated! [ASLSK#3 §7.9]',
        details: '75L Base AP TK# = 15. Subtracting Front Armor Factor 11 yields Final TK# = 4. A 2d6 DR < 4 eliminates the T-34 (flip to Wreck), DR = 4 immobilizes it, and DR = 5 causes Shock!'
      };
    }
  }
];
