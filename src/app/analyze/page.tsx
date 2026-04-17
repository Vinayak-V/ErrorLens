'use client';

import { useState, useEffect, useRef } from 'react';
import { ErrorInputForm } from '@/components/analyzer/ErrorInputForm';
import { DiagnosisCard } from '@/components/analyzer/DiagnosisCard';
import { FileSearch, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import type { Analysis } from '@/types';

export default function AnalyzePage() {
  const [result, setResult] = useState<Analysis | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.analyze-header', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });
      gsap.from('.analyze-form', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.2,
        ease: 'power3.out',
      });
      gsap.from('.analyze-result', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.3,
        ease: 'power3.out',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {/* Header */}
        <div className="analyze-header mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
                Analyze
              </h1>
            </div>
          </div>
          <p className="text-[#8892b0] text-base">
            Paste your error message, stack trace, or console output below. We&rsquo;ll match it against our pattern database and generate a detailed diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input */}
          <div className="analyze-form">
            <div className="border border-[#1e2340] rounded-xl p-6 bg-[#0b0d14]/60">
              <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-5">
                Input
              </h2>
              <ErrorInputForm onResult={setResult} />
            </div>
          </div>

          {/* Results */}
          <div className="analyze-result">
            {result ? (
              <div className="border border-[#1e2340] rounded-xl p-6 bg-[#0b0d14]/60">
                <h2 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-5">
                  Diagnosis
                </h2>
                <DiagnosisCard analysis={result} compact />
              </div>
            ) : (
              <div className="border border-[#1e2340] border-dashed rounded-xl flex flex-col items-center justify-center py-24 text-center px-6 bg-gradient-to-br from-indigo-500/5 to-transparent">
                <div className="w-16 h-16 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-5">
                  <FileSearch className="h-7 w-7 text-indigo-400/60" />
                </div>
                <h3 className="text-base font-bold text-[#8892b0] mb-2">
                  No Analysis Yet
                </h3>
                <p className="text-sm text-[#6b7394] max-w-xs">
                  Paste an error on the left and click &ldquo;Analyze Error&rdquo; to see a structured diagnosis with root cause, fix steps, and code suggestions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
