import { spawn } from 'child_process';
import path from 'path';

const FASTAPI_BASE =
  process.env.SATURN_FASTAPI_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000';

export async function tryFastApiFetch(
  endpoint: string,
  init?: RequestInit,
  timeoutMs = 2500
): Promise<any | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`${FASTAPI_BASE}${endpoint}`, {
      ...init,
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (res.ok) {
      return await res.json();
    }
    if (res.status === 404) {
      return { __notFound: true };
    }
    return null;
  } catch {
    return null;
  }
}

export async function tryFastApiText(
  endpoint: string,
  timeoutMs = 2500
): Promise<{ ok: boolean; status: number; text: string; contentType: string } | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`${FASTAPI_BASE}${endpoint}`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      text,
      contentType: res.headers.get('content-type') || 'text/plain',
    };
  } catch {
    return null;
  }
}

export function runPythonBridge(
  script: string,
  stdinPayload?: unknown,
  timeoutMs = 15000
): Promise<any> {
  return new Promise((resolve, reject) => {
    const backendDir = path.join(process.cwd(), 'backend');
    const proc = spawn('python', ['-c', script], {
      cwd: backendDir,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });

    let stdout = '';
    let stderr = '';
    const timeout = setTimeout(() => {
      proc.kill();
      reject(new Error('Backend bridge timed out'));
    }, timeoutMs);

    proc.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    proc.on('close', (code) => {
      clearTimeout(timeout);
      const trimmed = stdout.trim();
      const lastLine = trimmed.split(/\r?\n/).pop() || '';
      if (code === 0 && lastLine) {
        try {
          resolve(JSON.parse(lastLine));
          return;
        } catch {
          // fall through
        }
      }
      reject(new Error(stderr || trimmed || `Python bridge exited with code ${code}`));
    });

    if (stdinPayload !== undefined) {
      proc.stdin.write(JSON.stringify(stdinPayload));
    }
    proc.stdin.end();
  });
}
