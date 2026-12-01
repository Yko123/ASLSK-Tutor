export type Phase = 
  | 'RPh'   // Rally Phase
  | 'PFPh'  // Prep Fire Phase
  | 'MPh'   // Movement Phase
  | 'DFPh'  // Defensive Fire Phase
  | 'AFPh'  // Advancing Fire Phase
  | 'RtPh'  // Rout Phase
  | 'APh'   // Advance Phase
  | 'CCPh'; // Close Combat Phase

export type Nationality = 'German' | 'American' | 'Russian' | 'British' | 'French' | 'Italian';

export type TerrainType = 
  | 'Open Ground'
  | 'Stone Building'
  | 'Wood Building'
  | 'Woods'
  | 'Road'
  | 'Orchard'
  | 'Grain'
  | 'Brush'
  | 'Hill'
  | 'Woods-Road';

export interface HexCoordinate {
  col: string; // e.g., 'E', 'F', 'G', 'K', 'L'
  row: number; // e.g., 1 to 10
}

export interface TerrainData {
  type: TerrainType;
  tem: number;              // Terrain Effects Modifier for IFT (e.g. Stone Bldg +3, Woods +1)
  mfCost: number;           // Infantry Movement Factor cost
  mpCostTracked: number;    // Fully Tracked AFV MP cost (999 if impassable)
  mpCostArmoredCar: number; // Armored Car MP cost
  hindrance: number;        // LOS Hindrance per hex (e.g. Grain +1, Orchard +1)
  isObstacle: boolean;      // Blocks LOS completely on same level
  rallyBonus: boolean;      // Woods/Building -1 DRM rally bonus
  elevation: number;        // 0 (level 0) or 1 (level 1 hill)
  notes?: string;
}

export type CounterKind = 'MMC' | 'SMC' | 'SW' | 'Gun' | 'Vehicle' | 'Marker';

export interface BaseCounter {
  id: string;
  kind: CounterKind;
  nationality: Nationality;
  name: string;
}

export interface MMCCounter extends BaseCounter {
  kind: 'MMC';
  isHalfSquad?: boolean;
  fp: number;               // Inherent Firepower (e.g., 4)
  range: number;            // Normal Range (e.g., 6)
  morale: number;           // Good order morale (e.g., 7)
  brokenMorale: number;     // Broken side morale (e.g., 8)
  classType: 'E' | '1' | '2' | 'C' | 'G'; // Elite, 1st Line, 2nd Line, Conscript, Green
  isAssaultFire?: boolean;  // Underlined FP
  smokeExponent?: number;   // Superscript (e.g., 3 for 7-4-7)
  isSelfRally?: boolean;    // Boxed broken morale
  hasUnderlinedMorale?: boolean; // Underlined morale = no ELR drop
  
  // Dynamic state
  isBroken: boolean;
  isPinned: boolean;
  isCX: boolean;            // Counter Exhausted (Double Time)
  isPrepFired: boolean;
  isFirstFired: boolean;
  isFinalFired: boolean;
  isDM: boolean;            // Desperation Morale (+4 DRM)
  isMelee: boolean;
  spentMF: number;
  possessedSWIds: string[];
}

export interface SMCCounter extends BaseCounter {
  kind: 'SMC';
  morale: number;           // e.g. 8, 9, 10
  brokenMorale: number;
  leadershipDRM: number;    // e.g. -2, -1, 0, +1
  
  // Dynamic state
  isBroken: boolean;
  isPinned: boolean;
  isWounded: boolean;
  isCX: boolean;
  isPrepFired: boolean;
  isFirstFired: boolean;
  isFinalFired: boolean;
  isDM: boolean;
  isMelee: boolean;
  spentMF: number;
  possessedSWIds: string[];
}

export interface SWCounter extends BaseCounter {
  kind: 'SW';
  swType: 'LMG' | 'MMG' | 'HMG' | 'BAZ' | 'PF' | 'FT' | 'DC' | 'MTR' | 'ATR' | 'PIAT';
  fp: number;
  range: number;
  portageCost: number;      // PP (Portage Points)
  rof?: number;             // Rate of Fire (boxed number)
  breakdownNum: number;     // B# (e.g. 11 or 12)
  repairNum?: number;       // Repair dr needed
  isMalf: boolean;
  isDepleted?: boolean;     // e.g. PF used
}

export interface GunCounter extends BaseCounter {
  kind: 'Gun';
  caliber: string;          // e.g. '57L', '75L', '88L'
  velocity: string;
  manhandlingNum: number;   // M# e.g. 10
  rof: number;              // ROF
  breakdownNum: number;     // B#
  hasGunshield: boolean;
  isEmplaced: boolean;
  coveredArc: number;       // 0 to 5 (hex vertex / hexside direction)
  isLimbered: boolean;
  isMalf: boolean;
  targetAcquisition?: { hexId: string; level: -1 | -2 };
}

export interface VehicleCounter extends BaseCounter {
  kind: 'Vehicle';
  vehicleType: 'Tracked' | 'ArmoredCar';
  maCaliber: string;        // Main Armament e.g. '75L', '88L', '76L'
  maFPCol?: string;         // IFT column equivalent e.g. '12/6/24'
  rof: number;
  afFront: number;          // Armor Factor Front (e.g., 14)
  afSideRear: number;       // Armor Factor Side/Rear (e.g., 4)
  isTurretSuperior?: boolean;
  isTurretInferior?: boolean;
  isLowAmmoCircled?: boolean;
  turretType: 'T' | 'ST' | 'NT' | 'RST'; // Fast, Slow, Non-Turreted, Restricted
  mpAllowance: number;      // e.g. 13, 14, 16, 17
  spentMP: number;
  vca: number;              // Vehicle Covered Arc (0-5)
  tca: number;              // Turret Covered Arc (0-5)
  
  // Machine Guns
  cmgFP?: number;
  bmgFP?: number;
  aamgFP?: number;

  // Status
  isMotion: boolean;
  isButtonedUp: boolean;    // BU vs CE (Crew Exposed)
  isBogged: boolean;
  isMired: boolean;
  isImmobilized: boolean;
  isShocked: boolean;
  isStunned: boolean;
  isWreck: boolean;
  hasSmokeDispenser?: 'sD' | 'sM' | 'sP' | 'sN';
  smokeUsageNum?: number;
}

export interface MarkerCounter {
  id: string;
  kind: 'Marker';
  type: 
    | 'PrepFire' 
    | 'FirstFire' 
    | 'FinalFire' 
    | 'IntensiveFire' 
    | 'ResidualFP' 
    | 'Pin' 
    | 'DM' 
    | 'CX' 
    | 'Melee' 
    | 'Motion' 
    | 'Bog' 
    | 'Stun' 
    | 'Acquisition';
  value?: number | string; // e.g. Residual FP "2" or Acquisition "-1"
}

export type UnitCounter = MMCCounter | SMCCounter | SWCounter | GunCounter | VehicleCounter;
export type AnyCounter = UnitCounter | MarkerCounter;

export interface HexState {
  coordinate: HexCoordinate;
  terrain: TerrainData;
  counters: AnyCounter[];
  residualFP?: number;
  smokeLevel?: number;
}

export interface ValidationResult {
  isValid: boolean;
  isIllegalPlay?: boolean;
  isRuleBleed?: boolean;
  ruleCitation?: string;
  message: string;
  details?: string;
  correction?: string;
}

export interface DiceRollResult {
  coloredDie: number; // 1-6 (Red / colored die)
  whiteDie: number;   // 1-6
  total: number;
  isSnakeEyes: boolean; // 1,1 (Automatic hit / critical / rally chance)
  isBoxcars: boolean;   // 6,6 (Automatic miss / cower / breakdown / casualty reduction)
  cowered?: boolean;
  rofsKept?: boolean;
}

export interface RuleTopic {
  id: string;
  category: 'Components' | 'Sequence' | 'Movement' | 'Fire' | 'DefensiveFire' | 'Rout' | 'Advance' | 'CloseCombat' | 'Ordnance' | 'Vehicles' | 'Reference';
  title: string;
  aslskCitation: string;
  summary: string;
  fullText: string;
  ruleBleedWarnings?: string[]; // Things excluded from ASLSK but present in full ASL
  keyMechanics: string[];
}

export interface TutorialStep {
  id: string;
  stage: 'Movement' | 'Fire' | 'DefensiveFire' | 'Rout' | 'AdvanceCC' | 'Ordnance' | 'Vehicles';
  stepNumber: number;
  title: string;
  ruleCitation: string;
  conceptExplanation: string;
  setupDescription: string;
  playerObjective: string;
  hint: string;
  allowedActions: string[];
  initialHexes: Record<string, { terrain: TerrainType; counters: AnyCounter[] }>;
  evaluator: (action: UserAction, state: HexState[]) => ValidationResult;
}

export interface UserAction {
  type: 'MOVE' | 'FIRE' | 'DEFENSIVE_FIRE' | 'ROUT' | 'ADVANCE' | 'CLOSE_COMBAT' | 'RALLY' | 'CHANGE_CA' | 'SMOKE' | 'BOG_CHECK';
  unitId: string;
  unitIds?: string[]; // Multiple units or stack moving together
  moveEntireStack?: boolean;
  fromHex: string;
  toHex?: string;
  targetHex?: string;
  attackType?: 'IFT' | 'ITT' | 'ATT' | 'VTT' | 'CC';
  declaredAssaultMove?: boolean;
  declaredDoubleTime?: boolean;
  declaredLowCrawl?: boolean;
  useLeaderBonus?: boolean;
  fireGroupUnitIds?: string[];
  swId?: string;
  diceRoll?: DiceRollResult;
}
