import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { getSessionId } from '@/lib/session';
import { historyFilterSchema } from '@/lib/schemas';

export async function GET(request: Request) {
  try {
    const sessionId = await getSessionId();
    const { searchParams } = new URL(request.url);

    // Parse filters from query params
    const filterObj = Object.fromEntries(searchParams.entries());
    const parsed = historyFilterSchema.safeParse(filterObj);
    
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid filters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const { analyses, total } = await store.list(sessionId, parsed.data);

    return NextResponse.json({ success: true, analyses, total }, { status: 200 });
  } catch (error) {
    console.error('History list error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
