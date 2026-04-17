import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { getSessionId } from '@/lib/session';
import { toggleFixedSchema } from '@/lib/schemas';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionId = await getSessionId();
    const body = await request.json();

    const parsed = toggleFixedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input' },
        { status: 400 }
      );
    }

    const store = getStore();
    const analysis = await store.toggleFixed(id, sessionId, parsed.data.isFixed);

    if (!analysis) {
      return NextResponse.json(
        { success: false, error: 'Analysis not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, analysis }, { status: 200 });
  } catch (error) {
    console.error('Toggle fixed error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
