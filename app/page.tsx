'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Code2,
  FolderGit2,
  BarChart3,
  Rocket,
  Settings,
  Search,
  Bell,
  Bookmark,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Play,
  Send,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Flame,
  Trophy,
  Clock,
  Check,
  SplitSquareVertical,
  Download,
  Copy,
  Info,
  Maximize2,
  Minimize2,
  X,
  BookOpen,
  Briefcase,
  Award,
  TrendingUp,
  AlertTriangle,
  Calendar,
  GraduationCap,
  Users,
  Compass,
  Zap,
  ArrowUpRight,
  Terminal,
  ShieldCheck,
  RotateCcw,
  Sun,
  Moon,
  SlidersHorizontal,
  Layers,
  FileCode2,
  Share2,
  Lock,
  KeyRound,
  Send as SendIcon
} from 'lucide-react';

import DotAiProctor, { EditorTelemetrySnapshot } from './components/DotAiProctor';
import ProctoredDefenseModal from './components/ProctoredDefenseModal';
import CoursesHub, { CourseTrackId } from './components/CoursesHub';
import InterviewPrepView from './components/InterviewPrepView';
import TechRadarView from './components/TechRadarView';
import StartupLaunchpadView from './components/StartupLaunchpadView';
import JobReadinessView from './components/JobReadinessView';
import { SaturnLandingTemplate } from './components/landing/SaturnLandingTemplate';
import { DeveloperLoginPage } from './components/auth/DeveloperLoginPage';
import RotatingEarth from './components/RotatingEarth';
import SaturnParticleBackground from './components/SaturnParticleBackground';
import { HeaderPlanet } from './components/landing/HeaderPlanet';
import DSAWorkspace, { WorkspaceTelemetrySnapshot } from './components/DSAWorkspace';

// =================================================================
// 🪐 GLOWING SATURN CELESTIAL WATERMARK COMPONENT
// Supports "nude" (English beige/warm linen), "dark" (Obsidian), and "light"
// =================================================================
function SaturnIllustration({
  size = 180,
  className = '',
  variant = 'nude'
}: {
  size?: number;
  className?: string;
  variant?: 'nude' | 'dark' | 'light';
}) {
  const isDark = variant === 'dark';
  const isNude = variant === 'nude';

  return (
    <div className={`pointer-events-none select-none ${className}`}>
      <svg
        width={size}
        height={size * 0.7}
        viewBox="0 0 240 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`filter ${
          isDark
            ? 'drop-shadow-[0_0_24px_rgba(111,82,230,0.35)]'
            : isNude
            ? 'drop-shadow-[0_0_20px_rgba(202,175,145,0.28)]'
            : 'drop-shadow-[0_0_20px_rgba(111,82,230,0.2)]'
        }`}
      >
        <defs>
          {isDark ? (
            <>
              <radialGradient id="saturnBodyDark" cx="38%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="35%" stopColor="#6366f1" />
                <stop offset="75%" stopColor="#2c2758" />
                <stop offset="100%" stopColor="#0d1117" />
              </radialGradient>
              <linearGradient id="ringGlowDark" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.85" />
                <stop offset="45%" stopColor="#818cf8" stopOpacity="0.75" />
                <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.15" />
              </linearGradient>
            </>
          ) : isNude ? (
            <>
              <radialGradient id="saturnBodyNude" cx="38%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#F5ECE1" />
                <stop offset="30%" stopColor="#DFD0C0" />
                <stop offset="70%" stopColor="#B39E88" />
                <stop offset="100%" stopColor="#6D5A46" />
              </radialGradient>
              <linearGradient id="ringGlowNude" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EADCCF" stopOpacity="0.9" />
                <stop offset="40%" stopColor="#C8B39B" stopOpacity="0.85" />
                <stop offset="70%" stopColor="#A88B6E" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#7C5CFC" stopOpacity="0.25" />
              </linearGradient>
            </>
          ) : (
            <>
              <radialGradient id="saturnBodyLight" cx="38%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#DDD6FE" />
                <stop offset="35%" stopColor="#A78BFA" />
                <stop offset="75%" stopColor="#6D28D9" />
                <stop offset="100%" stopColor="#2E1065" />
              </radialGradient>
              <linearGradient id="ringGlowLight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C084FC" stopOpacity="0.7" />
                <stop offset="50%" stopColor="#818CF8" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.2" />
              </linearGradient>
            </>
          )}
          <linearGradient id="innerGlowBand" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? '#e0e7ff' : 'rgba(255,255,255,0.7)'} stopOpacity="0.45" />
            <stop offset="100%" stopColor={isDark ? '#818cf8' : '#D7C4B0'} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Back Ring Segment */}
        <ellipse
          cx="120"
          cy="80"
          rx="102"
          ry="30"
          transform="rotate(-20 120 80)"
          stroke={isDark ? 'url(#ringGlowDark)' : isNude ? 'url(#ringGlowNude)' : 'url(#ringGlowLight)'}
          strokeWidth="10"
          strokeDasharray="4 2"
          opacity={isDark ? 0.5 : 0.45}
        />

        {/* Planet Sphere */}
        <circle
          cx="120"
          cy="80"
          r="48"
          fill={isDark ? 'url(#saturnBodyDark)' : isNude ? 'url(#saturnBodyNude)' : 'url(#saturnBodyLight)'}
        />

        {/* Atmosphere stripes */}
        <path d="M 76 72 Q 120 92 164 72" stroke="url(#innerGlowBand)" strokeWidth="3.5" opacity="0.5" />
        <path d="M 80 86 Q 120 106 160 86" stroke="url(#innerGlowBand)" strokeWidth="2.5" opacity="0.35" />

        {/* Front Ring Segment (3D Depth) */}
        <path
          d="M 28 108 C 50 135, 185 110, 218 64"
          stroke={isDark ? 'url(#ringGlowDark)' : isNude ? 'url(#ringGlowNude)' : 'url(#ringGlowLight)'}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 32 106 C 54 133, 180 108, 214 66"
          stroke={isDark ? '#e0e7ff' : '#FFFDF9'}
          strokeWidth="1.6"
          opacity="0.65"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

// =================================================================
// MAIN MERGED SATURN.AI COMPONENT (EXECUTIVE ENGLISH BEIGE EDITION)
// =================================================================
export default function SaturnApp() {
  // Top-Level App Stage: 'opener' (3D Saturn) -> 'login' (Auth) -> 'platform' (AI Studio)
  const [appStage, setAppStage] = useState<'opener' | 'login' | 'platform'>('opener');

  // Navigation & View States
  const [activeView, setActiveView] = useState<'dashboard' | 'workspace' | 'radar' | 'launchpad' | 'careers'>('workspace');
  const [mode, setMode] = useState<'dsa' | 'fullstack'>('dsa');
  const [workspaceSubmenu, setWorkspaceSubmenu] = useState<'Courses' | 'DSA Practice' | 'Contest Arena' | 'Code Review' | 'Interview Prep'>('Courses');
  const [selectedCourse, setSelectedCourse] = useState<CourseTrackId | null>(null);
  const [showWorkspaceTools, setShowWorkspaceTools] = useState<boolean>(false);
  const [editorTheme, setEditorTheme] = useState<'dark' | 'nude'>('dark');

  // Unified Project & GitHub Verification Modal State (Reset metrics to 0 until earned)
  const [isDefenseModalOpen, setIsDefenseModalOpen] = useState(false);
  const [verifiedBadgeCount, setVerifiedBadgeCount] = useState(0);
  const [productivityScore, setProductivityScore] = useState<number>(0);
  const [solvedCount, setSolvedCount] = useState<number>(0);
  const [streakDays, setStreakDays] = useState<number>(0);
  const [defenseLockoutUntil, setDefenseLockoutUntil] = useState<number | null>(null);

  // Micro-Challenge active state
  const [activeMicroChallenge, setActiveMicroChallenge] = useState<{ title: string; desc: string; code: string } | null>(null);
  const [challengeTimer, setChallengeTimer] = useState<number | null>(null);

  // Workspace Sub-States (Reset cleanly to 0)
  const [socraticStep, setSocraticStep] = useState(0);
  const [proctorIntegrity, setProctorIntegrity] = useState(0);
  const [slsScore, setSlsScore] = useState(0);
  const [dynamicHints, setDynamicHints] = useState<string[] | null>(null);
  const [editorTelemetry, setEditorTelemetry] = useState<EditorTelemetrySnapshot | undefined>(undefined);
  const [lastExecContext, setLastExecContext] = useState<any>(null);
  const [aiApiKey, setAiApiKey] = useState<string>('');
  const [showKeyBox, setShowKeyBox] = useState<boolean>(false);
  const [mentorMessage, setMentorMessage] = useState<string | null>(null);
  const [mentorProvider, setMentorProvider] = useState<string>('smart-ast');
  const [mentorLoading, setMentorLoading] = useState<boolean>(false);
  const [mentorQuestion, setMentorQuestion] = useState<string>('');
  const [hasEnvAiKey, setHasEnvAiKey] = useState<boolean>(false);

  // Load saved AI Key (Gemini / OpenAI) from localStorage & check server .env status
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('saturn_ai_key');
      if (saved) setAiApiKey(saved);
    } catch {}
    fetch('/api/mentor')
      .then((r) => r.json())
      .then((d) => {
        if (d?.has_env_key) {
          setHasEnvAiKey(true);
          setMentorProvider(d.default_provider || 'gemini');
        }
      })
      .catch(() => {});
  }, []);

  const requestLiveMentor = async (overrideCtx?: any, question?: string) => {
    const ctx = overrideCtx || lastExecContext;
    setMentorLoading(true);
    try {
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemTitle: ctx?.problemTitle || activeMicroChallenge?.title || 'DSA Problem',
          problemDescription: ctx?.problemDescription || '',
          language: ctx?.language || 'python',
          code: ctx?.code || '',
          execResult: ctx?.execResult || null,
          authorship: ctx?.authorship || editorTelemetry || null,
          userQuestion: question || '',
          apiKey: aiApiKey,
        }),
      });
      const data = await res.json();
      if (data?.hint) {
        setMentorMessage(data.hint);
        if (data.provider) setMentorProvider(data.provider);
      }
    } catch {
      // keep existing hint
    } finally {
      setMentorLoading(false);
    }
  };

  // Socratic Copilot Steps (Diagnostic Guiding Questions - No Raw Solution Code)
  const socraticHints = [
    "I see a potential Time Limit Exceeded error on nested loops. What happens to your space complexity if you swap the inner loop for a Map() lookup to jump in O(1)?",
    "Notice how your right pointer expands the window. When duplicate character appears, how can your left pointer jump in O(1) time without rescanning?",
    "How does the invariant `left = Math.max(left, map.get(ch) + 1)` guarantee your sliding window never moves backward when old duplicate indices are found?"
  ];

  // Socratic Guardrail Code-Leak Prevention Filter (Post-generation verification)
  const socraticGuardedHint = (text: string) => {
    // Regex verification to intercept accidental code blocks or syntax leaks
    const codeBlockRegex = /```[\s\S]*?```|\b(def\s+\w+|class\s+\w+|function\s+\w+|return\s+[^;]+;)\b/gi;
    if (codeBlockRegex.test(text)) {
      return text.replace(codeBlockRegex, '[Code snippet intercepted by Dot.ai Guardrail — translated into diagnostic question]');
    }
    return text;
  };

  // Dashboard Checklist State (Reset until user completes tasks)
  const [focusTasks, setFocusTasks] = useState([
    { id: 1, text: 'Open a Course Track (DSA / ML / AI / Sys Design)', done: false },
    { id: 2, text: 'Run & pass your first coding lab', done: false },
    { id: 3, text: 'Complete a 4-round Mock Interview', done: false },
    { id: 4, text: 'Scan a GitHub repo & mint SHA-256 Badge', done: false }
  ]);

  const toggleTask = (id: number) => {
    setFocusTasks(tasks =>
      tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  // Handle starting a 5-min micro challenge from Tech Radar
  const handleStartChallenge = (challenge: { title: string; desc: string; code: string }) => {
    setActiveMicroChallenge(challenge);
    setSelectedCourse('dsa');
    setWorkspaceSubmenu('DSA Practice');
    setActiveView('workspace');
    setChallengeTimer(300); // 5 minutes
  };

  // Challenge timer countdown
  useEffect(() => {
    let t: NodeJS.Timeout | null = null;
    if (challengeTimer !== null && challengeTimer > 0) {
      t = setInterval(() => {
        setChallengeTimer((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (t) clearInterval(t);
    };
  }, [challengeTimer]);

  const completedTasksCount = focusTasks.filter(t => t.done).length;

  if (appStage === 'opener') {
    return (
      <SaturnLandingTemplate
        onEnterLogin={() => setAppStage('login')}
        onEnterPlatform={() => setAppStage('platform')}
      />
    );
  }

  if (appStage === 'login') {
    return (
      <DeveloperLoginPage
        onLoginSuccess={() => setAppStage('platform')}
        onBackToOpener={() => setAppStage('opener')}
      />
    );
  }

  return (
    <div className="relative flex h-screen w-screen bg-[#05050A] text-slate-900 font-sans antialiased overflow-hidden selection:bg-slate-200 selection:text-blue-600">
      
      {/* 🪐 Stardust Particle Saturn with Sparkling Rings in Deep Cosmos (Image 3) */}
      <SaturnParticleBackground />

      {/* 🛸 Futuristic Floating Frosted Console (Image 2 Aesthetic) */}
      <div className="relative z-10 flex h-full w-full p-2 sm:p-3 md:p-3.5 lg:p-4">
        <div className="relative flex h-full w-full rounded-[24px] sm:rounded-[32px] overflow-hidden console-chassis-bg">
          {/* Top Notch Pill Accent (Image 2 signature center notch indicator) */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex items-center justify-center">
            <div className="w-3.5 h-3.5 rounded-full bg-slate-900 shadow-sm border border-white/20" />
          </div>
      
      {/* ============================================================= */}
      {/* 1. UNIFIED LEFT SIDEBAR NAVIGATION (LIGHT PLATINUM GLASS)     */}
      {/* ============================================================= */}
      <aside className="w-64 bg-[#F8FAFC]/95 backdrop-blur-xl border-r border-slate-200/80 flex flex-col justify-between py-4 px-3 flex-shrink-0 z-30 shadow-[1px_0_12px_rgba(40,30,20,0.02)]">
        <div className="overflow-y-auto pr-1">
          {/* Brand Header with Rotating Saturn & Template Style Wordmark */}
          <div
            onClick={() => setAppStage('opener')}
            className="flex items-center gap-2.5 px-3 mb-6 select-none cursor-pointer group"
          >
            <HeaderPlanet motionEnabled={true} />
            <div>
              <div className="font-display text-[17px] font-bold tracking-[0.02em] leading-none text-slate-900 group-hover:text-blue-600 transition-colors flex items-center">
                saturn<span className="text-blue-600">.ai</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20 ml-1.5 font-normal">
                  v2.4
                </span>
              </div>
              <p className="text-[9px] font-semibold text-slate-500 tracking-widest uppercase mt-1">
                AI Career Engineering
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {/* Dashboard View */}
            <button
              onClick={() => setActiveView('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeView === 'dashboard'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            {/* Workspace & Coding Studio View */}
            <div>
              <button
                onClick={() => {
                  setActiveView('workspace');
                  setWorkspaceSubmenu('Courses');
                  setSelectedCourse(null);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeView === 'workspace'
                    ? 'bg-[rgba(241,245,249,0.95)] text-slate-900 border border-[#E6D9C9] font-bold shadow-xs'
                    : 'text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Code2 className="w-4 h-4 text-[#6F52E6]" />
                  <span>Courses &amp; Studio</span>
                </div>
                <span className="text-[10px] bg-[#EADCCF] text-[#6D5A46] px-1.5 py-0.5 rounded-full font-bold">
                  4
                </span>
              </button>

              {activeView === 'workspace' && (
                <div className="pl-9 pr-2 py-1.5 space-y-1 text-xs">
                  {(
                    [
                      { id: 'Courses', label: 'All Courses (Start)' },
                      { id: 'DSA Practice', label: 'DSA Practice' },
                      { id: 'Contest Arena', label: 'Contest Arena' },
                      { id: 'Code Review', label: 'ML & Code Debug' },
                      { id: 'Interview Prep', label: 'Interview Prep' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setWorkspaceSubmenu(item.id);
                        if (item.id === 'Courses') {
                          setSelectedCourse(null);
                        } else if (item.id === 'DSA Practice') {
                          setSelectedCourse('dsa');
                        } else if (item.id === 'Contest Arena') {
                          setSelectedCourse('dsa');
                          setChallengeTimer(300);
                        } else if (item.id === 'Code Review') {
                          setSelectedCourse('ml_debug');
                        }
                      }}
                      className={`w-full flex items-center gap-2 py-1 text-left rounded-md transition-colors cursor-pointer ${
                        workspaceSubmenu === item.id
                          ? 'text-[#6F52E6] font-bold'
                          : 'text-[#64748B] hover:text-slate-900'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          workspaceSubmenu === item.id ? 'bg-[#6F52E6]' : 'border border-[#C8BCAE]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tech Radar View */}
            <button
              onClick={() => setActiveView('radar')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeView === 'radar'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900'
              }`}
            >
              <Compass className="w-4 h-4 text-[#64748B]" />
              <span>Live Tech Radar</span>
            </button>

            {/* Jobs & Internships View */}
            <button
              onClick={() => setActiveView('careers')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeView === 'careers'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-[#64748B]" />
              <span>Jobs & Readiness</span>
            </button>

            {/* Unified Project & GitHub Verification (Basic -> Intermediate -> Advanced Exam) */}
            <button
              onClick={() => setIsDefenseModalOpen(true)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FolderGit2 className="w-4 h-4 text-[#6F52E6]" />
                <span>Project &amp; GitHub Verify</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#10B981] font-bold border border-[#A7F3D0]">
                3-Tier
              </span>
            </button>

            {/* Intelligence Analytics */}
            <button
              onClick={() => setActiveView('dashboard')}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900 transition-all"
            >
              <BarChart3 className="w-4 h-4 text-[#64748B]" />
              <span>Intelligence Analytics</span>
            </button>

            {/* Startup Launchpad View */}
            <button
              onClick={() => setActiveView('launchpad')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeView === 'launchpad'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[rgba(241,245,249,0.85)] hover:text-slate-900'
              }`}
            >
              <Rocket className="w-4 h-4 text-[#64748B]" />
              <span>Startup Launchpad</span>
            </button>
          </nav>

          {/* Orbit to Excellence Promo Card with Subtle Saturn (English Nude Gradient) */}
          <div className="mt-5 mx-1 p-3.5 rounded-2xl bg-gradient-to-br from-[rgba(255,255,255,0.95)] via-[rgba(248,250,252,0.9)] to-[rgba(241,245,249,0.7)] border border-white/10 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                Orbit to Excellence <span className="text-xs">👑</span>
              </span>
            </div>
            <p className="text-[10px] text-[#64748B] mb-2 font-medium">Practice • Build • Analyze • Deploy</p>
            
            <div className="flex justify-center my-1.5">
              <SaturnIllustration size={86} variant="nude" />
            </div>

            <button
              onClick={() => {
                if (defenseLockoutUntil && Date.now() < defenseLockoutUntil) {
                  alert('🚫 ACCESS LOCKED: You have been disqualified from Project Defense for 24 hours. Productivity penalized by -2%.');
                } else {
                  setIsDefenseModalOpen(true);
                }
              }}
              className={`w-full py-1.5 px-3 rounded-xl text-[11px] font-semibold shadow-sm transition-all flex items-center justify-center gap-1.5 mt-1 cursor-pointer ${
                defenseLockoutUntil && Date.now() < defenseLockoutUntil
                  ? 'bg-rose-900/80 text-rose-200 border border-rose-500/50'
                  : 'bg-[#0F172A] hover:bg-[#1E293B] text-white hover:opacity-95'
              }`}
            >
              {defenseLockoutUntil && Date.now() < defenseLockoutUntil ? (
                <span>🔒 Defense Locked (24h)</span>
              ) : (
                <>
                  <span>Verify Project Defense</span>
                  <span>&rarr;</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sidebar Footer Profile */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <button className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-[#475569] hover:text-slate-900 rounded-lg transition-colors">
            <Settings className="w-4 h-4 text-[#64748B]" />
            <span>Settings</span>
          </button>

          <div className="flex items-center justify-between p-2 rounded-xl bg-[rgba(255,255,255,0.9)] border border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#6F52E6] via-[#B89476] to-[#EADCCF] flex items-center justify-center text-white text-xs font-bold ring-2 ring-white">
                GW
              </div>
              <div className="leading-tight text-left">
                <p className="text-xs font-bold text-slate-900">Geeta Wadhwa</p>
                <p className="text-[10px] text-[#64748B] truncate max-w-[110px]">BBA (CMA) • AI/ML Learner</p>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </div>
        </div>
      </aside>

      {/* ============================================================= */}
      {/* 2. TOP MASTER HEADER BAR (WARM WHITE & ENGLISH NUDE)          */}
      {/* ============================================================= */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* ============================================================= */}
        {/* 2. TOP MASTER HEADER BAR (TEMPLATE STYLE WITH ROTATING SATURN) */}
        {/* ============================================================= */}
        <header className="h-14 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-5 flex items-center justify-between flex-shrink-0 z-20 shadow-xs">
          {/* Left: Rotating Saturn + Template Style Wordmark + Mode Pill Toggle */}
          <div className="flex items-center gap-4">
            {/* Small colorful rotating planet + lowercase saturn.ai wordmark (from template header) */}
            <div
              onClick={() => setAppStage('opener')}
              title="Return to 3D Orbit Opener"
              className="flex items-center gap-2 text-sm font-medium tracking-wide text-slate-900 whitespace-nowrap shrink-0 cursor-pointer select-none group"
            >
              <HeaderPlanet motionEnabled={true} />
              <span className="font-display text-[18px] font-semibold tracking-[0.02em] leading-none text-slate-900 group-hover:text-blue-600 transition-colors">
                saturn.ai
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20 font-medium">
                v2.4
              </span>
            </div>

            {/* Mode Pill Toggle */}
            <div className="hidden sm:flex items-center bg-slate-100/90 p-1 rounded-full border border-slate-200/80 shrink-0">
              <button
                onClick={() => {
                  setMode('dsa');
                  setActiveView('workspace');
                  setWorkspaceSubmenu('Courses');
                  setSelectedCourse(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  mode === 'dsa' && activeView === 'workspace'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 shrink-0" />
                <span>Courses</span>
              </button>

              <button
                onClick={() => {
                  setMode('fullstack');
                  setIsDefenseModalOpen(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  mode === 'fullstack'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FolderGit2 className="w-3.5 h-3.5 shrink-0" />
                <span>Verify Repo</span>
              </button>
            </div>
          </div>

          {/* Center Search Bar */}
          <div className="w-[240px] xl:w-[320px] relative hidden xl:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search problems, AST scans, AI mentor..."
              className="w-full bg-slate-50/90 border border-slate-200/80 rounded-full py-1.5 pl-8 pr-14 text-xs placeholder:text-slate-400 text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
              Ctrl + K
            </span>
          </div>

          {/* Right Action Controls: Template-Style Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Replay 3D Orbit Button (like template header) */}
            <button
              type="button"
              onClick={() => setAppStage('opener')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Replay 3D Opener"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
              <span className="hidden md:inline">3D Orbit</span>
            </button>

            {/* Streak Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{streakDays} Day Streak</span>
            </div>

            {/* SLS Circular Score Badge */}
            <div className="hidden sm:flex items-center gap-2 bg-white border border-slate-200/80 px-2.5 py-1 rounded-full shadow-2xs">
              <div className="relative w-5 h-5 flex items-center justify-center">
                <svg className="w-5 h-5 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-200"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500"
                    strokeDasharray={`${Math.min(100, Math.round(slsScore / 10))}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-[7px] font-bold text-slate-900">{Math.min(100, Math.round(slsScore / 10))}</span>
              </div>
              <div className="text-left leading-none">
                <div className="text-[11px] font-bold text-slate-900">SLS: {slsScore}</div>
              </div>
            </div>

            {/* Presentation Deck Link */}
            <Link
              href="/presentation"
              target="_blank"
              title="Open Presentation Deck (PPTX & PDF)"
              className="px-2.5 py-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>📊 PPT / Deck</span>
            </Link>

            {/* Sign Out Button */}
            <button
              onClick={() => setAppStage('login')}
              title="Sign Out / Switch Developer"
              className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-lg transition-all cursor-pointer"
            >
              Sign Out
            </button>

            {/* Notifications */}
            <button className="relative p-1.5 text-slate-600 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white shadow-xs cursor-pointer">
              GW
            </div>
          </div>
        </header>

        {/* ============================================================= */}
        {/* 3. DYNAMIC CONTENT: DASHBOARD, WORKSPACE, RADAR, LAUNCHPAD     */}
        {/* ============================================================= */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 stage-content-bg">

          {/* VIEW C: LIVE TECH RADAR */}
          {activeView === 'radar' && (
            <TechRadarView onStartChallenge={handleStartChallenge} />
          )}

          {/* VIEW D: STARTUP LAUNCHPAD */}
          {activeView === 'launchpad' && (
            <StartupLaunchpadView />
          )}

          {/* VIEW E: JOB READINESS & CAREERS */}
          {activeView === 'careers' && (
            <JobReadinessView />
          )}

          {/* =========================================================== */}
          {/* VIEW A: EXECUTIVE DASHBOARD (ENGLISH BEIGE & NUDE CHIC)    */}
          {/* =========================================================== */}
          {activeView === 'dashboard' && (
            <div className="max-w-7xl mx-auto space-y-5">
              
              
              {/* 🚀 Image 2 Signature Hero Headline Capsule (Zylo Editorial Serif Typography) */}
              <div className="relative p-6 sm:p-7 rounded-3xl luminous-white-card overflow-hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="max-w-2xl">
                    <h2 className="font-editorial text-2xl sm:text-3xl md:text-[2.1rem] font-bold text-slate-900 leading-[1.18] tracking-tight">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-900 mr-2 -translate-y-0.5" />
                      THIS IS THE{' '}
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-600 mx-1.5 -translate-y-0.5" />
                      EXTRAORDINARY AI PLATFORM{' '}
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-900 mx-1.5 -translate-y-0.5" />
                      TO FIND ON EARTH !
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2 font-normal">
                      Autonomous real-time proctoring, AST code verification, and Socratic intelligence designed for elite engineers.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-4">
                      <button
                        onClick={() => setActiveView('workspace')}
                        className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-sm flex items-center gap-2 cursor-pointer active:scale-95"
                      >
                        <span>Launch Studio Now</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
                      </button>
                      <button
                        onClick={() => setActiveView('radar')}
                        className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition-all border border-slate-200 cursor-pointer"
                      >
                        Explore Tech Radar
                      </button>
                    </div>
                  </div>

                  {/* Stepper & Metric Pills (Image 2 style) */}
                  <div className="flex flex-col gap-3 shrink-0">
                    <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
                        Verification Pipeline
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
                        <span className="flex items-center gap-1 text-emerald-600 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Auth
                        </span>
                        <span className="text-slate-300">──</span>
                        <span className="flex items-center gap-1 text-blue-600 font-bold">
                          <Code2 className="w-3.5 h-3.5" /> AST Scan
                        </span>
                        <span className="text-slate-300">──</span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <ShieldCheck className="w-3.5 h-3.5" /> Defense
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="px-3.5 py-2 rounded-xl luminous-white-pill flex items-center gap-2">
                        <span className="text-base font-editorial font-bold text-slate-900">{solvedCount}</span>
                        <span className="text-[10px] text-slate-500 leading-tight">Solved<br />Session</span>
                      </div>
                      <div className="px-3.5 py-2 rounded-xl luminous-white-pill flex items-center gap-2">
                        <span className="text-base font-editorial font-bold text-emerald-600">
                          {proctorIntegrity > 0 ? `${proctorIntegrity}%` : 'Ready'}
                        </span>
                        <span className="text-[10px] text-slate-500 leading-tight">Proctor<br />Status</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Welcome Banner (Futuristic Platinum Glass & Motion Rotating Earth) */}
              <div className="relative p-6 sm:p-7 rounded-3xl luminous-white-card flex items-center justify-between overflow-hidden">
                <div className="z-10 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-[10px] font-bold text-blue-600 mb-2.5 tracking-wider uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                    <span>Orbital Command Overview</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-editorial font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
                    Welcome back, Geeta! <span className="text-2xl">👋</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 font-normal leading-relaxed">
                    Keep learning, building, and moving closer to your AI/ML engineering career goals. Continuous telemetry & proctoring active.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-5">
                    <button
                      onClick={() => setActiveView('workspace')}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5 text-blue-400" />
                      <span>Resume Practice Studio</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                    </button>
                    <button
                      onClick={() => {
                        if (defenseLockoutUntil && Date.now() < defenseLockoutUntil) {
                          alert('🚫 ACCESS LOCKED: You have been disqualified from Project Defense for 24 hours. Productivity penalized by -2%.');
                        } else {
                          setIsDefenseModalOpen(true);
                        }
                      }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 shadow-xs cursor-pointer ${
                        defenseLockoutUntil && Date.now() < defenseLockoutUntil
                          ? 'bg-rose-100 text-rose-700 border border-rose-300'
                          : 'bg-white/90 border border-slate-200/90 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {defenseLockoutUntil && Date.now() < defenseLockoutUntil ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-rose-600" />
                          <span className="font-bold text-rose-600">Defense Locked (24h Cooldown)</span>
                        </>
                      ) : (
                        <>
                          <Award className="w-3.5 h-3.5 text-violet-600" />
                          <span>Verify Project Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 🌍 Motion Rotating Earth (Vibrant, Luminous Azure & Emerald - Zero Black) */}
                <div className="relative pr-2 sm:pr-6 z-10 flex flex-col items-center justify-center shrink-0">
                  <div className="absolute -inset-6 bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,rgba(37,99,235,0.12)_50%,transparent_75%)] rounded-full blur-xl pointer-events-none" />
                  <RotatingEarth size={136} />
                  <div className="mt-2 text-[10px] font-mono tracking-wider text-slate-500 flex items-center gap-1.5 z-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span>Earth Orbit 1.0x • Active</span>
                  </div>
                </div>
              </div>

              {/* 4 Top KPI Cards (Live Session Metrics Starting from 0) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  {
                    title: 'Course Progress',
                    value: `${Math.min(100, solvedCount * 10)}%`,
                    delta: solvedCount > 0 ? 'Active' : 'Start Now',
                    icon: BookOpen,
                    boxColor: 'bg-[#F2EFFE] text-[#6F52E6] border-[#DDD5FA]'
                  },
                  {
                    title: 'Problems Solved',
                    value: `${solvedCount}`,
                    delta: solvedCount > 0 ? `+${solvedCount} Passed` : '0 Solved',
                    icon: Code2,
                    boxColor: 'bg-[rgba(254,243,199,0.5)] text-[#92400E] border-[rgba(253,230,138,0.7)]'
                  },
                  {
                    title: 'SLS Points',
                    value: `${slsScore}`,
                    delta: slsScore > 0 ? 'Verified' : 'Run Code',
                    icon: Briefcase,
                    boxColor: 'bg-[#EFF8FA] text-[#0284C7] border-[#CFEAF4]'
                  },
                  {
                    title: 'Badges Earned',
                    value: `${verifiedBadgeCount}`,
                    delta: verifiedBadgeCount > 0 ? `${verifiedBadgeCount} Verified` : 'Scan Repo',
                    icon: Award,
                    boxColor: 'bg-[#FEF7EC] text-[#D97706] border-[#FCE6BE]'
                  }
                ].map((kpi, idx) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={idx}
                      className="luminous-white-card p-4 rounded-2xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${kpi.boxColor}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-2xl font-serif font-black text-slate-900 leading-none">
                            {kpi.value}
                          </div>
                          <div className="text-[11px] font-semibold text-[#64748B] mt-1">
                            {kpi.title}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#15803D] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full border border-[#A7F3D0]">
                        &uarr; {kpi.delta}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Row 2: Today's Focus Checklist + Skill Progress + Productivity Speedometer */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                
                {/* Today's Focus Checklist */}
                <div className="lg:col-span-4 luminous-white-card p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#6F52E6]" />
                        <span>Today's Focus</span>
                      </div>
                      <span className="text-[10px] text-[#64748B] font-mono font-medium">
                        {completedTasksCount} of {focusTasks.length} tasks completed
                      </span>
                    </div>

                    <div className="space-y-2">
                      {focusTasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => toggleTask(task.id)}
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/[0.05] cursor-pointer transition-colors text-xs border border-transparent hover:border-white/10"
                        >
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                              task.done
                                ? 'bg-[#10B981] border-[#10B981] text-white'
                                : 'border-[#C8BCAE]'
                            }`}
                          >
                            {task.done && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className={`font-medium ${task.done ? 'line-through text-[#A0988D]' : 'text-[#334155]'}`}>
                            {task.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveView('workspace')}
                    className="w-full mt-3 py-2 rounded-xl bg-[rgba(254,243,199,0.5)] text-[#7A4B1A] border border-[rgba(253,230,138,0.7)] text-[11px] font-bold hover:bg-[#EFE5D7] transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Jump to Practice Problem</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Skill Progress Circles */}
                <div className="lg:col-span-5 luminous-white-card p-4 rounded-2xl">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-[#6F52E6]" />
                      <span>Skill Progress</span>
                    </div>
                    <span className="text-[10px] text-[#6F52E6] font-bold cursor-pointer hover:underline">
                      View Details &rarr;
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2 text-center pt-2">
                    {[
                      { name: 'DSA', pct: Math.min(100, solvedCount * 15), color: '#0284C7' },
                      { name: 'ML Debug', pct: Math.min(100, verifiedBadgeCount * 25), color: '#7C5CFC' },
                      { name: 'AI Agents', pct: Math.min(100, productivityScore), color: '#B46E28' },
                      { name: 'Sys Design', pct: Math.min(100, Math.round(slsScore / 10)), color: '#D97706' },
                      { name: 'GitHub', pct: verifiedBadgeCount > 0 ? 100 : 0, color: '#10B981' },
                    ].map((s, idx) => (
                      <div key={idx} className="flex flex-col items-center">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                            <path
                              className="text-[#F2EDE4]"
                              strokeWidth="3.2"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              stroke={s.color}
                              strokeDasharray={`${s.pct}, 100`}
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <span className="absolute text-[10px] font-mono font-bold text-slate-900">{s.pct}%</span>
                        </div>
                        <span className="text-[10px] font-semibold text-[#475569] mt-1.5 leading-tight">{s.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Productivity Semi-Circle Speedometer */}
                <div className="lg:col-span-3 luminous-white-card p-4 rounded-2xl flex flex-col justify-between">
                  <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,245,249,0.85)]">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#D97706]" />
                      Productivity & Performance
                    </span>
                  </div>

                  {/* Half Speedometer */}
                  <div className="flex flex-col items-center pt-2">
                    <div className="relative w-36 h-20 overflow-hidden flex items-end justify-center">
                      <svg className="w-36 h-36" viewBox="0 0 100 100">
                        <path d="M 10 50 A 40 40 0 0 1 90 50" stroke="#F4EFE6" strokeWidth="9" fill="none" />
                        <path
                          d="M 10 50 A 40 40 0 0 1 90 50"
                          stroke="url(#speedoGradNude)"
                          strokeWidth="9"
                          strokeDasharray="125"
                          strokeDashoffset={Math.max(0, 125 - Math.round((productivityScore / 100) * 125))}
                          strokeLinecap="round"
                          fill="none"
                        />
                        <defs>
                          <linearGradient id="speedoGradNude" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#10b981" />
                            <stop offset="60%" stopColor="#d97706" />
                            <stop offset="100%" stopColor="#e11d48" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute bottom-0 text-center">
                        <div className="text-2xl font-serif font-black text-slate-900 leading-none">{productivityScore}%</div>
                        <div className="text-[9px] text-[#64748B] font-semibold uppercase tracking-wider">Productivity Score</div>
                      </div>
                    </div>

                    <div className="p-2 mt-2 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-700 leading-tight">
                      {productivityScore === 0
                        ? 'Not started yet — open any Course Lab or Mock Interview to record real progress.'
                        : `Session productivity at ${productivityScore}%. Keep building & verifying!`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Learning Path Stepper + Coding Performance Donut + Weekly Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                
                {/* Stepper (AI & ML Engineer) */}
                <div className="lg:col-span-5 luminous-white-card p-4 rounded-2xl">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#6F52E6]" />
                      <span className="text-xs font-bold text-slate-900">Learning Path: AI & ML Engineer</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#6F52E6] bg-[#F2EFFE] px-2.5 py-0.5 rounded-full border border-[#DDD5FA]">
                      60% Completed
                    </span>
                  </div>

                  {/* Horizontal Stepper */}
                  <div className="flex items-center justify-between pt-3 px-1 text-center">
                    {[
                      { step: 1, title: 'Python Basics', done: true },
                      { step: 2, title: 'ML Fund.', done: true },
                      { step: 3, title: 'Deep Learning', active: true },
                      { step: 4, title: 'NLP' },
                      { step: 5, title: 'GenAI & LLMs' }
                    ].map((st, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center relative">
                        {i > 0 && (
                          <div
                            className={`absolute top-3.5 -left-1/2 w-full h-[2px] ${
                              st.done || st.active ? 'bg-[#6F52E6]' : 'bg-[rgba(226,232,240,0.85)]'
                            }`}
                          />
                        )}
                        <div
                          className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            st.done
                              ? 'bg-[#10B981] text-white shadow-xs'
                              : st.active
                              ? 'bg-[#6F52E6] text-white ring-4 ring-[#EFEAFF]'
                              : 'bg-[rgba(241,245,249,0.85)] text-[#64748B] border border-white/10'
                          }`}
                        >
                          {st.done ? '✓' : st.step}
                        </div>
                        <span className="text-[10px] font-medium text-[#334155] mt-1.5 leading-tight">{st.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coding Performance Donut */}
                <div className="lg:col-span-4 luminous-white-card p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900 mb-0.5 flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-[#6F52E6]" />
                      <span>Coding Performance</span>
                    </div>
                    <span className="text-[10px] text-[#6F52E6] font-bold cursor-pointer hover:underline">
                      View Practice &rarr;
                    </span>

                    <div className="space-y-1.5 mt-3 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                        <span className="text-[#475569]">Solved:</span>
                        <strong className="text-slate-900 font-mono">{solvedCount}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
                        <span className="text-[#475569]">Verified Badges:</span>
                        <strong className="text-slate-900 font-mono">{verifiedBadgeCount}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#6F52E6]" />
                        <span className="text-[#475569]">SLS Logic Score:</span>
                        <strong className="text-slate-900 font-mono">{slsScore}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Donut graphic */}
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                      <path className="text-[#F2EDE4]" strokeWidth="4" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path stroke="#10b981" strokeDasharray={`${Math.min(100, solvedCount * 15)}, 100`} strokeWidth="4.5" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="absolute text-center">
                      <div className="text-base font-serif font-black text-slate-900 leading-none">{solvedCount}</div>
                      <div className="text-[8px] text-[#64748B] uppercase font-semibold">Solved</div>
                    </div>
                  </div>
                </div>

                {/* Weekly Activity Bar Chart */}
                <div className="lg:col-span-3 luminous-white-card p-4 rounded-2xl flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-1 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                    <span className="text-xs font-bold text-slate-900">Weekly Activity</span>
                    <span className="text-[10px] text-[#64748B] font-mono">Session Live</span>
                  </div>

                  <div className="h-20 flex items-end justify-between gap-1 pt-2">
                    {[
                      { day: 'Mon', h: '8%' },
                      { day: 'Tue', h: '8%' },
                      { day: 'Wed', h: '8%' },
                      { day: 'Thu', h: '8%' },
                      { day: 'Fri', h: '8%' },
                      { day: 'Sat', h: '8%' },
                      { day: 'Today', h: `${Math.max(10, Math.min(100, solvedCount * 20 + verifiedBadgeCount * 25))}%`, highlight: solvedCount > 0 || verifiedBadgeCount > 0 }
                    ].map((col, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className={`w-full rounded-t-md transition-all ${
                            col.highlight ? 'bg-[#6F52E6] shadow-sm shadow-[#6F52E6]/30' : 'bg-[rgba(226,232,240,0.85)] hover:bg-[#D5CBBC]'
                          }`}
                          style={{ height: col.h }}
                        />
                        <span className="text-[9px] font-semibold text-[#64748B]">{col.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 4: Coding Studio Launch Card + AI Mentor Prompt Chips */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                
                {/* Coding Studio Quick Launcher */}
                <div
                  onClick={() => setActiveView('workspace')}
                  className="lg:col-span-6 bg-gradient-to-r from-[#181513] via-[#211C18] to-[#2D2436] text-white p-4 rounded-2xl shadow-sm cursor-pointer hover:border-[#6F52E6]/60 border border-[#3E342B] transition-all group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#6F52E6]/30 text-[#C4B5FD] font-mono text-[10px] font-bold border border-[#6F52E6]/40">
                        Integrated Studio
                      </span>
                      <span className="text-xs font-bold text-[rgba(226,232,240,0.85)]">Coding Studio Canvas</span>
                    </div>
                    <span className="text-xs text-[#D8B4FE] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Open Studio &rarr;
                    </span>
                  </div>

                  <div className="bg-[#120F0D]/90 rounded-xl p-3 font-mono text-[11px] text-stone-300 border border-stone-800 space-y-0.5">
                    <p><span className="text-[#C084FC]">def</span> <span className="text-[#38BDF8]">binary_search</span>(arr, target):</p>
                    <p className="pl-4">left, right = <span className="text-[#FBBF24]">0</span>, <span className="text-[#38BDF8]">len</span>(arr) - <span className="text-[#FBBF24]">1</span></p>
                    <p className="pl-4"><span className="text-[#C084FC]">while</span> left &lt;= right:</p>
                    <p className="pl-8">mid = (left + right) // <span className="text-[#FBBF24]">2</span></p>
                    <p className="pl-8 text-[#34D399]"># Click to open full IDE with tests, terminal & AST</p>
                  </div>
                </div>

                {/* AI Mentor Quick Interaction Card */}
                <div className="lg:col-span-6 luminous-white-card p-4 rounded-2xl flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#6F52E6] text-white flex items-center justify-center text-xs">
                        🤖
                      </div>
                      <span className="text-xs font-bold text-slate-900">AI Mentor</span>
                      <span className="text-[10px] text-[#15803D] font-bold bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                        Online
                      </span>
                    </div>
                    <span className="text-[10px] text-[#64748B]">Ask any question</span>
                  </div>

                  <p className="text-xs text-[#475569] font-medium italic mb-2">
                    "Hi Geeta! How can I help you today?"
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <button className="p-2 rounded-xl bg-white/[0.05] hover:bg-[rgba(241,245,249,0.95)] text-[#334155] hover:text-slate-900 text-left border border-white/10 font-medium transition-colors">
                      💡 Explain a concept (e.g., Dijkstra)
                    </button>
                    <button className="p-2 rounded-xl bg-white/[0.05] hover:bg-[rgba(241,245,249,0.95)] text-[#334155] hover:text-slate-900 text-left border border-white/10 font-medium transition-colors">
                      🐛 Debug my current solution
                    </button>
                    <button className="p-2 rounded-xl bg-white/[0.05] hover:bg-[rgba(241,245,249,0.95)] text-[#334155] hover:text-slate-900 text-left border border-white/10 font-medium transition-colors">
                      🎯 Suggest next practice topic
                    </button>
                    <button className="p-2 rounded-xl bg-white/[0.05] hover:bg-[rgba(241,245,249,0.95)] text-[#334155] hover:text-slate-900 text-left border border-white/10 font-medium transition-colors">
                      🚀 Career advice & Roadmap
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================== */}
          {/* VIEW B: COURSES HUB -> STUDIO / INTERVIEW PREP             */}
          {/* =========================================================== */}
          {activeView === 'workspace' && workspaceSubmenu === 'Interview Prep' && (
            <InterviewPrepView
              onBackToCourses={() => {
                setWorkspaceSubmenu('Courses');
                setSelectedCourse(null);
              }}
              onScoreEarned={(avg) => {
                setProductivityScore(avg);
                setSlsScore((prev) => Math.max(prev, avg * 8));
              }}
            />
          )}

          {activeView === 'workspace' && workspaceSubmenu !== 'Interview Prep' && selectedCourse === null && !activeMicroChallenge && (
            <CoursesHub
              onSelectCourse={(track) => {
                setSelectedCourse(track);
                setWorkspaceSubmenu(track === 'ml_debug' ? 'Code Review' : 'DSA Practice');
              }}
              onOpenInterview={() => setWorkspaceSubmenu('Interview Prep')}
              onOpenVerification={() => setIsDefenseModalOpen(true)}
            />
          )}

          {activeView === 'workspace' && workspaceSubmenu !== 'Interview Prep' && (selectedCourse !== null || activeMicroChallenge !== null) && (
            <div className="flex flex-col gap-3 h-full">
              {/* Main Workspace Split: Live Monaco Studio (Proctor/Mentor/Stats Hidden by Default) */}
              <div className="flex-1 flex gap-3 overflow-hidden">
                <DSAWorkspace
                  editorTheme={editorTheme}
                  setEditorTheme={setEditorTheme}
                  onBackToDashboard={() => setActiveView('dashboard')}
                  onBackToCourses={() => {
                    setSelectedCourse(null);
                    setWorkspaceSubmenu('Courses');
                    setActiveMicroChallenge(null);
                    setChallengeTimer(null);
                  }}
                  initialTrack={selectedCourse || 'dsa'}
                  showToolsPanel={showWorkspaceTools}
                  onToggleToolsPanel={() => setShowWorkspaceTools((v) => !v)}
                  activeMicroChallenge={activeMicroChallenge}
                  onClearMicroChallenge={() => {
                    setActiveMicroChallenge(null);
                    setChallengeTimer(null);
                  }}
                  challengeTimer={challengeTimer}
                  proctorIntegrity={proctorIntegrity}
                  onHintsUpdate={(hints) => {
                    setDynamicHints(hints);
                    setSocraticStep(0);
                    setMentorMessage(null);
                  }}
                  onTelemetryChange={(snap: WorkspaceTelemetrySnapshot) => {
                    setEditorTelemetry(snap);
                    if (showWorkspaceTools && snap.verdict === 'COPY_PASTE_DETECTED' && snap.lastEvent) {
                      requestLiveMentor(
                        {
                          problemTitle: lastExecContext?.problemTitle || 'Current Coding Problem',
                          language: lastExecContext?.language || 'python',
                          code: lastExecContext?.code || '',
                          authorship: snap,
                        },
                        `Developer just pasted ${snap.pastedChars} chars into the editor. Challenge them Socratically.`
                      );
                    }
                  }}
                  onExecutionUpdate={(ctx) => {
                    setLastExecContext(ctx);
                    if (showWorkspaceTools) {
                      requestLiveMentor(ctx);
                    }
                    if (ctx.execResult?.passed) {
                      setSolvedCount((prev) => prev + 1);
                      setStreakDays((prev) => Math.max(1, prev));
                      setProductivityScore((prev) => Math.min(100, Math.max(prev, ctx.execResult.sls?.logic_score || 75)));
                    }
                  }}
                  onSlsUpdate={(slsResult) => {
                    if (slsResult.passed && slsResult.delta > 0) {
                      setSlsScore((prev) => Math.min(1000, prev + slsResult.delta));
                    }
                  }}
                />

                {/* Optional Right Column: Shown ONLY when user enables Proctor & Mentor */}
                {showWorkspaceTools && (
                <div className="w-[330px] xl:w-[360px] flex-shrink-0 flex flex-col gap-3 overflow-y-auto">
                  
                  {/* 1. COMPONENT 2: REAL-TIME AI PROCTOR (MediaPipe Face Mesh, Gaze, Paste & Tab-Switch Guardian) */}
                  <DotAiProctor
                    onIntegrityChange={(score) => setProctorIntegrity(score)}
                    editorTelemetry={editorTelemetry}
                    onSocraticTrigger={(reason) => {
                      requestLiveMentor(undefined, reason);
                    }}
                  />

                  {/* 2. Dot.ai Live Mentor Card (AI Key Powered + Code-Aware AST Guardrail) */}
                  <div className="luminous-white-card p-4 rounded-2xl relative space-y-2.5">
                    <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,245,249,0.85)]">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#6F52E6] to-[#A88B6E] flex items-center justify-center text-white text-xs">
                          🪐
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-900 leading-tight">Dot.ai &mdash; Socratic Mentor</h3>
                          <span className="text-[9px] font-mono text-[#64748B]">
                            Engine: {aiApiKey ? (aiApiKey.startsWith('AIza') ? 'Gemini Key Active' : 'OpenAI Key Active') : hasEnvAiKey ? `Env (${mentorProvider})` : 'Smart AST (Add Key for LLM)'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowKeyBox((v) => !v)}
                        className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg border cursor-pointer transition-colors ${
                          aiApiKey || hasEnvAiKey
                            ? 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0]'
                            : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                        }`}
                        title="Configure Gemini (AIza...) or OpenAI (sk-...) API Key"
                      >
                        <KeyRound className="w-3 h-3" />
                        <span>{aiApiKey || hasEnvAiKey ? 'AI Live' : 'AI Key'}</span>
                      </button>
                    </div>

                    {/* Collapsible AI Key Configuration Box */}
                    {showKeyBox && (
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5 text-[10px]">
                        <div className="font-bold text-slate-800">
                          Paste Gemini Key (<code>AIza...</code>) or OpenAI Key (<code>sk-...</code>):
                        </div>
                        <div className="flex gap-1.5">
                          <input
                            type="password"
                            value={aiApiKey}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAiApiKey(val);
                              try {
                                window.localStorage.setItem('saturn_ai_key', val);
                              } catch {}
                            }}
                            placeholder="AIza... or sk-..."
                            className="flex-1 px-2 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-mono text-slate-800 focus:outline-none focus:border-[#6F52E6]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowKeyBox(false)}
                            className="px-2.5 py-1 rounded-lg bg-[#6F52E6] text-white font-bold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                        <p className="text-[9px] text-slate-500">
                          Free Gemini keys at aistudio.google.com, or set <code>GEMINI_API_KEY</code> in <code>.env.local</code>.
                        </p>
                      </div>
                    )}

                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#F5EFE7] border border-[#E5DACD] flex items-center justify-center text-lg shadow-xs flex-shrink-0">
                        🤖
                      </div>
                      <div className="flex-1 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-[11px] text-[#334155] leading-relaxed max-h-28 overflow-y-auto">
                        {mentorLoading ? (
                          <span className="text-[#6F52E6] font-mono animate-pulse">Analyzing code & authorship telemetry...</span>
                        ) : (
                          <p className="italic font-medium">
                            &ldquo;{socraticGuardedHint(mentorMessage || (dynamicHints && dynamicHints.length > 0 ? dynamicHints : socraticHints)[socraticStep % (dynamicHints && dynamicHints.length > 0 ? dynamicHints.length : socraticHints.length)])}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Ask Dot.ai Question Input */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!mentorQuestion.trim() && !lastExecContext) return;
                        requestLiveMentor(undefined, mentorQuestion);
                        setMentorQuestion('');
                      }}
                      className="flex gap-1.5"
                    >
                      <input
                        type="text"
                        value={mentorQuestion}
                        onChange={(e) => setMentorQuestion(e.target.value)}
                        placeholder="Ask Dot.ai about your code or error..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#6F52E6]"
                      />
                      <button
                        type="submit"
                        disabled={mentorLoading}
                        className="px-2.5 py-1.5 rounded-lg bg-[#6F52E6] hover:bg-[#5E42D4] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        title="Ask Dot.ai Mentor"
                      >
                        <SendIcon className="w-3 h-3" />
                      </button>
                    </form>

                    <button
                      onClick={() => {
                        setMentorMessage(null);
                        const activeHints = dynamicHints && dynamicHints.length > 0 ? dynamicHints : socraticHints;
                        setSocraticStep((prev) => (prev + 1) % activeHints.length);
                      }}
                      className="w-full py-1.5 px-3 rounded-xl bg-[#F5EFE7] hover:bg-[#EFE5D7] border border-[#E5DACD] text-[#6D5A46] text-[11px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#6F52E6]" />
                      <span>Next Diagnostic Hint ({(socraticStep % (dynamicHints && dynamicHints.length > 0 ? dynamicHints.length : socraticHints.length)) + 1}/{(dynamicHints && dynamicHints.length > 0 ? dynamicHints.length : socraticHints.length)})</span>
                      <ChevronDown className="w-3 h-3 text-[#6F52E6]" />
                    </button>
                  </div>

                  {/* 3. Behavioral Productivity Chart (Smooth SVG with English Nude Gradient) */}
                  <div className="luminous-white-card p-4 rounded-2xl">
                    <div className="flex items-center justify-between mb-1 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-900">
                        <span>Behavioral Productivity</span>
                        <Info className="w-3.5 h-3.5 text-[#64748B]" />
                      </div>
                      <span className="text-[10px] font-semibold text-[#475569] bg-[rgba(241,245,249,0.85)] px-2 py-0.5 rounded-md border border-white/10">
                        Session Live
                      </span>
                    </div>

                    <div className="relative h-32 w-full pt-3">
                      <svg viewBox="0 0 300 100" className="w-full h-full overflow-visible">
                        <defs>
                          <linearGradient id="mergedProdGradNude" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6F52E6" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#EADCCF" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <line x1="0" y1="20" x2="300" y2="20" stroke="#F4EFE6" strokeWidth="1" />
                        <line x1="0" y1="50" x2="300" y2="50" stroke="#F4EFE6" strokeWidth="1" />
                        <line x1="0" y1="80" x2="300" y2="80" stroke="#F4EFE6" strokeWidth="1" />
                        <line x1="0" y1="90" x2="300" y2={Math.max(15, 90 - Math.round(productivityScore * 0.7))} stroke="#6F52E6" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="300" cy={Math.max(15, 90 - Math.round(productivityScore * 0.7))} r="4" fill="#6F52E6" />
                      </svg>
                      <div className="absolute right-3 top-2 bg-white/95 backdrop-blur-sm border border-white/10 px-2 py-1 rounded-lg shadow-sm text-center">
                        <div className="text-[13px] font-serif font-black text-slate-900 leading-none">{productivityScore}%</div>
                        <div className="text-[8px] text-[#6F52E6] font-bold uppercase tracking-wider">Productivity</div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-semibold text-[#64748B] mt-1 px-1 font-mono">
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                  </div>

                  {/* 4. Skill-Gap Matrix (4-Quadrant Plot) */}
                  <div className="luminous-white-card p-4 rounded-2xl flex-1 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-[rgba(241,245,249,0.85)]">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                        <BarChart3 className="w-3.5 h-3.5 text-[#6F52E6]" />
                        <span>Skill-Gap Matrix</span>
                        <Info className="w-3.5 h-3.5 text-[#64748B]" />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-3 items-center">
                      <div className="col-span-8 relative h-36 bg-white/[0.05] border border-white/10 rounded-xl overflow-hidden p-2">
                        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-[#E5DACD]" />
                        <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-[#E5DACD]" />
                        <div className="absolute top-1.5 left-2 text-[9px] font-bold text-[#6F52E6]">Maintain</div>
                        <div className="absolute top-1.5 right-2 text-[9px] font-bold text-[#10B981] text-right">Leverage</div>
                        <div className="absolute bottom-1.5 left-2 text-[9px] font-bold text-[#D97706]">Monitor</div>
                        <div className="absolute bottom-1.5 right-2 text-[9px] font-bold text-[#E11D48] text-right">Focus</div>

                        <div className="absolute top-7 left-12 w-2 h-2 rounded-full bg-[#6F52E6] shadow-xs" title="Python (88%)" />
                        <div className="absolute top-5 right-6 w-2.5 h-2.5 rounded-full bg-[#10B981] shadow-xs" title="DSA (92%)" />
                        <div className="absolute top-9 right-10 w-2 h-2 rounded-full bg-[#0284C7] shadow-xs" title="ML (76%)" />
                        <div className="absolute bottom-6 left-8 w-2 h-2 rounded-full bg-[#D97706] shadow-xs" title="DL (62%)" />
                        <div className="absolute bottom-5 right-7 w-2.5 h-2.5 rounded-full bg-[#E11D48] shadow-xs" title="System Design (55%)" />
                      </div>

                      <div className="col-span-4 space-y-1.5 text-[10px]">
                        <div className="text-[10px] font-bold text-[#334155] uppercase tracking-wider mb-1">Your Position</div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[#475569]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" /> DSA
                          </span>
                          <strong className="font-mono text-slate-900">92%</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[#475569]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#6F52E6]" /> Python
                          </span>
                          <strong className="font-mono text-slate-900">88%</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[#475569]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]" /> ML
                          </span>
                          <strong className="font-mono text-slate-900">76%</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[#475569]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" /> DL
                          </span>
                          <strong className="font-mono text-slate-900">62%</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[#475569]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" /> Sys Design
                          </span>
                          <strong className="font-mono text-slate-900">55%</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-[#64748B] font-semibold pt-2">
                      <span>&uarr; Proficiency</span>
                      <span>Industry Relevance &rarr;</span>
                    </div>
                  </div>
                </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 4. UNIFIED PROJECT & GITHUB VERIFICATION (BASIC -> ADV EXAM) */}
      {/* ============================================================= */}
      <ProctoredDefenseModal
        isOpen={isDefenseModalOpen}
        onClose={() => setIsDefenseModalOpen(false)}
        onBadgeEarned={(badge) => {
          setVerifiedBadgeCount((prev) => prev + 1);
          setProductivityScore((prev) => Math.max(prev, badge?.overall_score || 85));
        }}
        onDefenseTerminated={(penaltyPct, cooldownHours) => {
          setProductivityScore((prev) => Math.max(0, prev - penaltyPct));
          setDefenseLockoutUntil(Date.now() + cooldownHours * 60 * 60 * 1000);
        }}
      />

      {/* ============================================================= */}
      {/* 5. FLOATING QUICK STAGE SWITCHER                              */}
      {/* ============================================================= */}
      <div className="fixed bottom-3 right-4 z-50 flex items-center gap-1.5 p-1 bg-[#0F172A]/90 text-white rounded-full border border-white/20 shadow-xl backdrop-blur-md text-[11px]">
        <button
          onClick={() => setAppStage('opener')}
          className="px-2.5 py-1 rounded-full hover:bg-white/20 transition-colors flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
        >
          <span>🪐</span> 3D Opener
        </button>
        <button
          onClick={() => setAppStage('login')}
          className="px-2.5 py-1 rounded-full hover:bg-white/20 transition-colors flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
        >
          <span>🔐</span> Login
        </button>
        <button
          onClick={() => setAppStage('platform')}
          className="px-2.5 py-1 rounded-full bg-white/20 font-semibold flex items-center gap-1 text-white shadow-xs cursor-pointer"
        >
          <span>💻</span> Platform
        </button>
      </div>
    </div>
  );
}
