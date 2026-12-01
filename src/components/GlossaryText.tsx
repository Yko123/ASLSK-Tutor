import React, { useState } from 'react';
import { GLOSSARY_TERMS, GlossaryTerm } from '../data/glossary';

interface GlossaryTextProps {
  text: string;
  className?: string;
}

// Sorted by length descending so longer terms like 'FFNAM' match before 'FF'
const SORTED_KEYS = Object.keys(GLOSSARY_TERMS).sort((a, b) => b.length - a.length);
const REGEX_PATTERN = new RegExp(`\\b(${SORTED_KEYS.join('|')})\\b`, 'g');

export const GlossaryTooltip: React.FC<{ termData: GlossaryTerm; children: React.ReactNode }> = ({
  termData,
  children
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onClick={(e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
      }}
    >
      <span className="underline decoration-dotted decoration-amber-400 font-semibold text-amber-200/95 cursor-help hover:text-amber-300 hover:decoration-amber-300 transition-colors">
        {children}
      </span>

      {isOpen && (
        <span
          className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2 w-72 p-3 bg-neutral-900/98 border border-amber-500/80 rounded-xl shadow-2xl text-left font-sans text-xs text-neutral-100 pointer-events-auto backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
          style={{ minWidth: '240px' }}
        >
          {/* Header */}
          <span className="flex items-center justify-between border-b border-neutral-700/80 pb-1.5 mb-2">
            <span className="font-bold text-amber-400 font-military tracking-wide text-sm">
              {termData.term} — {termData.name}
            </span>
            <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
              {termData.category}
            </span>
          </span>

          {/* Definition */}
          <span className="block text-neutral-200 text-[11px] leading-relaxed mb-2 font-normal">
            {termData.definition}
          </span>

          {/* Citation Tag */}
          <span className="flex items-center justify-between text-[10px] text-neutral-400 font-mono pt-1.5 border-t border-neutral-800">
            <span>Official ASLSK Rule:</span>
            <span className="text-amber-400 font-bold">{termData.citation}</span>
          </span>

          {/* Tooltip triangle tail */}
          <span className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-6 border-x-transparent border-t-6 border-t-amber-500/80" />
        </span>
      )}
    </span>
  );
};

export const GlossaryText: React.FC<GlossaryTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // Split text by regex pattern while capturing matches
  const parts = text.split(REGEX_PATTERN);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        const termData = GLOSSARY_TERMS[part];
        if (termData) {
          return (
            <GlossaryTooltip key={index} termData={termData}>
              {part}
            </GlossaryTooltip>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
};
