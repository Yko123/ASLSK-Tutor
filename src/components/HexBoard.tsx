import React, { useState, useRef, useEffect } from 'react';
import { HexState, AnyCounter, UserAction, Phase } from '../types/wargame';
import { CounterView } from './CounterView';
import { calculateLOS, getHexPixelCenter, LOSResult } from '../utils/los';
import {
  Eye,
  Shield,
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Target,
  Flame,
  X,
  Crosshair
} from 'lucide-react';

interface HexBoardProps {
  hexes: Record<string, HexState>;
  selectedHexId: string | null;
  onSelectHex: (hexId: string) => void;
  selectedCounterId: string | null;
  onSelectCounter: (counterId: string) => void;
  onPerformAction: (action: UserAction) => void;
  isLosMode: boolean;
  onToggleLosMode: () => void;
  losFirerHex: string | null;
  losTargetHex: string | null;
  onSetLosFirer: (hexId: string) => void;
  onSetLosTarget: (hexId: string) => void;
  currentPhase?: Phase;
}

export const HexBoard: React.FC<HexBoardProps> = ({
  hexes,
  selectedHexId,
  onSelectHex,
  selectedCounterId,
  onSelectCounter,
  onPerformAction,
  isLosMode,
  onToggleLosMode,
  losFirerHex,
  losTargetHex,
  onSetLosFirer,
  onSetLosTarget,
  currentPhase = 'MPh'
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 40, y: 30 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Interaction Mode: MOVE vs TARGET/FIRE
  const [interactionMode, setInteractionMode] = useState<'MOVE' | 'FIRE'>('MOVE');

  // Synchronize interaction mode with current game phase
  useEffect(() => {
    if (currentPhase === 'PFPh' || currentPhase === 'DFPh' || currentPhase === 'AFPh' || isLosMode) {
      setInteractionMode('FIRE');
    } else {
      setInteractionMode('MOVE');
    }
  }, [currentPhase, isLosMode]);

  // Movement modifiers state
  const [isAssaultMove, setIsAssaultMove] = useState(false);
  const [isDoubleTime, setIsDoubleTime] = useState(false);
  const [isLowCrawl, setIsLowCrawl] = useState(false);
  const [useLeaderBonus, setUseLeaderBonus] = useState(true);

  // Stack selection & movement state
  const [moveEntireStack, setMoveEntireStack] = useState(true);
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  // Hex Geometry constants (Flat-topped regular hexagons for authentic ASL mapboards)
  const hexRadius = 48; // Circumradius (center to vertex)
  const hexWidth = 2 * hexRadius; // 96px total width
  const hexHeight = Math.sqrt(3) * hexRadius; // ~83.14px total height

  // Extract all columns and rows from hexes dataset
  const hexList = Object.entries(hexes);

  // Pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 && (e.target as HTMLElement).tagName === 'svg') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Hex polygon points generator for Flat-Topped regular hexagon (angles 0, 60, 120, 180, 240, 300 deg)
  const getPolygonPoints = (cx: number, cy: number, r: number) => {
    const points = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i);
      points.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
    }
    return points.join(' ');
  };

  // Terrain styling helper
  const getTerrainVisuals = (type: string) => {
    const defaultStroke = '#2c3729';
    switch (type) {
      case 'Stone Building':
        return {
          fill: '#505660',
          stroke: defaultStroke,
          icon: '🏛️',
          label: 'Stone'
        };
      case 'Wood Building':
        return {
          fill: '#684e36',
          stroke: defaultStroke,
          icon: '🏠',
          label: 'Wood'
        };
      case 'Woods':
        return {
          fill: '#294d24',
          stroke: defaultStroke,
          icon: '🌲',
          label: 'Woods'
        };
      case 'Grain':
        return {
          fill: '#5e5a32',
          stroke: defaultStroke,
          icon: '🌾',
          label: 'Grain'
        };
      case 'Brush':
        return {
          fill: '#475437',
          stroke: defaultStroke,
          icon: '🌿',
          label: 'Brush'
        };
      case 'Road':
        return {
          fill: '#474c3e',
          stroke: defaultStroke,
          icon: '═',
          label: 'Road'
        };
      case 'Orchard':
        return {
          fill: '#394d29',
          stroke: defaultStroke,
          icon: '🌳',
          label: 'Orchard'
        };
      case 'Hill':
        return {
          fill: '#6b6348',
          stroke: defaultStroke,
          icon: '▲',
          label: 'Hill'
        };
      case 'Open Ground':
      default:
        return {
          fill: '#5b744b',
          stroke: defaultStroke,
          icon: '',
          label: 'Open'
        };
    }
  };

  // Effective Firer and Target for LOS Calculation
  const activeFirer = losFirerHex || selectedHexId;
  const activeTarget = losTargetHex;

  // Real-time authoritative raycasting LOS calculation
  let losLine = null;
  let losInfo: (LOSResult & { firer: string; target: string }) | null = null;

  if (activeFirer && activeTarget && hexes[activeFirer] && hexes[activeTarget] && activeFirer !== activeTarget) {
    const p1 = getHexPixelCenter(hexes[activeFirer].coordinate.col, hexes[activeFirer].coordinate.row);
    const p2 = getHexPixelCenter(hexes[activeTarget].coordinate.col, hexes[activeTarget].coordinate.row);

    const losResult = calculateLOS(activeFirer, activeTarget, hexes, getHexPixelCenter);
    losInfo = {
      ...losResult,
      firer: activeFirer,
      target: activeTarget
    };

    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;

    // Obstacle indicator at blocking hex
    let obstacleMarker = null;
    if (losResult.isBlocked && losResult.blockedByHexId && hexes[losResult.blockedByHexId]) {
      const blockCoord = hexes[losResult.blockedByHexId].coordinate;
      const bp = getHexPixelCenter(blockCoord.col, blockCoord.row);
      obstacleMarker = (
        <g key="obstacle-marker" transform={`translate(${bp.x}, ${bp.y})`}>
          <circle r="18" fill="rgba(239, 68, 68, 0.4)" stroke="#ef4444" strokeWidth="2.5" />
          <circle r="12" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
          <text y="4" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="black" fontFamily="sans-serif">
            ✕
          </text>
        </g>
      );
    }

    losLine = (
      <g key="los-line-group" className="pointer-events-none">
        {/* Outer dark halo for high contrast on all terrain */}
        <line
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          stroke="#000000"
          strokeWidth="6"
          opacity="0.75"
        />
        {/* Main LOS taut string */}
        <line
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          stroke={losResult.isBlocked ? '#ef4444' : '#10b981'}
          strokeWidth="3.5"
          strokeDasharray={losResult.isBlocked ? '6,4' : undefined}
        />
        {/* Center dot anchors */}
        <circle cx={p1.x} cy={p1.y} r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
        <circle
          cx={p2.x}
          cy={p2.y}
          r="6"
          fill={losResult.isBlocked ? '#ef4444' : '#10b981'}
          stroke="#ffffff"
          strokeWidth="2"
        />

        {/* Blocking obstacle badge */}
        {obstacleMarker}

        {/* Floating status tag along line */}
        <g transform={`translate(${midX}, ${midY})`}>
          <rect
            x={losResult.isBlocked ? -80 : -70}
            y="-13"
            width={losResult.isBlocked ? 160 : 140}
            height="26"
            rx="5"
            fill={losResult.isBlocked ? '#450a0a' : '#064e3b'}
            stroke={losResult.isBlocked ? '#ef4444' : '#10b981'}
            strokeWidth="1.5"
            className="drop-shadow-lg"
          />
          <text
            y="4"
            textAnchor="middle"
            fill={losResult.isBlocked ? '#fca5a5' : '#a7f3d0'}
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {losResult.isBlocked
              ? `⛔ BLOCKED (${losResult.blockedByTerrain || 'Obstacle'})`
              : `✓ CLEAR (R:${losResult.range} TEM:+${losResult.targetTEM})`}
          </text>
        </g>
      </g>
    );
  }

  // Handle Hex Click
  const handleHexClick = (hexId: string) => {
    // If LOS mode is explicitly active
    if (isLosMode) {
      if (!losFirerHex) {
        onSetLosFirer(hexId);
      } else if (!losTargetHex) {
        onSetLosTarget(hexId);
      } else {
        onSetLosFirer(hexId);
        onSetLosTarget('');
      }
      return;
    }

    // If an armed unit is currently selected and clicking a DIFFERENT hex
    if (selectedHexId && selectedHexId !== hexId) {
      const sourceHex = hexes[selectedHexId];
      const targetHexState = hexes[hexId];

      // If in Target/Fire mode: set as fire target!
      // In MOVE mode, even if target hex has enemy counters (e.g. Advance into CC hex), perform move/advance!
      if (interactionMode === 'FIRE') {
        onSetLosFirer(selectedHexId);
        onSetLosTarget(hexId);
        return;
      }

      // If in MOVE mode and clicking an adjacent or valid movement destination
      if (interactionMode === 'MOVE' && sourceHex && sourceHex.counters.length > 0) {
        let movingUnitIds: string[] = [];
        if (moveEntireStack || (selectedUnitIds.length > 0 && selectedUnitIds.length === sourceHex.counters.length)) {
          movingUnitIds = sourceHex.counters.map((c) => c.id);
        } else if (selectedUnitIds.length > 0) {
          movingUnitIds = selectedUnitIds;
        } else if (selectedCounterId) {
          movingUnitIds = [selectedCounterId];
        } else {
          movingUnitIds = [sourceHex.counters[sourceHex.counters.length - 1].id];
        }

        const primaryUnitId =
          selectedCounterId && movingUnitIds.includes(selectedCounterId)
            ? selectedCounterId
            : movingUnitIds[0];

        onPerformAction({
          type: 'MOVE',
          unitId: primaryUnitId,
          unitIds: movingUnitIds,
          moveEntireStack: moveEntireStack,
          fromHex: selectedHexId,
          toHex: hexId,
          declaredAssaultMove: isAssaultMove,
          declaredDoubleTime: isDoubleTime,
          declaredLowCrawl: isLowCrawl,
          useLeaderBonus: useLeaderBonus
        });
      }
    }

    // Default select hex
    onSelectHex(hexId);
    const targetHexData = hexes[hexId];
    if (targetHexData && targetHexData.counters.length > 0) {
      const topCounter = targetHexData.counters[targetHexData.counters.length - 1];
      onSelectCounter(topCounter.id);
      setSelectedUnitIds([topCounter.id]);
    } else {
      setSelectedUnitIds([]);
    }
  };

  // Dedicated fire handler
  const handleFireAtTarget = (targetHexId: string) => {
    if (!selectedHexId || !hexes[selectedHexId]) return;
    const firerCounters = hexes[selectedHexId].counters;
    if (firerCounters.length === 0) return;
    const firerUnitId = selectedCounterId || firerCounters[0].id;

    onPerformAction({
      type: 'FIRE',
      unitId: firerUnitId,
      fromHex: selectedHexId,
      targetHex: targetHexId,
      attackType: 'IFT'
    });
  };

  return (
    <div className="relative w-full h-[620px] bg-[#101418] rounded-xl border border-wargame-border overflow-hidden shadow-2xl flex flex-col">
      {/* Top Map Toolbar */}
      <div className="bg-[#181d23] border-b border-wargame-border px-4 py-2.5 flex flex-wrap items-center justify-between z-10 text-xs">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 font-military tracking-wider text-amber-400 font-bold text-sm">
            <Compass className="w-4 h-4 text-amber-500" />
            <span>ASLSK TACTICAL MAPBOARD</span>
          </div>
          <span className="text-neutral-500">|</span>
          <span className="text-neutral-400 font-mono">
            Hexes: {hexList.length} | Scale: 40m/hex
          </span>
        </div>

        {/* Action & Mode Controls */}
        <div className="flex items-center space-x-2">
          {/* Action Mode Toggle (Move vs Target/Fire) */}
          <div className="flex items-center bg-neutral-900 p-0.5 rounded-lg border border-neutral-700">
            <button
              onClick={() => setInteractionMode('MOVE')}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                interactionMode === 'MOVE'
                  ? 'bg-amber-600 text-black shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Clicking another hex moves selected units"
            >
              <span>🚶 Move</span>
            </button>
            <button
              onClick={() => setInteractionMode('FIRE')}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                interactionMode === 'FIRE'
                  ? 'bg-red-600 text-white shadow'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Clicking any hex targets it for Line of Sight & Fire"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Target & Fire</span>
            </button>
          </div>

          {/* LOS Mode Toggle */}
          <button
            onClick={onToggleLosMode}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded font-medium border transition-colors ${
              isLosMode
                ? 'bg-amber-600 text-black border-amber-400 font-bold shadow'
                : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:bg-neutral-700'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isLosMode ? 'LOS Tool: Active' : 'Check LOS'}</span>
          </button>

          {/* Movement Stance Controls (Only relevant in Move mode) */}
          <div className="flex items-center space-x-1 bg-neutral-900/90 p-1 rounded border border-neutral-700">
            <button
              onClick={() => setIsAssaultMove(!isAssaultMove)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                isAssaultMove
                  ? 'bg-emerald-600 text-white'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
              title="Assault Movement: Move 1 hex, avoids -1 FFNAM DRM [ASLSK#3 §3.3.1]"
            >
              Assault Move
            </button>

            <button
              onClick={() => setIsDoubleTime(!isDoubleTime)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                isDoubleTime
                  ? 'bg-amber-600 text-white'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
              title="Double Time: +2 MF, places CX counter [ASLSK#3 §3.3.1]"
            >
              Double Time (CX)
            </button>

            <button
              onClick={() => setIsLowCrawl(!isLowCrawl)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                isLowCrawl
                  ? 'bg-purple-600 text-white'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
              title="Low Crawl: 1 hex in Rout Phase, immune to Interdiction [ASLSK#3 §3.6]"
            >
              Low Crawl
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center space-x-1 bg-neutral-900 p-0.5 rounded border border-neutral-700">
            <button
              onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
              className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
              className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setZoom(1);
                setPan({ x: 40, y: 30 });
              }}
              className="p-1 hover:bg-neutral-800 rounded text-neutral-300"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main SVG Hex Canvas */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="flex-1 cursor-grab active:cursor-grabbing overflow-hidden relative hex-pattern select-none"
      >
        <svg width="100%" height="100%" className="w-full h-full">
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Draw Hexes */}
            {hexList.map(([hexId, hexState]) => {
              const { col, row } = hexState.coordinate;
              const { x, y } = getHexPixelCenter(col, row);
              const terrainVis = getTerrainVisuals(hexState.terrain.type);
              const isSelected = selectedHexId === hexId;
              const isFirer = activeFirer === hexId;
              const isTarget = activeTarget === hexId;

              return (
                <g key={hexId} className="cursor-pointer" onClick={() => handleHexClick(hexId)}>
                  {/* Hexagon Shape */}
                  <polygon
                    points={getPolygonPoints(x, y, hexRadius)}
                    fill={terrainVis.fill}
                    stroke={
                      isTarget
                        ? '#ef4444'
                        : isFirer
                        ? '#3b82f6'
                        : isSelected
                        ? '#e69500'
                        : terrainVis.stroke
                    }
                    strokeWidth={isSelected || isFirer || isTarget ? '3.5' : '1.5'}
                    className="transition-colors hover:brightness-125"
                  />

                  {/* Terrain Feature Artwork / Decal */}
                  {hexState.terrain.type === 'Stone Building' && (
                    <rect
                      x={x - 20}
                      y={y - 18}
                      width={40}
                      height={36}
                      fill="#3a3f47"
                      stroke="#8f949c"
                      strokeWidth="1.5"
                      rx="2"
                    />
                  )}
                  {hexState.terrain.type === 'Wood Building' && (
                    <rect
                      x={x - 18}
                      y={y - 16}
                      width={36}
                      height={32}
                      fill="#4a3625"
                      stroke="#a37c56"
                      strokeWidth="1.5"
                      rx="2"
                    />
                  )}
                  {hexState.terrain.type === 'Woods' && (
                    <g opacity="0.85">
                      <circle cx={x - 12} cy={y - 10} r="12" fill="#1b3817" />
                      <circle cx={x + 12} cy={y - 8} r="13" fill="#1e401a" />
                      <circle cx={x} cy={y + 10} r="14" fill="#163013" />
                    </g>
                  )}
                  {hexState.terrain.type === 'Grain' && (
                    <g stroke="#b8a649" strokeWidth="1.5" opacity="0.6">
                      <line x1={x - 20} y1={y - 12} x2={x + 20} y2={y - 12} />
                      <line x1={x - 22} y1={y} x2={x + 22} y2={y} />
                      <line x1={x - 20} y1={y + 12} x2={x + 20} y2={y + 12} />
                    </g>
                  )}

                  {/* Center Dot for LOS (Mandatory ASL Rule 1.1 & 3.2.1) */}
                  <circle
                    cx={x}
                    cy={y}
                    r="2.5"
                    fill="#ffffff"
                    stroke="#1a1e23"
                    strokeWidth="0.8"
                  />

                  {/* Hex Coordinate Label */}
                  <text
                    x={x}
                    y={y - hexHeight / 2 + 13}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                    className="select-none pointer-events-none drop-shadow"
                  >
                    {hexId}
                  </text>

                  {/* Terrain Label */}
                  <text
                    x={x}
                    y={y + hexHeight / 2 - 8}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="8.5"
                    fontFamily="sans-serif"
                    className="select-none pointer-events-none opacity-80"
                  >
                    {terrainVis.label}
                  </text>
                </g>
              );
            })}

            {/* Line of Sight Raycast Overlay */}
            {losLine}

            {/* Unit Counter Renderings overlaid on Hexes */}
            {hexList.map(([hexId, hexState]) => {
              if (hexState.counters.length === 0) return null;
              const { col, row } = hexState.coordinate;
              const { x, y } = getHexPixelCenter(col, row);

              return (
                <g key={`counters-${hexId}`} transform={`translate(${x - 28}, ${y - 28})`}>
                  {hexState.counters.slice(0, 3).map((counter, idx) => {
                    const isSelected = selectedCounterId === counter.id;
                    const offset = idx * 4;
                    return (
                      <foreignObject
                        key={counter.id}
                        x={offset}
                        y={-offset}
                        width="56"
                        height="56"
                        className="overflow-visible"
                      >
                        <CounterView
                          counter={counter}
                          isSelected={isSelected}
                          size="md"
                          onClick={() => {
                            onSelectHex(hexId);
                            onSelectCounter(counter.id);
                          }}
                        />
                      </foreignObject>
                    );
                  })}
                  {hexState.counters.length > 1 && (() => {
                    const hasBothSides =
                      hexState.counters.some((c) => (c as any).nationality === 'German') &&
                      hexState.counters.some((c) => (c as any).nationality === 'American' || (c as any).nationality === 'Russian');

                    return (
                      <foreignObject
                        x="24"
                        y="-12"
                        width="54"
                        height="20"
                        className="overflow-visible pointer-events-none"
                      >
                        {hasBothSides ? (
                          <div className="bg-red-700 text-amber-200 font-mono font-black text-[8px] px-1.5 py-0.5 rounded-full shadow-lg border border-red-400 flex items-center space-x-0.5 animate-pulse">
                            <span>⚔️ MELEE</span>
                            <span className="bg-black text-amber-400 px-1 rounded-full text-[8px]">
                              {hexState.counters.length}
                            </span>
                          </div>
                        ) : (
                          <div className="bg-amber-500 text-black font-mono font-black text-[9px] px-1.5 py-0.2 rounded-full shadow-lg border border-black flex items-center space-x-0.5">
                            <span>STACK</span>
                            <span className="bg-black text-amber-400 px-1 rounded-full text-[8px]">
                              {hexState.counters.length}
                            </span>
                          </div>
                        )}
                      </foreignObject>
                    );
                  })()}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Floating LOS Feedback HUD */}
        {losInfo && (
          <div className="absolute bottom-4 left-4 bg-neutral-900/95 border border-neutral-700 p-3 rounded-lg shadow-2xl text-xs max-w-sm backdrop-blur-md z-20">
            <div className="flex items-center space-x-2 font-bold mb-1">
              <Eye className="w-4 h-4 text-amber-400" />
              <span className="text-amber-400">Line of Sight Analysis [ASLSK#3 §3.2.1]</span>
            </div>
            <p className="text-neutral-300">
              Tracing from <span className="text-blue-400 font-mono font-bold">{losInfo.firer}</span> to{' '}
              <span className="text-red-400 font-mono font-bold">{losInfo.target}</span>:
            </p>
            <div className="mt-2 bg-neutral-800/90 p-2.5 rounded border border-neutral-700 flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 text-[10px]">LOS STATUS:</span>
                {losInfo.isBlocked ? (
                  <span className="bg-red-950 text-red-300 border border-red-700 px-2 py-0.5 rounded font-bold text-[11px] flex items-center space-x-1">
                    <span>⛔ BLOCKED</span>
                  </span>
                ) : (
                  <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded font-bold text-[11px] flex items-center space-x-1">
                    <span>✓ CLEAR LOS</span>
                  </span>
                )}
              </div>
              {losInfo.isBlocked && (
                <div className="text-[11px] text-red-300 bg-red-950/60 p-1.5 rounded border border-red-900/80">
                  <strong>Obstacle:</strong> {losInfo.blockingReason}
                </div>
              )}
              <div className="flex justify-between text-[11px] text-neutral-300 pt-1 border-t border-neutral-700">
                <span>
                  Range: <strong>{losInfo.range} hexes</strong>
                </span>
                <span>
                  Target: <strong>{losInfo.targetTerrain} (+{losInfo.targetTEM} TEM)</strong>
                </span>
              </div>
              {losInfo.hindranceDRM > 0 && (
                <div className="text-[10px] text-amber-400">
                  Hindrance DRM: +{losInfo.hindranceDRM}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Hex Inspector & Stack Selection Bar (Bottom) */}
      {selectedHexId && hexes[selectedHexId] && (
        <div className="bg-[#181d23] border-t border-wargame-border px-4 py-2 flex flex-col gap-2 text-xs">
          {/* Top Line: Hex Info & Action Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="font-mono text-base font-black text-amber-400">
                  HEX {selectedHexId}
                </span>
                <span className="bg-neutral-800 px-2 py-0.5 rounded text-neutral-300 font-medium">
                  {hexes[selectedHexId].terrain.type}
                </span>
              </div>
              <div className="flex items-center space-x-3 text-neutral-400">
                <span>
                  TEM: <strong className="text-neutral-200">+{hexes[selectedHexId].terrain.tem}</strong>
                </span>
                <span>
                  Infantry MF: <strong className="text-neutral-200">{hexes[selectedHexId].terrain.mfCost}</strong>
                </span>
                <span>
                  Tracked MP: <strong className="text-neutral-200">{hexes[selectedHexId].terrain.mpCostTracked}</strong>
                </span>
              </div>
            </div>

            {/* Dynamic Target & Fire Controls in Inspector */}
            {activeTarget && activeTarget !== selectedHexId && (
              <div className="flex items-center space-x-2 bg-neutral-900/90 px-3 py-1 rounded-lg border border-neutral-700">
                <Target className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold text-neutral-300">
                  Target: <span className="text-amber-400 font-mono">{activeTarget}</span>
                </span>
                {losInfo?.isBlocked ? (
                  <span className="bg-red-950 text-red-300 border border-red-700 px-2 py-0.5 rounded text-[10px] font-bold">
                    ⛔ BLOCKED
                  </span>
                ) : (
                  <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">
                    ✓ CLEAR (+{losInfo?.targetTEM} TEM)
                  </span>
                )}
                <button
                  onClick={() => handleFireAtTarget(activeTarget)}
                  className="bg-red-600 hover:bg-red-500 text-white font-bold px-2.5 py-0.5 rounded flex items-center space-x-1 font-military tracking-wide transition-colors"
                >
                  <Flame className="w-3 h-3" />
                  <span>FIRE</span>
                </button>
                <button
                  onClick={() => onSetLosTarget('')}
                  className="p-1 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded"
                  title="Clear target"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Stack Movement Mode Controls */}
            {hexes[selectedHexId].counters.length > 1 && (
              <div className="flex items-center space-x-2 bg-neutral-900/90 px-2.5 py-1 rounded-lg border border-neutral-700">
                <span className="text-neutral-400 text-[11px] font-bold">STACK MOVEMENT:</span>
                <button
                  onClick={() => setMoveEntireStack(!moveEntireStack)}
                  className={`px-2.5 py-0.5 rounded text-[11px] font-bold font-mono transition-colors ${
                    moveEntireStack
                      ? 'bg-amber-600 text-black shadow'
                      : 'bg-neutral-800 text-neutral-300 hover:text-white'
                  }`}
                  title="When enabled, moving to another hex moves all units in this stack together [ASLSK#3 §3.3.1]"
                >
                  {moveEntireStack ? '✓ Move Entire Stack Together' : 'Move Selected Unit Only'}
                </button>
              </div>
            )}
          </div>

          {/* Unit Stack Selection Menu */}
          {hexes[selectedHexId].counters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-neutral-800/80">
              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
                UNITS IN HEX ({hexes[selectedHexId].counters.length}):
              </span>

              <div className="flex flex-wrap gap-2">
                {hexes[selectedHexId].counters.map((c, idx) => {
                  const isTop = idx === hexes[selectedHexId].counters.length - 1;
                  const isPrimary = selectedCounterId === c.id;
                  const isChecked =
                    selectedUnitIds.includes(c.id) ||
                    (moveEntireStack && hexes[selectedHexId].counters.length > 1);

                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        onSelectCounter(c.id);
                        if (!selectedUnitIds.includes(c.id)) {
                          setSelectedUnitIds([...selectedUnitIds, c.id]);
                        }
                      }}
                      className={`flex items-center space-x-2 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                        isPrimary
                          ? 'bg-neutral-800 border-amber-500 shadow-md ring-1 ring-amber-500'
                          : isChecked
                          ? 'bg-neutral-900/90 border-neutral-600 text-neutral-300'
                          : 'bg-neutral-950/60 border-neutral-800 text-neutral-400 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          e.stopPropagation();
                          if (e.target.checked) {
                            setSelectedUnitIds([...selectedUnitIds, c.id]);
                          } else {
                            setSelectedUnitIds(selectedUnitIds.filter((id) => id !== c.id));
                            if (moveEntireStack) setMoveEntireStack(false);
                          }
                        }}
                        className="rounded accent-amber-500 cursor-pointer"
                        title="Include in movement"
                      />

                      <CounterView counter={c} size="sm" isSelected={isPrimary} />

                      <div className="flex flex-col text-left">
                        <div className="flex items-center space-x-1">
                          <span className="font-bold text-white text-[11px] truncate max-w-[130px]">
                            {(c as any).name || (c as any).type}
                          </span>
                          {isTop && (
                            <span className="text-[9px] bg-neutral-700 text-amber-300 px-1 rounded font-mono">
                              TOP
                            </span>
                          )}
                          {isPrimary && (
                            <span className="text-[9px] bg-amber-600 text-black px-1 rounded font-bold font-mono">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-neutral-400 font-mono">
                          {c.kind === 'MMC'
                            ? `FP ${(c as any).fp} · R ${(c as any).range} · M ${(c as any).morale}`
                            : c.kind === 'SMC'
                            ? `Morale ${(c as any).morale} · Ldr ${(c as any).leadershipDRM > 0 ? `+${(c as any).leadershipDRM}` : (c as any).leadershipDRM}`
                            : c.kind === 'Vehicle'
                            ? `AF F:${(c as any).afFront}/S:${(c as any).afSideRear} · MP ${(c as any).mpAllowance}`
                            : c.kind}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
