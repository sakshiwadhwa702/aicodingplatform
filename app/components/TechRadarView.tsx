'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Zap,
  TrendingUp,
  Sparkles,
  Clock,
  ExternalLink,
  Code2,
  CheckCircle2,
  Filter,
  Flame,
  ArrowUpRight,
  Github,
  Star
} from 'lucide-react';

interface RadarCard {
  id: number;
  source: string;
  sourceColor: string;
  time: string;
  category: string;
  relevanceScore: string;
  headline: string;
  whyItMatters: string;
  repoName?: string;
  repoUrl?: string;
  stars?: string;
  language?: string;
  challenge: {
    title: string;
    desc: string;
    code: string;
  };
}

interface TechRadarViewProps {
  onStartChallenge?: (challenge: { title: string; desc: string; code: string }) => void;
}

export default function TechRadarView({ onStartChallenge }: TechRadarViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Shifts');

  const categories = [
    'All Shifts',
    'AI/ML & Agents',
    'System Design & Infra',
    'Framework Releases',
    'GitHub Trending'
  ];

  const radarCards: RadarCard[] = [
    {
      id: 1,
      source: 'TechCrunch',
      sourceColor: 'text-[#10B981] bg-[#ECFDF5] border-[#A7F3D0]',
      time: '2h ago',
      category: 'AI/ML & Agents',
      relevanceScore: '94% Match',
      headline: 'OpenAI Releases Strict Structured Outputs API Guaranteeing 100% Schema Adherence',
      whyItMatters: 'Eliminates brittle regex JSON extraction for AI agents. Engineering teams can now enforce deterministic Pydantic & Zod response contracts directly in model inference pipelines.',
      challenge: {
        title: 'Enforce Strict JSON Schema Validation in 15 Lines',
        desc: 'Implement a schema validator function that guarantees LLM responses adhere to a typed user profile contract without regex.',
        code: `// 5-Min Micro Challenge: Strict Schema Contract\nimport { z } from 'zod';\n\nconst UserProfileSchema = z.object({\n  userId: z.string().uuid(),\n  slsScore: z.number().min(0).max(1000),\n  verifiedBadges: z.array(z.string())\n});\n\nexport function validateAgentPayload(rawJson: unknown) {\n  // TODO: Validate payload strictly and return parsed result\n  return UserProfileSchema.parse(rawJson);\n}`
      }
    },
    {
      id: 2,
      source: 'Hacker News',
      sourceColor: 'text-[#D97706] bg-[#FEF3C7] border-[#FDE68A]',
      time: '4h ago',
      category: 'System Design & Infra',
      relevanceScore: '88% Match',
      headline: 'Redis 8.0 Introduces Native Asynchronous Sliding Window Bloom Filters',
      whyItMatters: 'Reduces memory overhead for real-time distributed rate-limiting by 65%. Allows systems handling >500k req/s to prevent duplicate API executions in microsecond latency.',
      challenge: {
        title: 'Implement Sliding Window Bloom Filter Deduplication',
        desc: 'Construct a space-efficient hash bucket checker that flags duplicate requests inside an active sliding window.',
        code: `// 5-Min Micro Challenge: Bloom Filter Sliding Window\nexport class SlidingBloom {\n  private bitset = new Uint8Array(1024);\n\n  hash(key: string, seed: number): number {\n    let h = seed;\n    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 1024;\n    return h;\n  }\n\n  checkAndAdd(key: string): boolean {\n    const idx = this.hash(key, 7);\n    const exists = this.bitset[idx] === 1;\n    this.bitset[idx] = 1;\n    return exists;\n  }\n}`
      }
    },
    {
      id: 3,
      source: 'Release Notes',
      sourceColor: 'text-[#6F52E6] bg-[#F2EFFE] border-[#DDD5FA]',
      time: '6h ago',
      category: 'Framework Releases',
      relevanceScore: '91% Match',
      headline: 'Next.js 15 RC Ships React 19 Support with Server Actions Security Scopes',
      whyItMatters: 'Mandates strict dead-code elimination and cryptographic taint analysis for server mutations, eliminating accidental secret leaks to the browser runtime.',
      challenge: {
        title: 'Secure Server Action Mutation Guard',
        desc: 'Write an authorized action middleware that sanitizes user payload and binds session credentials cryptographically.',
        code: `'use server';\n\nexport async function updateProfile(formData: FormData) {\n  const authHeader = formData.get('token');\n  if (!authHeader) throw new Error('Unauthorized');\n  // TODO: Implement safe verified server mutation\n  return { success: true, timestamp: Date.now() };\n}`
      }
    },
    // =========================================================================
    // TOP 10 FAMOUS & DEVELOPER-LOVED GITHUB TRENDING REPOSITORIES
    // =========================================================================
    {
      id: 4,
      source: 'GitHub #1',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '97% Match',
      repoName: 'facebook/react',
      repoUrl: 'https://github.com/facebook/react',
      stars: '231k',
      language: 'JavaScript / TS',
      headline: 'facebook/react — The Declarative UI Library Powering Modern Web Apps',
      whyItMatters: 'Loved by millions of frontend engineers for component composition, concurrent rendering, and Server Components that unify client and server UI state.',
      challenge: {
        title: 'Build a Concurrent Transition Search Filter Hook',
        desc: 'Use React concurrent state transitions to keep typing responsive while filtering large datasets.',
        code: `// 5-Min Micro Challenge: Concurrent React Hook\nimport { useState, useTransition } from 'react';\n\nexport function useFilteredList(items: string[]) {\n  const [query, setQuery] = useState('');\n  const [isPending, startTransition] = useTransition();\n  // TODO: Defer heavy filtering inside startTransition\n  const filtered = items.filter((i) => i.toLowerCase().includes(query.toLowerCase()));\n  return { query, setQuery, filtered, isPending, startTransition };\n}`
      }
    },
    {
      id: 5,
      source: 'GitHub #2',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '96% Match',
      repoName: 'microsoft/vscode',
      repoUrl: 'https://github.com/microsoft/vscode',
      stars: '166k',
      language: 'TypeScript',
      headline: 'microsoft/vscode — The Universal Extensible Developer Code Editor',
      whyItMatters: 'Benchmark architecture for Language Server Protocol (LSP), extension sandboxing, and zero-lag Monaco editor rendering across every major OS.',
      challenge: {
        title: 'Implement a Debounced LSP Diagnostic Emitter',
        desc: 'Prevent main-thread stalls in an IDE by debouncing syntax diagnostics on rapid keystrokes.',
        code: `// 5-Min Micro Challenge: LSP Debounced Diagnostics\nexport function createDiagnosticEmitter(runCheck: (doc: string) => void, delayMs = 200) {\n  let timer: ReturnType<typeof setTimeout> | null = null;\n  return (documentText: string) => {\n    if (timer) clearTimeout(timer);\n    timer = setTimeout(() => runCheck(documentText), delayMs);\n  };\n}`
      }
    },
    {
      id: 6,
      source: 'GitHub #3',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '95% Match',
      repoName: 'huggingface/transformers',
      repoUrl: 'https://github.com/huggingface/transformers',
      stars: '138k',
      language: 'Python',
      headline: 'huggingface/transformers — State-of-the-Art ML Models for PyTorch & JAX',
      whyItMatters: 'The backbone of open-source AI engineering, giving developers unified tokenization, quantization, and inference pipelines for LLMs and vision models.',
      challenge: {
        title: 'Tokenize & Truncate Prompt Context Safely',
        desc: 'Write a sliding context-window guard that preserves system instructions while capping token count.',
        code: `# 5-Min Micro Challenge: Safe Prompt Truncation\ndef cap_prompt_tokens(system_msg: str, history: list[str], max_tokens: int = 512) -> list[str]:\n    used = len(system_msg.split())\n    kept = []\n    for msg in reversed(history):\n        cost = len(msg.split())\n        if used + cost <= max_tokens:\n            kept.insert(0, msg)\n            used += cost\n    return [system_msg] + kept`
      }
    },
    {
      id: 7,
      source: 'GitHub #4',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '96% Match',
      repoName: 'vercel/next.js',
      repoUrl: 'https://github.com/vercel/next.js',
      stars: '128k',
      language: 'TypeScript',
      headline: 'vercel/next.js — The Full-Stack React Framework for Production',
      whyItMatters: 'Developers rely on Next.js App Router for hybrid SSR/RSC rendering, edge middleware, and zero-config API routes powering modern SaaS platforms.',
      challenge: {
        title: 'Edge Middleware Auth Rate-Limiter',
        desc: 'Protect Next.js API routes at the edge using a token-bucket IP check.',
        code: `// 5-Min Micro Challenge: Next.js Edge Middleware Guard\nexport function verifyEdgeRequest(ip: string, hits: Map<string, number>, limit = 60): boolean {\n  const current = hits.get(ip) ?? 0;\n  if (current >= limit) return false;\n  hits.set(ip, current + 1);\n  return true;\n}`
      }
    },
    {
      id: 8,
      source: 'GitHub #5',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '94% Match',
      repoName: 'ollama/ollama',
      repoUrl: 'https://github.com/ollama/ollama',
      stars: '108k',
      language: 'Go',
      headline: 'ollama/ollama — Run Llama, DeepSeek & Mistral LLMs Locally in Seconds',
      whyItMatters: 'Adored by AI builders for privacy-first local model execution, clean REST streaming APIs, and effortless GGUF model management on consumer laptops.',
      challenge: {
        title: 'Stream Local LLM NDJSON Token Chunks',
        desc: 'Parse newline-delimited JSON token streams from a local inference endpoint cleanly.',
        code: `// 5-Min Micro Challenge: NDJSON Token Stream Parser\nexport function parseNdjsonChunk(chunk: string): string[] {\n  return chunk\n    .split('\\n')\n    .filter(Boolean)\n    .map((line) => JSON.parse(line).response as string);\n}`
      }
    },
    {
      id: 9,
      source: 'GitHub #6',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '93% Match',
      repoName: 'langchain-ai/langchain',
      repoUrl: 'https://github.com/langchain-ai/langchain',
      stars: '98k',
      language: 'Python / TS',
      headline: 'langchain-ai/langchain — Context-Aware Reasoning & AI Agent Workflows',
      whyItMatters: 'Standard toolkit for chaining LLM tool calls, Retrieval-Augmented Generation (RAG), structured memory, and multi-step autonomous agent graphs.',
      challenge: {
        title: 'Build a Deterministic Tool-Calling Agent Loop',
        desc: 'Enforce a max-iteration circuit breaker in an autonomous LLM tool execution loop.',
        code: `# 5-Min Micro Challenge: Safe Agent Execution Loop\ndef run_agent_loop(steps: list[callable], max_hops: int = 5) -> list[str]:\n    trace = []\n    for idx, step in enumerate(steps[:max_hops]):\n        trace.append(f"hop_{idx}:{step()}")\n    return trace`
      }
    },
    {
      id: 10,
      source: 'GitHub #7',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '95% Match',
      repoName: 'tailwindlabs/tailwindcss',
      repoUrl: 'https://github.com/tailwindlabs/tailwindcss',
      stars: '85k',
      language: 'TypeScript / Rust',
      headline: 'tailwindlabs/tailwindcss — Utility-First CSS Engine for Rapid UI Design',
      whyItMatters: 'Favorite CSS system of modern product engineers—eliminating dead CSS bundles with on-demand JIT compilation and consistent design tokens.',
      challenge: {
        title: 'Design a Dynamic Class Merge Utility',
        desc: 'Deduplicate conflicting utility tokens cleanly when composing reusable UI components.',
        code: `// 5-Min Micro Challenge: Utility Class Merger\nexport function mergeClasses(...classes: (string | false | undefined)[]): string {\n  return classes.filter(Boolean).join(' ').replace(/\\s+/g, ' ').trim();\n}`
      }
    },
    {
      id: 11,
      source: 'GitHub #8',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '96% Match',
      repoName: 'fastapi/fastapi',
      repoUrl: 'https://github.com/fastapi/fastapi',
      stars: '80k',
      language: 'Python',
      headline: 'fastapi/fastapi — High-Performance Python APIs with Auto OpenAPI Docs',
      whyItMatters: 'Developers love FastAPI for native async/await speed, Pydantic type safety, dependency injection (`Depends`), and instant interactive Swagger UI.',
      challenge: {
        title: 'FastAPI Dependency Injection Session Guard',
        desc: 'Guarantee database session teardown on exception using Python generator yield.',
        code: `# 5-Min Micro Challenge: FastAPI Safe DB Dependency\ndef get_db_session(session_factory):\n    db = session_factory()\n    try:\n        yield db\n        db.commit()\n    except Exception:\n        db.rollback()\n        raise\n    finally:\n        db.close()`
      }
    },
    {
      id: 12,
      source: 'GitHub #9',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '94% Match',
      repoName: 'shadcn-ui/ui',
      repoUrl: 'https://github.com/shadcn-ui/ui',
      stars: '79k',
      language: 'TypeScript',
      headline: 'shadcn-ui/ui — Accessible, Customizable Components Built on Radix & Tailwind',
      whyItMatters: 'Revolutionized frontend engineering by giving teams full ownership of clean, accessible React components instead of black-box npm dependencies.',
      challenge: {
        title: 'Accessible Dialog Keyboard Escape Handler',
        desc: 'Create a reusable hook that closes modal dialogs cleanly when Escape is pressed.',
        code: `// 5-Min Micro Challenge: Accessible Escape Key Hook\nimport { useEffect } from 'react';\n\nexport function useEscapeClose(onClose: () => void) {\n  useEffect(() => {\n    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };\n    window.addEventListener('keydown', onKey);\n    return () => window.removeEventListener('keydown', onKey);\n  }, [onClose]);\n}`
      }
    },
    {
      id: 13,
      source: 'GitHub #10',
      sourceColor: 'text-[#0F172A] bg-slate-100 border-slate-300',
      time: 'Trending Today',
      category: 'GitHub Trending',
      relevanceScore: '93% Match',
      repoName: 'supabase/supabase',
      repoUrl: 'https://github.com/supabase/supabase',
      stars: '76k',
      language: 'TypeScript / SQL',
      headline: 'supabase/supabase — The Open-Source Postgres & Vector Backend Platform',
      whyItMatters: 'Beloved by full-stack and indie developers for combining Postgres, Row-Level Security (RLS), Auth, Realtime subscriptions, and pgvector AI search.',
      challenge: {
        title: 'Enforce Row-Level Tenant Isolation Guard',
        desc: 'Validate JWT user ownership before executing multi-tenant database mutations.',
        code: `// 5-Min Micro Challenge: Tenant Ownership Guard\nexport function assertTenantAccess(jwtUserId: string, recordOwnerId: string) {\n  if (!jwtUserId || jwtUserId !== recordOwnerId) {\n    throw new Error('403 Forbidden: RLS Policy Violation');\n  }\n  return true;\n}`
      }
    }
  ];

  const filtered = selectedCategory === 'All Shifts'
    ? radarCards
    : radarCards.filter(c => c.category === selectedCategory);

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header Banner - Luminous White Box with Glowing Borders */}
      <div className="p-5 sm:p-6 rounded-3xl luminous-white-card flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-6 rounded-lg bg-[#6F52E6] text-white flex items-center justify-center text-xs shadow-xs">
              <Compass className="w-3.5 h-3.5" />
            </span>
            <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">Live Tech Radar & Micro-Challenges</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] font-mono text-[10px] font-bold border border-[#A7F3D0]">
              Real-Time Feed
            </span>
          </div>
          <p className="text-xs text-[#475569]">
            Trending engineering breakthroughs transformed into hands-on 5-minute coding challenges.
          </p>
        </div>

        {/* Skill Matrix alignment badge */}
        <div className="flex items-center gap-2 bg-[#F8FAFC] border border-slate-200/80 px-3.5 py-2 rounded-2xl text-xs shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#6F52E6]" />
          <span className="text-[#475569]">Your Skill Alignment:</span>
          <strong className="text-[#10B981] font-mono font-bold">92% High Relevance</strong>
        </div>
      </div>

      {/* Filter Category Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 text-xs">
        {categories.map((cat) => {
          const count = cat === 'All Shifts'
            ? radarCards.length
            : radarCards.filter(c => c.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl font-semibold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-[#0F172A] text-white shadow-md'
                  : 'luminous-white-pill text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {cat === 'GitHub Trending' && <Github className="w-3.5 h-3.5" />}
              <span>{cat}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                selectedCategory === cat ? 'bg-white/15 text-white' : 'bg-slate-200/70 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3-Column Radar Card Grid - Luminous White Boxes Emitting White Light */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="luminous-white-card rounded-2xl p-5 flex flex-col justify-between"
          >
            <div>
              {/* Meta strip */}
              <div className="flex items-center justify-between text-[10px] font-mono mb-2.5">
                <span className={`px-2 py-0.5 rounded-md font-bold border inline-flex items-center gap-1 ${item.sourceColor}`}>
                  {item.repoName && <Github className="w-3 h-3" />}
                  {item.source}
                </span>
                <div className="flex items-center gap-2 text-[#64748B]">
                  {item.stars ? (
                    <span className="inline-flex items-center gap-0.5 text-[#D97706] font-bold">
                      <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                      {item.stars}
                    </span>
                  ) : (
                    <span>{item.time}</span>
                  )}
                  <span>•</span>
                  <span className="text-[#10B981] font-bold">{item.relevanceScore}</span>
                </div>
              </div>

              {/* Repo link badge for GitHub Trending repos */}
              {item.repoUrl && item.repoName && (
                <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-mono">
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:text-[#1D4ED8] hover:underline font-bold truncate"
                  >
                    <span>github.com/{item.repoName}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  {item.language && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-600 text-[10px] shrink-0">
                      {item.language}
                    </span>
                  )}
                </div>
              )}

              {/* Headline */}
              <h3 className="text-sm font-bold text-[#0F172A] leading-snug mb-2.5">
                {item.headline}
              </h3>

              {/* Why It Matters */}
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-100 text-[11px] text-[#334155] leading-relaxed mb-4">
                <strong className="text-[#6F52E6] block font-sans text-[10px] uppercase tracking-wider mb-1">
                  Why It Matters for Engineers:
                </strong>
                {item.whyItMatters}
              </div>
            </div>

            {/* 1-Click 5-Min Micro Challenge CTA */}
            <button
              onClick={() => onStartChallenge?.(item.challenge)}
              className="w-full py-2.5 px-3 rounded-xl bg-[#F8FAFC] hover:bg-white text-[#0F172A] border border-slate-200/90 hover:border-white hover:shadow-[0_0_15px_rgba(255,255,255,1)] text-xs font-bold transition-all flex items-center justify-center gap-1.5 group cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#D97706] group-hover:scale-110 transition-transform" />
              <span>⚡ Try 5-Min Micro-Challenge</span>
              <ArrowUpRight className="w-3 h-3 text-[#64748B] group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

