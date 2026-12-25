'use client';

import React, { useState } from 'react';
import {
  Code2,
  Brain,
  Sparkles,
  Network,
  ArrowRight,
  Mic,
  Award,
  Download,
  BookOpen,
  Server,
  Cloud,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export type CourseTrackId = 'dsa' | 'ml_debug' | 'ai_agents' | 'system_design';

interface CoursesHubProps {
  onSelectCourse: (track: CourseTrackId) => void;
  onOpenInterview: () => void;
  onOpenVerification: () => void;
}

const COURSES: {
  id: CourseTrackId;
  badge: string;
  title: string;
  subtitle: string;
  countLabel: string;
  highlights: string[];
  icon: any;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}[] = [
  {
    id: 'dsa',
    badge: 'COURSE 01 • CORE ALGORITHMS',
    title: 'Data Structures & Algorithms (DSA)',
    subtitle: 'Master arrays, sliding window, trees, graphs, DP, and MANGO company interview sets in Python, JS & TS.',
    countLabel: '2,913 Coding Problems',
    highlights: ['MANGO Company Tags', 'Real Python & Node Execution', 'AST Big-O Complexity Score'],
    icon: Code2,
    accentBg: 'bg-[#EFF6FF]',
    accentText: 'text-[#2563EB]',
    accentBorder: 'border-[#BFDBFE]',
  },
  {
    id: 'ml_debug',
    badge: 'COURSE 02 • MACHINE LEARNING',
    title: 'Machine Learning & 100-Line Pipelines',
    subtitle: 'Debug train/test leakage, feature scaling, NumPy broadcasting, F1/ROC-AUC drift, and eval modes.',
    countLabel: 'ML + 100-Line Debug Labs',
    highlights: ['Pandas & Scikit-Learn Labs', 'Diff View vs Buggy Pipeline', 'Hidden Pytest Grading'],
    icon: Brain,
    accentBg: 'bg-[#F3E8FF]',
    accentText: 'text-[#7C3AED]',
    accentBorder: 'border-[#DDD6FE]',
  },
  {
    id: 'ai_agents',
    badge: 'COURSE 03 • AI & AGENTIC SYSTEMS',
    title: 'Artificial Intelligence & Agentic AI',
    subtitle: 'Build autonomous tool-calling loop guards, RAG cosine vector retrievers, and structured JSON schema validators.',
    countLabel: 'Agentic AI & RAG Labs',
    highlights: ['Loop Guardrail Engineering', 'Vector Chunk Retrieval', 'Structured LLM Output Safety'],
    icon: Sparkles,
    accentBg: 'bg-[#ECFDF5]',
    accentText: 'text-[#059669]',
    accentBorder: 'border-[#A7F3D0]',
  },
  {
    id: 'system_design',
    badge: 'COURSE 04 • ARCHITECTURE',
    title: 'System Design & Distributed Backend',
    subtitle: 'Implement sliding-window rate limiters, distributed TTL LRU caches, and consistent hashing shard routers.',
    countLabel: 'High-Scale Infra Labs',
    highlights: ['API Gateway Rate Limiters', 'Distributed Cache Eviction', 'Consistent Hashing Rings'],
    icon: Network,
    accentBg: 'bg-[#FFFBEB]',
    accentText: 'text-[#D97706]',
    accentBorder: 'border-[#FDE68A]',
  },
];

export default function CoursesHub({
  onSelectCourse,
  onOpenInterview,
  onOpenVerification,
}: CoursesHubProps) {
  const [showBeginnerGuide, setShowBeginnerGuide] = useState(false);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header Banner */}
      <div className="luminous-white-card p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2EFFE] text-[#6F52E6] border border-[#DDD5FA] text-[10px] font-bold uppercase tracking-wider mb-2">
            <BookOpen className="w-3 h-3" />
            <span>Step 1 • Choose Your Engineering Track</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial font-bold text-slate-900 tracking-tight">
            Select a Course to Launch Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
            Start cleanly with your chosen track. Code editor, tests, and optional AI Mentor / Proctor tools stay out of the way until you open a course.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onOpenInterview}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#6F52E6] text-slate-800 text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5 text-[#6F52E6]" />
            <span>Mock Interview</span>
          </button>
          <button
            onClick={onOpenVerification}
            className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-[#34D399]" />
            <span>Project &amp; GitHub Verify</span>
          </button>
        </div>
      </div>

      {/* 4 Core Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COURSES.map((course) => {
          const Icon = course.icon;
          return (
            <button
              key={course.id}
              onClick={() => onSelectCourse(course.id)}
              className="group text-left luminous-white-card p-6 rounded-3xl hover:border-[#6F52E6]/50 hover:shadow-lg transition-all flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${course.accentBg} ${course.accentText} ${course.accentBorder}`}
                  >
                    {course.badge}
                  </span>
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${course.accentBg} ${course.accentText} ${course.accentBorder}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-[#6F52E6] transition-colors">
                    {course.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {course.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {course.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500">
                  {course.countLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6F52E6] group-hover:translate-x-1 transition-transform">
                  <span>Open Course Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Beginner Architecture & AWS Cloud Guide Card */}
      <div className="luminous-white-card p-5 rounded-3xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center">
              <Cloud className="w-5 h-5 text-[#38BDF8]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Beginner Guide: How Backend, APIs &amp; AWS Cloud Work Together
              </h3>
              <p className="text-xs text-slate-500">
                Simple step-by-step walkthrough + downloadable PowerPoint deck explaining every file and AWS deployment.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/SaturnAI_Backend_AWS_Guide.pptx"
              download
              className="px-3.5 py-2 rounded-xl bg-[#6F52E6] hover:bg-[#5E42D4] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Guide PPT</span>
            </a>
            <button
              onClick={() => setShowBeginnerGuide((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>{showBeginnerGuide ? 'Hide Summary' : 'Read Quick Guide'}</span>
              {showBeginnerGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {showBeginnerGuide && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>1. Frontend &amp; API Bridge (Port 3000)</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Next.js renders the UI (Courses, Monaco Code Editor, Verification Modal). Calls go to <code>/api/*</code>, which forwards to FastAPI cleanly.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>2. Python Backend &amp; Database (Port 8000)</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                <code>main.py</code> receives requests, <code>runner.py</code> executes your code safely, <code>badge_scanner.py</code> audits any GitHub URL, and <code>db.py</code> saves data in SQLite or PostgreSQL.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-[#059669]" />
                <span>3. AWS Cloud &amp; Error Automation</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                GitHub Actions runs <code>pytest</code> + <code>npm run build</code> automatically on every push. Deploy using <code>docker-compose.yml</code> or AWS App Runner + RDS Postgres (<code>aws-deploy/</code>).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
