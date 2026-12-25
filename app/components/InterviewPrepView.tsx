'use client';

import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  CheckCircle2,
  Clock,
  RotateCcw,
  Award,
  ArrowLeft,
  Loader2,
  Play,
} from 'lucide-react';
import { CourseTrackId } from './CoursesHub';

interface InterviewRound {
  id: number;
  round: string;
  question: string;
  expected_keywords: string[];
  time_limit_sec: number;
}

interface RoundEval {
  score: number;
  verdict: string;
  grader: string;
  feedback: string;
  follow_up?: string;
  matched_concepts: string[];
  missing_concepts: string[];
}

interface InterviewPrepViewProps {
  onBackToCourses?: () => void;
  onScoreEarned?: (avgScore: number) => void;
}

export default function InterviewPrepView({
  onBackToCourses,
  onScoreEarned,
}: InterviewPrepViewProps) {
  const [track, setTrack] = useState<CourseTrackId>('dsa');
  const [company, setCompany] = useState('Google');
  const [difficulty, setDifficulty] = useState('Medium');

  const [isStarting, setIsStarting] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [featuredTitle, setFeaturedTitle] = useState<string | null>(null);
  const [rounds, setRounds] = useState<InterviewRound[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluations, setEvaluations] = useState<Record<number, RoundEval>>({});
  const [timeLeft, setTimeLeft] = useState(120);
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId || currentIdx >= rounds.length) return;
    if (evaluations[rounds[currentIdx]?.id]) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [sessionId, currentIdx, rounds, evaluations]);

  const startSession = async () => {
    setIsStarting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/interview/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ track, company, difficulty }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        setErrorMsg(data.message || 'Could not start interview session.');
        return;
      }
      setSessionId(data.session_id);
      setFeaturedTitle(data.featured_problem?.title || null);
      setRounds(data.rounds || []);
      setCurrentIdx(0);
      setEvaluations({});
      setAnswer('');
      setTimeLeft(120);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Interview service unavailable.');
    } finally {
      setIsStarting(false);
    }
  };

  const submitAnswer = async () => {
    const activeRound = rounds[currentIdx];
    if (!activeRound) return;
    setIsEvaluating(true);
    setErrorMsg(null);

    let apiKey = '';
    try {
      apiKey = window.localStorage.getItem('saturn_ai_key') || '';
    } catch {}

    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track,
          question: activeRound.question,
          expected_keywords: activeRound.expected_keywords,
          answer,
          api_key: apiKey || undefined,
        }),
      });
      const evalData: RoundEval = await res.json();
      const updated = { ...evaluations, [activeRound.id]: evalData };
      setEvaluations(updated);

      const vals = Object.values(updated);
      if (vals.length === rounds.length) {
        const avg = Math.round(vals.reduce((s, v) => s + v.score, 0) / vals.length);
        onScoreEarned?.(avg);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to evaluate response.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Browser SpeechRecognition is not available in this browser. Type your answer below.');
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: any) => {
      const text = event.results?.[0]?.[0]?.transcript || '';
      setAnswer((prev) => (prev ? `${prev} ${text}` : text));
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const evalValues = Object.values(evaluations);
  const completedAll = rounds.length > 0 && evalValues.length === rounds.length;
  const avgScore = evalValues.length
    ? Math.round(evalValues.reduce((sum, e) => sum + e.score, 0) / evalValues.length)
    : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="luminous-white-card p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {onBackToCourses && (
              <button
                onClick={onBackToCourses}
                className="text-xs font-bold text-[#6F52E6] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Courses</span>
              </button>
            )}
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#F2EFFE] text-[#6F52E6] font-bold">
              Live Technical Interview Simulator
            </span>
          </div>
          <h1 className="text-2xl font-editorial font-bold text-slate-900">
            AI Mock Interview Studio
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            4 timed rounds tailored to your track and target company — graded with real-time strengths, missing concepts &amp; follow-ups.
          </p>
        </div>

        {sessionId && (
          <button
            onClick={() => {
              setSessionId(null);
              setRounds([]);
              setEvaluations({});
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Interview</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#BE123C] font-medium">
          {errorMsg}
        </div>
      )}

      {/* Setup Card */}
      {!sessionId && (
        <div className="luminous-white-card p-6 rounded-3xl space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Course Track</label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as CourseTrackId)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#6F52E6]"
              >
                <option value="dsa">DSA &amp; Algorithms</option>
                <option value="ml_debug">Machine Learning &amp; MLOps</option>
                <option value="ai_agents">AI &amp; Agentic Systems</option>
                <option value="system_design">System Design &amp; Scale</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Target Company Style</label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#6F52E6]"
              >
                {['Google', 'OpenAI', 'Meta', 'Nvidia', 'Amazon', 'Microsoft', 'Apple'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Difficulty Level</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#6F52E6]"
              >
                <option value="Easy">Entry / Intern (Easy)</option>
                <option value="Medium">SDE / ML Engineer (Medium)</option>
                <option value="Hard">Senior / Staff (Hard)</option>
              </select>
            </div>
          </div>

          <button
            onClick={startSession}
            disabled={isStarting}
            className="w-full py-3 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isStarting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing 4 Interview Rounds...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-[#34D399]" />
                <span>Start 4-Round Technical Interview</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Active Round Card */}
      {sessionId && rounds[currentIdx] && (
        <div className="luminous-white-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#6F52E6] text-white text-[11px] font-bold">
                {rounds[currentIdx].round}
              </span>
              <span className="text-xs text-slate-500 font-semibold">
                {company} &bull; Round {currentIdx + 1} of {rounds.length}
              </span>
              {featuredTitle && currentIdx === 0 && (
                <span className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                  Ref: {featuredTitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-[#6F52E6]" />
              <span>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200">
            <p className="text-sm font-bold text-slate-900 leading-relaxed">
              {rounds[currentIdx].question}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Your Answer (Typed or Voice)</span>
              <button
                type="button"
                onClick={startVoiceInput}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isListening
                    ? 'bg-rose-100 text-rose-700 border border-rose-200'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isListening ? 'Listening...' : 'Speak Answer'}</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={Boolean(evaluations[rounds[currentIdx].id])}
              placeholder="Walk through your algorithm/architecture, time & space complexity, and edge cases..."
              className="w-full p-3.5 rounded-2xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#6F52E6]"
            />
          </div>

          {!evaluations[rounds[currentIdx].id] ? (
            <button
              onClick={submitAnswer}
              disabled={isEvaluating || !answer.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#6F52E6] hover:bg-[#5E42D4] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Evaluating Response...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Round Answer</span>
                </>
              )}
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-[#F2EFFE] border border-[#DDD5FA] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#6F52E6]" />
                  <span className="text-sm font-extrabold text-slate-900">
                    Score: {evaluations[rounds[currentIdx].id].score}/100 ({evaluations[rounds[currentIdx].id].verdict})
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#6F52E6]">
                  Grader: {evaluations[rounds[currentIdx].id].grader}
                </span>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                {evaluations[rounds[currentIdx].id].feedback}
              </p>
              {evaluations[rounds[currentIdx].id].follow_up && (
                <p className="text-xs font-semibold text-[#4C1D95]">
                  Follow-up Probe: {evaluations[rounds[currentIdx].id].follow_up}
                </p>
              )}
              <div className="flex items-center gap-2 flex-wrap text-[10px]">
                {evaluations[rounds[currentIdx].id].matched_concepts.map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded bg-[#ECFDF5] text-[#15803D] font-bold">
                    ✓ {c}
                  </span>
                ))}
                {evaluations[rounds[currentIdx].id].missing_concepts.map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold">
                    + Consider: {c}
                  </span>
                ))}
              </div>

              {currentIdx < rounds.length - 1 && (
                <button
                  onClick={() => {
                    setCurrentIdx((i) => i + 1);
                    setAnswer('');
                    setTimeLeft(120);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
                >
                  Next Round &rarr;
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Final Score Summary */}
      {completedAll && (
        <div className="luminous-white-card p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-[#10B981]/40">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Interview Complete — Average Score: {avgScore}/100
              </h3>
              <p className="text-xs text-slate-600">
                {avgScore >= 75
                  ? 'Strong Ready Verdict! Your technical clarity and trade-off explanations meet target bar.'
                  : 'Good progress! Practice the highlighted missing concepts and try another round.'}
              </p>
            </div>
          </div>
          <button
            onClick={startSession}
            className="px-4 py-2.5 rounded-xl bg-[#6F52E6] text-white text-xs font-bold cursor-pointer shrink-0"
          >
            Retake Another Set
          </button>
        </div>
      )}
    </div>
  );
}
