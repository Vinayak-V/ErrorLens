import type { Analysis, HistoryFilters } from '@/types';

/**
 * Storage interface — implemented by in-memory store (default) and DB store (optional).
 */
export interface AnalysisStore {
  save(analysis: Analysis): Promise<void>;
  getById(id: string, sessionId: string): Promise<Analysis | null>;
  list(sessionId: string, filters?: HistoryFilters): Promise<{ analyses: Analysis[]; total: number }>;
  toggleFixed(id: string, sessionId: string, isFixed: boolean): Promise<Analysis | null>;
  delete(id: string, sessionId: string): Promise<boolean>;
}

// ── In-memory store singleton ────────────────────────────────────
import { MemoryStore } from './memory-store';

let storeInstance: AnalysisStore | null = null;

/**
 * Get the store instance. Uses in-memory store by default.
 */
export function getStore(): AnalysisStore {
  if (!storeInstance) {
    storeInstance = new MemoryStore();
  }
  return storeInstance;
}
