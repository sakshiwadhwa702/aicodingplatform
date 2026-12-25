import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, tryFastApiText, runPythonBridge } from '@/app/lib/backendBridge';

export async function GET(
  _req: NextRequest,
  { params }: { params: { badge_id: string } }
) {
  const rawId = params.badge_id;
  const isSvg = rawId.endsWith('.svg');
  const badgeId = isSvg ? rawId.slice(0, -4) : rawId;

  if (isSvg) {
    const fastSvg = await tryFastApiText(`/api/badge/${encodeURIComponent(badgeId)}.svg`);
    if (fastSvg && fastSvg.ok) {
      return new NextResponse(fastSvg.text, {
        status: 200,
        headers: { 'Content-Type': 'image/svg+xml' },
      });
    }
    if (fastSvg && fastSvg.status === 404) {
      return NextResponse.json({ status: 'error', message: 'Badge not found' }, { status: 404 });
    }
    try {
      const pyScript = `
import json, sys
from db import SessionLocal, VerificationBadge
from runner import ensure_db_ready
from badge_scanner import render_badge_svg
payload = json.loads(sys.stdin.read() or "{}")
ensure_db_ready()
db = SessionLocal()
try:
    b = db.query(VerificationBadge).filter(VerificationBadge.badge_id == payload.get("badge_id")).first()
    if not b:
        print(json.dumps({"found": False}))
    else:
        print(json.dumps({"found": True, "svg": render_badge_svg(b)}))
finally:
    db.close()
`;
      const res = await runPythonBridge(pyScript, { badge_id: badgeId });
      if (!res?.found) {
        return NextResponse.json({ status: 'error', message: 'Badge not found' }, { status: 404 });
      }
      return new NextResponse(res.svg, {
        status: 200,
        headers: { 'Content-Type': 'image/svg+xml' },
      });
    } catch (err: any) {
      return NextResponse.json({ status: 'error', message: err?.message || 'SVG badge failed' }, { status: 500 });
    }
  }

  const fastRes = await tryFastApiFetch(`/api/badge/${encodeURIComponent(badgeId)}`);
  if (fastRes) {
    if (fastRes.__notFound) {
      return NextResponse.json({ status: 'error', message: 'Badge not found' }, { status: 404 });
    }
    return NextResponse.json(fastRes);
  }

  try {
    const pyScript = `
import json, sys
from main import get_badge_json
from fastapi import HTTPException
payload = json.loads(sys.stdin.read() or "{}")
try:
    print(json.dumps(get_badge_json(payload.get("badge_id", ""))))
except HTTPException:
    print(json.dumps({"status": "not_found"}))
`;
    const data = await runPythonBridge(pyScript, { badge_id: badgeId });
    if (data?.status === 'not_found') {
      return NextResponse.json({ status: 'error', message: 'Badge not found' }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ status: 'error', message: err?.message || 'Badge lookup failed' }, { status: 500 });
  }
}
