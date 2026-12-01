export interface IFTLookupResult {
  column: number;
  roll: number;
  result: string;
  isCowering: boolean;
  explanation: string;
}

export const IFT_COLUMNS = [1, 2, 4, 6, 8, 12, 16, 20, 24, 30, 36] as const;

export const IFT_DATA: Record<number, Record<number, string>> = {
  1: {
    0: '1KIA', 1: 'K/1', 2: '1MC', 3: '1MC', 4: 'NMC', 5: 'PTC', 6: 'PTC', 7: 'PTC',
    8: '-', 9: '-', 10: '-', 11: '-', 12: '-', 13: '-', 14: '-', 15: '-'
  },
  2: {
    0: '2KIA', 1: '1KIA', 2: 'K/1', 3: '1MC', 4: '1MC', 5: 'NMC', 6: 'PTC', 7: 'PTC',
    8: '-', 9: '-', 10: '-', 11: '-', 12: '-', 13: '-', 14: '-', 15: '-'
  },
  4: {
    0: '2KIA', 1: '1KIA', 2: 'K/2', 3: '2MC', 4: '1MC', 5: '1MC', 6: 'NMC', 7: 'PTC',
    8: 'PTC', 9: '-', 10: '-', 11: '-', 12: '-', 13: '-', 14: '-', 15: '-'
  },
  6: {
    0: '3KIA', 1: '2KIA', 2: '1KIA', 3: 'K/2', 4: '2MC', 5: '2MC', 6: '1MC', 7: 'NMC',
    8: 'PTC', 9: 'PTC', 10: '-', 11: '-', 12: '-', 13: '-', 14: '-', 15: '-'
  },
  8: {
    0: '3KIA', 1: '2KIA', 2: '1KIA', 3: 'K/2', 4: '2MC', 5: '2MC', 6: '1MC', 7: '1MC',
    8: 'NMC', 9: 'PTC', 10: 'PTC', 11: '-', 12: '-', 13: '-', 14: '-', 15: '-'
  },
  12: {
    0: '3KIA', 1: '2KIA', 2: '1KIA', 3: 'K/3', 4: '3MC', 5: '2MC', 6: '2MC', 7: '1MC',
    8: '1MC', 9: 'NMC', 10: 'PTC', 11: 'PTC', 12: 'PTC', 13: '-', 14: '-', 15: '-'
  },
  16: {
    0: '3KIA', 1: '2KIA', 2: '2KIA', 3: '1KIA', 4: 'K/3', 5: '3MC', 6: '2MC', 7: '2MC',
    8: '1MC', 9: '1MC', 10: 'NMC', 11: 'PTC', 12: 'PTC', 13: 'PTC', 14: '-', 15: '-'
  },
  20: {
    0: '4KIA', 1: '3KIA', 2: '2KIA', 3: '1KIA', 4: 'K/4', 5: '4MC', 6: '3MC', 7: '2MC',
    8: '2MC', 9: '1MC', 10: '1MC', 11: 'NMC', 12: 'PTC', 13: 'PTC', 14: 'PTC', 15: '-'
  },
  24: {
    0: '4KIA', 1: '3KIA', 2: '2KIA', 3: '2KIA', 4: '1KIA', 5: 'K/4', 6: '4MC', 7: '3MC',
    8: '2MC', 9: '2MC', 10: '1MC', 11: '1MC', 12: 'NMC', 13: 'PTC', 14: 'PTC', 15: 'PTC'
  },
  30: {
    0: '5KIA', 1: '4KIA', 2: '3KIA', 3: '2KIA', 4: '2KIA', 5: '1KIA', 6: 'K/4', 7: '4MC',
    8: '3MC', 9: '2MC', 10: '2MC', 11: '1MC', 12: '1MC', 13: 'NMC', 14: 'PTC', 15: 'PTC'
  },
  36: {
    0: '6KIA', 1: '5KIA', 2: '4KIA', 3: '3KIA', 4: '2KIA', 5: '2KIA', 6: '1KIA', 7: 'K/4',
    8: '4MC', 9: '3MC', 10: '2MC', 11: '2MC', 12: '1MC', 13: '1MC', 14: 'NMC', 15: 'PTC'
  }
};

export function resolveIFT(rawFP: number, finalDR: number, isDoubles: boolean = false, hasUnbrokenLeader: boolean = false): IFTLookupResult {
  // Find applicable column (round DOWN to nearest column)
  let selectedColumn = 1;
  for (const col of IFT_COLUMNS) {
    if (rawFP >= col) {
      selectedColumn = col;
    } else {
      break;
    }
  }

  // Check cowering
  let isCowering = false;
  if (isDoubles && !hasUnbrokenLeader) {
    isCowering = true;
    const colIdx = IFT_COLUMNS.indexOf(selectedColumn as any);
    if (colIdx > 0) {
      selectedColumn = IFT_COLUMNS[colIdx - 1];
    }
  }

  // Clamp roll to 0..15
  const clampedRoll = Math.max(0, Math.min(15, finalDR));
  const colData = IFT_DATA[selectedColumn] || IFT_DATA[1];
  const result = colData[clampedRoll] || '-';

  let explanation = `${rawFP} FP resolved on ${selectedColumn} FP column with final DR of ${finalDR} yields: ${result}`;
  if (isCowering) {
    explanation += ' (Cowered 1 column left due to original doubles without unbroken leader direction [ASLSK#3 §3.2.2])';
  }

  return {
    column: selectedColumn,
    roll: clampedRoll,
    result,
    isCowering,
    explanation
  };
}

export const CLOSE_COMBAT_ODDS = [
  { odds: '< 1:8', ratio: 0.12, killNum: 0 },
  { odds: '1:8', ratio: 0.125, killNum: 1 },
  { odds: '1:6', ratio: 0.166, killNum: 2 },
  { odds: '1:4', ratio: 0.25, killNum: 3 },
  { odds: '1:2', ratio: 0.5, killNum: 4 },
  { odds: '1:1', ratio: 1.0, killNum: 5 },
  { odds: '3:2', ratio: 1.5, killNum: 6 },
  { odds: '2:1', ratio: 2.0, killNum: 7 },
  { odds: '3:1', ratio: 3.0, killNum: 8 },
  { odds: '4:1', ratio: 4.0, killNum: 9 },
  { odds: '6:1', ratio: 6.0, killNum: 10 },
  { odds: '8:1', ratio: 8.0, killNum: 11 },
  { odds: '10:1', ratio: 10.0, killNum: 12 },
  { odds: '> 10:1', ratio: 99.0, killNum: 13 }
];

export const TERRAIN_DATA: Record<string, {
  name: string;
  mfCost: string;
  mpCostTracked: string;
  mpCostArmoredCar: string;
  tem: string;
  hindrance: string;
  rallyBonus: string;
  notes: string;
}> = {
  'Open Ground': {
    name: 'Open Ground',
    mfCost: '1',
    mpCostTracked: '1',
    mpCostArmoredCar: '3',
    tem: '+0',
    hindrance: 'None',
    rallyBonus: 'No',
    notes: 'Moving infantry in Open Ground subject to -1 FFMO and -1 FFNAM during DFF.'
  },
  'Wood Building': {
    name: 'Wooden Building (brown)',
    mfCost: '2',
    mpCostTracked: 'Half MP + Bog Check',
    mpCostArmoredCar: 'NA',
    tem: '+2',
    hindrance: 'Obstacle',
    rallyBonus: 'Yes (-1 DRM)',
    notes: 'Obstacle to same-level LOS. AFVs enter at half total MP and take Bog Check.'
  },
  'Stone Building': {
    name: 'Stone Building (gray)',
    mfCost: '2',
    mpCostTracked: 'Half MP + Bog Check',
    mpCostArmoredCar: 'NA',
    tem: '+3',
    hindrance: 'Obstacle',
    rallyBonus: 'Yes (-1 DRM)',
    notes: 'Obstacle to same-level LOS. Top tier infantry defensive cover.'
  },
  'Woods': {
    name: 'Woods',
    mfCost: '2',
    mpCostTracked: '1/2 or ALL MP + Bog',
    mpCostArmoredCar: 'ALL MP + Bog',
    tem: '+1',
    hindrance: 'Obstacle',
    rallyBonus: 'Yes (-1 DRM)',
    notes: 'Obstacle to same-level LOS. Mortar airbursts convert TEM to -1.'
  },
  'Road': {
    name: 'Road',
    mfCost: '1',
    mpCostTracked: '1/2 MP',
    mpCostArmoredCar: '1/2 MP (1/2 or 1 if BU)',
    tem: '+0',
    hindrance: 'None',
    rallyBonus: 'No',
    notes: '+1 MF road bonus if moving entirely along road hexsides.'
  },
  'Orchard': {
    name: 'Orchard',
    mfCost: '1',
    mpCostTracked: '1',
    mpCostArmoredCar: '3',
    tem: '+0',
    hindrance: '+1 / hex',
    rallyBonus: 'No',
    notes: 'Inherent terrain. +1 Hindrance per hex; negates FFMO.'
  },
  'Grain': {
    name: 'Grain (In-Season)',
    mfCost: '1.5',
    mpCostTracked: '1',
    mpCostArmoredCar: '4',
    tem: '+0',
    hindrance: '+1 / hex',
    rallyBonus: 'No',
    notes: 'In-Season (June-Sept): +1 Hindrance DRM per hex. Negates FFMO.'
  },
  'Brush': {
    name: 'Brush',
    mfCost: '2',
    mpCostTracked: '2',
    mpCostArmoredCar: '4',
    tem: '+0',
    hindrance: '+1 / hex',
    rallyBonus: 'No',
    notes: '+1 Hindrance DRM for every brush hex between firer and target. Negates FFMO.'
  },
  'Hills': {
    name: 'Hills & Crest Lines',
    mfCost: 'x2 COT',
    mpCostTracked: '4 + COT',
    mpCostArmoredCar: '4 + COT',
    tem: '+0 / +1',
    hindrance: 'Obstacle',
    rallyBonus: 'No',
    notes: 'Crossing crestline into higher terrain doubles COT + 4 MP for AFV. Height Advantage grants +1 TEM.'
  }
};
