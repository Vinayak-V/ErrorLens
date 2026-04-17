'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowRight, X } from 'lucide-react';
import type { Framework, Tag, Analysis } from '@/types';

const FRAMEWORKS: { value: Framework; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'nextjs', label: 'Next.js' },
  { value: 'nodejs', label: 'Node.js' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'generic', label: 'Generic JS' },
];

const TAGS: Tag[] = [
  'build error',
  'runtime error',
  'fetch error',
  'state bug',
  'async bug',
  'type error',
  'hook error',
  'ssr error',
];

const tagColors: Record<string, { active: string; inactive: string }> = {
  'build error': { active: 'bg-orange-500/20 text-orange-300 border-orange-500/40', inactive: 'text-orange-400/60 border-orange-500/20 hover:border-orange-500/40' },
  'runtime error': { active: 'bg-red-500/20 text-red-300 border-red-500/40', inactive: 'text-red-400/60 border-red-500/20 hover:border-red-500/40' },
  'fetch error': { active: 'bg-blue-500/20 text-blue-300 border-blue-500/40', inactive: 'text-blue-400/60 border-blue-500/20 hover:border-blue-500/40' },
  'state bug': { active: 'bg-purple-500/20 text-purple-300 border-purple-500/40', inactive: 'text-purple-400/60 border-purple-500/20 hover:border-purple-500/40' },
  'async bug': { active: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40', inactive: 'text-cyan-400/60 border-cyan-500/20 hover:border-cyan-500/40' },
  'type error': { active: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', inactive: 'text-indigo-400/60 border-indigo-500/20 hover:border-indigo-500/40' },
  'hook error': { active: 'bg-pink-500/20 text-pink-300 border-pink-500/40', inactive: 'text-pink-400/60 border-pink-500/20 hover:border-pink-500/40' },
  'ssr error': { active: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', inactive: 'text-emerald-400/60 border-emerald-500/20 hover:border-emerald-500/40' },
};

interface ErrorInputFormProps {
  onResult: (analysis: Analysis) => void;
}

export function ErrorInputForm({ onResult }: ErrorInputFormProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [framework, setFramework] = useState<Framework>('generic');
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (tag: Tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!errorMessage.trim()) {
      setError('Please enter an error message or stack trace.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorMessage: errorMessage.trim(),
          codeSnippet: codeSnippet.trim() || undefined,
          framework,
          tags: selectedTags,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Analysis failed');
      }

      const data = await res.json();
      onResult(data.analysis);
      router.push(`/history/${data.analysis.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Error Message */}
      <div>
        <label htmlFor="error-message" className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
          Error Message / Stack Trace <span className="text-red-400">*</span>
        </label>
        <textarea
          id="error-message"
          placeholder="Paste your error here..."
          value={errorMessage}
          onChange={(e) => setErrorMessage(e.target.value)}
          className="w-full min-h-[140px] bg-[#08090e] border border-[#1e2340] rounded-lg px-4 py-3 text-sm text-white placeholder-[#4a5278] focus:border-indigo-500/50 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 resize-y font-mono transition-all"
          disabled={isLoading}
        />
      </div>

      {/* Code Snippet */}
      <div>
        <label htmlFor="code-snippet" className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
          Code Snippet <span className="text-[#4a5278] font-normal">(optional)</span>
        </label>
        <textarea
          id="code-snippet"
          placeholder="Paste relevant code..."
          value={codeSnippet}
          onChange={(e) => setCodeSnippet(e.target.value)}
          className="w-full min-h-[100px] bg-[#08090e] border border-[#1e2340] rounded-lg px-4 py-3 text-sm text-white placeholder-[#4a5278] focus:border-indigo-500/50 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 resize-y font-mono transition-all"
          disabled={isLoading}
        />
      </div>

      {/* Framework */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
            Framework
          </label>
          <select
            value={framework}
            onChange={(e) => setFramework(e.target.value as Framework)}
            disabled={isLoading}
            className="w-full bg-[#08090e] border border-[#1e2340] rounded-lg px-4 py-2.5 text-sm text-white focus:border-indigo-500/50 focus:outline-none appearance-none cursor-pointer transition-colors"
          >
            {FRAMEWORKS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
            Tags <span className="text-[#4a5278] font-normal">(optional)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((tag) => {
              const colors = tagColors[tag] || { active: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', inactive: 'text-[#6b7394] border-[#1e2340] hover:border-indigo-500/30' };
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-all ${
                    selectedTags.includes(tag) ? colors.active : colors.inactive
                  }`}
                >
                  {tag}
                  {selectedTags.includes(tag) && <X className="inline h-3 w-3 ml-1" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400 bg-red-500/5">
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || !errorMessage.trim()}
        className="w-full btn-gradient py-3 text-sm font-bold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing...</span>
          </>
        ) : (
          <>
            <span>Analyze Error</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
