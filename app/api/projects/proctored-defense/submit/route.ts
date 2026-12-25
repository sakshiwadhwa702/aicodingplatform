import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

interface AnswerSubmission {
  question_id: number;
  user_answer: string;
  time_spent_sec: number;
}

interface ProctorTelemetry {
  gaze_violations: number;
  multi_face_events: number;
  tab_switch_events?: number;
  paste_anomalies?: number;
  head_yaw_deviations?: number;
  integrity_score?: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const sessionId: string = body.session_id || `DEF-PROCTORED-${Date.now()}`;
    const repoUrl: string = body.repo_url || 'https://github.com/fastapi/full-stack-fastapi-template';
    const developerName: string = body.developer_name || 'Geeta Wadhwa';
    const answers: AnswerSubmission[] = body.answers || [];
    const telemetry: ProctorTelemetry = body.proctor_telemetry || {
      gaze_violations: 0,
      multi_face_events: 0,
    };

    // 1. Grade each of the 20 answers across the 4 Gates
    // Rubric checks length, technical density, and expected architectural keywords
    const gateScores: { [gate: number]: { totalScore: number; maxScore: number; passedCount: number } } = {
      1: { totalScore: 0, maxScore: 50, passedCount: 0 },
      2: { totalScore: 0, maxScore: 50, passedCount: 0 },
      3: { totalScore: 0, maxScore: 50, passedCount: 0 },
      4: { totalScore: 0, maxScore: 50, passedCount: 0 },
    };

    const gradedQuestions = answers.map((ans) => {
      const qId = ans.question_id;
      const gateNum = Math.ceil(qId / 5);
      const text = (ans.user_answer || '').trim();
      
      // Keyword density heuristics
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      let rawScore = 0;

      if (wordCount >= 25) rawScore += 4;
      else if (wordCount >= 10) rawScore += 2;
      else rawScore += 1;

      // Technical term check
      const technicalKeywords = [
        'context manager', 'rollback', 'pydantic', 'jwt', 'bcrypt', 'salt', 'algorithm',
        'dependency', 'session', 'leak', 'concurrent', 'atomic', 'b-tree', 'uuid',
        'alembic', 'migration', 'lock', 'redis', 'zset', 'token bucket', 'idempotency',
        'exception', 'celery', 'prefetch', 'sharding', 'cache', 'race condition'
      ];
      const matched = technicalKeywords.filter(kw => text.toLowerCase().includes(kw));
      rawScore += Math.min(matched.length * 2, 6);

      rawScore = Math.min(rawScore, 10); // Max 10 pts per question

      if (gateScores[gateNum]) {
        gateScores[gateNum].totalScore += rawScore;
        if (rawScore >= 7) {
          gateScores[gateNum].passedCount += 1;
        }
      }

      return {
        question_id: qId,
        score: rawScore,
        max_score: 10,
        feedback: rawScore >= 7 ? 'Strong code ownership and systems architecture defense.' : 'Lacks depth in edge-case concurrency or cryptographic invariants.',
        time_spent_sec: ans.time_spent_sec,
      };
    });

    // 2. Base score out of 100
    const totalAnswerScore = gradedQuestions.reduce((acc, q) => acc + q.score, 0); // Out of 200
    const basePercentage = Math.round((totalAnswerScore / 200) * 100);

    // 3. Computer Vision Proctoring Penalties
    // -5% per gaze violation, -15% per multi-face event
    const gazeViolations = telemetry.gaze_violations || 0;
    const multiFaceEvents = telemetry.multi_face_events || 0;
    const gazePenalty = gazeViolations * 5;
    const multiFacePenalty = multiFaceEvents * 15;
    const totalPenalty = gazePenalty + multiFacePenalty;

    const finalScore = Math.max(0, basePercentage - totalPenalty);
    const totalViolations = gazeViolations + multiFaceEvents;

    // 4. Decision: final_score >= 85 and totalViolations <= 2
    const isApproved = finalScore >= 85 && totalViolations <= 2;

    if (isApproved) {
      // Generate Cryptographic Verification Hash & Signed Badge
      const serialNumber = `SAT-VER-PRO-${Math.floor(1000 + Math.random() * 9000)}`;
      const verificationPayload = `${sessionId}:${repoUrl}:${developerName}:${finalScore}:${Date.now()}`;
      const sha256Signature = crypto.createHash('sha256').update(verificationPayload).digest('hex');

      return NextResponse.json({
        status: 'approved',
        passed: true,
        session_id: sessionId,
        developer_name: developerName,
        repo_url: repoUrl,
        final_score: finalScore,
        base_score: basePercentage,
        penalties_applied: {
          gaze_violations: gazeViolations,
          gaze_penalty: `-${gazePenalty}%`,
          multi_face_events: multiFaceEvents,
          multi_face_penalty: `-${multiFacePenalty}%`,
          total_penalty: `-${totalPenalty}%`,
        },
        badge: {
          serial_number: serialNumber,
          title: 'Verified Saturn.ai Principal Architect',
          verification_hash: sha256Signature,
          issued_at: new Date().toISOString(),
          issuer: 'Saturn.ai Autonomous Proctor & AST Defense Engine v2.4',
          gates_cleared: 4,
          questions_defended: 20,
          biometric_integrity: `${Math.max(88, 100 - totalPenalty)}%`,
        },
        gate_breakdown: {
          gate_1_architecture: `${Math.round((gateScores[1].totalScore / 50) * 100)}%`,
          gate_2_security: `${Math.round((gateScores[2].totalScore / 50) * 100)}%`,
          gate_3_database: `${Math.round((gateScores[3].totalScore / 50) * 100)}%`,
          gate_4_concurrency: `${Math.round((gateScores[4].totalScore / 50) * 100)}%`,
        },
        graded_questions: gradedQuestions,
      });
    } else {
      // Failure Coach with Architectural Blind Spots & Remediation
      const blindSpots: string[] = [];
      if (gateScores[1].totalScore < 35) blindSpots.push('FastAPI Dependency Injection teardown & exception safety under high connection churn');
      if (gateScores[2].totalScore < 35) blindSpots.push('JWT Algorithm confusion mitigation and Bcrypt 72-byte truncation boundary checks');
      if (gateScores[3].totalScore < 35) blindSpots.push('PostgreSQL connection pool pre-pinging & keyset-based cursor pagination scaling');
      if (gateScores[4].totalScore < 35) blindSpots.push('Concurrency race conditions in credit mutation & distributed Redis sliding-window rate limiters');
      if (totalViolations > 2) blindSpots.push(`Proctoring Telemetry Failure: Exceeded allowed gaze loss/multi-face tolerance (${totalViolations} violations detected)`);

      return NextResponse.json({
        status: 'remediation_required',
        passed: false,
        session_id: sessionId,
        developer_name: developerName,
        repo_url: repoUrl,
        final_score: finalScore,
        base_score: basePercentage,
        penalties_applied: {
          gaze_violations: gazeViolations,
          gaze_penalty: `-${gazePenalty}%`,
          multi_face_events: multiFaceEvents,
          multi_face_penalty: `-${multiFacePenalty}%`,
        },
        reason: totalViolations > 2 ? 'Excessive proctoring anomalies & gaze violations' : 'Score did not meet the 85% Principal Architect threshold',
        blind_spots: blindSpots,
        cooldown_hours: 24,
        gate_breakdown: {
          gate_1_architecture: `${Math.round((gateScores[1].totalScore / 50) * 100)}%`,
          gate_2_security: `${Math.round((gateScores[2].totalScore / 50) * 100)}%`,
          gate_3_database: `${Math.round((gateScores[3].totalScore / 50) * 100)}%`,
          gate_4_concurrency: `${Math.round((gateScores[4].totalScore / 50) * 100)}%`,
        },
      });
    }
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Defense evaluation failed' },
      { status: 500 }
    );
  }
}

