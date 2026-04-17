import { NextResponse } from 'next/server';
import { analyzeError } from '@/lib/analysis/analyze-error';
import { getStore } from '@/lib/store';
import { getSessionId } from '@/lib/session';
import { analyzeRequestSchema } from '@/lib/schemas';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    const parsed = analyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Get or create session
    const sessionId = await getSessionId();

    // Run analysis pipeline
    const analysis = await analyzeError(parsed.data, sessionId);

    // Save to store
    const store = getStore();
    await store.save(analysis);

    return NextResponse.json({ success: true, analysis }, { status: 200 });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
