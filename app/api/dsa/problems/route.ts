import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const track = searchParams.get('track') || 'dsa';
  const difficulty = searchParams.get('difficulty') || '';
  const company = searchParams.get('company') || '';
  const topic = searchParams.get('topic') || '';
  const search = searchParams.get('search') || '';
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '3000';

  const qs = new URLSearchParams();
  if (track) qs.set('track', track);
  if (difficulty) qs.set('difficulty', difficulty);
  if (company) qs.set('company', company);
  if (topic) qs.set('topic', topic);
  if (search) qs.set('search', search);
  qs.set('page', page);
  qs.set('limit', limit);

  const fastRes = await tryFastApiFetch(`/api/dsa/problems?${qs.toString()}`);
  if (fastRes && !fastRes.__notFound) {
    return NextResponse.json(fastRes);
  }

  try {
    const pyScript = `
import json, sys
from main import _query_problems
payload = json.loads(sys.stdin.read() or "{}")
res = _query_problems(
    track=payload.get("track") or "dsa",
    difficulty=payload.get("difficulty") or None,
    company=payload.get("company") or None,
    topic=payload.get("topic") or None,
    search=payload.get("search") or None,
    page=int(payload.get("page") or 1),
    limit=int(payload.get("limit") or 3000),
)
print(json.dumps(res))
`;
    const data = await runPythonBridge(pyScript, { track, difficulty, company, topic, search, page, limit });
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Failed to load DSA problems' },
      { status: 500 }
    );
  }
}
