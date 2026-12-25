import { NextResponse } from 'next/server';

export async function GET() {
  const items = [
    {
      id: 1,
      source: 'TechCrunch',
      time: '2h ago',
      category: 'AI/ML & Agents',
      headline: 'OpenAI Releases Strict Structured Outputs API Guaranteeing 100% Schema Adherence',
      why_it_matters: 'Eliminates brittle regex JSON extraction for AI agents. Engineering teams can now enforce deterministic Pydantic & Zod response contracts directly in model inference pipelines.',
      challenge_title: 'Enforce Strict JSON Schema Validation in 15 Lines'
    },
    {
      id: 2,
      source: 'Hacker News',
      time: '4h ago',
      category: 'System Design & Infra',
      headline: 'Redis 8.0 Introduces Native Asynchronous Sliding Window Bloom Filters',
      why_it_matters: 'Reduces memory overhead for real-time distributed rate-limiting by 65%. Allows systems handling >500k req/s to prevent duplicate API executions in microsecond latency.',
      challenge_title: 'Implement Sliding Window Bloom Filter Deduplication'
    },
    {
      id: 3,
      source: 'Release Notes',
      time: '6h ago',
      category: 'Framework Releases',
      headline: 'Next.js 15 RC Ships React 19 Support with Server Actions Security Scopes',
      why_it_matters: 'Mandates strict dead-code elimination and cryptographic taint analysis for server mutations, eliminating accidental secret leaks to the browser runtime.',
      challenge_title: 'Secure Server Action Mutation Guard'
    },
    {
      id: 4,
      source: 'GitHub Trending',
      repo: 'facebook/react',
      stars: '231k',
      url: 'https://github.com/facebook/react',
      category: 'GitHub Trending',
      headline: 'facebook/react — The Declarative UI Library Powering Modern Web Apps',
      challenge_title: 'Build a Concurrent Transition Search Filter Hook'
    },
    {
      id: 5,
      source: 'GitHub Trending',
      repo: 'microsoft/vscode',
      stars: '166k',
      url: 'https://github.com/microsoft/vscode',
      category: 'GitHub Trending',
      headline: 'microsoft/vscode — The Universal Extensible Developer Code Editor',
      challenge_title: 'Implement a Debounced LSP Diagnostic Emitter'
    },
    {
      id: 6,
      source: 'GitHub Trending',
      repo: 'huggingface/transformers',
      stars: '138k',
      url: 'https://github.com/huggingface/transformers',
      category: 'GitHub Trending',
      headline: 'huggingface/transformers — State-of-the-Art ML Models for PyTorch & JAX',
      challenge_title: 'Tokenize & Truncate Prompt Context Safely'
    },
    {
      id: 7,
      source: 'GitHub Trending',
      repo: 'vercel/next.js',
      stars: '128k',
      url: 'https://github.com/vercel/next.js',
      category: 'GitHub Trending',
      headline: 'vercel/next.js — The Full-Stack React Framework for Production',
      challenge_title: 'Edge Middleware Auth Rate-Limiter'
    },
    {
      id: 8,
      source: 'GitHub Trending',
      repo: 'ollama/ollama',
      stars: '108k',
      url: 'https://github.com/ollama/ollama',
      category: 'GitHub Trending',
      headline: 'ollama/ollama — Run Llama, DeepSeek & Mistral LLMs Locally in Seconds',
      challenge_title: 'Stream Local LLM NDJSON Token Chunks'
    },
    {
      id: 9,
      source: 'GitHub Trending',
      repo: 'langchain-ai/langchain',
      stars: '98k',
      url: 'https://github.com/langchain-ai/langchain',
      category: 'GitHub Trending',
      headline: 'langchain-ai/langchain — Context-Aware Reasoning & AI Agent Workflows',
      challenge_title: 'Build a Deterministic Tool-Calling Agent Loop'
    },
    {
      id: 10,
      source: 'GitHub Trending',
      repo: 'tailwindlabs/tailwindcss',
      stars: '85k',
      url: 'https://github.com/tailwindlabs/tailwindcss',
      category: 'GitHub Trending',
      headline: 'tailwindlabs/tailwindcss — Utility-First CSS Engine for Rapid UI Design',
      challenge_title: 'Design a Dynamic Class Merge Utility'
    },
    {
      id: 11,
      source: 'GitHub Trending',
      repo: 'fastapi/fastapi',
      stars: '80k',
      url: 'https://github.com/fastapi/fastapi',
      category: 'GitHub Trending',
      headline: 'fastapi/fastapi — High-Performance Python APIs with Auto OpenAPI Docs',
      challenge_title: 'FastAPI Dependency Injection Session Guard'
    },
    {
      id: 12,
      source: 'GitHub Trending',
      repo: 'shadcn-ui/ui',
      stars: '79k',
      url: 'https://github.com/shadcn-ui/ui',
      category: 'GitHub Trending',
      headline: 'shadcn-ui/ui — Accessible, Customizable Components Built on Radix & Tailwind',
      challenge_title: 'Accessible Dialog Keyboard Escape Handler'
    },
    {
      id: 13,
      source: 'GitHub Trending',
      repo: 'supabase/supabase',
      stars: '76k',
      url: 'https://github.com/supabase/supabase',
      category: 'GitHub Trending',
      headline: 'supabase/supabase — The Open-Source Postgres & Vector Backend Platform',
      challenge_title: 'Enforce Row-Level Tenant Isolation Guard'
    }
  ];

  return NextResponse.json({ status: 'success', count: items.length, items });
}
