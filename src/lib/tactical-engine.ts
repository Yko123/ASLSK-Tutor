import { TERRAIN_DATA, resolveIFT } from '../data/qrdc.ts';
import type { RetrievalOutput } from './rules-search.ts';
import { findRuleBleedTerms } from './bleed-guard.ts';

export interface TeachOutput {
  conceptBrief: string;
  citedSections: string[];
  sampleDice: { colored: number; white: number; total: number };
  tableSnippet: string;
}

export interface AnswerOutput {
  verdict: 'LEGAL' | 'ILLEGAL / RULE BLEED' | 'RULE GUIDANCE';
  rulingText: string;
  citedSections: string[];
  queryWasBleedRejected: boolean;
  mathCheck?: {
    items: Array<{ label: string; cost: number }>;
    computedSum: number;
    statedTotal: number;
    allowance: number;
  };
}

/** Deterministic pseudo-dice or fresh 2d6 helper for reproducible or interactive runs. */
export function roll2d6(seedText?: string): { colored: number; white: number; total: number } {
  if (seedText) {
    let h = 0;
    for (let i = 0; i < seedText.length; i++) {
      h = (h * 31 + seedText.charCodeAt(i)) >>> 0;
    }
    const colored = (h % 6) + 1;
    const white = ((h >>> 3) % 6) + 1;
    return { colored, white, total: colored + white };
  }
  const colored = Math.floor(Math.random() * 6) + 1;
  const white = Math.floor(Math.random() * 6) + 1;
  return { colored, white, total: colored + white };
}

/** Build a grounded teaching brief using ONLY the sections retrieved in step 2. */
export function teachFromRetrieved(stage: string, question: string, retrieved: RetrievalOutput): TeachOutput {
  const primary = retrieved.hits[0];
  const secondary = retrieved.hits[1];
  const citedSections = Array.from(new Set([primary?.id, secondary?.id].filter(Boolean) as string[]));
  const sampleDice = roll2d6(`${stage}:${question}`);

  const bullets = [
    ...(primary?.keyMechanics.slice(0, 2) ?? []),
    ...(secondary?.keyMechanics.slice(0, 1) ?? [])
  ];

  const conceptBrief = [
    `Stage: ${stage} — Grounded in [${citedSections.map((s) => `ASLSK #3 §${s}`).join(', ')}].`,
    primary ? `${primary.title}: ${primary.summary}` : '',
    ...bullets.map((b) => `• ${b}`)
  ]
    .filter(Boolean)
    .join('\n');

  let tableSnippet = 'No terrain table required.';
  if (stage === 'Fire' || stage === 'Ordnance') {
    const sampleIft = resolveIFT(4, sampleDice.total, sampleDice.colored === sampleDice.white, false);
    tableSnippet = `IFT Sample (4 FP col @ DR ${sampleDice.total} [colored=${sampleDice.colored}, white=${sampleDice.white}]): ${sampleIft.result}${
      sampleIft.isCowering ? ' (Cowered 1 col left)' : ''
    }`;
  } else if (retrieved.matchedTerrain.length > 0) {
    tableSnippet = retrieved.matchedTerrain
      .map((t) => `${t.name}: ${t.mfCost} MF, TEM ${t.tem}, Hindrance ${t.hindrance}`)
      .join(' | ');
  } else {
    tableSnippet = `TEC Baseline: Open Ground 1 MF (+0 TEM) | Woods 2 MF (+1 TEM) | Stone Building 2 MF (+3 TEM)`;
  }

  return {
    conceptBrief,
    citedSections,
    sampleDice,
    tableSnippet
  };
}

interface ParsedTerrainStep {
  label: string;
  cost: number;
}

const TERRAIN_COST_PATTERNS: Array<{ pattern: RegExp; label: string; cost: number }> = [
  { pattern: /\bopen\s*ground\b/gi, label: 'Open Ground', cost: Number(TERRAIN_DATA['Open Ground'].mfCost) || 1 },
  { pattern: /\bstone\s*building\b/gi, label: 'Stone Building', cost: Number(TERRAIN_DATA['Stone Building'].mfCost) || 2 },
  { pattern: /\bwood(?:en)?\s*building\b/gi, label: 'Wood Building', cost: Number(TERRAIN_DATA['Wood Building'].mfCost) || 2 },
  { pattern: /\bwoods\b/gi, label: 'Woods', cost: Number(TERRAIN_DATA['Woods'].mfCost) || 2 },
  { pattern: /\broad\b/gi, label: 'Road', cost: Number(TERRAIN_DATA['Road'].mfCost) || 1 },
  { pattern: /\borchard\b/gi, label: 'Orchard', cost: Number(TERRAIN_DATA['Orchard'].mfCost) || 1 },
  { pattern: /\bgrain\b/gi, label: 'Grain', cost: 1.5 },
  { pattern: /\bbrush\b/gi, label: 'Brush', cost: Number(TERRAIN_DATA['Brush'].mfCost) || 2 }
];

function extractTerrainSteps(query: string): ParsedTerrainStep[] {
  const steps: ParsedTerrainStep[] = [];
  // Avoid double-matching "building" when "stone building" or "wood building" was already matched
  let working = query;
  for (const entry of TERRAIN_COST_PATTERNS) {
    const matches = working.match(entry.pattern);
    if (matches) {
      for (let i = 0; i < matches.length; i++) {
        steps.push({ label: entry.label, cost: entry.cost });
      }
      working = working.replace(entry.pattern, ' ');
    }
  }
  if (/\bbuilding\b/i.test(working)) {
    steps.push({ label: 'Building', cost: 2 });
  }
  return steps;
}

/** Generate an authoritative ruling using retrieved ASLSK #3 rules and code math. */
export function evaluateTacticalQuery(
  stage: string,
  question: string,
  retrieved: RetrievalOutput,
  teach: TeachOutput
): AnswerOutput {
  const allowed = retrieved.allowedSectionIds;
  const primaryCite = allowed[0] ?? '3.0';
  const citeTag = (preferred: string) => (allowed.includes(preferred) ? preferred : primaryCite);

  // 1. Check for Full-ASL Rule Bleed attempts first!
  const bleedHits = findRuleBleedTerms(question);
  if (bleedHits.length > 0) {
    const first = bleedHits[0];
    const cite = citeTag(first.term.includes('bypass') ? '3.3.1' : '1.2.1');
    return {
      verdict: 'ILLEGAL / RULE BLEED',
      queryWasBleedRejected: true,
      citedSections: [cite],
      rulingText: `RULE BLEED BLOCKED [ASLSK #3 §${cite}]: "${first.term}" is a full ASL rule and is NOT permitted in ASLSK #3. ${first.reason} Units must follow Starter Kit #3 rules only.`
    };
  }

  const lower = question.toLowerCase();

  // 2. Movement / Rout MF calculation path
  if (stage === 'Movement' || stage === 'Rout') {
    const steps = extractTerrainSteps(question);
    const hasLeader = /\bleader\b|\bsmc\b/i.test(lower);
    const hasCX = /\bdouble\s*time\b|\bcx\b/i.test(lower);
    const isLowCrawl = /\blow\s*crawl\b/i.test(lower);
    const allowance =
      stage === 'Rout'
        ? 6
        : 4 + (hasLeader ? 2 : 0) + (hasCX ? 2 : 0);

    if (steps.length > 0) {
      // Check if query starts with "starts in <terrain>" (entering the second terrain is what costs MF, unless only 1 terrain is named)
      const startsInMatch = /\bstarts?\s+in\s+(open\s*ground|woods|stone\s*building|wood(?:en)?\s*building|building|road|orchard|grain|brush)\b/i.exec(question);
      const enteredSteps =
        startsInMatch && steps.length > 1 ? steps.slice(1) : steps;

      const computedSum = enteredSteps.reduce((acc, s) => acc + s.cost, 0);
      const mfCite = citeTag(stage === 'Rout' ? '3.6' : '3.3.1');
      const terCite = citeTag('1.1.1');

      if (stage === 'Rout') {
        const endsInShelter = enteredSteps.some((s) =>
          ['Woods', 'Stone Building', 'Wood Building', 'Building'].includes(s.label)
        );
        const legal = (computedSum <= allowance || isLowCrawl) && (endsInShelter || isLowCrawl);
        return {
          verdict: legal ? 'LEGAL' : 'ILLEGAL / RULE BLEED',
          queryWasBleedRejected: false,
          citedSections: Array.from(new Set([mfCite, terCite])),
          mathCheck: {
            items: enteredSteps.map((s) => ({ label: s.label, cost: s.cost })),
            computedSum,
            statedTotal: computedSum,
            allowance
          },
          rulingText: `${
            legal ? 'LEGAL ROUT' : 'ILLEGAL ROUT'
          } [ASLSK #3 §${mfCite}, §${terCite}]: Path costs ${enteredSteps
            .map((s) => `${s.label} (${s.cost} MF)`)
            .join(' + ')} = ${computedSum} MF out of ${allowance} MF Rout allowance.${
            isLowCrawl
              ? ' Low Crawl expends all 6 MF to move 1 hex and prevents Interdiction.'
              : endsInShelter
              ? ' Ends in Woods/Building cover.'
              : ' Broken units must rout toward the nearest Woods or Building hex away from Known Enemy Units.'
          }`
        };
      }

      const legal = computedSum <= allowance || enteredSteps.length === 1;
      const singleHexRule = computedSum > allowance && enteredSteps.length === 1;
      return {
        verdict: legal ? 'LEGAL' : 'ILLEGAL / RULE BLEED',
        queryWasBleedRejected: false,
        citedSections: Array.from(new Set([mfCite, terCite])),
        mathCheck: {
          items: enteredSteps.map((s) => ({ label: s.label, cost: s.cost })),
          computedSum,
          statedTotal: computedSum,
          allowance
        },
        rulingText: `${
          legal ? 'LEGAL MOVE' : 'ILLEGAL MOVE (INSUFFICIENT MF)'
        } [ASLSK #3 §${mfCite}, §${terCite}]: Entering ${enteredSteps
          .map((s) => `${s.label} (${s.cost} MF)`)
          .join(' + ')} totals ${computedSum} MF against a ${allowance} MF budget (base 4 MF${
          hasLeader ? ' + 2 MF Leader bonus' : ''
        }${hasCX ? ' + 2 MF Double Time CX' : ''}).${
          singleHexRule
            ? ' Allowed via the Minimum Move rule (a unit with 0 MF spent may always enter one adjacent hex).'
            : ''
        }`
      };
    }
  }

  // 3. Fire / IFT / LOS / TEM query
  if (stage === 'Fire') {
    const fpMatch = /(\d+)\s*fp\b/i.exec(question);
    const rawFP = fpMatch ? Number(fpMatch[1]) : 4;
    const isPBF = /\bpbf\b|\bpoint\s*blank\b|\badjacent\b/i.test(lower);
    const effectiveFP = isPBF ? rawFP * 2 : rawFP;
    const tem = /\bstone\b/i.test(lower)
      ? 3
      : /\bwood(?:en)?\s*building\b|\bbuilding\b/i.test(lower)
      ? 2
      : /\bwoods\b/i.test(lower)
      ? 1
      : 0;
    const ffmo = /\bopen\s*ground\b/i.test(lower) && /\bmoving\b|\bdff\b|\bfirst\s*fire\b/i.test(lower) ? -1 : 0;
    const ffnam = /\bmoving\b|\bdff\b/i.test(lower) && !/\bassault\b/i.test(lower) ? -1 : 0;
    const netDRM = tem + ffmo + ffnam;
    const ift = resolveIFT(effectiveFP, teach.sampleDice.total + netDRM, teach.sampleDice.colored === teach.sampleDice.white, /\bleader\b/i.test(lower));
    const fireCite = citeTag('3.2.2');
    const losCite = citeTag('3.2.1');
    return {
      verdict: 'RULE GUIDANCE',
      queryWasBleedRejected: false,
      citedSections: Array.from(new Set([fireCite, losCite])),
      rulingText: `FIRE RESOLUTION [ASLSK #3 §${fireCite}, §${losCite}]: ${effectiveFP} effective FP${
        isPBF ? ' (doubled for PBF)' : ''
      } resolved on the ${ift.column} FP column. With TEM (+${tem}), FFMO (${ffmo}), FFNAM (${ffnam}) = net ${
        netDRM >= 0 ? `+${netDRM}` : netDRM
      } DRM against 2d6=${teach.sampleDice.total} (Final DR ${teach.sampleDice.total + netDRM}) -> Result: ${ift.result}.${
        ift.isCowering ? ' Original doubles without leader cowered 1 column left!' : ''
      }`
    };
  }

  // 4. General grounded guidance fallback strictly from retrieved sections
  const primary = retrieved.hits[0];
  const cite = citeTag(primary?.id ?? '3.0');
  return {
    verdict: 'RULE GUIDANCE',
    queryWasBleedRejected: false,
    citedSections: [cite],
    rulingText: `GROUNDED RULING [ASLSK #3 §${cite}]: ${primary?.summary ?? ''} Key points: ${(
      primary?.keyMechanics.slice(0, 2) ?? []
    ).join(' ')}`
  };
}
