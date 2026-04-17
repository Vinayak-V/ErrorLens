import { v4 as uuidv4 } from 'uuid';
import type { AnalysisInput, Analysis, DiagnosisResult, ErrorCategory } from '@/types';
import { normalizeInput } from './normalizer';
import { matchPatterns } from './pattern-matcher';
import { generateDiagnosis } from './diagnosis-generator';
import { enrichWithOllama } from './ollama';

/**
 * Main analysis pipeline.
 *
 *  1. Normalize input
 *  2. Detect framework / category
 *  3. Match against patterns
 *  4. Generate diagnosis
 *  5. Optionally enrich via Ollama
 *  6. Return structured Analysis object
 */
export async function analyzeError(
  input: AnalysisInput,
  sessionId: string
): Promise<Analysis> {
  // Step 1 & 2: Normalize and detect framework
  const normalized = normalizeInput(
    input.errorMessage,
    input.codeSnippet,
    input.framework,
    input.tags,
    input.context
  );

  // Step 3: Match patterns
  const matches = matchPatterns(normalized);

  // Step 4: Generate diagnosis
  let diagnosis: DiagnosisResult = generateDiagnosis(normalized, matches);

  // Step 5: Optionally enrich via Ollama
  try {
    diagnosis = await enrichWithOllama(diagnosis, normalized);
  } catch {
    // Ollama enrichment is optional — continue without it
  }

  // Step 6: Build the full Analysis object
  const now = new Date().toISOString();
  const category = inferCategory(diagnosis, normalized);

  const analysis: Analysis = {
    id: uuidv4(),
    sessionId,
    framework: normalized.framework,
    errorMessage: input.errorMessage,
    codeSnippet: input.codeSnippet || null,
    category,
    tags: input.tags,
    rootCause: diagnosis.rootCause,
    explanation: diagnosis.explanation,
    fixSteps: diagnosis.fixSteps,
    codeSuggestion: diagnosis.codeSuggestion,
    confidence: diagnosis.confidence,
    severity: diagnosis.severity,
    relatedPatterns: diagnosis.relatedPatterns,
    learnMore: diagnosis.learnMore,
    matchedPatternId: diagnosis.matchedPatternId,
    isFixed: false,
    isFavorite: false,
    ollamaEnriched: diagnosis.ollamaEnriched,
    createdAt: now,
    updatedAt: now,
  };

  return analysis;
}

/**
 * Infer the error category from the diagnosis and input.
 */
function inferCategory(
  diagnosis: DiagnosisResult,
  normalized: ReturnType<typeof normalizeInput>
): ErrorCategory {
  // If we matched a pattern, use its category
  if (diagnosis.matchedPatternId) {
    const body = normalized.errorBody;
    if (body.includes('fetch') || body.includes('network') || body.includes('cors')) return 'fetch';
    if (body.includes('hook') || body.includes('useeffect') || body.includes('usestate')) return 'hooks';
    if (body.includes('hydrat') || body.includes('window is not defined')) return 'ssr';
    if (body.includes('import') || body.includes('module not found')) return 'import';
    if (body.includes('type ') || body.includes('ts(')) return 'type';
    if (body.includes('async') || body.includes('promise')) return 'async';
    if (body.includes('state') || body.includes('re-render')) return 'state';
    if (body.includes('route') || body.includes('router')) return 'routing';
  }

  // Fallback: infer from error body
  const body = normalized.errorBody;
  if (body.includes('typeerror') || body.includes('referenceerror')) return 'runtime';
  if (body.includes('syntaxerror') || body.includes('build')) return 'build';

  return 'unknown';
}
