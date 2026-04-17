import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { getSessionId } from '@/lib/session';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionId = await getSessionId();
    const store = getStore();
    const analysis = await store.getById(id, sessionId);

    if (!analysis) {
      return NextResponse.json(
        { success: false, error: 'Analysis not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, analysis }, { status: 200 });
  } catch (error) {
    console.error('History detail error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
