import type { NormalizedInput, PatternMatch, DiagnosisResult, Severity, ErrorCategory } from '@/types';

/**
 * Generate a structured diagnosis from pattern matches and normalized input.
 */
export function generateDiagnosis(
  input: NormalizedInput,
  matches: PatternMatch[]
): DiagnosisResult {
  const bestMatch = matches.length > 0 ? matches[0] : null;

  // If we have a strong match (score >= 20), use the pattern-based diagnosis
  if (bestMatch && bestMatch.score >= 20) {
    return buildPatternDiagnosis(input, bestMatch, matches);
  }

  // Otherwise, generate a generic fallback diagnosis
  return buildFallbackDiagnosis(input, matches);
}

/**
 * Build diagnosis from a matched pattern.
 */
function buildPatternDiagnosis(
  input: NormalizedInput,
  bestMatch: PatternMatch,
  allMatches: PatternMatch[]
): DiagnosisResult {
  const p = bestMatch.pattern;

  // Confidence is based on match score
  const confidence = Math.min(95, Math.max(20, bestMatch.score));

  // Get related patterns (top 3 besides the best match)
  const related = allMatches
    .slice(1, 4)
    .filter((m) => m.score >= 10)
    .map((m) => ({ id: m.pattern.id, name: m.pattern.name }));

  // Build code suggestion from pattern
  let codeSuggestion: string | null = null;
  if (p.fixSnippet && confidence >= 40) {
    codeSuggestion = p.fixSnippet;
  }

  return {
    rootCause: p.likelyCauses[0] || 'Could not determine exact root cause.',
    explanation: p.explanation,
    fixSteps: p.fixGuidance,
    codeSuggestion,
    confidence,
    severity: p.severity,
    relatedPatterns: related,
    learnMore: buildLearnMore(p.explanation, p.likelyCauses),
    matchedPatternId: p.id,
    ollamaEnriched: false,
  };
}

/**
 * Build a generic fallback diagnosis when no pattern matches well.
 */
function buildFallbackDiagnosis(
  input: NormalizedInput,
  matches: PatternMatch[]
): DiagnosisResult {
  const category = inferCategory(input);
  const severity = inferSeverity(input);

  // Provide general debugging steps based on the detected category
  const fixSteps = getGenericFixSteps(category, input.framework);

  const related = matches
    .slice(0, 3)
    .filter((m) => m.score >= 5)
    .map((m) => ({ id: m.pattern.id, name: m.pattern.name }));

  return {
    rootCause: buildGenericRootCause(input),
    explanation: buildGenericExplanation(input, category),
    fixSteps,
    codeSuggestion: null, // don't suggest code at low confidence
    confidence: Math.max(10, matches[0]?.score ?? 10),
    severity,
    relatedPatterns: related,
    learnMore: buildGenericLearnMore(category),
    matchedPatternId: null,
    ollamaEnriched: false,
  };
}

// ── Helper functions ──────────────────────────────────────────────

function inferCategory(input: NormalizedInput): ErrorCategory {
  const body = input.errorBody;

  if (body.includes('typeerror') || body.includes('referenceerror')) return 'runtime';
  if (body.includes('syntaxerror') || body.includes('build') || body.includes('compile')) return 'build';
  if (body.includes('fetch') || body.includes('network') || body.includes('cors') || body.includes('http')) return 'fetch';
  if (body.includes('state') || body.includes('setstate') || body.includes('usestate')) return 'state';
  if (body.includes('async') || body.includes('await') || body.includes('promise')) return 'async';
  if (body.includes('type ') || body.includes('ts(') || body.includes('assignable')) return 'type';
  if (body.includes('import') || body.includes('module') || body.includes('require')) return 'import';
  if (body.includes('hook') || body.includes('useeffect') || body.includes('usestate')) return 'hooks';
  if (body.includes('router') || body.includes('route') || body.includes('navigation')) return 'routing';
  if (body.includes('window') || body.includes('hydrat') || body.includes('ssr')) return 'ssr';

  return 'unknown';
}

function inferSeverity(input: NormalizedInput): Severity {
  const body = input.errorBody;

  if (body.includes('crash') || body.includes('fatal') || body.includes('critical')) return 'critical';
  if (body.includes('typeerror') || body.includes('referenceerror') || body.includes('failed')) return 'high';
  if (body.includes('warning') || body.includes('deprecated')) return 'low';

  return 'medium';
}

function buildGenericRootCause(input: NormalizedInput): string {
  if (input.errorName) {
    return `A ${input.errorName} was thrown. The exact root cause could not be determined with high confidence from the available information.`;
  }
  return 'The exact root cause could not be determined with high confidence. See the debugging steps below for investigation guidance.';
}

function buildGenericExplanation(input: NormalizedInput, category: ErrorCategory): string {
  const categoryExplanations: Record<ErrorCategory, string> = {
    runtime: 'This appears to be a runtime error — something went wrong while the code was executing. Check for null/undefined values, type mismatches, or missing variables.',
    build: 'This appears to be a build-time error. Check your syntax, imports, and TypeScript configuration.',
    fetch: 'This appears to be a network/fetch error. Check your API endpoints, CORS settings, and server status.',
    state: 'This appears to be a state management issue. Check for incorrect state updates, missing state initialization, or race conditions.',
    async: 'This appears to be related to asynchronous code. Check for unhandled promises, missing await keywords, or incorrect async patterns.',
    type: 'This appears to be a TypeScript type error. Check your type annotations and ensure values match their expected types.',
    import: 'This appears to be a module import issue. Check your import paths, installed packages, and module resolution configuration.',
    hooks: 'This appears to be a React hooks issue. Check the Rules of Hooks: hooks must be called at the top level and not inside conditions or loops.',
    routing: 'This appears to be a routing issue. Check your route configuration, imports, and that you\'re using the correct router API for your framework version.',
    ssr: 'This appears to be a server-side rendering issue. Check for browser-only code running on the server, hydration mismatches, or incorrect component rendering strategies.',
    config: 'This appears to be a configuration issue. Check your config files (tsconfig.json, next.config.js, etc.) for errors.',
    unknown: 'Unable to categorize this error. See the general debugging steps below.',
  };

  return categoryExplanations[category];
}

function getGenericFixSteps(category: ErrorCategory, framework: string): string[] {
  const common = [
    'Read the full error message carefully — it often contains the exact file, line, and column.',
    'Check the stack trace to identify where the error originates in your code.',
    'Search for the error message on Google or StackOverflow.',
  ];

  const categorySteps: Record<string, string[]> = {
    runtime: [
      'Add console.log statements before the error to inspect variable values.',
      'Use optional chaining (?.) and nullish coalescing (??) for safe property access.',
      'Check if the variable is initialized before use.',
    ],
    build: [
      'Check the file and line number mentioned in the error.',
      'Run `npx tsc --noEmit` to get more detailed TypeScript errors.',
      'Delete `node_modules` and `package-lock.json`, then run `npm install`.',
    ],
    fetch: [
      'Verify the API server is running.',
      'Check the URL for typos (protocol, hostname, port, path).',
      'Check the browser Network tab for the actual request/response.',
    ],
    state: [
      'Verify that state is initialized correctly.',
      'Ensure state updates are not happening during render.',
      'Use React DevTools to inspect component state.',
    ],
    async: [
      'Add try/catch around all async operations.',
      'Make sure all Promises are either awaited or have .catch() handlers.',
      'Check for missing `await` keywords.',
    ],
    hooks: [
      'Ensure hooks are called at the top level of your component.',
      'Never call hooks inside conditions, loops, or callbacks.',
      'Check for duplicate React versions: `npm ls react`.',
    ],
  };

  return [...common, ...(categorySteps[category] || [])];
}

function buildLearnMore(explanation: string, causes: string[]): string {
  return `${explanation}\n\nPossible causes include:\n${causes.map((c) => `• ${c}`).join('\n')}`;
}

function buildGenericLearnMore(category: ErrorCategory): string {
  return `This error falls into the "${category}" category. While we couldn't match it to a specific known pattern, the debugging steps above should help you investigate. If you encounter this error frequently, consider saving it to the knowledge base for future reference.`;
}
