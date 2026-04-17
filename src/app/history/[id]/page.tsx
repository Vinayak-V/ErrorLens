'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, X, Clock, Tag, CheckCircle, Circle } from 'lucide-react';
import { DiagnosisCard } from '@/components/analyzer/DiagnosisCard';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { CopyButton } from '@/components/shared/CopyButton';
import gsap from 'gsap';
import type { Analysis } from '@/types';

export default function AnalysisDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const pageRef = useRef<HTMLDivElement>(null);

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/history/${id}`);
        if (!res.ok) {
          setError(res.status === 404 ? 'analysis not found' : 'failed to load');
          return;
        }
        const data = await res.json();
        setAnalysis(data.analysis);
      } catch {
        setError('failed to load analysis');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    if (!loading && analysis && pageRef.current) {
      const ctx = gsap.context(() => {
        gsap.from('.detail-back', { x: -20, opacity: 0, duration: 0.5, ease: 'power2.out' });
        gsap.from('.detail-header', { y: 30, opacity: 0, duration: 0.7, delay: 0.1, ease: 'power3.out' });
        gsap.from('.detail-diagnosis', { y: 30, opacity: 0, duration: 0.7, delay: 0.2, ease: 'power3.out' });
        gsap.from('.detail-raw', { y: 30, opacity: 0, duration: 0.7, delay: 0.3, ease: 'power3.out' });
      }, pageRef);
      return () => ctx.revert();
    }
  }, [loading, analysis]);

  const toggleFixed = async () => {
    if (!analysis) return;
    try {
      const res = await fetch(`/api/history/${id}/fixed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFixed: !analysis.isFixed }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysis(data.analysis);
        toast.success(data.analysis.isFixed ? 'marked as fixed!' : 'marked as open');
      }
    } catch {
      toast.error('failed to update status');
    }
  };

  const saveToKnowledge = async () => {
    if (!analysis) return;
    try {
      const res = await fetch('/api/knowledge/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisId: analysis.id }),
      });
      if (res.ok) {
        toast.success('saved to knowledge base!');
      }
    } catch {
      toast.error('failed to save');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
        <div className="h-6 bg-[#1a1a1a] rounded w-32 mb-6 animate-pulse" />
        <div className="h-[400px] bg-[#1a1a1a] rounded-lg animate-pulse" />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 border border-[#333] rounded-lg flex items-center justify-center mb-4">
            <X className="h-6 w-6 text-[#555]" />
          </div>
          <h3 className="text-base font-bold text-[#666] mb-4">
            {error || 'analysis not found'}
          </h3>
          <button
            onClick={() => router.push('/history')}
            className="inline-flex items-center gap-2 border border-[#333] text-[#888] px-4 py-2 text-sm rounded hover:text-white hover:border-[#555] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            back to history
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14">
        {/* Back */}
        <button
          onClick={() => router.push('/history')}
          className="detail-back inline-flex items-center gap-2 text-sm text-[#666] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          back to history
        </button>

        {/* Header */}
        <div className="detail-header mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-2xl font-bold text-white flex-1 min-w-0">
              analysis report
            </h1>
            <button
              onClick={toggleFixed}
              className={`inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded border transition-colors ${
                analysis.isFixed
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'border-[#333] text-[#888] hover:text-white hover:border-[#555]'
              }`}
            >
              {analysis.isFixed ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              {analysis.isFixed ? 'fixed' : 'mark as fixed'}
            </button>
            <button
              onClick={saveToKnowledge}
              className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded border border-[#333] text-[#888] hover:text-white hover:border-[#555] transition-colors"
            >
              save to kb
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#888]">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {new Date(analysis.createdAt).toLocaleString()}
            </span>
            <span className="px-2 py-0.5 border border-[#333] rounded">
              {analysis.framework}
            </span>
            <span className="px-2 py-0.5 border border-[#333] rounded">
              {analysis.category}
            </span>
            {analysis.tags.map((tag) => (
              <span key={tag} className="px-2 py-0.5 border border-[#333] rounded flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Diagnosis */}
        <div className="detail-diagnosis border border-[#222] rounded-lg p-6 mb-6">
          <DiagnosisCard analysis={analysis} />
        </div>

        {/* Raw Input */}
        <div className="detail-raw border border-[#222] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold text-[#888] uppercase tracking-wider">
              raw input
            </h2>
            <CopyButton text={analysis.errorMessage} variant="ghost" size="sm" />
          </div>
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-[#555] uppercase tracking-wider mb-2">
                error message
              </h4>
              <CodeBlock code={analysis.errorMessage} language="bash" showLineNumbers={false} />
            </div>
            {analysis.codeSnippet && (
              <div>
                <h4 className="text-xs font-bold text-[#555] uppercase tracking-wider mb-2">
                  code snippet
                </h4>
                <CodeBlock code={analysis.codeSnippet} language="tsx" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
