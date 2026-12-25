'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  Mic,
  MicOff,
  FileCode2,
  ArrowRight,
  X,
  Sparkles,
  Copy,
  Check,
  Github,
  Award,
  Loader2,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';

interface RepoQuestion {
  id: number | string;
  level: 'basic' | 'intermediate' | 'advanced' | string;
  file: string;
  line_range?: string;
  symbol: string;
  snippet?: string;
  question: string;
}

interface ScanPayload {
  status: string;
  repo_url: string;
  owner_repo: string;
  source: string;
  stars: number;
  language: string;
  commits: { sha: string; author: string; message: string; date: string }[];
  sampled_files?: string[];
  total_tree_files?: number;
  achieved_tier: string;
  overall_score: number;
  badge_id: string | null;
  sha256_hash: string | null;
  svg_url: string | null;
  markdown_badge: string | null;
  badge_svg: string | null;
  tiers: {
    basic: {
      score: number;
      checks: { label: string; passed: boolean }[];
      leaked_secrets: string[];
      file_count: number;
    };
    intermediate: {
      score: number;
      has_tests: boolean;
      analyzed_code_files: number;
      total_functions: number;
      max_loop_nesting: number;
      error_handling_files: number;
    };
    advanced: {
      score: number;
      defense_required: boolean;
      questions: RepoQuestion[];
      evaluation: {
        score: number;
        summary: string;
        grader: string;
      };
    };
  };
}

interface ProctoredDefenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBadgeEarned?: (badgeData: any) => void;
  onDefenseTerminated?: (penaltyPct: number, cooldownHours: number) => void;
}

type Stage = 'scan' | 'basic' | 'intermediate' | 'advanced' | 'badge';

export default function ProctoredDefenseModal({
  isOpen,
  onClose,
  onBadgeEarned,
}: ProctoredDefenseModalProps) {
  const [stage, setStage] = useState<Stage>('scan');
  const [repoUrl, setRepoUrl] = useState('https://github.com/fastapi/full-stack-fastapi-template');
  const [githubToken, setGithubToken] = useState('');

  const [isScanning, setIsScanning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanData, setScanData] = useState<ScanPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copiedType, setCopiedType] = useState<'md' | 'hash' | 'svg' | null>(null);
  const [listeningId, setListeningId] = useState<string | null>(null);

  // Optional Live Webcam Proctor (Advanced Tier)
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraErr, setCameraErr] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const toggleCamera = async () => {
    if (cameraOn) {
      stopCamera();
      return;
    }
    try {
      setCameraErr(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraErr('Camera permission blocked or unavailable — continuing without webcam.');
    }
  };

  if (!isOpen) return null;

  const getApiKey = () => {
    try {
      return window.localStorage.getItem('saturn_ai_key') || '';
    } catch {
      return '';
    }
  };

  const handleInitialScan = async () => {
    if (!repoUrl.trim()) {
      setErrorMsg('Please paste a public GitHub repository URL.');
      return;
    }
    setIsScanning(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/badge/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repo_url: repoUrl.trim(),
          tier: 'advanced',
          github_token: githubToken.trim() || undefined,
          api_key: getApiKey() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        setErrorMsg(data.detail || data.message || 'Could not scan repository.');
        return;
      }
      setScanData(data);
      setAnswers({});
      setStage('basic');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to connect to GitHub Verification API.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleMintFinalBadge = async (targetTier: 'basic' | 'intermediate' | 'advanced') => {
    if (!scanData) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    const questions = scanData.tiers.advanced.questions || [];
    const payloadAnswers =
      targetTier === 'advanced'
        ? questions.map((q) => ({
            question_id: String(q.id),
            question: q.question,
            answer: answers[String(q.id)] || '',
          }))
        : undefined;

    try {
      const res = await fetch('/api/badge/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repo_url: repoUrl.trim(),
          tier: targetTier,
          github_token: githubToken.trim() || undefined,
          defense_answers: payloadAnswers,
          api_key: getApiKey() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        setErrorMsg(data.detail || data.message || 'Verification grading failed.');
        return;
      }
      setScanData(data);
      setStage('badge');
      stopCamera();
      if (data.badge_id) {
        onBadgeEarned?.(data);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to finalize verification badge.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const startVoiceAnswer = (qKey: string) => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Voice input is unavailable in this browser; please type your answer.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    setListeningId(qKey);
    rec.onresult = (e: any) => {
      const txt = e.results?.[0]?.[0]?.transcript || '';
      setAnswers((prev) => ({ ...prev, [qKey]: prev[qKey] ? `${prev[qKey]} ${txt}` : txt }));
    };
    rec.onerror = () => setListeningId(null);
    rec.onend = () => setListeningId(null);
    rec.start();
  };

  const handleCopy = (type: 'md' | 'hash' | 'svg', text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1800);
  };

  const questions = scanData?.tiers?.advanced?.questions || [];
  const basicQuestion = questions[0];
  const intermediateQuestion = questions[1] || questions[0];
  const advancedQuestion = questions[2] || questions[0];

  const stepsMeta: { id: Stage; label: string }[] = [
    { id: 'scan', label: '0. Repo Scan' },
    { id: 'basic', label: '1. Basic Exam' },
    { id: 'intermediate', label: '2. Intermediate Exam' },
    { id: 'advanced', label: '3. Advanced Defense' },
    { id: 'badge', label: '4. SHA-256 Badge' },
  ];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-5">
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#34D399]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Unified Project &amp; GitHub Verification
              </h2>
              <p className="text-xs text-slate-500">
                Scan any GitHub URL &rarr; Level 1 Basic &rarr; Level 2 Intermediate AST &rarr; Level 3 Advanced Defense &rarr; SHA-256 SVG Badge
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-xl hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Stepper Bar */}
        <div className="px-6 py-2.5 bg-white border-b border-slate-100 flex items-center gap-2 overflow-x-auto text-[11px]">
          {stepsMeta.map((s) => {
            const active = stage === s.id;
            return (
              <button
                key={s.id}
                disabled={!scanData && s.id !== 'scan'}
                onClick={() => scanData && s.id !== 'badge' && setStage(s.id)}
                className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#6F52E6] text-white shadow-xs'
                    : scanData
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer'
                    : 'bg-slate-50 text-slate-400'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#BE123C] font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 0: SCAN ANY GITHUB REPO */}
          {stage === 'scan' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Paste ANY Public GitHub Repository URL
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        placeholder="https://github.com/owner/repository"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#6F52E6]"
                      />
                    </div>
                    <button
                      onClick={handleInitialScan}
                      disabled={isScanning}
                      className="px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      {isScanning ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Fetching Repo &amp; Building Questions...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                          <span>Scan Repository &amp; Start Level 1</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-500 font-semibold">Example public repos:</span>
                    {[
                      'https://github.com/fastapi/full-stack-fastapi-template',
                      'https://github.com/tiangolo/fastapi',
                      'https://github.com/neenza/leetcode-problems',
                    ].map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => setRepoUrl(ex)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#6F52E6] text-slate-700 font-mono text-[10px] cursor-pointer"
                      >
                        {ex.replace('https://github.com/', '')}
                      </button>
                    ))}
                  </div>
                  <input
                    type="password"
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    placeholder="Optional GitHub PAT (private/high-rate)"
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-mono text-slate-700 w-56"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                  <div className="font-extrabold text-[#2563EB]">Level 1: Basic Exam</div>
                  <p className="text-slate-600">Checks README, LICENSE, dependencies, secret leaks, and core repo purpose.</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                  <div className="font-extrabold text-[#6F52E6]">Level 2: Intermediate Exam</div>
                  <p className="text-slate-600">AST code scan (loop nesting, error handling, tests) + code-reading questions from your files.</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
                  <div className="font-extrabold text-[#10B981]">Level 3: Advanced + SHA-256</div>
                  <p className="text-slate-600">Architecture &amp; scalability defense (optional live webcam) + embeddable SVG verification badge.</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: BASIC HYGIENE & QUESTION */}
          {stage === 'basic' && scanData && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    Scanned: {scanData.owner_repo} ({scanData.total_tree_files || scanData.tiers.basic.file_count} files &bull; source: {scanData.source})
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Sampled: {(scanData.sampled_files || []).slice(0, 5).join(', ')}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] font-mono text-xs font-bold border border-[#BFDBFE]">
                  Basic Hygiene Score: {scanData.tiers.basic.score}/100
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {scanData.tiers.basic.checks.map((chk) => (
                  <div key={chk.label} className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{chk.label}</span>
                    {chk.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500" />
                    )}
                  </div>
                ))}
              </div>

              {basicQuestion && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2563EB] flex items-center gap-1.5">
                      <FileCode2 className="w-4 h-4" />
                      Level 1 Basic Question &bull; {basicQuestion.file} ({basicQuestion.line_range || 'Root'})
                    </span>
                    <button
                      type="button"
                      onClick={() => startVoiceAnswer(String(basicQuestion.id))}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {listeningId === String(basicQuestion.id) ? <MicOff className="w-3 h-3 text-rose-600" /> : <Mic className="w-3 h-3" />}
                      <span>{listeningId === String(basicQuestion.id) ? 'Listening...' : 'Voice'}</span>
                    </button>
                  </div>
                  {basicQuestion.snippet && (
                    <pre className="p-3 rounded-xl bg-[#0D111A] text-slate-200 text-[11px] font-mono overflow-x-auto max-h-40">
                      {basicQuestion.snippet}
                    </pre>
                  )}
                  <p className="text-xs font-bold text-slate-900">{basicQuestion.question}</p>
                  <textarea
                    rows={3}
                    value={answers[String(basicQuestion.id)] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [String(basicQuestion.id)]: e.target.value }))
                    }
                    placeholder="Explain how this entry point validates inputs or handles invalid payloads..."
                    className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#6F52E6]"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleMintFinalBadge('basic')}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Mint Basic Badge Now
                </button>
                <button
                  onClick={() => setStage('intermediate')}
                  className="px-5 py-2.5 rounded-xl bg-[#6F52E6] hover:bg-[#5E42D4] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Proceed to Level 2: Intermediate Exam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: INTERMEDIATE AST & CODE LOGIC */}
          {stage === 'intermediate' && scanData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white">
                  <div className="text-slate-500">AST Tier Score</div>
                  <div className="text-lg font-extrabold text-[#6F52E6]">{scanData.tiers.intermediate.score}/100</div>
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white">
                  <div className="text-slate-500">Files Analyzed</div>
                  <div className="text-lg font-extrabold text-slate-900">{scanData.tiers.intermediate.analyzed_code_files}</div>
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white">
                  <div className="text-slate-500">Max Loop Depth</div>
                  <div className="text-lg font-extrabold text-slate-900">{scanData.tiers.intermediate.max_loop_nesting}</div>
                </div>
                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white">
                  <div className="text-slate-500">Tests Present</div>
                  <div className="text-lg font-extrabold text-[#10B981]">
                    {scanData.tiers.intermediate.has_tests ? 'Yes' : 'No'}
                  </div>
                </div>
              </div>

              {intermediateQuestion && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#6F52E6] flex items-center gap-1.5">
                      <FileCode2 className="w-4 h-4" />
                      Level 2 Intermediate Question &bull; {intermediateQuestion.file} ({intermediateQuestion.line_range || 'Code'})
                    </span>
                    <button
                      type="button"
                      onClick={() => startVoiceAnswer(String(intermediateQuestion.id))}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Mic className="w-3 h-3" />
                      <span>Voice</span>
                    </button>
                  </div>
                  {intermediateQuestion.snippet && (
                    <pre className="p-3 rounded-xl bg-[#0D111A] text-slate-200 text-[11px] font-mono overflow-x-auto max-h-44">
                      {intermediateQuestion.snippet}
                    </pre>
                  )}
                  <p className="text-xs font-bold text-slate-900">{intermediateQuestion.question}</p>
                  <textarea
                    rows={3}
                    value={answers[String(intermediateQuestion.id)] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [String(intermediateQuestion.id)]: e.target.value }))
                    }
                    placeholder="Walk through control flow, complexity, and error/exception boundaries..."
                    className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#6F52E6]"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => handleMintFinalBadge('intermediate')}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Mint Intermediate Badge Now
                </button>
                <button
                  onClick={() => setStage('advanced')}
                  className="px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Proceed to Level 3: Advanced Exam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ADVANCED ARCHITECTURE DEFENSE + OPTIONAL CAMERA */}
          {stage === 'advanced' && scanData && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900">
                    Level 3: Advanced Architecture &amp; Scalability Defense
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    Optional Live Webcam Proctoring can be toggled on for demos; graded via Gemini 2.5 Flash or technical rubric.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={toggleCamera}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                      cameraOn
                        ? 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-[#6F52E6]'
                    }`}
                  >
                    {cameraOn ? <Camera className="w-3.5 h-3.5" /> : <CameraOff className="w-3.5 h-3.5" />}
                    <span>{cameraOn ? 'Camera Active' : 'Enable Camera (Optional)'}</span>
                  </button>
                </div>
              </div>

              {cameraErr && (
                <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                  {cameraErr}
                </div>
              )}

              {cameraOn && (
                <div className="flex justify-end">
                  <div className="w-44 h-28 rounded-2xl overflow-hidden border-2 border-[#10B981] bg-black relative shadow-md">
                    <video ref={videoRef} muted playsInline className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-2 text-[9px] font-mono bg-black/70 text-[#34D399] px-1.5 py-0.5 rounded">
                      LIVE PROCTOR
                    </span>
                  </div>
                </div>
              )}

              {advancedQuestion && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#10B981] flex items-center gap-1.5">
                      <FileCode2 className="w-4 h-4" />
                      Level 3 Advanced Defense &bull; {advancedQuestion.file} ({advancedQuestion.line_range || 'Architecture'})
                    </span>
                    <button
                      type="button"
                      onClick={() => startVoiceAnswer(String(advancedQuestion.id))}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Mic className="w-3 h-3" />
                      <span>Voice</span>
                    </button>
                  </div>
                  {advancedQuestion.snippet && (
                    <pre className="p-3 rounded-xl bg-[#0D111A] text-slate-200 text-[11px] font-mono overflow-x-auto max-h-44">
                      {advancedQuestion.snippet}
                    </pre>
                  )}
                  <p className="text-xs font-bold text-slate-900">{advancedQuestion.question}</p>
                  <textarea
                    rows={4}
                    value={answers[String(advancedQuestion.id)] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [String(advancedQuestion.id)]: e.target.value }))
                    }
                    placeholder="Explain bottlenecks under 100x load, locking/atomicity, caching, and failure isolation..."
                    className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#6F52E6]"
                  />
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={() => handleMintFinalBadge('advanced')}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Grading &amp; Minting SHA-256 Badge...</span>
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      <span>Submit All 3 Levels &amp; Mint Verified Badge</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: VERIFIED CRYPTOGRAPHIC BADGE */}
          {stage === 'badge' && scanData && (
            <div className="p-6 rounded-3xl border-2 border-[#10B981]/30 bg-gradient-to-br from-[#F8FAFC] to-white space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] text-xs font-extrabold">
                    <Award className="w-4 h-4" />
                    <span>VERIFIED ARCHITECT BADGE MINTED ({scanData.achieved_tier.toUpperCase()})</span>
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {scanData.owner_repo} — {scanData.overall_score}/100
                  </h3>
                  <p className="text-xs text-slate-600">
                    Grader: <strong>{scanData.tiers.advanced.evaluation.grader}</strong> &bull; {scanData.tiers.advanced.evaluation.summary}
                  </p>
                  {scanData.sha256_hash && (
                    <div className="text-[11px] font-mono text-slate-600 flex items-center gap-2">
                      <span>SHA-256: {scanData.sha256_hash.slice(0, 28)}...</span>
                      <button
                        onClick={() => handleCopy('hash', scanData.sha256_hash || '')}
                        className="text-[#6F52E6] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {copiedType === 'hash' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>Copy Hash</span>
                      </button>
                    </div>
                  )}
                </div>

                {scanData.badge_svg && (
                  <div className="flex flex-col items-end gap-2">
                    <div
                      className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900"
                      dangerouslySetInnerHTML={{ __html: scanData.badge_svg }}
                    />
                    <div className="flex items-center gap-2 text-[11px]">
                      {scanData.markdown_badge && (
                        <button
                          onClick={() => handleCopy('md', scanData.markdown_badge || '')}
                          className="px-2.5 py-1 rounded-lg bg-[#F2EFFE] text-[#6F52E6] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedType === 'md' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>Copy Markdown</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleCopy('svg', scanData.badge_svg || '')}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {copiedType === 'svg' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>Copy SVG</span>
                      </button>
                      {scanData.svg_url && (
                        <a
                          href={scanData.svg_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Open SVG</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  onClick={() => setStage('scan')}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Verify Another GitHub Repo
                </button>
                <button
                  onClick={() => {
                    stopCamera();
                    onClose();
                  }}
                  className="px-5 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
