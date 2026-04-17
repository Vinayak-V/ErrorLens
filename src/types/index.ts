// ============================================================
// ErrorLens — Core Types
// ============================================================

export type Framework = 'react' | 'nextjs' | 'nodejs' | 'typescript' | 'generic';

export type ErrorCategory =
  | 'runtime'
  | 'build'
  | 'fetch'
  | 'state'
  | 'async'
  | 'type'
  | 'import'
  | 'hooks'
  | 'routing'
  | 'ssr'
  | 'config'
  | 'unknown';

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type Tag =
  | 'build error'
  | 'runtime error'
  | 'fetch error'
  | 'state bug'
  | 'async bug'
  | 'type error'
  | 'hook error'
  | 'ssr error';

// ---- Knowledge base pattern ----

export interface ErrorPattern {
  id: string;
  name: string;
  triggerPhrases: string[];
  regexPatterns: string[];
  frameworks: Framework[];
  category: ErrorCategory;
  severity: Severity;
  likelyCauses: string[];
  fixGuidance: string[];
  exampleSnippet: string;
  fixSnippet: string;
  explanation: string;
  confidenceBoost: number; // 0–100, added to base confidence on match
}

// ---- Analysis input ----

export interface AnalysisInput {
  errorMessage: string;
  codeSnippet?: string;
  framework: Framework;
  tags: Tag[];
  context?: string; // optional free-text context
}

// ---- Normalized analysis input ----

export interface NormalizedInput {
  original: string;
  errorName: string | null;
  errorBody: string;
  stackFrames: string[];
  codeSnippet: string | null;
  framework: Framework;
  tags: Tag[];
  context: string | null;
  keywords: string[];
}

// ---- Pattern match result ----

export interface PatternMatch {
  pattern: ErrorPattern;
  score: number;        // 0–100 relevance
  matchedOn: string[];  // which trigger phrases / regex hit
}

// ---- Diagnosis result ----

export interface DiagnosisResult {
  rootCause: string;
  explanation: string;
  fixSteps: string[];
  codeSuggestion: string | null;
  confidence: number;    // 0–100
  severity: Severity;
  relatedPatterns: { id: string; name: string }[];
  learnMore: string;     // "learn why this happened"
  matchedPatternId: string | null;
  ollamaEnriched: boolean;
}

// ---- Stored analysis ----

export interface Analysis {
  id: string;
  sessionId: string;
  framework: Framework;
  errorMessage: string;
  codeSnippet: string | null;
  category: ErrorCategory;
  tags: Tag[];
  rootCause: string;
  explanation: string;
  fixSteps: string[];
  codeSuggestion: string | null;
  confidence: number;
  severity: Severity;
  relatedPatterns: { id: string; name: string }[];
  learnMore: string;
  matchedPatternId: string | null;
  isFixed: boolean;
  isFavorite: boolean;
  ollamaEnriched: boolean;
  createdAt: string;     // ISO date
  updatedAt: string;     // ISO date
}

// ---- API types ----

export interface AnalyzeResponse {
  success: boolean;
  analysis: Analysis;
}

export interface HistoryResponse {
  success: boolean;
  analyses: Analysis[];
  total: number;
}

export interface HistoryDetailResponse {
  success: boolean;
  analysis: Analysis;
}

export interface HistoryFilters {
  framework?: Framework;
  category?: ErrorCategory;
  isFixed?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}
