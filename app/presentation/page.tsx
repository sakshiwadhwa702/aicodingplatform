'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  FileText,
  Shield,
  Eye,
  Camera,
  Terminal,
  Award,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Compass,
  Briefcase,
  Layers,
  Code2,
  Rocket
} from 'lucide-react';

interface SlideData {
  id: number;
  category: string;
  categoryColor: string;
  title: string;
  subtitle?: string;
  cards: {
    title: string;
    badge?: string;
    badgeColor?: string;
    points: string[];
  }[];
  speakerNotes: string;
}

const SLIDES: SlideData[] = [
  {
    id: 1,
    category: 'Complete Platform Architecture',
    categoryColor: 'text-blue-400',
    title: 'Saturn.ai — Autonomous AI Career Engineering Platform',
    subtitle: 'Next-Gen Developer Studio • Live Tech Radar • Startup Launchpad • Biometric Proctored Defense',
    cards: [
      {
        title: 'Platform Vision',
        badge: 'AUTONOMOUS CAREER SUITE',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'An all-in-one ecosystem transforming software engineers from learners into Verified Principal Architects.',
          'Unifies real-time industry intelligence, hands-on coding studio, and biometric anti-cheat defense.',
          'Built with Next.js 14, Tailwind CSS, MediaPipe Vision, Web Audio API, Monaco Editor, and Python FastAPI.'
        ]
      },
      {
        title: 'Lead Developer & Presenter',
        badge: 'CORE SYSTEM ARCHITECT',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Presenter: Geeta Wadhwa',
          'Role: Principal AI Architect & Systems Engineer',
          'Platform: Saturn.ai (AI Career Engineering Platform v2.4)',
          'Key Achievements: Biometric Red Eye Proctor, AST Repo Scanner, Live Radar & Launchpad.'
        ]
      }
    ],
    speakerNotes: "Good morning evaluators. Today I am presenting Saturn.ai, a complete AI Career Engineering Platform designed to guide developers from coding practice to verifiable enterprise readiness. Instead of fragmented tools like LeetCode, HackerRank, and job boards, Saturn.ai combines daily coding, breaking tech intelligence, startup incubation, and biometric project defense into one unified platform."
  },
  {
    id: 2,
    category: 'The Industry Dilemma',
    categoryColor: 'text-rose-400',
    title: 'The Problem: The Fragmented & Untrusted Tech Ecosystem',
    subtitle: 'Why existing developer platforms and traditional technical hiring are failing',
    cards: [
      {
        title: 'Fragmented Learning Tools',
        badge: 'DISCONNECTED STACK',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'Engineers jump between LeetCode for DSA, GitHub for projects, and Medium for tech news.',
          'Zero correlation between algorithmic puzzle solving and production systems engineering.',
          'No unified metric tracking a developer\'s true career velocity and consistency.'
        ]
      },
      {
        title: 'Resume Inflation & Ghostwriting',
        badge: 'HIRING TRUST CRISIS',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        points: [
          'With generative AI, candidates clone repositories and generate synthetic portfolio code.',
          'Candidates use ChatGPT on secondary screens during remote technical interviews.',
          'Hiring teams waste 20+ hours per candidate trying to verify if code was actually written by them.'
        ]
      },
      {
        title: 'The Saturn.ai Breakthrough',
        badge: 'FULL ECOSYSTEM TRUTH',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'An all-in-one platform integrating practice, industry radar, and startup incubation.',
          'Patent-worthy Proctored Defense verifying code ownership via AST syntax parsing.',
          'Cryptographic SHA-256 badges replacing unverified paper resumes with mathematical proof.'
        ]
      }
    ],
    speakerNotes: "Today's software engineering ecosystem is broken in two ways: First, developers must juggle four different tools that don't talk to each other. Second, hiring managers no longer trust GitHub repositories because of AI plagiarism. Saturn.ai fixes this by providing the entire journey—from daily practice to cryptographic skill verification."
  },
  {
    id: 3,
    category: 'Core Architecture',
    categoryColor: 'text-blue-400',
    title: 'The Saturn.ai Ecosystem: 6 Interconnected Pillars',
    subtitle: 'A seamless architectural loop taking engineers from intelligence to verified credential',
    cards: [
      {
        title: '1. Coding Studio',
        badge: 'MONACO & TERMINAL',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Dual-mode IDE: DSA algorithm practice + full-stack repository explorer.',
          'Embedded real-time terminal and AI copilot assistant.'
        ]
      },
      {
        title: '2. Live Tech Radar',
        badge: 'BREAKING FEED',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'Curated streams on AI/ML, Infra, and Frameworks.',
          '5-minute micro-challenges tied to real news.'
        ]
      },
      {
        title: '3. Startup Launchpad',
        badge: 'VENTURE INCUBATOR',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'YC-style system architecture blueprints.',
          'Production boilerplates & investor readiness guides.'
        ]
      },
      {
        title: '4. Proctored Defense',
        badge: 'BIOMETRIC GUARDIAN',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        points: [
          'MediaPipe Red Eye iris gaze tracking.',
          '20-question AST code defense & 2-strike system.'
        ]
      }
    ],
    speakerNotes: "Saturn.ai is structured around six core pillars: The Coding Studio with Monaco editor, the Live Tech Radar with 5-minute micro-challenges, the Startup Launchpad for budding founders, the Jobs & Readiness engine, Platform Intelligence Analytics, and our flagship Biometric Proctored Defense."
  },
  {
    id: 4,
    category: 'Pillar 1: Developer Studio',
    categoryColor: 'text-blue-400',
    title: 'Interactive Workspace & AI Career Engineering Studio',
    subtitle: 'Professional-grade Monaco editor with dual practice modes and embedded terminal',
    cards: [
      {
        title: 'DSA Practice Mode',
        badge: 'ALGORITHM ENGINE',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Comprehensive curated library of data structures & algorithms challenges.',
          'Automated test case runner evaluating time and space complexity in real time.',
          'Instant syntax diagnostics, error traces, and multi-language support.'
        ]
      },
      {
        title: 'Full-Stack Project Mode',
        badge: 'SYSTEMS DEVELOPMENT',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'Multi-file repository workspace with file tree navigation.',
          'Integrated Linux-style interactive bash terminal for live command execution.',
          'Builds full-stack applications with database models and REST endpoints.'
        ]
      },
      {
        title: 'AI Career Copilot',
        badge: 'CONTEXTUAL MENTOR',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Side terminal AI assistant offering hint-driven architectural guidance.',
          'Refuses to give away direct solutions: forces deep candidate comprehension.',
          'Voice command input option using Web Speech recognition.'
        ]
      }
    ],
    speakerNotes: "Let's look at the Workspace. Engineers can toggle between DSA Practice Mode and Full-Stack Project Mode. It features the industry-standard Monaco editor with an embedded terminal. Our built-in AI Copilot acts as a senior staff engineer, offering intelligent hints and code reviews without giving away the answers."
  },
  {
    id: 5,
    category: 'Pillar 2: Industry Intelligence',
    categoryColor: 'text-purple-400',
    title: 'Live Tech Radar & 5-Minute Micro-Challenges',
    subtitle: 'Bridging the gap between breaking engineering breakthroughs and muscle memory',
    cards: [
      {
        title: 'Curated Real-Time Feed',
        badge: '4 TECHNICAL SHIFTS',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'AI/ML & Agents: OpenAI Strict Structured Outputs, Gemini API updates.',
          'System Design & Infra: Redis 8.0 Sliding Window Bloom Filters.',
          'Framework Releases: Next.js 15 React 19 Server Actions security scopes.',
          'GitHub Trending: High-velocity open source repositories and tools.'
        ]
      },
      {
        title: '5-Minute Micro-Challenges',
        badge: 'INSTANT HANDS-ON DRILLS',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'Converts any breaking tech news into a bite-sized 5-minute coding challenge.',
          'Automatically pre-populates the Monaco editor with relevant boilerplate code.',
          '5-minute countdown timer enforces rapid problem-solving cadence.'
        ]
      },
      {
        title: 'Market Relevance Index',
        badge: 'CAREER ALIGNMENT',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Calculates personal Skill Alignment percentage (e.g. 92% High Relevance).',
          'Ensures engineers are never studying outdated frameworks or legacy patterns.'
        ]
      }
    ],
    speakerNotes: "Engineers often struggle to keep up with fast-moving tech news. Our Live Tech Radar streams the latest breakthroughs from OpenAI, Redis, and Next.js. With one click, developers can launch a 5-minute hands-on Micro-Challenge that immediately loads the relevant code into the studio with a timer."
  },
  {
    id: 6,
    category: 'Pillar 3: Career Mobility',
    categoryColor: 'text-emerald-400',
    title: 'Jobs & Readiness Engine: From Practice to Placement',
    subtitle: 'Automated skill benchmarking against FAANG and tier-1 startup engineering bars',
    cards: [
      {
        title: 'Skill Alignment Tracker',
        badge: 'MARKET MATCHING',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Evaluates candidate strengths across Systems, Concurrency, DB, and Cloud.',
          'Maps current code fluency to active job openings at Stripe, Meta, and OpenAI.',
          'Eliminates guesswork: shows exact percentage readiness for Staff / Senior roles.'
        ]
      },
      {
        title: 'Architectural Blind Spot Detector',
        badge: 'GAP ANALYSIS',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Pinpoints specific weaknesses (e.g. distributed transactions or Redis locking).',
          'Generates targeted study pathways and coding drills to close identified gaps.',
          'Replaces generic resume coaching with hard engineering metrics.'
        ]
      },
      {
        title: 'Verified Candidate Pipeline',
        badge: 'RECRUITER VISIBILITY',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'Directly surfaces top candidates to hiring managers with cryptographic proofs.',
          'Bypasses standard recruiter resume filters directly to final engineering rounds.'
        ]
      }
    ],
    speakerNotes: "Our Jobs & Readiness Engine acts as an automated career coach. It analyzes what a developer writes and scores their market readiness. If a candidate is weak in database keyset pagination or distributed locking, Saturn.ai highlights the exact blind spot and recommends targeted drills."
  },
  {
    id: 7,
    category: 'Pillar 4: Venture Incubation',
    categoryColor: 'text-amber-400',
    title: 'Startup Launchpad: Turning Engineers into Founders',
    subtitle: 'YC-style architectural blueprints and rapid prototype incubation suite',
    cards: [
      {
        title: 'Vetted Startup Blueprints',
        badge: 'FOUNDER ARCHITECTURE',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Curated library of high-impact startup ideas with complete technical designs.',
          'Provides production-grade full-stack architectures (FastAPI, Next.js, Postgres, Redis).',
          'Includes database entity relationship schemas and API route specifications.'
        ]
      },
      {
        title: 'Investor Pitch Readiness',
        badge: 'COMMERCIAL RIGOR',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'Guides engineers through technical TAM estimation, unit economics, and security invariants.',
          'Generates technical executive summaries ready for VC due diligence and accelerators.'
        ]
      },
      {
        title: 'One-Click Prototype Scaffold',
        badge: 'SPEED TO MARKET',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Exports starter codebases directly into the candidate workspace.',
          'Enables building an MVP from zero to live deployment in under 48 hours.'
        ]
      }
    ],
    speakerNotes: "For ambitious engineers who want to build their own companies, Saturn.ai provides the Startup Launchpad. It includes YC-style architectural blueprints, database schemas, and investor pitch rubrics, letting engineers prototype and scaffold a startup MVP in under 48 hours."
  },
  {
    id: 8,
    category: 'Pillar 5: Platform Analytics',
    categoryColor: 'text-blue-400',
    title: 'Intelligence Analytics & The Saturn Level Score (SLS)',
    subtitle: 'Gamified habit mastery, productivity tracking, and long-term career momentum',
    cards: [
      {
        title: 'Saturn Level Score (SLS)',
        badge: 'RATING: 885',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Unified engineering metric (e.g. SLS: 885) synthesizing code complexity, velocity, and defense accuracy.',
          'Acts like an engineering FICO score trusted by leading tech companies.'
        ]
      },
      {
        title: 'Productivity & Streak Tracker',
        badge: 'PRODUCTIVITY',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Tracks active streaks (e.g. 12-Day Streak) to build enduring daily habits.',
          'Live platform productivity score (e.g. 68%) dynamically adjusted based on integrity.'
        ]
      },
      {
        title: 'Cosmic UI & Solar Visualizer',
        badge: 'COSMIC UI',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'Rotating 3D Earth and cosmic Saturn particle background.',
          'Luminous white cards emitting soft light glow with alabaster console chassis.'
        ]
      }
    ],
    speakerNotes: "Saturn.ai gamifies developer growth through the Saturn Level Score, currently at 885, a 12-day coding streak tracker, and live productivity scoring. Our interface uses a custom cosmic aesthetic with a rotating 3D Earth and luminous white light-emitting cards."
  },
  {
    id: 9,
    category: 'Pillar 6: Biometric Defense',
    categoryColor: 'text-rose-400',
    title: 'Proctored AI Defense: Biometric "Red Eye" Computer Vision',
    subtitle: 'Browser-native eye-gaze tracking running 100% on-device via WebAssembly',
    cards: [
      {
        title: 'Real Laptop Camera Integration',
        badge: 'ZERO DOWNLOADS',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Requests real webcam stream (navigator.mediaDevices.getUserMedia) immediately.',
          'Separates audio and video channels so microphone restrictions never block video.',
          'Mirrored selfie camera correction (-scale-x-100) ensures natural candidate eye contact.'
        ]
      },
      {
        title: 'Red Eye Laser Reticles',
        badge: 'PUPIL LASER HUD',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        points: [
          'MediaPipe FaceMesh maps iris centers (Landmarks 468 & 473) in real-time.',
          'Overlays pulsing red target rings (#EF4444) and coordinates [L_PUPIL, R_PUPIL].',
          'Projects a vertical trajectory laser beam down into the Monaco code viewer.'
        ]
      },
      {
        title: 'Gaze Deflection Interceptor',
        badge: 'GAZE BOUNDS CHECK',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'Monitors head yaw (> 22°) and pitch (> 18°) in three dimensions.',
          'If candidate looks away for > 3.5s, reticles turn crimson (#FF0033) and timer pauses.'
        ]
      }
    ],
    speakerNotes: "Now to our flagship feature: The Proctored AI Defense. We run MediaPipe FaceMesh inside Chrome WebAssembly to track the candidate's irises with glowing red laser reticles. If they look away from the code editor for more than 3.5 seconds, the reticles pulse crimson and the question timer pauses instantly."
  },
  {
    id: 10,
    category: 'Security Protocol',
    categoryColor: 'text-purple-400',
    title: 'The 6 Multi-Layer Restrictions & 2-Strike Disqualification',
    subtitle: 'A fair, automated enforcement system with platform productivity penalties',
    cards: [
      {
        title: '6 Security Restrictions',
        badge: 'TOTAL INTEGRITY',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          '1. Multiple Faces: Flags background helpers.',
          '2. Gaze Deflection: Flags off-screen notes.',
          '3. Voice Detection: Flags whispers/calling.',
          '4. Tab Switching: Intercepts leaving tab.',
          '5. Clipboard Guard: Blocks paste > 25 chars.',
          '6. Robotic Typing: Detects bots (< 12ms/key).'
        ]
      },
      {
        title: 'Strike 1: Warning Notice',
        badge: '1 STRIKE REMAINING',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'Amber warning modal freezes the interview.',
          'Explicitly warns candidate: Next infraction terminates session immediately.',
          'Candidate must click acknowledgment to resume.'
        ]
      },
      {
        title: 'Strike 2: Termination Screen',
        badge: 'RED SCREEN OF DEATH',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        points: [
          'Full red sign: DEFENSE TERMINATED.',
          'Candidate removed from interview room.',
          '-2.0% platform productivity penalty applied.',
          '24-hour lockout clock (23h : 59m : 59s).'
        ]
      }
    ],
    speakerNotes: "We enforce six strict proctoring restrictions: multiple faces, gaze deflection, voice, tab switching, clipboard pasting, and robotic typing. We use a fair 2-Strike rule: Strike 1 is a warning modal. If repeated, Strike 2 triggers an immediate full red termination screen, deducts 2% from their platform productivity, and locks them out for 24 hours."
  },
  {
    id: 11,
    category: 'AST Code Anchors',
    categoryColor: 'text-blue-400',
    title: 'AST Code Anchoring & The 4 Architectural Gates (20 Qs)',
    subtitle: '20 technical defense questions tied directly to candidate repository syntax trees',
    cards: [
      {
        title: 'Gate 1: Architecture & APIs',
        badge: 'QUESTIONS 1-5',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'FastAPI route handler patterns & dependency injection.',
          'Pydantic schema validation vs ORM decoupling.',
          'Service boundary contracts & error boundaries.'
        ]
      },
      {
        title: 'Gate 2: Security & Auth',
        badge: 'QUESTIONS 6-10',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'JWT expiration, signing & token revocation lists.',
          'Bcrypt salt generation & timing attack mitigation.',
          'Role-based access control (RBAC) middleware.'
        ]
      },
      {
        title: 'Gate 3: Database & Keyset',
        badge: 'QUESTIONS 11-15',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        points: [
          'SQLAlchemy connection pool session management.',
          'Alembic migration reversibility & zero downtime.',
          'Keyset pagination performance vs offset overhead.'
        ]
      },
      {
        title: 'Gate 4: Concurrency & Races',
        badge: 'QUESTIONS 16-20',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'AsyncIO event loop non-blocking async handlers.',
          'Distributed locking using Redis Redlock algorithm.',
          'Atomic database transaction rollback integrity.'
        ]
      }
    ],
    speakerNotes: "The candidate defends their code across 4 Architectural Gates of 5 questions each: Architecture, Security, Database, and Concurrency. Our AST parser extracts their exact function line numbers and shows them in Monaco, asking deep questions on why they built it that way."
  },
  {
    id: 12,
    category: 'Proof of Skill',
    categoryColor: 'text-emerald-400',
    title: 'Cryptographic Verification & The Principal Architect Badge',
    subtitle: 'Replacing unverified resumes with tamper-proof SHA-256 mathematical proof',
    cards: [
      {
        title: 'LLM Systems Rubric',
        badge: 'EVALUATION ENGINE',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Backend grades all 20 answers using an LLM rubric specialized in systems engineering.',
          'Verifies keyword density across 26+ architectural concepts (rollback, idempotency, etc.).',
          'Telemetry deductions: -5% per gaze loss, -15% per multi-face event.',
          'Passing Bar: Final score >= 85% and violations <= 2.'
        ]
      },
      {
        title: 'Verified Architect Badge',
        badge: 'SHA-256 DIGITAL SIGNATURE',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Unique serial number generated: SAT-VER-PRO-9942.',
          'Cryptographic SHA-256 hash mathematically seals candidate name, repo, and score.',
          'Displays 4-gate clearance metrics: Gate 1: 96%, Gate 2: 92%, Gate 3: 88%, Gate 4: 90%.',
          'Permanently attached to candidate profile as verifiable proof for recruiters.'
        ]
      }
    ],
    speakerNotes: "When a candidate scores 85% or higher with two or fewer infractions, our backend computes a SHA-256 cryptographic signature and issues the Verified Saturn Principal Architect Badge. This gives recruiters mathematical proof that the candidate understands their code."
  },
  {
    id: 13,
    category: 'Demonstration Script',
    categoryColor: 'text-blue-400',
    title: 'Tomorrow\'s Complete Live Presentation Walkthrough',
    subtitle: 'Step-by-step presentation script to showcase the entire platform seamlessly',
    cards: [
      {
        title: '1. Dashboard & Radar',
        badge: 'PLATFORM TOUR',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Show Dashboard: SLS score 885, 12-day streak, productivity at 68%.',
          'Click "Live Tech Radar": show OpenAI/Redis news & 5-minute Micro-Challenge.'
        ]
      },
      {
        title: '2. Launchpad & Studio',
        badge: 'VENTURE & CODE',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'Click "Startup Launchpad": show YC-style blueprints and system templates.',
          'Click "Workspace": toggle DSA Practice & Full-Stack Monaco editor.'
        ]
      },
      {
        title: '3. Proctored Defense',
        badge: 'DEFENSE DEMO',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        points: [
          'Click "Verify Project Defense →": show real webcam and red eye reticles.',
          'Trigger Strike 1 (look away for 4s), then Strike 2 (tab switch).',
          'Show RED SCREEN, -2% penalty, and the SHA-256 verified badge.'
        ]
      }
    ],
    speakerNotes: "For our demo: First, I show the Dashboard, SLS score, and Live Tech Radar. Second, I open the Coding Studio and Startup Launchpad. Third, I launch the Proctored Defense, show the real camera with red eye tracking, demonstrate the Strike 1 warning, trigger Strike 2 to show the red termination screen and -2% penalty, and finally show the cryptographic badge."
  },
  {
    id: 14,
    category: 'Conclusion & Impact',
    categoryColor: 'text-emerald-400',
    title: 'Conclusion: The Future of Autonomous Career Engineering',
    subtitle: 'Transforming developer growth and technical hiring with meritocracy and truth',
    cards: [
      {
        title: 'For Software Engineers',
        badge: 'ACCELERATED GROWTH',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        points: [
          'Unified hub for practice, breaking tech trends, and venture creation.',
          'Meritocratic proof of skill that cuts through resume noise and recruiter bias.',
          'Authentic confidence backed by real code defense.'
        ]
      },
      {
        title: 'For Tech Employers',
        badge: 'ZERO-FRAUD HIRING',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        points: [
          'Eliminates 100% of ghostwritten code and AI copy-paste cheating.',
          'Saves 20+ senior engineering interview hours per qualified candidate.',
          'Instant candidate verification with tamper-proof cryptographic badges.'
        ]
      },
      {
        title: 'Thank You & Q&A',
        badge: 'OPEN FOR QUESTIONS',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        points: [
          'Saturn.ai — AI Career Engineering Platform.',
          'Presenter: Geeta Wadhwa.',
          'Thank you for your time. Happy to take questions!'
        ]
      }
    ],
    speakerNotes: "In conclusion, Saturn.ai bridges the gap between daily coding and verified career placement. It gives developers a full career studio and gives employers fraud-free cryptographic proof of skill. Thank you for your time, and I am now excited to answer any questions."
  }
];

export default function PresentationPage() {
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);

  const currentSlide = SLIDES[currentSlideIdx];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setCurrentSlideIdx((prev) => Math.min(SLIDES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentSlideIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#080B14] text-slate-100 flex flex-col font-sans select-none">
      {/* Top Presentation Control Header */}
      <header className="px-6 py-3.5 border-b border-white/10 bg-[#0B0F1D]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Saturn.ai</span>
          </Link>
          <div className="h-4 w-px bg-white/15" />
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            <h1 className="font-bold text-sm text-white tracking-wide">
              Saturn.ai Full Platform Presentation
            </h1>
            <span className="text-xs text-slate-400 font-mono">
              [Slide {currentSlideIdx + 1} of {SLIDES.length}]
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Speaker Notes */}
          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showNotes ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{showNotes ? 'Hide Speaker Notes' : 'Show Speaker Notes'}</span>
          </button>

          {/* Download PDF */}
          <a
            href="/downloads/SaturnAI_Full_Platform_Presentation.pdf"
            download="SaturnAI_Full_Platform_Presentation.pdf"
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .PDF</span>
          </a>

          {/* Download PowerPoint .pptx */}
          <a
            href="/downloads/SaturnAI_Full_Platform_Presentation.pptx"
            download="SaturnAI_Full_Platform_Presentation.pptx"
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-blue-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .PPTX</span>
          </a>

          {/* Print / Save PDF Button */}
          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Print to PDF or paper (Ctrl+P)"
          >
            <Printer className="w-3.5 h-3.5 text-blue-400" />
            <span>Print (Ctrl+P)</span>
          </button>
        </div>
      </header>

      {/* Main Slide Presentation Stage */}
      <main className="flex-1 p-4 sm:p-8 flex flex-col items-center justify-center max-w-6xl mx-auto w-full">
        <div className="w-full rounded-3xl bg-[#0F1424] border-2 border-slate-700/80 p-6 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[580px] print:border-none print:shadow-none print:p-0">
          {/* Subtle cosmic glow in corner */}
          <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />

          {/* Slide Header */}
          <div className="space-y-1 mb-6 relative z-10">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-mono font-bold tracking-wider uppercase ${currentSlide.categoryColor}`}>
                {currentSlide.category}
              </span>
              <span className="text-xs font-mono text-slate-500">
                SLIDE {String(currentSlide.id).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {currentSlide.title}
            </h2>
            {currentSlide.subtitle && (
              <p className="text-xs sm:text-sm text-slate-400 font-medium">
                {currentSlide.subtitle}
              </p>
            )}
          </div>

          {/* Slide Cards Grid */}
          <div className={`grid gap-4 my-auto relative z-10 ${
            currentSlide.cards.length === 2 ? 'grid-cols-1 md:grid-cols-2' :
            currentSlide.cards.length === 3 ? 'grid-cols-1 md:grid-cols-3' :
            currentSlide.cards.length === 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' :
            currentSlide.cards.length === 5 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5' :
            'grid-cols-1 md:grid-cols-3'
          }`}>
            {currentSlide.cards.map((card, idx) => (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-[#141A2E]/90 border border-slate-700/80 flex flex-col justify-between space-y-3 shadow-md hover:border-slate-500 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm sm:text-base text-slate-100">
                      {card.title}
                    </h3>
                  </div>
                  {card.badge && (
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${card.badgeColor || 'bg-blue-500/20 text-blue-300 border-blue-500/40'}`}>
                      {card.badge}
                    </span>
                  )}
                  <ul className="space-y-2 text-xs text-slate-300/90 leading-relaxed pt-1">
                    {card.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-1.5">
                        <span className="text-blue-400 shrink-0 font-bold">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Slide Footer */}
          <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-500 font-mono relative z-10 mt-6">
            <span>Saturn.ai • AI Career Engineering</span>
            <span>Presenter: Geeta Wadhwa</span>
          </div>
        </div>

        {/* Slide Navigation Controls */}
        <div className="w-full flex items-center justify-between mt-4 print:hidden">
          <button
            type="button"
            onClick={() => setCurrentSlideIdx((prev) => Math.max(0, prev - 1))}
            disabled={currentSlideIdx === 0}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 disabled:opacity-30 border border-white/10 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Slide</span>
          </button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-1.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentSlideIdx(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                  currentSlideIdx === idx ? 'w-6 bg-blue-500' : 'bg-slate-700 hover:bg-slate-500'
                }`}
                title={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCurrentSlideIdx((prev) => Math.min(SLIDES.length - 1, prev + 1))}
            disabled={currentSlideIdx === SLIDES.length - 1}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-30 transition-colors cursor-pointer flex items-center gap-1.5 shadow-md shadow-blue-500/20"
          >
            <span>Next Slide</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Collapsible Speaker Notes (What to say out loud) */}
        {showNotes && (
          <div className="w-full mt-6 p-5 rounded-2xl bg-[#11162B] border border-indigo-500/30 text-slate-200 shadow-xl space-y-2 print:hidden">
            <div className="flex items-center justify-between text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Presenter Talking Points (Say this out loud for Slide {currentSlide.id}):</span>
              </span>
              <span className="text-[10px] text-slate-400 font-normal">Rehearsal Assistant</span>
            </div>
            <p className="text-sm text-slate-200 font-sans leading-relaxed italic bg-black/40 p-3.5 rounded-xl border border-white/10">
              "{currentSlide.speakerNotes}"
            </p>
          </div>
        )}
      </main>

      {/* Print-only layout container */}
      <style jsx global>{`
        @media print {
          body {
            background-color: #0b0f19 !important;
            color: #f8fafc !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          @page {
            size: landscape;
            margin: 1cm;
          }
          header, button, nav, .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
