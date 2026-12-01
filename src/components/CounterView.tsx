import React from 'react';
import { AnyCounter, MMCCounter, SMCCounter, SWCounter, GunCounter, VehicleCounter, MarkerCounter } from '../types/wargame';

interface CounterViewProps {
  counter: AnyCounter;
  isSelected?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  showBroken?: boolean;
}

export const CounterView: React.FC<CounterViewProps> = ({
  counter,
  isSelected = false,
  size = 'md',
  onClick,
  showBroken = false
}) => {
  const getNationalityBg = (nationality: string) => {
    switch (nationality) {
      case 'German':
        return 'bg-[#435b6f] text-gray-100 border-[#2b3c4b]';
      case 'American':
        return 'bg-[#5e663a] text-amber-50 border-[#3d4323]';
      case 'Russian':
        return 'bg-[#8c4e2d] text-amber-50 border-[#5a2e17]';
      case 'British':
        return 'bg-[#7a6a48] text-amber-50 border-[#4e432b]';
      case 'French':
        return 'bg-[#3b5974] text-gray-100 border-[#23384c]';
      default:
        return 'bg-neutral-700 text-white border-neutral-800';
    }
  };

  const sizeClasses = {
    sm: 'w-10 h-10 text-[9px]',
    md: 'w-14 h-14 text-[11px]',
    lg: 'w-18 h-18 text-[13px]'
  }[size];

  if (counter.kind === 'Marker') {
    const marker = counter as MarkerCounter;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} rounded-sm border shadow-md font-mono font-bold flex flex-col items-center justify-center p-0.5 cursor-pointer select-none transition-transform ${
          marker.type === 'PrepFire'
            ? 'bg-amber-600 text-white border-amber-800'
            : marker.type === 'FirstFire'
            ? 'bg-amber-400 text-neutral-900 border-amber-600'
            : marker.type === 'FinalFire'
            ? 'bg-red-700 text-white border-red-900'
            : marker.type === 'Pin'
            ? 'bg-yellow-300 text-neutral-900 border-yellow-500'
            : marker.type === 'DM'
            ? 'bg-red-600 text-white border-red-800'
            : marker.type === 'CX'
            ? 'bg-neutral-800 text-yellow-400 border-yellow-500'
            : marker.type === 'Melee'
            ? 'bg-red-800 text-amber-300 border-red-950'
            : marker.type === 'ResidualFP'
            ? 'bg-sky-100 text-sky-950 border-sky-400'
            : 'bg-neutral-600 text-white border-neutral-800'
        }`}
      >
        <span className="text-[9px] uppercase tracking-tighter leading-none">
          {marker.type === 'ResidualFP' ? 'Residual' : marker.type}
        </span>
        {marker.value !== undefined && (
          <span className="text-[12px] font-extrabold">{marker.value}</span>
        )}
      </div>
    );
  }

  // Broken side rendering for MMC / SMC
  const isBrokenMMC = counter.kind === 'MMC' && ((counter as MMCCounter).isBroken || showBroken);
  const isBrokenSMC = counter.kind === 'SMC' && ((counter as SMCCounter).isBroken || showBroken);

  if (isBrokenMMC || isBrokenSMC) {
    const morale = isBrokenMMC
      ? (counter as MMCCounter).brokenMorale
      : (counter as SMCCounter).brokenMorale;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} ${getNationalityBg(
          counter.nationality
        )} rounded-sm border-2 shadow-lg relative p-1 flex flex-col justify-between font-mono cursor-pointer select-none ring-2 ring-red-500 ${
          isSelected ? 'scale-105 ring-4 ring-wargame-accent' : ''
        }`}
      >
        <div className="flex justify-between items-start leading-none">
          <span className="text-[8px] bg-red-700 text-white px-0.5 rounded font-bold">BROKEN</span>
          <span className="text-[8px] text-red-200">ASLSK</span>
        </div>
        <div className="flex items-center justify-center my-auto">
          <svg className="w-5 h-5 text-red-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="flex justify-end items-baseline">
          <span className="text-[13px] font-black text-red-100 bg-red-950/80 px-1 rounded">
            {morale}
          </span>
        </div>
      </div>
    );
  }

  // Good Order MMC Counter
  if (counter.kind === 'MMC') {
    const mmc = counter as MMCCounter;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} ${getNationalityBg(
          counter.nationality
        )} rounded-sm border-2 shadow-md relative p-1 flex flex-col justify-between font-mono cursor-pointer select-none transition-all ${
          isSelected ? 'ring-4 ring-wargame-accent scale-105 z-10' : 'hover:brightness-110'
        }`}
      >
        {/* Top Header: Silhouette & Class */}
        <div className="flex justify-between items-center leading-none">
          <div className="flex items-center space-x-0.5">
            {/* Infantry Silhouette dots */}
            <span className="text-[8px] font-sans font-bold">
              {mmc.isHalfSquad ? '👥' : '👥👤'}
            </span>
            {mmc.isAssaultFire && (
              <span className="text-[7px] text-yellow-300 font-bold">A</span>
            )}
          </div>
          <span className="text-[9px] font-bold text-amber-200 bg-black/30 px-0.5 rounded">
            {mmc.classType}
          </span>
        </div>

        {/* Center Name/Designation */}
        <div className="text-[8px] truncate text-center opacity-80 leading-none">
          {mmc.name.split(' ')[0]}
        </div>

        {/* Bottom Stats: FP - Range - Morale */}
        <div className="flex justify-between items-baseline font-bold leading-none tracking-tight">
          <span className={`text-[11px] ${mmc.isAssaultFire ? 'underline decoration-yellow-400' : ''}`}>
            {mmc.smokeExponent !== undefined ? (
              <span>
                {mmc.fp}
                <sup className="text-[8px] text-amber-300">{mmc.smokeExponent}</sup>
              </span>
            ) : (
              mmc.fp
            )}
          </span>
          <span className="text-[10px] opacity-90">{mmc.range}</span>
          <span
            className={`text-[11px] ${
              mmc.isSelfRally
                ? 'border border-amber-300 px-0.5 rounded'
                : mmc.hasUnderlinedMorale
                ? 'underline decoration-amber-300'
                : ''
            }`}
          >
            {mmc.morale}
          </span>
        </div>
      </div>
    );
  }

  // Good Order SMC Leader Counter
  if (counter.kind === 'SMC') {
    const smc = counter as SMCCounter;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} ${getNationalityBg(
          counter.nationality
        )} rounded-sm border-2 shadow-md relative p-1 flex flex-col justify-between font-mono cursor-pointer select-none ${
          isSelected ? 'ring-4 ring-wargame-accent scale-105 z-10' : 'hover:brightness-110'
        }`}
      >
        <div className="flex justify-between items-center leading-none">
          <span className="text-[9px]">🎖️</span>
          <span className="text-[9px] font-bold text-yellow-300">
            {smc.leadershipDRM > 0 ? `+${smc.leadershipDRM}` : smc.leadershipDRM}
          </span>
        </div>
        <div className="text-[8px] text-center font-bold truncate opacity-90">
          {smc.name}
        </div>
        <div className="flex justify-between items-baseline font-bold leading-none">
          <span className="text-[8px] text-neutral-300">SMC</span>
          <span className="text-[12px] bg-black/40 px-1 rounded text-amber-200">
            {smc.morale}
          </span>
        </div>
      </div>
    );
  }

  // Support Weapon (SW)
  if (counter.kind === 'SW') {
    const sw = counter as SWCounter;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} bg-neutral-800 text-amber-100 rounded-sm border-2 border-neutral-600 shadow-md p-1 flex flex-col justify-between font-mono cursor-pointer select-none ${
          isSelected ? 'ring-4 ring-wargame-accent scale-105 z-10' : ''
        }`}
      >
        <div className="flex justify-between items-center leading-none">
          <span className="text-[8px] font-bold text-yellow-400">{sw.swType}</span>
          {sw.rof !== undefined && (
            <span className="text-[8px] border border-yellow-400 px-0.5 rounded font-bold text-yellow-300">
              {sw.rof}
            </span>
          )}
        </div>
        <div className="text-[8px] text-center font-sans font-bold truncate">
          {sw.name}
        </div>
        <div className="flex justify-between items-baseline text-[9px] font-bold">
          <span>{sw.fp}</span>
          <span className="text-[8px] text-neutral-400">R:{sw.range}</span>
          <span className="text-[8px] text-red-400">B{sw.breakdownNum}</span>
        </div>
      </div>
    );
  }

  // Gun Counter
  if (counter.kind === 'Gun') {
    const gun = counter as GunCounter;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} ${getNationalityBg(
          gun.nationality
        )} rounded-sm border-2 shadow-md p-1 flex flex-col justify-between font-mono cursor-pointer select-none ${
          isSelected ? 'ring-4 ring-wargame-accent scale-105 z-10' : ''
        }`}
      >
        <div className="flex justify-between items-center leading-none">
          <span className="text-[8px] font-bold text-amber-300">ART</span>
          <span className="text-[8px] border border-amber-300 px-0.5 rounded font-bold">
            {gun.rof}
          </span>
        </div>
        <div className="text-[9px] font-bold text-center truncate">
          {gun.caliber}
        </div>
        <div className="flex justify-between items-baseline text-[8px] font-bold">
          <span className="text-neutral-300">M{gun.manhandlingNum}</span>
          <span className="text-red-300">B{gun.breakdownNum}</span>
        </div>
      </div>
    );
  }

  // Vehicle / AFV Counter
  if (counter.kind === 'Vehicle') {
    const v = counter as VehicleCounter;
    return (
      <div
        onClick={onClick}
        className={`${sizeClasses} ${getNationalityBg(
          v.nationality
        )} rounded-sm border-2 shadow-md p-1 flex flex-col justify-between font-mono cursor-pointer select-none ${
          v.isWreck ? 'brightness-50 grayscale' : ''
        } ${isSelected ? 'ring-4 ring-wargame-accent scale-105 z-10' : ''}`}
      >
        <div className="flex justify-between items-center leading-none">
          <span className="text-[8px] font-bold">{v.isWreck ? 'WRECK' : v.maCaliber}</span>
          {!v.isWreck && (
            <span className="text-[8px] bg-black/40 px-0.5 rounded text-amber-300 font-bold">
              MP:{v.mpAllowance}
            </span>
          )}
        </div>
        <div className="text-[8px] text-center font-bold truncate opacity-90">
          {v.name.split(' ')[0]}
        </div>
        <div className="flex justify-between items-baseline text-[9px] font-bold leading-none">
          <span className="text-emerald-300">F:{v.afFront}</span>
          <span className="text-amber-300">S:{v.afSideRear}</span>
        </div>
      </div>
    );
  }

  const fallbackName = (counter as any).name || (counter as any).type || 'Counter';
  return (
    <div className={`${sizeClasses} bg-neutral-800 border rounded flex items-center justify-center text-[9px]`}>
      {fallbackName}
    </div>
  );
};
