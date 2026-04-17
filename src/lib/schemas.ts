import { z } from 'zod';

// ---- Analyze request schema ----
export const analyzeRequestSchema = z.object({
  errorMessage: z
    .string()
    .min(1, 'Error message is required')
    .max(10000, 'Error message is too long'),
  codeSnippet: z.string().max(20000).optional().default(''),
  framework: z.enum(['react', 'nextjs', 'nodejs', 'typescript', 'generic']).default('generic'),
  tags: z
    .array(
      z.enum([
        'build error',
        'runtime error',
        'fetch error',
        'state bug',
        'async bug',
        'type error',
        'hook error',
        'ssr error',
      ])
    )
    .default([]),
  context: z.string().max(2000).optional().default(''),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

// ---- History filter schema ----
export const historyFilterSchema = z.object({
  framework: z.enum(['react', 'nextjs', 'nodejs', 'typescript', 'generic']).optional(),
  category: z
    .enum([
      'runtime', 'build', 'fetch', 'state', 'async',
      'type', 'import', 'hooks', 'routing', 'ssr', 'config', 'unknown',
    ])
    .optional(),
  isFixed: z
    .string()
    .optional()
    .transform((v) => (v === 'true' ? true : v === 'false' ? false : undefined)),
  search: z.string().max(500).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

// ---- Toggle fixed schema ----
export const toggleFixedSchema = z.object({
  isFixed: z.boolean(),
});

// ---- Save to knowledge base schema ----
export const saveKnowledgeSchema = z.object({
  analysisId: z.string().uuid(),
  patternName: z.string().min(1).max(200),
  triggerPhrases: z.array(z.string()).min(1),
  frameworks: z.array(z.enum(['react', 'nextjs', 'nodejs', 'typescript', 'generic'])).min(1),
  category: z.enum([
    'runtime', 'build', 'fetch', 'state', 'async',
    'type', 'import', 'hooks', 'routing', 'ssr', 'config', 'unknown',
  ]),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
});
