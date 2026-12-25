import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const fastRes = await tryFastApiFetch('/api/interview/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (fastRes && !fastRes.__notFound) {
      return NextResponse.json(fastRes);
    }

    const pyScript = `
import json, sys
from main import start_mock_interview, InterviewStartRequest
payload = json.loads(sys.stdin.read() or "{}")
print(json.dumps(start_mock_interview(InterviewStartRequest(**payload))))
`;
    const data = await runPythonBridge(pyScript, body);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Failed to start mock interview' },
      { status: 500 }
    );
  }
}
