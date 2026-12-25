import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  return NextResponse.json({
    has_env_key: hasGemini || hasOpenAI,
    default_provider: hasGemini ? 'gemini' : hasOpenAI ? 'openai' : 'smart-ast',
  });
}

function buildSmartFallbackMentor(payload: {
  problemTitle: string;
  language: string;
  code: string;
  execResult?: any;
  authorship?: any;
  userQuestion?: string;
}): string {
  const { problemTitle, language, code, execResult, authorship, userQuestion } = payload;

  if (authorship?.verdict === 'COPY_PASTE_DETECTED') {
    return `⚠️ Copy-Paste Telemetry Triggered (${authorship.pasted_chars} chars pasted, Human Flow ${authorship.human_flow_pct}%): Before submitting "${problemTitle}", prove authorship in your own words — why does this ${language} approach handle edge cases without extra memory, and what happens if you type the inner condition manually?`;
  }

  if (execResult?.error) {
    const err = execResult.error;
    return `Diagnostic clue for "${problemTitle}" at Line ${err.line} (${err.type}: ${err.message}): Check what variables are in scope and verify your return/syntax structure around line ${err.line} before re-running.`;
  }

  if (execResult?.test_results?.length > 0 && !execResult.passed) {
    const failed = execResult.test_results.find((t: any) => !t.passed);
    if (failed) {
      return `Your ${language} logic ran cleanly, but Case ${failed.case_num} (${failed.input}) returned ${failed.actual} instead of ${failed.expected}. Trace how your loop updates state on boundary inputs like duplicates or empty/single elements.`;
    }
  }

  if (execResult?.ast_analysis?.max_loop_depth >= 2) {
    return `Your code runs, but AST detected nested loops (${execResult.ast_analysis.estimated_complexity}). Can you trade a small amount of space using a Hash Map or Set to drop lookups from O(N) to O(1)?`;
  }

  if (execResult?.passed && authorship?.is_self_written) {
    return `Verified Self-Written Solution (${authorship.human_flow_pct}% Human Flow, ${execResult.execution_time_ms}ms)! Your ${language} implementation passed all ${execResult.total_count} cases in ${execResult.ast_analysis?.estimated_complexity}. Follow-up challenge: how would your memory usage behave on 10^6 streaming inputs?`;
  }

  if (userQuestion?.trim()) {
    const lineCount = code.trim().split(/\r?\n/).length;
    return `Looking at your ${lineCount}-line ${language} draft for "${problemTitle}": focus on breaking the problem into (1) state initialization, (2) single-pass invariant update, and (3) boundary return condition. Add a test run to get line-by-line diagnostics! (Tip: Add a free GEMINI_API_KEY or OPENAI_API_KEY via 🔑 AI Key for live LLM mentoring.)`;
  }

  return `Inspecting "${problemTitle}" in ${language}: Keep your solution modular inside the main function, avoid nested loops where a hash/two-pointer invariant works, and click Run Code to verify both correctness and human authorship.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const problemTitle: string = body.problemTitle || 'DSA Problem';
    const problemDescription: string = (body.problemDescription || '').slice(0, 600);
    const language: string = body.language || 'python';
    const code: string = (body.code || '').slice(0, 3500);
    const execResult = body.execResult || null;
    const authorship = body.authorship || null;
    const userQuestion: string = body.userQuestion || '';

    const clientKey: string = (body.apiKey || '').trim();
    const geminiKey = clientKey.startsWith('AIza') ? clientKey : process.env.GEMINI_API_KEY || '';
    const openaiKey = clientKey.startsWith('sk-') ? clientKey : process.env.OPENAI_API_KEY || '';

    const systemPrompt = `You are Dot.ai, the Socratic Coding Mentor inside Saturn.ai.
STRICT RULES:
1. NEVER write or give away the complete solution code. Guide the student with concise Socratic questions (max 2-3 sentences).
2. Explicitly check Authorship Telemetry: if COPY_PASTE_DETECTED, immediately call out the pasted character count and ask the developer to explain the pasted logic in their own words. If VERIFIED_SELF_WRITTEN, praise authentic coding.
3. If there is a compiler/syntax/runtime error or failed test case, explain WHY that specific line or edge case failed Socratically.`;

    const userPrompt = `Problem: ${problemTitle}
Description: ${problemDescription}
Language: ${language}
Authorship Telemetry: ${JSON.stringify(authorship || {})}
Execution Result: ${JSON.stringify(
      execResult
        ? {
            status: execResult.status,
            error: execResult.error,
            passed_count: execResult.passed_count,
            total_count: execResult.total_count,
            ast: execResult.ast_analysis,
          }
        : 'Not run yet'
    )}
Developer's Question: ${userQuestion || 'Give me a smart diagnostic mentor hint on my current code and authorship.'}

Developer's Current Code:
\`\`\`${language}
${code}
\`\`\``;

    // 1. Try Google Gemini API Key if provided
    if (geminiKey) {
      for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
                  },
                ],
                generationConfig: { temperature: 0.4, maxOutputTokens: 220 },
              }),
            }
          );
          if (resp.ok) {
            const json = await resp.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (text) {
              return NextResponse.json({
                status: 'success',
                provider: `gemini (${model})`,
                hint: text,
              });
            }
          }
        } catch {
          // try next model or fallback
        }
      }
    }

    // 2. Try OpenAI API Key if provided
    if (openaiKey) {
      try {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.4,
            max_tokens: 220,
          }),
        });
        if (resp.ok) {
          const json = await resp.json();
          const text = json?.choices?.[0]?.message?.content?.trim();
          if (text) {
            return NextResponse.json({
              status: 'success',
              provider: 'openai (gpt-4o-mini)',
              hint: text,
            });
          }
        }
      } catch {
        // fallback below
      }
    }

    // 3. Deterministic Code + AST + Authorship Smart Mentor Fallback
    const fallbackHint = buildSmartFallbackMentor({
      problemTitle,
      language,
      code,
      execResult,
      authorship,
      userQuestion,
    });

    return NextResponse.json({
      status: 'success',
      provider: 'smart-ast',
      hint: fallbackHint,
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', hint: err?.message || 'Mentor unavailable' },
      { status: 500 }
    );
  }
}
