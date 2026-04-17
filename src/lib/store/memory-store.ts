import type { Analysis, HistoryFilters } from '@/types';
import type { AnalysisStore } from './index';

/**
 * In-memory store implementation.
 * Works without any database setup — perfect for development and demos.
 * Data persists for the lifetime of the server process.
 */
export class MemoryStore implements AnalysisStore {
  private analyses: Map<string, Analysis> = new Map();

  async save(analysis: Analysis): Promise<void> {
    this.analyses.set(analysis.id, { ...analysis });
  }

  async getById(id: string, sessionId: string): Promise<Analysis | null> {
    const analysis = this.analyses.get(id);
    if (!analysis || analysis.sessionId !== sessionId) return null;
    return { ...analysis };
  }

  async list(
    sessionId: string,
    filters?: HistoryFilters
  ): Promise<{ analyses: Analysis[]; total: number }> {
    let results = Array.from(this.analyses.values())
      .filter((a) => a.sessionId === sessionId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Apply filters
    if (filters?.framework) {
      results = results.filter((a) => a.framework === filters.framework);
    }
    if (filters?.category) {
      results = results.filter((a) => a.category === filters.category);
    }
    if (filters?.isFixed !== undefined) {
      results = results.filter((a) => a.isFixed === filters.isFixed);
    }
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      results = results.filter(
        (a) =>
          a.errorMessage.toLowerCase().includes(search) ||
          a.rootCause.toLowerCase().includes(search) ||
          a.explanation.toLowerCase().includes(search)
      );
    }

    const total = results.length;
    const offset = filters?.offset ?? 0;
    const limit = filters?.limit ?? 50;
    results = results.slice(offset, offset + limit);

    return { analyses: results.map((a) => ({ ...a })), total };
  }

  async toggleFixed(
    id: string,
    sessionId: string,
    isFixed: boolean
  ): Promise<Analysis | null> {
    const analysis = this.analyses.get(id);
    if (!analysis || analysis.sessionId !== sessionId) return null;

    analysis.isFixed = isFixed;
    analysis.updatedAt = new Date().toISOString();
    this.analyses.set(id, analysis);

    return { ...analysis };
  }

  async delete(id: string, sessionId: string): Promise<boolean> {
    const analysis = this.analyses.get(id);
    if (!analysis || analysis.sessionId !== sessionId) return false;
    this.analyses.delete(id);
    return true;
  }
}
