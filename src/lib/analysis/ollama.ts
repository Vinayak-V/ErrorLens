/**
 * Optional Ollama integration for richer AI-powered explanations.
 * Falls back silently if Ollama is not available.
 */

import type { DiagnosisResult, NormalizedInput } from '@/types';

const OLLAMA_BASE_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.2';
const OLLAMA_TIMEOUT = 15000; // 15 seconds

/**
 * Check if Ollama is available on the local machine.
 */
export async function isOllamaAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(OLLAMA_BASE_URL, {
      method: 'HEAD',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Enrich a diagnosis using Ollama for a more detailed, context-aware explanation.
 * Returns the original diagnosis unchanged if Ollama is unavailable or errors.
 */
export async function enrichWithOllama(
  diagnosis: DiagnosisResult,
  input: NormalizedInput
): Promise<DiagnosisResult> {
  try {
    const available = await isOllamaAvailable();
    if (!available) return diagnosis;

    const prompt = buildPrompt(diagnosis, input);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT);

    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.3, // low temperature for factual responses
          num_predict: 500,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) return diagnosis;

    const data = await res.json();
    const ollamaResponse = data.response?.trim();

    if (!ollamaResponse) return diagnosis;

    // Merge Ollama's enrichment into the diagnosis
    return {
      ...diagnosis,
      learnMore: `${diagnosis.learnMore}\n\n---\n\n**AI-Enhanced Explanation (Ollama):**\n${ollamaResponse}`,
      ollamaEnriched: true,
    };
  } catch {
    // Silently fall back to the original diagnosis
    return diagnosis;
  }
}

/**
 * Build the prompt for Ollama.
 */
function buildPrompt(diagnosis: DiagnosisResult, input: NormalizedInput): string {
  return `You are a JavaScript/TypeScript debugging assistant. A developer encountered this error:

Error: ${input.original}

${input.codeSnippet ? `Code:\n\`\`\`\n${input.codeSnippet}\n\`\`\`\n` : ''}
Framework: ${input.framework}

Our analysis identified the root cause as: ${diagnosis.rootCause}

Please provide a brief (3-5 sentences), practical explanation of:
1. Why this specific error happens in this context
2. The most common fix pattern
3. How to prevent it in the future

Be concise, specific, and actionable. Don't repeat what I already told you.`;
}
