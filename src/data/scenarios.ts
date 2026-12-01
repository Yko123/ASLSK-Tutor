import { AnyCounter, TerrainType } from '../types/wargame';

export interface ASLScenario {
  id: string;
  code: string;
  title: string;
  date: string;
  location: string;
  historicalOverview: string;
  victoryConditions: string;
  attacker: 'Allies' | 'Axis' | 'Russians' | 'Germans' | 'Americans' | 'British';
  defender: 'Allies' | 'Axis' | 'Russians' | 'Germans' | 'Americans' | 'British';
  turns: number;
  specialRules: string[];
  boardPreset: {
    hexes: Record<string, { terrain: TerrainType; counters: AnyCounter[] }>;
  };
}

export const OFFICIAL_SCENARIOS: ASLScenario[] = [
  {
    id: 's21-clash-at-borisovka',
    code: 'S21',
    title: 'Clash at Borisovka',
    date: '14 March 1943',
    location: 'Borisovka, Russia',
    historicalOverview: 'The German counteroffensive to retake Kharkov put the Russian Voronezh Front in disarray. Tigers and Pz IVs of Panzer Regiment Grossdeutschland turned northeast to slow down Soviet armored counterthrusts.',
    victoryConditions: 'The Russians win at game end if they eliminate more AFVs than the Germans. Each Russian AFV exited off the south edge counts as an eliminated German AFV.',
    attacker: 'Russians',
    defender: 'Germans',
    turns: 5,
    specialRules: [
      'Elements of 3rd Guards Tank Corps enter on Turn 1 along north edge having already expended half their MP.',
      'Elements of Panzer Regiment Grossdeutschland enter on Turn 1 along the south edge.',
      'Terrain features rolling hill contours and grain fields.'
    ],
    boardPreset: {
      hexes: {
        'C2': {
          terrain: 'Open Ground',
          counters: [
            {
              id: 's21-tiger-1',
              kind: 'Vehicle',
              nationality: 'German',
              name: 'PzKpfw VIE (Tiger I)',
              vehicleType: 'Tracked',
              maCaliber: '88L',
              rof: 2,
              afFront: 18,
              afSideRear: 8,
              turretType: 'T',
              mpAllowance: 12,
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
        'D3': {
          terrain: 'Woods',
          counters: []
        },
        'D4': {
          terrain: 'Open Ground',
          counters: [
            {
              id: 's21-pz4-1',
              kind: 'Vehicle',
              nationality: 'German',
              name: 'PzKpfw IVF2',
              vehicleType: 'Tracked',
              maCaliber: '75L',
              rof: 2,
              afFront: 14,
              afSideRear: 3,
              turretType: 'T',
              mpAllowance: 14,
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
        'G6': {
          terrain: 'Grain',
          counters: [
            {
              id: 's21-t34-1',
              kind: 'Vehicle',
              nationality: 'Russian',
              name: 'T-34 M43',
              vehicleType: 'Tracked',
              maCaliber: '76L',
              rof: 1,
              afFront: 11,
              afSideRear: 6,
              turretType: 'T',
              mpAllowance: 17,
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
        },
        'H7': {
          terrain: 'Open Ground',
          counters: [
            {
              id: 's21-t34-2',
              kind: 'Vehicle',
              nationality: 'Russian',
              name: 'T-34 M43',
              vehicleType: 'Tracked',
              maCaliber: '76L',
              rof: 1,
              afFront: 11,
              afSideRear: 6,
              turretType: 'T',
              mpAllowance: 17,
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
      }
    }
  },
  {
    id: 's20-joseph-351',
    code: 'S20',
    title: 'Joseph 351',
    date: '28 August 1944',
    location: 'Pointe de Corsen, France',
    historicalOverview: 'Following D-Day, 2nd Ranger Battalion and French Resistance (FFI) attacked German coastal fortress strongpoints in Brittany, aided by Russian escaped POWs.',
    victoryConditions: 'The Allies win at game end by amassing VP from eliminated German squads, leaders, or by controlling >= 30 hill hexes at end of Game Turn 4.',
    attacker: 'Americans',
    defender: 'Germans',
    turns: 7,
    specialRules: [
      'Russian escaped and rearmed POWs setup on/south of hexrow Z.',
      'All Russian units may attempt self rally each Rally Phase.',
      'Free French units do not incur Inexperienced penalties.'
    ],
    boardPreset: {
      hexes: {
        'E3': {
          terrain: 'Stone Building',
          counters: [
            {
              id: 's20-ger-1',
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
        'F4': {
          terrain: 'Wood Building',
          counters: [
            {
              id: 's20-ger-ldr',
              kind: 'SMC',
              nationality: 'German',
              name: '8-1 Leader',
              morale: 8,
              brokenMorale: 8,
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
        'B2': {
          terrain: 'Open Ground',
          counters: [
            {
              id: 's20-us-1',
              kind: 'MMC',
              nationality: 'American',
              name: '6-6-6 Ranger Squad',
              fp: 6,
              range: 6,
              morale: 7,
              brokenMorale: 8,
              classType: 'E',
              isAssaultFire: true,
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
      }
    }
  },
  {
    id: 's23-montys-gamble',
    code: 'S23',
    title: "Monty's Gamble",
    date: '20 September 1944',
    location: 'Oosterbeek, Holland',
    historicalOverview: 'Operation Market-Garden: The British perimeter outside Arnhem was shrinking fast. Men of the South Staffordshire Regiment fought desperately against Kampfgruppe Harder armor.',
    victoryConditions: 'Germans win immediately upon exiting >= 17 VP off the west edge. AFVs with functioning MA count as 7 VP each.',
    attacker: 'Germans',
    defender: 'British',
    turns: 5,
    specialRules: [
      'British 6-pdr 57L Anti-Tank Guns may set up hidden (HIP) on non-paved road hexes.',
      'British 9-1 SMC may use leadership DRM to modify the To Hit roll of a 6-pdr AT gun.'
    ],
    boardPreset: {
      hexes: {
        'C4': {
          terrain: 'Stone Building',
          counters: [
            {
              id: 's23-brit-squad',
              kind: 'MMC',
              nationality: 'British',
              name: '4-5-8 Airborne Squad',
              fp: 4,
              range: 5,
              morale: 8,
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
        'D5': {
          terrain: 'Road',
          counters: [
            {
              id: 's23-stug-1',
              kind: 'Vehicle',
              nationality: 'German',
              name: 'StuG IIIG(L)',
              vehicleType: 'Tracked',
              maCaliber: '75L',
              rof: 2,
              afFront: 13,
              afSideRear: 4,
              turretType: 'NT',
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
        }
      }
    }
  }
];
