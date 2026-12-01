import { extractSectionNumbers } from './rules-search.ts';

export interface BleedCheckResult {
  passed: boolean;
  bleedTermsFound: string[];
  uncitedRuling: boolean;
  inventedCitations: string[];
  mathDiscrepancies: string[];
  warnings: string[];
}

export const FULL_ASL_BLEED_TERMS: Array<{ term: string; reason: string }> = [
  { term: 'bypass movement', reason: 'Hexside Bypass is full ASL only (ASLSK #3 omits bypass; must pay full hex MF).' },
  { term: 'hexside bypass', reason: 'Hexside Bypass is omitted in ASLSK #3.' },
  { term: 'bypass', reason: 'Infantry/vehicular hexside bypass does not exist in ASLSK #3.' },
  { term: 'sniper', reason: 'Snipers & SAN rolls are omitted in ASLSK #3.' },
  { term: 'san check', reason: 'Sniper Activation Numbers (SAN) do not exist in ASLSK #3.' },
  { term: 'concealment counter', reason: 'Infantry Concealment (?) counters do not exist in ASLSK #3.' },
  { term: 'concealment', reason: 'Infantry Concealment is full ASL only (only Emplaced Guns use HIP in ASLSK #3).' },
  { term: 'dummy stack', reason: 'Dummy counters are omitted in ASLSK #3.' },
  { term: 'kindling', reason: 'Kindling/Blaze rules are omitted in ASLSK #3.' },
  { term: 'human wave', reason: 'Human Wave is omitted in ASLSK #3.' },
  { term: 'banzai', reason: 'Banzai charges are omitted in ASLSK #3.' },
  { term: 'bocage', reason: 'Bocage is not part of ASLSK #3 base rules.' },
  { term: 'sewer', reason: 'Sewer movement is full ASL only.' },
  { term: 'cellar', reason: 'Cellar locations are full ASL only.' }
];

/** Scan text for any full-ASL rule-bleed terms not belonging to ASLSK #3. */
export function findRuleBleedTerms(text: string): Array<{ term: string; reason: string }> {
  const found: Array<{ term: string; reason: string }> = [];
  const seen = new Set<string>();
  for (const entry of FULL_ASL_BLEED_TERMS) {
    const escaped = entry.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text) && !seen.has(entry.term)) {
      seen.add(entry.term);
      found.push(entry);
    }
  }
  return found;
}

/**
 * Verify a grounded tutor ruling against retrieved ASLSK #3 sections:
 * 1) Every cited rule number must come from retrieved sections.
 * 2) Ruling must cite at least one rule section.
 * 3) Endorsement of full-ASL bleed mechanics is blocked/flagged.
 * 4) Numeric MF / IFT math discrepancies are caught.
 */
export function verifyGroundedRuling(params: {
  rulingText: string;
  citedSections: string[];
  allowedSectionIds: string[];
  queryWasBleedRejected?: boolean;
  mathCheck?: {
    computedSum: number;
    statedTotal: number;
  };
}): BleedCheckResult {
  const { rulingText, citedSections, allowedSectionIds, queryWasBleedRejected, mathCheck } = params;

  const citedInBody = extractSectionNumbers(rulingText);
  const allCited = Array.from(new Set([...citedSections, ...citedInBody]));
  const uncitedRuling = allCited.length === 0;

  const inventedCitations = allCited.filter((sec) => !allowedSectionIds.includes(sec));

  // If the ruling itself explicitly rejects a bleed mechanic (prefix "RULE BLEED BLOCKED"),
  // mention of the forbidden term inside the refusal warning is expected;
  // otherwise any appearance in an ordinary ruling is flagged as bleed.
  const rawBleed = findRuleBleedTerms(rulingText);
  const bleedTermsFound = queryWasBleedRejected
    ? []
    : rawBleed.map((b) => b.term);

  const mathDiscrepancies: string[] = [];
  if (mathCheck && mathCheck.computedSum !== mathCheck.statedTotal) {
    mathDiscrepancies.push(
      `Computed cost (${mathCheck.computedSum}) does not match stated total (${mathCheck.statedTotal}).`
    );
  }

  const warnings: string[] = [];
  if (uncitedRuling) {
    warnings.push('Ruling did not cite any ASLSK #3 rule section.');
  }
  if (inventedCitations.length > 0) {
    warnings.push(`Cited rule section(s) not present in retrieved context: ${inventedCitations.join(', ')}`);
  }
  if (bleedTermsFound.length > 0) {
    warnings.push(`Potential full-ASL Rule Bleed detected: ${bleedTermsFound.join(', ')}`);
  }
  warnings.push(...mathDiscrepancies);

  return {
    passed: warnings.length === 0,
    bleedTermsFound,
    uncitedRuling,
    inventedCitations,
    mathDiscrepancies,
    warnings
  };
}
