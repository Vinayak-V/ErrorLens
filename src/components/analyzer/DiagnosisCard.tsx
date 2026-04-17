'use client';

import { CodeBlock } from '@/components/shared/CodeBlock';
import { CopyButton } from '@/components/shared/CopyButton';
import { Sparkles } from 'lucide-react';
import type { Analysis } from '@/types';

interface DiagnosisCardProps {
  analysis: Analysis;
  compact?: boolean;
}

const severityConfig: Record<string, { text: string; border: string; bg: string }> = {
  critical: { text: 'text-red-400', border: 'border-red-500/30', bg: 'bg-red-500/10' },
  high: { text: 'text-orange-400', border: 'border-orange-500/30', bg: 'bg-orange-500/10' },
  medium: { text: 'text-yellow-400', border: 'border-yellow-500/30', bg: 'bg-yellow-500/10' },
  low: { text: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
};

export function DiagnosisCard({ analysis, compact = false }: DiagnosisCardProps) {
  const sevStyle = severityConfig[analysis.severity] || severityConfig.medium;

  return (
    <div className="space-y-5">
      {/* Meta */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="px-2.5 py-1 border border-indigo-500/30 rounded-md text-indigo-300 font-medium bg-indigo-500/5">
          {analysis.confidence}% confidence
        </span>
        <span className={`px-2.5 py-1 border rounded-md font-medium ${sevStyle.text} ${sevStyle.border} ${sevStyle.bg}`}>
          {analysis.severity}
        </span>
        {analysis.ollamaEnriched && (
          <span className="px-2.5 py-1 border border-purple-500/30 rounded-md text-purple-300 flex items-center gap-1 font-medium bg-purple-500/5">
            <Sparkles className="h-3 w-3" />
            AI Enhanced
          </span>
        )}
      </div>

      {/* Root Cause */}
      <div className="border border-[#1e2340] rounded-xl p-5 bg-[#0b0d14]/60">
        <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">
          Root Cause
        </h4>
        <p className="text-sm text-white leading-relaxed">
          {analysis.rootCause}
        </p>
      </div>

      {/* Explanation */}
      <div className="border border-[#1e2340] rounded-xl p-5 bg-[#0b0d14]/60">
        <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
          Explanation
        </h4>
        <p className="text-sm text-[#c8cdf0] leading-relaxed">
          {analysis.explanation}
        </p>
      </div>

      {/* Fix Steps */}
      <div className="border border-[#1e2340] rounded-xl p-5 bg-[#0b0d14]/60">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
            Fix Steps
          </h4>
          <CopyButton
            text={analysis.fixSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}
            variant="ghost"
            size="sm"
          />
        </div>
        <ol className="space-y-3">
          {analysis.fixSteps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm text-[#c8cdf0]">
              <span className="flex-shrink-0 w-6 h-6 bg-indigo-500/10 border border-indigo-500/20 rounded flex items-center justify-center text-xs text-indigo-300 font-bold">
                {i + 1}
              </span>
              <span className="pt-0.5 leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Code Suggestion */}
      {analysis.codeSuggestion && !compact && (
        <div className="border border-[#1e2340] rounded-xl p-5 bg-[#0b0d14]/60">
          <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3">
            Suggested Fix
          </h4>
          <CodeBlock code={analysis.codeSuggestion} language="tsx" />
        </div>
      )}

      {/* Learn More */}
      {!compact && (
        <div className="border border-[#1e2340] rounded-xl p-5 bg-[#0b0d14]/60">
          <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
            Learn More
          </h4>
          <p className="text-sm text-[#8892b0] leading-relaxed whitespace-pre-line">
            {analysis.learnMore}
          </p>
        </div>
      )}

      {/* Related Patterns */}
      {analysis.relatedPatterns.length > 0 && !compact && (
        <div>
          <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-3">
            Related Patterns
          </h4>
          <div className="flex flex-wrap gap-2">
            {analysis.relatedPatterns.map((p) => (
              <span
                key={p.id}
                className="text-xs px-3 py-1.5 border border-amber-500/20 rounded-md text-amber-300/80 bg-amber-500/5 font-medium"
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
