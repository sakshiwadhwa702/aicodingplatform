import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!body?.repo_url || !String(body.repo_url).trim()) {
      return NextResponse.json({ status: 'error', message: 'repo_url is required' }, { status: 400 });
    }

    const fastRes = await tryFastApiFetch(
      '/api/badge/scan',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
      25000
    );
    if (fastRes && !fastRes.__notFound) {
      return NextResponse.json(fastRes);
    }

    const pyScript = `
import json, sys
from badge_scanner import scan_github_repository
payload = json.loads(sys.stdin.read() or "{}")
res = scan_github_repository(
    repo_url=payload.get("repo_url", ""),
    tier=payload.get("tier", "advanced"),
    github_token=payload.get("github_token"),
    defense_answers=payload.get("defense_answers"),
    api_key=payload.get("api_key"),
)
print(json.dumps(res))
`;
    const data = await runPythonBridge(pyScript, body, 28000);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Badge scan failed' },
      { status: 500 }
    );
  }
}
