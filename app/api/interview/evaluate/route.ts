import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const fastRes = await tryFastApiFetch(
      '/api/interview/evaluate',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
      12000
    );
    if (fastRes && !fastRes.__notFound) {
      return NextResponse.json(fastRes);
    }

    const pyScript = `
import json, sys
from main import evaluate_mock_interview, InterviewEvaluateRequest
payload = json.loads(sys.stdin.read() or "{}")
print(json.dumps(evaluate_mock_interview(InterviewEvaluateRequest(**payload))))
`;
    const data = await runPythonBridge(pyScript, body, 15000);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Failed to evaluate interview answer' },
      { status: 500 }
    );
  }
}
