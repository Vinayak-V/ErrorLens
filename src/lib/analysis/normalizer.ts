import type { NormalizedInput, Framework, Tag } from '@/types';

/**
 * Normalizes raw user input into a structured format for pattern matching.
 */
export function normalizeInput(
  errorMessage: string,
  codeSnippet: string | undefined,
  framework: Framework,
  tags: Tag[],
  context: string | undefined
): NormalizedInput {
  const original = errorMessage.trim();
  const lines = original.split(/\r?\n/);

  // Extract error name (e.g., "TypeError", "ReferenceError")
  const errorNameMatch = original.match(
    /^(TypeError|ReferenceError|SyntaxError|RangeError|Error|URIError|EvalError|InternalError):/m
  );
  const errorName = errorNameMatch ? errorNameMatch[1] : null;

  // Separate stack frames from the error message body
  const stackFrames: string[] = [];
  const bodyLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.startsWith('at ') ||
      /^\s+at\s/.test(line) ||
      /^\s*\^+\s*$/.test(line) ||
      /^(\s+)?\d+\s*\|/.test(line) ||
      /^(.*):(\d+):(\d+)$/.test(trimmed)
    ) {
      stackFrames.push(trimmed);
    } else if (trimmed.length > 0) {
      bodyLines.push(trimmed);
    }
  }

  const errorBody = bodyLines.join(' ').toLowerCase();

  // Extract keywords for matching
  const keywords = extractKeywords(errorBody);

  // Detect framework from error content if user selected generic
  const detectedFramework = framework !== 'generic' ? framework : detectFramework(errorBody, codeSnippet || '');

  return {
    original,
    errorName,
    errorBody,
    stackFrames,
    codeSnippet: codeSnippet?.trim() || null,
    framework: detectedFramework,
    tags,
    context: context?.trim() || null,
    keywords,
  };
}

/**
 * Extract searchable keywords from the error body.
 */
function extractKeywords(text: string): string[] {
  // Remove common noise words and split into unique words
  const noise = new Set([
    'the', 'a', 'an', 'is', 'was', 'in', 'on', 'at', 'to', 'for', 'of',
    'with', 'by', 'from', 'or', 'and', 'not', 'but', 'if', 'that', 'this',
    'it', 'as', 'be', 'are', 'were', 'has', 'have', 'been', 'do', 'did',
    'will', 'would', 'could', 'should', 'can',
  ]);

  return text
    .replace(/[^a-z0-9\s_.-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !noise.has(w))
    .filter((w, i, arr) => arr.indexOf(w) === i); // unique
}

/**
 * Detect framework from error content when user hasn't specified one.
 */
function detectFramework(errorBody: string, codeSnippet: string): Framework {
  const combined = `${errorBody} ${codeSnippet}`.toLowerCase();

  // Next.js indicators
  if (
    combined.includes('next') ||
    combined.includes('getserversideprops') ||
    combined.includes('getstaticprops') ||
    combined.includes('next/navigation') ||
    combined.includes('next/router') ||
    combined.includes('_app') ||
    combined.includes('_document') ||
    combined.includes('app router') ||
    combined.includes('middleware')
  ) {
    return 'nextjs';
  }

  // React indicators
  if (
    combined.includes('usestate') ||
    combined.includes('useeffect') ||
    combined.includes('useref') ||
    combined.includes('jsx') ||
    combined.includes('react') ||
    combined.includes('component') ||
    combined.includes('render') ||
    combined.includes('hook')
  ) {
    return 'react';
  }

  // Node.js indicators
  if (
    combined.includes('require(') ||
    combined.includes('process.') ||
    combined.includes('__dirname') ||
    combined.includes('module.exports') ||
    combined.includes('express') ||
    combined.includes('fs.') ||
    combined.includes('node:')
  ) {
    return 'nodejs';
  }

  // TypeScript indicators
  if (
    combined.includes('ts(') ||
    combined.includes('ts2') ||
    combined.includes('type \'') ||
    combined.includes('interface ') ||
    combined.includes('.tsx') ||
    combined.includes('.ts:')
  ) {
    return 'typescript';
  }

  return 'generic';
}
