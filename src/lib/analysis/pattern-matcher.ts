import type { NormalizedInput, PatternMatch, ErrorPattern } from '@/types';
import { errorPatterns } from '@/lib/data/error-patterns';

/**
 * Match normalized input against the knowledge base of error patterns.
 * Returns matches sorted by score (highest first).
 */
export function matchPatterns(input: NormalizedInput): PatternMatch[] {
  const matches: PatternMatch[] = [];

  for (const pattern of errorPatterns) {
    const result = scorePattern(input, pattern);
    if (result.score > 0) {
      matches.push(result);
    }
  }

  // Sort by score descending
  matches.sort((a, b) => b.score - a.score);

  return matches;
}

/**
 * Score a single pattern against the input.
 */
function scorePattern(input: NormalizedInput, pattern: ErrorPattern): PatternMatch {
  let score = 0;
  const matchedOn: string[] = [];

  // ── Trigger phrase matching (substring) ─────────────────────
  for (const phrase of pattern.triggerPhrases) {
    if (input.errorBody.includes(phrase.toLowerCase())) {
      // Longer phrases are more specific → higher score
      const phraseScore = Math.min(30, 10 + phrase.length);
      score += phraseScore;
      matchedOn.push(`trigger: "${phrase}"`);
    }
  }

  // ── Regex pattern matching ──────────────────────────────────
  for (const regexStr of pattern.regexPatterns) {
    try {
      const regex = new RegExp(regexStr, 'i');
      if (regex.test(input.original)) {
        score += 25;
        matchedOn.push(`regex: /${regexStr}/`);
      }
    } catch {
      // Skip invalid regex patterns
    }
  }

  // ── Framework relevance bonus ───────────────────────────────
  if (pattern.frameworks.includes(input.framework)) {
    score += 5;
    matchedOn.push(`framework: ${input.framework}`);
  } else if (pattern.frameworks.includes('generic')) {
    score += 2;
  }

  // ── Keyword overlap bonus ───────────────────────────────────
  const patternKeywords = pattern.triggerPhrases
    .flatMap((p) => p.toLowerCase().split(/\s+/))
    .filter((w) => w.length > 2);
  
  const overlap = input.keywords.filter((k) => patternKeywords.includes(k));
  if (overlap.length > 0) {
    score += overlap.length * 3;
    matchedOn.push(`keywords: ${overlap.join(', ')}`);
  }

  // ── Code snippet matching ──────────────────────────────────
  if (input.codeSnippet) {
    const snippet = input.codeSnippet.toLowerCase();
    for (const phrase of pattern.triggerPhrases) {
      if (snippet.includes(phrase.toLowerCase())) {
        score += 8;
        matchedOn.push(`code contains: "${phrase}"`);
        break; // only count once
      }
    }
  }

  // ── Tag matching ────────────────────────────────────────────
  const categoryTagMap: Record<string, string[]> = {
    runtime: ['runtime error'],
    build: ['build error'],
    fetch: ['fetch error'],
    state: ['state bug'],
    async: ['async bug'],
    type: ['type error'],
    hooks: ['hook error'],
    ssr: ['ssr error'],
  };

  const relevantTags = categoryTagMap[pattern.category] || [];
  const tagOverlap = input.tags.filter((t) => relevantTags.includes(t));
  if (tagOverlap.length > 0) {
    score += 10;
    matchedOn.push(`tag match: ${tagOverlap.join(', ')}`);
  }

  // ── Confidence boost from pattern ───────────────────────────
  if (score > 0) {
    score += pattern.confidenceBoost * (score / 100);
  }

  // Cap at 100
  score = Math.min(100, Math.round(score));

  return { pattern, score, matchedOn };
}

/**
 * Get the knowledge base patterns (for the knowledge base page or enrichment).
 */
export function getAllPatterns(): ErrorPattern[] {
  return errorPatterns;
}
