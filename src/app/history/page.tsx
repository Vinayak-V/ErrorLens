'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Search, ArrowRight, Check, Clock, Database } from 'lucide-react';
import gsap from 'gsap';
import type { Analysis } from '@/types';

const FRAMEWORK_OPTIONS = [
  { value: 'all', label: 'All Frameworks' },
  { value: 'react', label: 'React' },
  { value: 'nextjs', label: 'Next.js' },
  { value: 'nodejs', label: 'Node.js' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'generic', label: 'Generic JS' },
];

const frameworkColors: Record<string, string> = {
  react: 'border-cyan-500/30 text-cyan-400',
  nextjs: 'border-purple-500/30 text-purple-400',
  nodejs: 'border-emerald-500/30 text-emerald-400',
  typescript: 'border-blue-500/30 text-blue-400',
  generic: 'border-gray-500/30 text-gray-400',
};

const severityColors: Record<string, string> = {
  critical: 'border-red-500/30 text-red-400',
  high: 'border-orange-500/30 text-orange-400',
  medium: 'border-yellow-500/30 text-yellow-400',
  low: 'border-gray-500/30 text-gray-400',
};

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [framework, setFramework] = useState('all');
  const [fixedFilter, setFixedFilter] = useState('all');
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.history-header', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });
      gsap.from('.history-filters', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.15,
        ease: 'power3.out',
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (framework !== 'all') params.set('framework', framework);
      if (fixedFilter !== 'all') params.set('isFixed', fixedFilter);

      const res = await fetch(`/api/history?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setAnalyses(data.analyses);
        setTotal(data.total);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  }, [search, framework, fixedFilter]);

  useEffect(() => {
    const timeout = setTimeout(fetchHistory, 300);
    return () => clearTimeout(timeout);
  }, [fetchHistory]);

  return (
    <div ref={pageRef} className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {/* Header */}
        <div className="history-header mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Database className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
                History
              </h1>
            </div>
          </div>
          <p className="text-[#8892b0]">
            Browse and search your past analyses.{total > 0 && <span className="text-indigo-400 font-semibold"> {total} total.</span>}
          </p>
        </div>

        {/* Filters */}
        <div className="history-filters border border-[#1e2340] rounded-xl p-4 mb-6 bg-[#0b0d14]/60">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-400/60" />
              <input
                type="text"
                placeholder="Search errors..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#08090e] border border-[#1e2340] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#4a5278] focus:border-indigo-500/50 focus:outline-none transition-colors"
              />
            </div>
            <select
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              className="bg-[#08090e] border border-[#1e2340] rounded-lg px-4 py-2.5 text-sm text-white focus:border-indigo-500/50 focus:outline-none appearance-none cursor-pointer sm:w-40 transition-colors"
            >
              {FRAMEWORK_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <select
              value={fixedFilter}
              onChange={(e) => setFixedFilter(e.target.value)}
              className="bg-[#08090e] border border-[#1e2340] rounded-lg px-4 py-2.5 text-sm text-white focus:border-indigo-500/50 focus:outline-none appearance-none cursor-pointer sm:w-32 transition-colors"
            >
              <option value="all">All Status</option>
              <option value="false">Open</option>
              <option value="true">Fixed</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-[#1e2340] rounded-xl p-5 animate-pulse bg-[#0b0d14]/40">
                <div className="h-4 bg-[#151827] rounded w-3/4 mb-3" />
                <div className="h-3 bg-[#151827] rounded w-1/2 mb-4" />
                <div className="flex gap-2">
                  <div className="h-5 bg-[#151827] rounded w-20" />
                  <div className="h-5 bg-[#151827] rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : analyses.length === 0 ? (
          <div className="border border-[#1e2340] border-dashed rounded-xl flex flex-col items-center justify-center py-24 text-center px-6 bg-gradient-to-br from-purple-500/5 to-transparent">
            <div className="w-16 h-16 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-5">
              <Database className="h-7 w-7 text-purple-400/60" />
            </div>
            <h3 className="text-base font-bold text-[#8892b0] mb-2">No Analyses Yet</h3>
            <p className="text-sm text-[#6b7394] max-w-sm mb-6">
              {search || framework !== 'all' || fixedFilter !== 'all'
                ? 'No results match your current filters. Try adjusting your search criteria.'
                : "You haven't analyzed any errors yet. Start by pasting an error to get your first diagnosis."}
            </p>
            {!search && framework === 'all' && fixedFilter === 'all' && (
              <Link
                href="/analyze"
                className="btn-gradient inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg shadow-lg shadow-indigo-500/25"
              >
                <span>Analyze Your First Error</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {analyses.map((analysis) => (
              <Link key={analysis.id} href={`/history/${analysis.id}`}>
                <div className="border border-[#1e2340] rounded-xl p-5 hover:bg-[#0f1118] hover:border-indigo-500/20 transition-all duration-200 cursor-pointer group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate mb-1 group-hover:text-indigo-200 transition-colors">
                        {analysis.errorMessage.split('\n')[0].substring(0, 120)}
                      </p>
                      <p className="text-xs text-[#6b7394] truncate mb-3">
                        {analysis.rootCause.substring(0, 100)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs px-2 py-0.5 border border-indigo-500/30 rounded-md text-indigo-300 font-medium">
                          {analysis.confidence}%
                        </span>
                        <span className={`text-xs px-2 py-0.5 border rounded-md font-medium ${severityColors[analysis.severity] || 'border-gray-500/30 text-gray-400'}`}>
                          {analysis.severity}
                        </span>
                        <span className={`text-xs px-2 py-0.5 border rounded-md font-medium ${frameworkColors[analysis.framework] || 'border-gray-500/30 text-gray-400'}`}>
                          {analysis.framework}
                        </span>
                        {analysis.isFixed && (
                          <span className="text-xs px-2 py-0.5 border border-emerald-500/30 rounded-md text-emerald-400 flex items-center gap-1 font-medium">
                            <Check className="h-3 w-3" />
                            Fixed
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#6b7394] flex-shrink-0">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(analysis.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
