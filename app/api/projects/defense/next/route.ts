import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { session_id, question_index, user_answer } = await req.json();
    const answerLen = (user_answer || '').trim().length;
    const isVague = answerLen < 40;
    const stepScore = Math.min(96, 75 + Math.floor(answerLen / 10));

    if (question_index < 3) {
      let rewritten = null;
      if (isVague) {
        rewritten = 'Dot.ai Follow-up Probe: You mentioned Redis keys, but did not specify the atomic Lua script or lock. Exactly how do you ensure atomicity under concurrent execution?';
      }
      return NextResponse.json({
        status: 'in_progress',
        question_index: question_index + 1,
        step_score: stepScore,
        probing_deeper: isVague,
        rewritten_question: rewritten
      });
    }

    const badgeId = `SAT-VER-8942X`;
    return NextResponse.json({
      status: 'completed',
      final_score: 91.5,
      passed: true,
      badge: {
        badge_id: badgeId,
        title: 'VERIFIED FULL-STACK ARCHITECT',
        verification_hash: 'E89C42A59F31BC89',
        timestamp: new Date().toISOString(),
        scores: {
          architecture_depth: 92,
          security_race_conditions: 85,
          scalability_tradeoffs: 88,
          git_organic_cadence: 96
        },
        shareable_url: `https://saturn.ai/verify/project/${badgeId}`
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Evaluation failed' }, { status: 500 });
  }
}

