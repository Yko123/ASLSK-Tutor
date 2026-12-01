import { HexState } from '../types/wargame';

export interface LOSResult {
  isClear: boolean;
  isBlocked: boolean;
  blockedByHexId?: string;
  blockedByTerrain?: string;
  blockingReason?: string;
  range: number;
  hindranceDRM: number;
  hinderingHexIds: string[];
  interveningHexIds: string[];
  targetTEM: number;
  targetTerrain: string;
}

// Flat-topped hex geometry constants matching HexBoard.tsx exactly
export const HEX_RADIUS = 48; // Circumradius (center to vertex)
export const HEX_WIDTH = 2 * HEX_RADIUS; // 96px total width
export const HEX_HEIGHT = Math.sqrt(3) * HEX_RADIUS; // ~83.14px total height
export const COL_SPACING = 1.5 * HEX_RADIUS; // 72px center-to-center horizontal
export const ROW_SPACING = HEX_HEIGHT; // ~83.14px center-to-center vertical

// Helper to calculate pixel center of hex coordinate with seamless ASL stagger
export function getHexPixelCenter(colStr: string, rowNum: number): { x: number; y: number } {
  const colIdx = colStr.charCodeAt(0) - 65;
  const isOddCol = colIdx % 2 !== 0;
  const x = colIdx * COL_SPACING + HEX_RADIUS + 24;
  const y = (rowNum - 1) * ROW_SPACING + (isOddCol ? HEX_HEIGHT / 2 : 0) + HEX_HEIGHT / 2 + 24;
  return { x, y };
}

// Distance from point to line segment
function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { dist: number; t: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) {
    const d = Math.hypot(px - x1, py - y1);
    return { dist: d, t: 0 };
  }

  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const nearX = x1 + t * dx;
  const nearY = y1 + t * dy;
  const dist = Math.hypot(px - nearX, py - nearY);

  return { dist, t };
}

// Calculate range in hexes between two ASL axial hex coordinates
export function calculateHexRange(col1: string, row1: number, col2: string, row2: number): number {
  const c1 = col1.charCodeAt(0) - 65;
  const c2 = col2.charCodeAt(0) - 65;

  // Convert offset coordinates (odd-r flat-topped) to axial coordinates
  const q1 = c1;
  const r1 = row1 - (c1 - (c1 & 1)) / 2;

  const q2 = c2;
  const r2 = row2 - (c2 - (c2 & 1)) / 2;

  const s1 = -q1 - r1;
  const s2 = -q2 - r2;

  return Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(s1 - s2));
}

export function calculateLOS(
  firerHexId: string,
  targetHexId: string,
  hexes: Record<string, HexState>,
  customGetHexPixelCenter?: (col: string, row: number) => { x: number; y: number }
): LOSResult {
  const firer = hexes[firerHexId];
  const target = hexes[targetHexId];

  if (!firer || !target) {
    return {
      isClear: false,
      isBlocked: true,
      blockingReason: 'Invalid hex identifier',
      range: 0,
      hindranceDRM: 0,
      hinderingHexIds: [],
      interveningHexIds: [],
      targetTEM: 0,
      targetTerrain: 'Open Ground'
    };
  }

  const range = calculateHexRange(
    firer.coordinate.col,
    firer.coordinate.row,
    target.coordinate.col,
    target.coordinate.row
  );

  const targetTEM = target.terrain.tem;
  const targetTerrain = target.terrain.type;

  // Range 1 is adjacent: per ASLSK #3 §3.2.1, adjacent hexes always have clear LOS
  if (range <= 1) {
    return {
      isClear: true,
      isBlocked: false,
      range,
      hindranceDRM: 0,
      hinderingHexIds: [],
      interveningHexIds: [],
      targetTEM,
      targetTerrain
    };
  }

  const pixelCenterFn = customGetHexPixelCenter || getHexPixelCenter;
  const p1 = pixelCenterFn(firer.coordinate.col, firer.coordinate.row);
  const p2 = pixelCenterFn(target.coordinate.col, target.coordinate.row);

  const interveningHexIds: string[] = [];
  const hinderingHexIds: string[] = [];
  let hindranceDRM = 0;
  let blockedByHexId: string | undefined = undefined;
  let blockedByTerrain: string | undefined = undefined;
  let blockingReason: string | undefined = undefined;

  // Check all potential intervening hexes
  // For flat-topped hexagon with R=48, inradius is approx 41.57px.
  // An intervening hex is traversed if the center dot thread passes within 38px of hex center
  // and projection t is strictly between firer and target.
  const thresholdDist = 38;

  Object.entries(hexes).forEach(([hexId, hexState]) => {
    if (hexId === firerHexId || hexId === targetHexId) return;

    const hc = pixelCenterFn(hexState.coordinate.col, hexState.coordinate.row);
    const { dist, t } = distanceToSegment(hc.x, hc.y, p1.x, p1.y, p2.x, p2.y);

    if (t > 0.05 && t < 0.95 && dist <= thresholdDist) {
      interveningHexIds.push(hexId);

      // Check obstacle (Woods, Stone Building, Wood Building)
      if (hexState.terrain.isObstacle) {
        if (!blockedByHexId) {
          blockedByHexId = hexId;
          blockedByTerrain = hexState.terrain.type;
          blockingReason = `LOS is blocked by ${hexState.terrain.type} in Hex ${hexId} [ASLSK#3 §3.2.1]`;
        }
      }

      // Check hindrance (Grain, Brush, Orchard, Smoke)
      if (hexState.terrain.hindrance > 0) {
        hindranceDRM += hexState.terrain.hindrance;
        hinderingHexIds.push(hexId);
      }
    }
  });

  if (hindranceDRM >= 6 && !blockedByHexId) {
    blockedByHexId = hinderingHexIds[0];
    blockedByTerrain = 'Cumulative Hindrances';
    blockingReason = `Cumulative terrain hindrances (+${hindranceDRM} DRM) block LOS completely [ASLSK#3 §3.2.1]`;
  }

  const isBlocked = !!blockedByHexId;

  return {
    isClear: !isBlocked,
    isBlocked,
    blockedByHexId,
    blockedByTerrain,
    blockingReason,
    range,
    hindranceDRM,
    hinderingHexIds,
    interveningHexIds,
    targetTEM,
    targetTerrain
  };
}
