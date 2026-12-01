import { RULEBOOK_SECTIONS } from '../data/rulebook.ts';
import { TERRAIN_DATA } from '../data/qrdc.ts';
import type { RuleTopic } from '../types/wargame.ts';

export interface RetrievedRuleHit {
  id: string;
  citation: string;
  title: string;
  category: string;
  score: number;
  summary: string;
  keyMechanics: string[];
  ruleBleedWarnings: string[];
}

export interface RetrievalOutput {
  stage: string;
  query: string;
  hits: RetrievedRuleHit[];
  allowedSectionIds: string[];
  matchedTerrain: Array<{
    name: string;
    mfCost: string;
    tem: string;
    hindrance: string;
    notes: string;
  }>;
}

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'does', 'for',
  'from', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'many', 'may',
  'my', 'of', 'on', 'or', 'that', 'the', 'their', 'this', 'to', 'use', 'what',
  'when', 'which', 'with', 'would'
]);

const STAGE_CATEGORY_MAP: Record<string, string[]> = {
  Movement: ['Movement', 'Components', 'Sequence'],
  Fire: ['Fire', 'DefensiveFire', 'Components', 'Sequence'],
  Rout: ['Rout', 'Sequence', 'Components'],
  'Advance & CC': ['CloseCombat', 'Sequence', 'Fire'],
  Ordnance: ['Ordnance', 'Vehicles', 'Fire']
};

/** Tokenize query or document text into normalized lowercase search terms. */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

/**
 * Retrieve the highest-scoring ASLSK #3 rule sections using BM25 term scoring
 * combined with stage category boosting and terrain chart lookup.
 */
export function retrieveRuleSections(stage: string, query: string, limit = 4): RetrievalOutput {
  const queryTerms = tokenize(`${stage} ${query}`);
  const docs = RULEBOOK_SECTIONS.map((topic: RuleTopic) => {
    const docText = [
      topic.title,
      topic.title, // Title double-weighted (BM25F)
      topic.aslskCitation,
      topic.summary,
      topic.summary,
      ...topic.keyMechanics,
      topic.fullText,
      ...(topic.ruleBleedWarnings ?? [])
    ].join(' ');
    return {
      topic,
      tokens: tokenize(docText)
    };
  });

  const avgLen = docs.reduce((sum, d) => sum + d.tokens.length, 0) / Math.max(1, docs.length);
  const k1 = 1.4;
  const b = 0.65;
  const N = docs.length;
  const uniqueQueryTerms = Array.from(new Set(queryTerms));

  // Document frequency per term
  const df = new Map<string, number>();
  for (const term of uniqueQueryTerms) {
    let count = 0;
    for (const d of docs) {
      if (d.tokens.includes(term)) count += 1;
    }
    df.set(term, count);
  }

  const preferredCategories = STAGE_CATEGORY_MAP[stage] ?? ['Components', 'Sequence'];

  const scored = docs.map((d) => {
    const tfMap = new Map<string, number>();
    for (const tok of d.tokens) {
      tfMap.set(tok, (tfMap.get(tok) ?? 0) + 1);
    }

    let bm25 = 0;
    const dl = d.tokens.length;
    for (const term of uniqueQueryTerms) {
      const nq = df.get(term) ?? 0;
      const idf = Math.log((N - nq + 0.5) / (nq + 0.5) + 1);
      const tf = tfMap.get(term) ?? 0;
      if (tf > 0) {
        bm25 += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * dl) / avgLen)));
      }
    }

    // Boost stage-aligned sections so primary rules for the chosen stage always stay in context
    const catRank = preferredCategories.indexOf(d.topic.category);
    const stageBoost = catRank === 0 ? 5.0 : catRank > 0 ? 1.2 : 0;

    // Extra boost for explicit rule bleed queries (bypass, sniper, concealment, critical hit)
    const lowerQ = query.toLowerCase();
    const bleedWarnText = (d.topic.ruleBleedWarnings ?? []).join(' ').toLowerCase();
    const bleedMatchBoost =
      (lowerQ.includes('bypass') && bleedWarnText.includes('bypass')) ||
      (lowerQ.includes('sniper') && bleedWarnText.includes('sniper'))
        ? 4.0
        : 0;

    return {
      topic: d.topic,
      score: Number((bm25 + stageBoost + bleedMatchBoost).toFixed(2))
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit).filter((s) => s.score > 0);
  const finalHits = (top.length > 0 ? top : scored.slice(0, 2)).map(({ topic, score }) => ({
    id: topic.id,
    citation: topic.aslskCitation,
    title: topic.title,
    category: topic.category,
    score,
    summary: topic.summary,
    keyMechanics: topic.keyMechanics,
    ruleBleedWarnings: topic.ruleBleedWarnings ?? []
  }));

  // Match relevant terrain chart rows referenced in query
  const lowerQuery = query.toLowerCase();
  const matchedTerrain = Object.entries(TERRAIN_DATA)
    .filter(([key, val]) => {
      const k = key.toLowerCase();
      return (
        lowerQuery.includes(k) ||
        (k === 'wood building' && (lowerQuery.includes('building') || lowerQuery.includes('wooden'))) ||
        (k === 'stone building' && lowerQuery.includes('stone')) ||
        (k === 'open ground' && lowerQuery.includes('open'))
      );
    })
    .map(([, val]) => ({
      name: val.name,
      mfCost: val.mfCost,
      tem: val.tem,
      hindrance: val.hindrance,
      notes: val.notes
    }));

  const allowedSectionIds = Array.from(
    new Set([
      ...finalHits.map((h) => h.id),
      // Expand hyphenated ranges like "3.2.2 - 3.2.3" -> include base & end ids
      ...finalHits.flatMap((h) => extractSectionNumbers(h.citation))
    ])
  );

  return {
    stage,
    query,
    hits: finalHits,
    allowedSectionIds,
    matchedTerrain
  };
}

/** Extract numeric section references such as "3.3.1", "1.1.1", "3.0" from text. */
export function extractSectionNumbers(text: string): string[] {
  const matches = text.match(/(?<![\d.])\d{1,2}\.\d{1,2}(?:\.\d{1,2})?(?![\d.]*\d)/g) ?? [];
  return Array.from(new Set(matches));
}
