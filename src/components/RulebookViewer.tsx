import React, { useState } from 'react';
import { RULEBOOK_SECTIONS, RULE_BLEED_DATABASE } from '../data/rulebook';
import { BookOpen, Search, AlertOctagon, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

export const RulebookViewer: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('3.3.1');
  const [activeTab, setActiveTab] = useState<'SECTIONS' | 'RULE_BLEED' | 'QA'>('SECTIONS');

  // Interactive QA tutor state
  const [question, setQuestion] = useState('');
  const [tutorAnswer, setTutorAnswer] = useState<{ answer: string; citation: string; ruleBleed?: string } | null>(null);

  // Filter sections by search
  const filteredSections = RULEBOOK_SECTIONS.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.keyMechanics.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeSection = RULEBOOK_SECTIONS.find((s) => s.id === selectedSectionId) || RULEBOOK_SECTIONS[0];

  // Grounded QA evaluation against ASLSK #3
  const handleAskTutor = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.toLowerCase();

    // Check for rule bleed first
    for (const rb of RULE_BLEED_DATABASE) {
      if (q.includes(rb.forbiddenTerm) || rb.alias.some((a) => q.includes(a))) {
        setTutorAnswer({
          answer: `⚠️ RULE BLEED DETECTED: ${rb.aslskRuling} Many players familiar with full ASL or other wargames confuse this: ${rb.aslRule}`,
          citation: 'ASLSK #3 Rule Bleed Guard',
          ruleBleed: 'Excluded from ASLSK'
        });
        return;
      }
    }

    if (q.includes('assault move') || q.includes('ffnam')) {
      setTutorAnswer({
        answer: 'Assault Movement allows an infantry unit moving only 1 hex (and not using all MF) to avoid the -1 First Fire Non-Assault Movement (FFNAM) DRM. If entering Open Ground, only the -1 FFMO modifier applies instead of the lethal -2 DRM total.',
        citation: 'ASLSK #3 §3.3.1 & §3.3.3'
      });
    } else if (q.includes('leader') || q.includes('bonus mf')) {
      setTutorAnswer({
        answer: 'Any MMC that begins and ends its Movement Phase stacked with an unbroken leader receives a +2 MF bonus (6 MF total, or 8 MF if Double Time is declared), provided they move together as a stack throughout.',
        citation: 'ASLSK #3 §3.3.1'
      });
    } else if (q.includes('rout') || q.includes('interdiction') || q.includes('low crawl')) {
      setTutorAnswer({
        answer: 'Broken units under Desperation Morale (DM) must rout towards the nearest woods or building within 6 MF. Entering Open Ground in LOS and normal range without Low Crawl triggers an immediate NMC (Interdiction). Low Crawl allows 1 hex move using all 6 MF, completely immune to Interdiction.',
        citation: 'ASLSK #3 §3.6'
      });
    } else if (q.includes('cower') || q.includes('doubles')) {
      setTutorAnswer({
        answer: 'If non-leader directed units roll doubles on an IFT attack roll, they cower: the attack drops one column to the left, and the units are marked with Prep Fire or Final Fire counters.',
        citation: 'ASLSK #3 §3.2.2'
      });
    } else if (q.includes('rate of fire') || q.includes('rof')) {
      setTutorAnswer({
        answer: 'Each Gun or Support Weapon counter displays a boxed ROF number. If the colored die on the To Hit / IFT roll is less than or equal to that ROF number, the weapon maintains ROF and may fire again immediately!',
        citation: 'ASLSK #3 §1.2.4.1 & §6.10'
      });
    } else if (q.includes('armor factor') || q.includes('to kill') || q.includes('hull') || q.includes('turret')) {
      setTutorAnswer({
        answer: 'On AFV To Hit rolls, if colored die < white die, it is a Turret Hit; if colored die >= white die, it is a Hull Hit. Final TK# = Ammo Base TK# minus Target Armor Factor (Front or Side/Rear). DR < TK# eliminates the AFV (wreck).',
        citation: 'ASLSK #3 §7.0, §7.1 & §7.9'
      });
    } else {
      setTutorAnswer({
        answer: `In the ASLSK #3 ruleset, all operations proceed strictly through the sequence: Rally (3.1), Prep Fire (3.2), Movement (3.3), Defensive Fire (3.4), Advancing Fire (3.5), Rout (3.6), Advance (3.7), and Close Combat (3.8). Check the specific rulebook sections for exact modifier tables.`,
        citation: 'ASLSK #3 §3.0'
      });
    }
  };

  return (
    <div className="bg-[#1b2027] border border-wargame-border rounded-xl overflow-hidden shadow-2xl flex flex-col h-[600px]">
      {/* Top Header & Tabs */}
      <div className="bg-[#14181d] border-b border-wargame-border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-amber-400 font-military tracking-wide font-bold text-sm">
          <BookOpen className="w-4 h-4 text-amber-500" />
          <span>ASLSK #3 AUTHORITATIVE RULEBOOK EXPLORER</span>
        </div>

        <div className="flex space-x-1 bg-neutral-900 p-1 rounded-lg border border-neutral-700 text-xs">
          <button
            onClick={() => setActiveTab('SECTIONS')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'SECTIONS'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Rule Index
          </button>
          <button
            onClick={() => setActiveTab('RULE_BLEED')}
            className={`flex items-center space-x-1 px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'RULE_BLEED'
                ? 'bg-red-800 text-white font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>Rule Bleed Guard</span>
          </button>
          <button
            onClick={() => setActiveTab('QA')}
            className={`flex items-center space-x-1 px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'QA'
                ? 'bg-amber-600 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Ask Rule Tutor</span>
          </button>
        </div>
      </div>

      {/* TAB 1: RULE SECTIONS BROWSER */}
      {activeTab === 'SECTIONS' && (
        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar: List of Rules */}
          <div className="w-72 bg-neutral-900/90 border-r border-neutral-800 p-3 flex flex-col overflow-y-auto">
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search rule or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg pl-8 pr-2 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              {filteredSections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between ${
                    selectedSectionId === sec.id
                      ? 'bg-amber-600 text-black font-bold'
                      : 'text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <div className="truncate">
                    <span className="font-mono text-[11px] block opacity-80">
                      {sec.aslskCitation}
                    </span>
                    <span className="truncate">{sec.title}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Main Pane: Detailed Section Text */}
          <div className="flex-1 p-5 overflow-y-auto bg-neutral-950/60 text-xs space-y-4">
            <div className="border-b border-neutral-800 pb-3">
              <div className="flex items-center space-x-2 text-amber-500 font-mono text-[11px] font-bold">
                <span>{activeSection.aslskCitation}</span>
                <span>•</span>
                <span className="uppercase text-neutral-400">{activeSection.category}</span>
              </div>
              <h2 className="text-lg font-bold text-white font-military tracking-wide mt-1">
                {activeSection.title}
              </h2>
              <p className="text-neutral-400 text-xs mt-1">{activeSection.summary}</p>
            </div>

            {/* Key Mechanics Checklist */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
              <h3 className="text-amber-400 font-bold mb-2 flex items-center space-x-1.5 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>CORE MECHANICS & EXACT CONSTRAINTS</span>
              </h3>
              <ul className="space-y-1.5 text-neutral-200">
                {activeSection.keyMechanics.map((mech, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{mech}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rule Bleed Warnings (if any) */}
            {activeSection.ruleBleedWarnings && (
              <div className="bg-red-950/40 border border-red-800/80 rounded-xl p-4 text-red-200">
                <h4 className="font-bold flex items-center space-x-2 text-red-400 mb-1">
                  <AlertOctagon className="w-4 h-4" />
                  <span>PREVENT RULE BLEED: Excluded from ASLSK</span>
                </h4>
                {activeSection.ruleBleedWarnings.map((warn, idx) => (
                  <p key={idx} className="text-xs text-red-300">
                    {warn}
                  </p>
                ))}
              </div>
            )}

            {/* Full ASLSK #3 Verbatim Text */}
            <div className="bg-neutral-900/60 p-4 rounded-xl border border-neutral-800/80">
              <span className="text-[10px] text-neutral-400 uppercase font-mono block mb-2 font-bold">
                OFFICIAL RULE TEXT EXCERPT:
              </span>
              <p className="text-neutral-300 leading-relaxed font-sans">{activeSection.fullText}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RULE BLEED GUARD */}
      {activeTab === 'RULE_BLEED' && (
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="bg-neutral-900 border border-red-500/40 rounded-xl p-4">
            <h3 className="text-red-400 font-military font-bold text-base flex items-center space-x-2 mb-2">
              <AlertOctagon className="w-5 h-5 text-red-500" />
              <span>THE ASLSK "RULE BLEED" GUARDIAN</span>
            </h3>
            <p className="text-neutral-300 leading-relaxed">
              Standard Large Language Models frequently draw mechanics from the complex, full Advanced Squad Leader (ASL) rulebook rather than sticking to the streamlined Advanced Squad Leader Starter Kit (ASLSK). This tutor enforces strict contextual grounding to prevent illegal plays and incorrect calculations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RULE_BLEED_DATABASE.map((item, idx) => (
              <div
                key={idx}
                className="bg-neutral-900/90 border border-neutral-800 p-4 rounded-xl space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-red-400 uppercase font-military tracking-wide">
                    {item.forbiddenTerm}
                  </span>
                  <span className="text-[10px] bg-red-950 text-red-300 px-2 py-0.5 rounded font-mono border border-red-800">
                    EXCLUDED
                  </span>
                </div>
                {item.aslRule && (
                  <div className="text-neutral-400 text-[11px]">
                    <strong className="text-neutral-300">Full ASL Rule:</strong> {item.aslRule}
                  </div>
                )}
                <div className="text-emerald-300 text-[11px] bg-neutral-950 p-2.5 rounded border border-emerald-900/50">
                  <strong className="text-emerald-400">Official ASLSK Ruling:</strong> {item.aslskRuling}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ASK RULE TUTOR (GROUNDED QA) */}
      {activeTab === 'QA' && (
        <div className="p-5 overflow-y-auto flex flex-col h-full text-xs">
          <div className="bg-neutral-900 border border-amber-500/30 p-4 rounded-xl mb-4">
            <h3 className="text-amber-400 font-military font-bold text-sm mb-1">
              GROUNDED ASLSK #3 RULE ASSISTANT
            </h3>
            <p className="text-neutral-300">
              Ask any question regarding mechanics, tables, or phase procedures. Answers are strictly grounded in the enclosed ASLSK #3 manual with rule citations and zero rule bleed.
            </p>
          </div>

          <form onSubmit={handleAskTutor} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="e.g. Can I use bypass movement along a hexside? How does Assault Movement work?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="bg-amber-600 hover:bg-amber-500 text-black font-bold px-4 py-2 rounded-lg transition-colors font-military tracking-wider text-xs"
            >
              QUERY RULES
            </button>
          </form>

          {tutorAnswer && (
            <div className="bg-neutral-900/90 border border-amber-500/60 p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <span className="font-bold text-amber-400 font-mono">
                  CITATION: {tutorAnswer.citation}
                </span>
                {tutorAnswer.ruleBleed && (
                  <span className="bg-red-950 text-red-300 px-2 py-0.5 rounded text-[10px] font-bold border border-red-800">
                    {tutorAnswer.ruleBleed}
                  </span>
                )}
              </div>
              <p className="text-neutral-200 leading-relaxed font-sans text-xs">
                {tutorAnswer.answer}
              </p>
            </div>
          )}

          {/* Suggested Quick Questions */}
          <div className="mt-auto pt-4 border-t border-neutral-800">
            <span className="text-[11px] text-neutral-400 block mb-2 font-bold">
              Suggested Common Questions:
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                'Can I use bypass movement along a hexside?',
                'How does Assault Movement avoid FFNAM?',
                'How does leader movement bonus work?',
                'What happens on doubles without a leader (cowering)?',
                'How does Low Crawl prevent Interdiction in Rout Phase?',
                'How is hit location determined on an AFV?'
              ].map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setQuestion(q);
                  }}
                  className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 px-2.5 py-1 rounded text-[11px] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
