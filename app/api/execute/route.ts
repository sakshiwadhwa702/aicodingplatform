import { NextRequest, NextResponse } from 'next/server';
import { tryFastApiFetch, runPythonBridge } from '@/app/lib/backendBridge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const language: string = body.language || 'python';
    const code: string = body.code || '';
    const problem_slug: string | null = body.problem_slug || null;
    const mode: string = body.mode || 'run';
    const telemetry: Record<string, any> | null = body.telemetry || null;
    const user_id: string = body.user_id || 'geetawadhwa';

    if (!code.trim()) {
      return NextResponse.json({
        status: 'syntax_error',
        language,
        mode,
        passed: false,
        passed_count: 0,
        total_count: 0,
        execution_time_ms: 0,
        stdout: '',
        stderr: 'Editor is empty. Write your solution before running.',
        error: { type: 'EmptyCodeError', message: 'Editor cannot be empty.', line: 1, column: 1 },
        test_results: [],
        ast_analysis: { valid: false, max_loop_depth: 0, estimated_complexity: 'N/A', quality_score: 0, warnings: [] },
        sls: { logic_score: 0, delta: 0, rank_label: 'Empty Submission' },
        authorship: {
          verdict: 'STUB_UNMODIFIED',
          is_self_written: false,
          human_flow_pct: 100,
          self_typed_chars: 0,
          pasted_chars: 0,
          paste_events: 0,
          keystroke_count: 0,
          wpm: 0,
          summary: 'Editor is empty.',
        },
      });
    }

    const fastRes = await tryFastApiFetch(
      '/api/execute',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code, problem_slug, mode, telemetry, user_id }),
      },
      15000
    );
    if (fastRes && !fastRes.__notFound) {
      return NextResponse.json(fastRes);
    }

    const pyScript = `
import json, sys
from runner import execute_code_submission
payload = json.loads(sys.stdin.read() or "{}")
res = execute_code_submission(
    payload.get("language", "python"),
    payload.get("code", ""),
    payload.get("problem_slug"),
    payload.get("telemetry"),
    payload.get("mode", "run"),
    payload.get("user_id", "geetawadhwa"),
)
print(json.dumps(res))
`;
    const result = await runPythonBridge(pyScript, { language, code, problem_slug, mode, telemetry, user_id }, 18000);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      {
        status: 'runtime_error',
        passed: false,
        passed_count: 0,
        total_count: 0,
        execution_time_ms: 0,
        stdout: '',
        stderr: err?.message || 'Execution engine error',
        error: { type: 'EngineError', message: err?.message || 'Execution failed', line: 1, column: 1 },
        test_results: [],
        ast_analysis: { valid: false, max_loop_depth: 0, estimated_complexity: 'N/A', quality_score: 0, warnings: [] },
        sls: { logic_score: 0, delta: 0, rank_label: 'Engine Error' },
      },
      { status: 500 }
    );
  }
}
