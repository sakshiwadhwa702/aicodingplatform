import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const slug = params.slug;

  const fastRes = await tryFastApiFetch(`/api/dsa/problems/${encodeURIComponent(slug)}`);
  if (fastRes) {
    if (fastRes.__notFound) {
      return NextResponse.json({ status: 'error', message: 'Problem not found' }, { status: 404 });
    }
    return NextResponse.json(fastRes);
  }

  try {
    const pyScript = `
import json, sys
from main import _get_problem_detail
from fastapi import HTTPException
payload = json.loads(sys.stdin.read() or "{}")
try:
    res = _get_problem_detail(payload.get("slug", ""))
    print(json.dumps(res))
except HTTPException:
    print(json.dumps({"status": "not_found"}))
`;
    const data = await runPythonBridge(pyScript, { slug });
    if (data?.status === 'not_found') {
      return NextResponse.json({ status: 'error', message: 'Problem not found' }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Failed to fetch problem detail' },
      { status: 500 }
    );
  }
}
