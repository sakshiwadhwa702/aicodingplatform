import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const fastRes = await tryFastApiFetch('/api/telemetry/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (fastRes && !fastRes.__notFound) {
      return NextResponse.json(fastRes);
    }

    const pyScript = `
import json, sys
from main import sync_telemetry, TelemetrySyncRequest
payload = json.loads(sys.stdin.read() or "{}")
res = sync_telemetry(TelemetrySyncRequest(**payload))
print(json.dumps(res))
`;
    const data = await runPythonBridge(pyScript, body);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Telemetry sync failed' },
      { status: 500 }
    );
  }
}
