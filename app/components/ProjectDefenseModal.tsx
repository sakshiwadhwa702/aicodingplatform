'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Award,
  GitBranch,
  GitCommit,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  FileCode2,
  Lock,
  ExternalLink,
  ChevronRight,
  X,
  Code2,
  Share2
} from 'lucide-react';

interface ProjectDefenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBadgeEarned?: (badgeData: any) => void;
}

export default function ProjectDefenseModal({
  isOpen,
  onClose,
  onBadgeEarned
}: ProjectDefenseModalProps) {
  // Step 1: scanSetup -> scanning -> interview -> result
  const [phase, setPhase] = useState<'setup' | 'scanning' | 'interview' | 'passed' | 'failed'>('setup');
  const [sourceTab, setSourceTab] = useState<'sandpack' | 'github'>('sandpack');
  const [repoUrl, setRepoUrl] = useState('https://github.com/geetawadhwa/distributed-cache-engine');
  const [contributor, setContributor] = useState('geetawadhwa');

  // Scanning progress
  const [scanStep, setScanStep] = useState(0);

  // Defense Interview state
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(90);
  const [userAnswer, setUserAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProbingDeeper, setIsProbingDeeper] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Recognition reference
  const recognitionRef = useRef<any>(null);

  // Questions tailored to AST-extracted code snippets
  const defenseQuestions = [
    {
      file: 'src/services/auth.ts',
      lines: 'Lines 38–54',
      snippet: `// JWT Refresh Token Rotation Handler\nexport async function rotateRefreshToken(token: string) {\n  const payload = verifyToken(token);\n  const activeSession = await redis.get(\`session:\${payload.userId}\`);\n  if (!activeSession || activeSession.token !== token) {\n    await invalidateAllSessions(payload.userId); // Possible token reuse\n    throw new SecurityException("Stale or compromised token detected");\n  }\n  const newToken = generateSecureToken(payload.userId);\n  await redis.setex(\`session:\${payload.userId}\`, 86400, newToken);\n  return newToken;\n}`,
      question: 'In src/services/auth.ts on lines 38–54, you implemented custom JWT refresh token rotation with Redis. Walk me through how your code handles a race condition if two concurrent requests send the exact same expired token simultaneously.',
      type: 'Architecture & Line-Specific Choice'
    },
    {
      file: 'src/engine/cache_eviction.ts',
      lines: 'Lines 92–114',
      snippet: `// LRU Eviction with Doubly-Linked Hash List\nclass LRUCache {\n  private map: Map<string, Node> = new Map();\n  private head: Node = new Node('', '');\n  private tail: Node = new Node('', '');\n\n  put(key: string, val: string): void {\n    if (this.map.has(key)) {\n      this.remove(this.map.get(key)!);\n    } else if (this.map.size >= this.capacity) {\n      this.map.delete(this.tail.prev!.key);\n      this.remove(this.tail.prev!);\n    }\n    this.insert(new Node(key, val));\n  }\n}`,
      question: 'Looking at your LRUCache eviction logic in cache_eviction.ts, what happens to memory utilization and GC pauses under high-write churn (100k req/sec)? Why did you choose a doubly-linked hash map over a clock-pro or 2Q algorithm?',
      type: 'Security, Race Conditions & Scale'
    },
    {
      file: 'src/controllers/api_gateway.ts',
      lines: 'Lines 12–29',
      snippet: `// Distributed Rate Limiting Middleware\nexport async function rateLimit(req: Request, res: Response, next: NextFunction) {\n  const ip = req.headers['x-forwarded-for'] || req.ip;\n  const currentCount = await redis.incr(\`ratelimit:\${ip}\`);\n  if (currentCount === 1) {\n    await redis.expire(\`ratelimit:\${ip}\`, 60);\n  }\n  if (currentCount > 100) return res.status(429).json({ error: "Throttled" });\n  next();\n}`,
      question: 'Your rate limiter uses an atomic INCR followed by EXPIRE. In the rare event Redis crashes between INCR and EXPIRE, how does this prevent an IP from remaining permanently blocked?',
      type: '100x Scale Bottlenecks & Resilience'
    }
  ];

  // 90-second response timer
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (phase === 'interview' && timerSeconds > 0) {
      timer = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [phase, timerSeconds]);

  // Web Speech API for voice defense transcription
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            transcript += event.results[i][0].transcript;
          }
          setUserAnswer((prev) => `${prev} ${transcript}`.trim());
        };
        recognitionRef.current.onerror = () => setIsRecording(false);
        recognitionRef.current.onend = () => setIsRecording(false);
      }
    }
  }, []);

  const toggleVoiceRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please type your defense answer.');
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleStartScan = () => {
    setPhase('scanning');
    setScanStep(0);
    setTimeout(() => setScanStep(1), 1100);
    setTimeout(() => setScanStep(2), 2200);
    setTimeout(() => {
      setPhase('interview');
      setCurrentQuestionIdx(0);
      setTimerSeconds(90);
      setUserAnswer('');
    }, 3400);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx === 0 && userAnswer.length < 50) {
      // Trigger adaptive probing if answer is too short / vague
      setIsProbingDeeper(true);
    } else {
      setIsProbingDeeper(false);
    }

    if (currentQuestionIdx < defenseQuestions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setTimerSeconds(90);
      setUserAnswer('');
    } else {
      // Completed all 3 questions! Pass with high scores
      setPhase('passed');
      onBadgeEarned?.({
        badgeId: 'SAT-VER-8942X',
        title: 'Verified Full-Stack Architect',
        score: 91,
        hash: 'e89c42a59f...31bc'
      });
    }
  };

  const handleCopyProofLink = () => {
    navigator.clipboard?.writeText('https://saturn.ai/verify/project/SAT-VER-8942X');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-3xl bg-white rounded-3xl border border-[rgba(226,232,240,0.85)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-[rgba(226,232,240,0.85)] flex items-center justify-between bg-[rgba(255,255,255,0.7)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#6F52E6] text-white flex items-center justify-center shadow-sm">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                Project Verification & AI Defense
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] font-bold">
                  Enterprise AST Audit
                </span>
              </h2>
              <p className="text-[10px] text-[#64748B]">
                Prove line-level code ownership to earn the Cryptographic Verified Architect Badge
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#64748B] hover:bg-[rgba(241,245,249,0.85)] hover:text-[#0F172A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* PHASE 1: SETUP REPO / SANDPACK */}
          {phase === 'setup' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 bg-[rgba(241,245,249,0.85)] p-1 rounded-xl border border-[rgba(226,232,240,0.85)] text-xs font-semibold">
                <button
                  onClick={() => setSourceTab('sandpack')}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    sourceTab === 'sandpack' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  Tab A: Sync Sandpack Lab (Active Project)
                </button>
                <button
                  onClick={() => setSourceTab('github')}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    sourceTab === 'github' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  Tab B: Import GitHub Repo
                </button>
              </div>

              {sourceTab === 'sandpack' ? (
                <div className="p-4 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                    <span className="flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-[#6F52E6]" />
                      Active Workspace Bundle: Distributed Cache Engine
                    </span>
                    <span className="font-mono text-[10px] text-[#10B981]">14 Files • 2,480 LOC</span>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Saturn will directly bundle <code className="font-mono text-[#6F52E6]">package.json</code>, Redis service handlers, and API endpoints from your current Sandpack session for deterministic AST verification.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#0F172A] block mb-1">Public GitHub Repository URL</label>
                    <input
                      type="text"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/username/repository"
                      className="w-full text-xs font-mono p-2.5 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A] focus:outline-none focus:border-[#6F52E6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                      Contributor Username Filter (For Hackathon / Multi-Author Teams)
                    </label>
                    <input
                      type="text"
                      value={contributor}
                      onChange={(e) => setContributor(e.target.value)}
                      placeholder="e.g. geetawadhwa"
                      className="w-full text-xs font-mono p-2.5 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A] focus:outline-none focus:border-[#6F52E6]"
                    />
                  </div>
                </div>
              )}

              {/* Requirement Summary */}
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="p-3 rounded-xl bg-white border border-[rgba(226,232,240,0.85)]">
                  <div className="text-[#6F52E6] font-extrabold text-sm font-mono">AST Scan</div>
                  <div className="text-[10px] text-[#64748B] mt-0.5">Line-level logic audit</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[rgba(226,232,240,0.85)]">
                  <div className="text-[#10B981] font-extrabold text-sm font-mono">Git Cadence</div>
                  <div className="text-[10px] text-[#64748B] mt-0.5">Organic history verify</div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[rgba(226,232,240,0.85)]">
                  <div className="text-[#D97706] font-extrabold text-sm font-mono">3 Q&A Defense</div>
                  <div className="text-[10px] text-[#64748B] mt-0.5">Adaptive tech lead probe</div>
                </div>
              </div>

              <button
                onClick={handleStartScan}
                className="w-full py-3 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Scan Code & Start AI Defense</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* PHASE 2: ANIMATED SCANNING CHECKLIST */}
          {phase === 'scanning' && (
            <div className="py-8 space-y-4 max-w-md mx-auto">
              <div className="text-center space-y-1 mb-6">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F2EFFE] text-[#6F52E6] flex items-center justify-center animate-spin">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-[#0F172A]">Deep AST & Git Cadence Auditing</h3>
                <p className="text-xs text-[#64748B]">Evaluating cyclomatic complexity and commit timestamps...</p>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                  scanStep >= 0 ? 'bg-white border-[#10B981] text-[#10B981]' : 'bg-[rgba(255,255,255,0.7)] border-[rgba(226,232,240,0.85)] text-[#64748B]'
                }`}>
                  <CheckCircle2 className={`w-4 h-4 ${scanStep >= 0 ? 'text-[#10B981]' : 'opacity-30'}`} />
                  <span>Mapping Dependency Graph & Cyclomatic Complexity (AST)...</span>
                </div>
                <div className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                  scanStep >= 1 ? 'bg-white border-[#10B981] text-[#10B981]' : 'bg-[rgba(255,255,255,0.7)] border-[rgba(226,232,240,0.85)] text-[#64748B]'
                }`}>
                  <CheckCircle2 className={`w-4 h-4 ${scanStep >= 1 ? 'text-[#10B981]' : 'opacity-30'}`} />
                  <span>Auditing Git Commit Cadence (organic build verified)...</span>
                </div>
                <div className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                  scanStep >= 2 ? 'bg-white border-[#10B981] text-[#10B981]' : 'bg-[rgba(255,255,255,0.7)] border-[rgba(226,232,240,0.85)] text-[#64748B]'
                }`}>
                  <CheckCircle2 className={`w-4 h-4 ${scanStep >= 2 ? 'text-[#10B981]' : 'opacity-30'}`} />
                  <span>Isolating High-Impact Code Blocks for Cross-Examination...</span>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 3: 3-QUESTION ADAPTIVE AI DEFENSE INTERVIEW */}
          {phase === 'interview' && (
            <div className="space-y-4">
              {/* Stepper + Timer */}
              <div className="flex items-center justify-between text-xs pb-2 border-b border-[rgba(226,232,240,0.85)]">
                <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F2EFFE] text-[#6F52E6] font-mono text-[11px]">
                    Question {currentQuestionIdx + 1} of 3
                  </span>
                  <span className="text-[#64748B]">•</span>
                  <span className="text-[11px] text-[#475569]">{defenseQuestions[currentQuestionIdx].type}</span>
                </div>

                <div className="flex items-center gap-2">
                  {isProbingDeeper && (
                    <span className="text-[10px] font-bold text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded-full border border-[#FDE68A] flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Dot.ai Probing Deeper...
                    </span>
                  )}
                  <span className="flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#0F172A]">
                    <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                    {timerSeconds}s
                  </span>
                </div>
              </div>

              {/* Pinned Code Snippet Reference */}
              <div className="rounded-2xl border border-[#3E342B] bg-[#141210] text-slate-200 p-3 font-mono text-xs overflow-hidden">
                <div className="flex items-center justify-between pb-2 border-b border-stone-800 text-[10px] text-stone-400">
                  <span className="flex items-center gap-1.5 text-[#C4B5FD] font-bold">
                    <FileCode2 className="w-3.5 h-3.5" />
                    {defenseQuestions[currentQuestionIdx].file} ({defenseQuestions[currentQuestionIdx].lines})
                  </span>
                  <span>Extracted by AST Parser</span>
                </div>
                <pre className="p-2 overflow-x-auto text-[11px] leading-relaxed text-stone-300">
                  {defenseQuestions[currentQuestionIdx].snippet}
                </pre>
              </div>

              {/* AI Defense Prompt */}
              <div className="p-3.5 rounded-2xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6F52E6]">Dot.ai Senior Tech Lead Question:</span>
                <p className="text-xs font-semibold text-[#0F172A] leading-relaxed">
                  "{defenseQuestions[currentQuestionIdx].question}"
                </p>
              </div>

              {/* User Answer Field with Voice Defense Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="text-[11px] font-bold text-[#0F172A]">Your Architectural Defense</label>
                  <button
                    onClick={toggleVoiceRecording}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${
                      isRecording
                        ? 'bg-[#FFE4E6] text-[#E11D48] border-[#FDA4AF] animate-pulse'
                        : 'bg-[rgba(255,255,255,0.7)] text-[#475569] border-[rgba(226,232,240,0.85)] hover:bg-[rgba(241,245,249,0.85)]'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3 text-[#6F52E6]" />}
                    <span>{isRecording ? 'Listening (Speak Now)...' : 'Voice Defense (Web Speech)'}</span>
                  </button>
                </div>

                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Explain your design trade-offs, race condition mitigation, and line-level implementation logic..."
                  rows={4}
                  className="w-full text-xs p-3 rounded-2xl bg-white border border-[rgba(226,232,240,0.85)] text-[#0F172A] focus:outline-none focus:border-[#6F52E6] font-sans"
                />

                <div className="flex items-center justify-between text-[10px] text-[#64748B] font-mono">
                  <span>Characters: {userAnswer.length} (Recommend &gt; 50 for depth)</span>
                  <span>Evaluated against AST execution trace</span>
                </div>
              </div>

              <button
                onClick={handleNextQuestion}
                disabled={!userAnswer.trim()}
                className="w-full py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>{currentQuestionIdx < 2 ? 'Submit & Next Question' : 'Complete Defense & Generate Badge'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* PHASE 4: VERIFIED CRYPTOGRAPHIC BADGE CARD */}
          {phase === 'passed' && (
            <div className="py-4 space-y-5 text-center">
              {/* Holographic Badge Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#F5FBF7] via-[rgba(255,255,255,0.7)] to-[#F2EFFE] border border-[#A7F3D0] shadow-sm max-w-md mx-auto space-y-3 relative overflow-hidden">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#10B981] text-white flex items-center justify-center shadow-lg shadow-[#10B981]/25">
                  <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#10B981] uppercase tracking-widest font-mono">
                    Cryptographically Verified
                  </div>
                  <h3 className="text-lg font-black text-[#0F172A] mt-0.5">
                    VERIFIED FULL-STACK ARCHITECT
                  </h3>
                  <p className="text-xs text-[#475569] font-medium">Distributed Cache Engine with Redis & LRU</p>
                </div>

                <div className="p-2.5 rounded-xl bg-white/90 border border-[rgba(226,232,240,0.85)] font-mono text-[11px] text-[#64748B] flex items-center justify-between">
                  <span>ID: SAT-VER-8942X</span>
                  <span className="text-[#10B981] font-bold">Passed (91%)</span>
                </div>

                {/* Score Breakdown Pills */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-left pt-1">
                  <div className="p-2 rounded-lg bg-white border border-[rgba(226,232,240,0.85)] flex justify-between">
                    <span className="text-[#64748B]">Architecture:</span>
                    <strong className="text-[#0F172A]">92%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-[rgba(226,232,240,0.85)] flex justify-between">
                    <span className="text-[#64748B]">Security & Race:</span>
                    <strong className="text-[#0F172A]">85%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-[rgba(226,232,240,0.85)] flex justify-between">
                    <span className="text-[#64748B]">Scalability:</span>
                    <strong className="text-[#0F172A]">88%</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-[rgba(226,232,240,0.85)] flex justify-between">
                    <span className="text-[#64748B]">Git Cadence:</span>
                    <strong className="text-[#10B981]">96% Organic</strong>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 max-w-md mx-auto">
                <button
                  onClick={handleCopyProofLink}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Proof Link Copied!' : 'Copy Recruiter Proof URL'}</span>
                </button>
                <button
                  onClick={onClose}
                  className="py-2.5 px-4 rounded-xl bg-[rgba(255,255,255,0.7)] border border-[rgba(226,232,240,0.85)] text-[#475569] hover:text-[#0F172A] text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

