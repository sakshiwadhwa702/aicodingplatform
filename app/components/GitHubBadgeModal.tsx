'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Award,
  Github,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Sparkles,
  FileCode2,
  Mic,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface DefenseQuestion {
  id: number | string;
  file: string;
  symbol: string;
  snippet?: string;
  question: string;
}

interface BadgeScanResponse {
  status: string;
  repo_url: string;
  owner_repo: string;
  source: string;
  stars: number;
  language: string;
  commits: { sha: string; author: string; message: string; date: string }[];
  requested_tier: string;
  achieved_tier: string;
  overall_score: number;
  tier: string;
  score: number;
  passed: boolean;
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
      questions: DefenseQuestion[];
      evaluation: {
        score: number;
        summary: string;
        grader: string;
      };
    };
  };
  badge: {
    badge_id: string;
    sha256_hash: string;
    svg_url: string;
    markdown: string;
  } | null;
}

interface GitHubBadgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBadgeIssued?: (badge: BadgeScanResponse) => void;
}

export default function GitHubBadgeModal({
  isOpen,
  onClose,
  onBadgeIssued,
}: GitHubBadgeModalProps) {
  const [repoUrl, setRepoUrl] = useState('https://github.com/fastapi/full-stack-fastapi-template');
  const [tier, setTier] = useState<'basic' | 'intermediate' | 'advanced'>('advanced');
  const [githubToken, setGithubToken] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BadgeScanResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copiedType, setCopiedType] = useState<'md' | 'hash' | 'svg' | null>(null);
  const [listeningId, setListeningId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleScan = async (withDefenseAnswers = false) => {
    if (!repoUrl.trim()) {
      setErrorMsg('Please enter a public GitHub repository URL.');
      return;
    }
    setIsScanning(true);
    setErrorMsg(null);

    let savedAiKey = '';
    try {
      savedAiKey = window.localStorage.getItem('saturn_ai_key') || '';
    } catch {}

    const defenseAnswersPayload =
      withDefenseAnswers && result?.tiers?.advanced?.questions
        ? result.tiers.advanced.questions.map((q) => ({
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
          tier,
          github_token: githubToken.trim() || undefined,
          defense_answers: defenseAnswersPayload,
          api_key: savedAiKey || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        setErrorMsg(data.detail || data.message || 'Scan failed');
      } else {
        setResult(data);
        if (data.badge_id) {
          onBadgeIssued?.(data);
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to connect to GitHub verification engine.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopy = (type: 'md' | 'hash' | 'svg', text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1800);
  };

  const startVoiceAnswer = (qId: string) => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Browser SpeechRecognition is unavailable; please type your defense answer.');
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setListeningId(qId);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setAnswers((prev) => ({
        ...prev,
        [qId]: prev[qId] ? `${prev[qId]} ${transcript}` : transcript,
      }));
    };
    recognition.onerror = () => setListeningId(null);
    recognition.onend = () => setListeningId(null);
    recognition.start();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center shadow-xs">
              <Award className="w-5 h-5 text-[#A78BFA]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                GitHub Verification Badge Engine
              </h2>
              <p className="text-xs text-slate-500">
                Basic Hygiene &bull; Intermediate AST/Tests &bull; Advanced Architecture Defense + SHA-256 SVG
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Input Controls */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-7">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Public GitHub Repository URL
                </label>
                <div className="relative">
                  <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/owner/repository"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#6F52E6]"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Verification Tier
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as 'basic' | 'intermediate' | 'advanced')}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#6F52E6]"
                >
                  <option value="basic">Basic (Docs &amp; Hygiene)</option>
                  <option value="intermediate">Intermediate (AST &amp; Tests)</option>
                  <option value="advanced">Advanced (Defense + SHA-256)</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  onClick={() => handleScan(false)}
                  disabled={isScanning}
                  className="w-full py-2 px-3 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Scanning...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" />
                      <span>Scan Repo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-slate-500 font-medium">Quick test:</span>
                {[
                  'https://github.com/fastapi/full-stack-fastapi-template',
                  'https://github.com/tiangolo/fastapi',
                  'https://github.com/neenza/leetcode-problems',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setRepoUrl(sample)}
                    className="px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-[#6F52E6] text-slate-600 font-mono text-[10px] cursor-pointer"
                  >
                    {sample.replace('https://github.com/', '')}
                  </button>
                ))}
              </div>
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="Optional GitHub PAT (avoids rate limit)"
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-mono text-slate-700 w-56 focus:outline-none focus:border-[#6F52E6]"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#BE123C] font-medium">
              {errorMsg}
            </div>
          )}

          {/* Results Section */}
          {result && (
            <div className="space-y-4">
              {/* Top Score & SVG Badge Banner */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-[#F8FAFC] to-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        result.badge_id
                          ? 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0]'
                          : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                      }`}
                    >
                      {result.badge_id ? `BADGE ISSUED (${result.achieved_tier.toUpperCase()})` : 'COMPLETE DEFENSE TO MINT SHA-256 BADGE'}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {result.badge_id ? `ID: ${result.badge_id} • ` : ''}
                      {result.source} &bull; {result.language}
                    </span>
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {result.owner_repo} — {result.overall_score}/100 ({result.achieved_tier.toUpperCase()})
                  </div>
                  {result.sha256_hash && (
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-600">
                      <span>SHA-256: {result.sha256_hash.slice(0, 24)}...</span>
                      <button
                        onClick={() => handleCopy('hash', result.sha256_hash || '')}
                        className="text-[#6F52E6] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {copiedType === 'hash' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        Copy Hash
                      </button>
                    </div>
                  )}
                </div>

                {/* Live Embeddable SVG Preview */}
                {result.badge_svg && (
                  <div className="flex flex-col items-end gap-2">
                    <div
                      className="rounded-xl overflow-hidden border border-slate-200 shadow-xs bg-slate-900"
                      dangerouslySetInnerHTML={{ __html: result.badge_svg }}
                    />
                    <div className="flex items-center gap-2 text-[11px]">
                      {result.markdown_badge && (
                        <button
                          onClick={() => handleCopy('md', result.markdown_badge || '')}
                          className="px-2.5 py-1 rounded-lg bg-[#F2EFFE] text-[#6F52E6] font-bold hover:bg-[#E7E0FE] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedType === 'md' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>Copy Markdown</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleCopy('svg', result.badge_svg || '')}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedType === 'svg' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>Copy SVG</span>
                      </button>
                      {result.svg_url && (
                        <a
                          href={result.svg_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>SVG Endpoint</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Three-Tier Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Basic Tier */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">Tier 1: Basic Hygiene</span>
                    <span className="text-xs font-mono font-bold text-[#6F52E6]">
                      {result.tiers.basic.score}/100
                    </span>
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    {result.tiers.basic.checks.map((chk) => (
                      <div key={chk.label} className="flex items-center justify-between text-slate-700 gap-2">
                        <span className="truncate">{chk.label}</span>
                        {chk.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Intermediate Tier */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">Tier 2: AST &amp; Quality</span>
                    <span className="text-xs font-mono font-bold text-[#6F52E6]">
                      {result.tiers.intermediate.score}/100
                    </span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-700">
                    <div className="flex justify-between">
                      <span>Code Files Analyzed</span>
                      <strong className="font-mono">{result.tiers.intermediate.analyzed_code_files}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Tests Directory</span>
                      <strong>{result.tiers.intermediate.has_tests ? 'Present' : 'Missing'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Loop Depth</span>
                      <strong className="font-mono">{result.tiers.intermediate.max_loop_nesting}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Error-Handling Files</span>
                      <strong className="font-mono">{result.tiers.intermediate.error_handling_files}</strong>
                    </div>
                  </div>
                </div>

                {/* Advanced Tier */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">Tier 3: Architecture Defense</span>
                    <span className="text-xs font-mono font-bold text-[#6F52E6]">
                      {result.tiers.advanced.score}/100
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-1">
                    <div>
                      Commits sampled: <strong className="font-mono">{result.commits.length}</strong>
                    </div>
                    <div>
                      Grader: <strong>{result.tiers.advanced.evaluation.grader}</strong>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {result.tiers.advanced.evaluation.summary}
                    </div>
                  </div>
                </div>
              </div>

              {/* Targeted Defense Questions */}
              {tier === 'advanced' && result.tiers.advanced.questions.length > 0 && (
                <div className="p-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#6F52E6]" />
                      <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Targeted Architecture Defense (3 Questions)
                      </h3>
                    </div>
                    <button
                      onClick={() => handleScan(true)}
                      disabled={isScanning}
                      className="px-4 py-1.5 rounded-xl bg-[#6F52E6] hover:bg-[#5E42D4] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                    >
                      {isScanning ? 'Grading Defense...' : 'Submit Defense & Mint SHA-256 Badge'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {result.tiers.advanced.questions.map((dq, idx) => {
                      const qKey = String(dq.id);
                      return (
                        <div key={qKey} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#6F52E6] flex items-center gap-1">
                              <FileCode2 className="w-3.5 h-3.5" />
                              Q{idx + 1} &bull; {dq.file} ({dq.symbol})
                            </span>
                            <button
                              type="button"
                              onClick={() => startVoiceAnswer(qKey)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                                listeningId === qKey
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              <Mic className="w-3 h-3" />
                              <span>{listeningId === qKey ? 'Listening...' : 'Voice Answer'}</span>
                            </button>
                          </div>
                          <p className="text-xs font-semibold text-slate-900">{dq.question}</p>
                          <textarea
                            rows={2}
                            value={answers[qKey] || ''}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [qKey]: e.target.value }))}
                            placeholder="Explain control flow, exception handling, complexity, or state isolation..."
                            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#6F52E6]"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
