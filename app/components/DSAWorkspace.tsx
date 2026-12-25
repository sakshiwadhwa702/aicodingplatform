'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Play,
  Send,
  RotateCcw,
  Search,
  Check,
  Copy,
  Moon,
  Sun,
  Clock,
  Flame,
  Trophy,
  Terminal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Zap,
  Sparkles,
  ListFilter,
  Maximize2,
  Minimize2,
  Bookmark,
  X,
  ChevronRight,
  Code2,
  GitCompare,
  Building2,
  Brain,
} from 'lucide-react';

// Dynamically import Monaco to prevent SSR window issues in Next.js
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-[#0D111A] text-slate-400 text-xs font-mono">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#6F52E6] animate-ping" />
        <span>Initializing Monaco Engine...</span>
      </div>
    </div>
  ),
});

const MonacoDiffEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.DiffEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-[#0D111A] text-slate-400 text-xs font-mono">
        Loading Diff View...
      </div>
    ),
  }
);

export type CodeLanguage = 'python' | 'javascript' | 'typescript';

export interface DSAProblemSummary {
  id: number;
  problem_id: string;
  frontend_id: string;
  title: string;
  problem_slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | string;
  track?: 'dsa' | 'ml_debug' | string;
  topics: string[];
  company_tags?: string[];
  has_buggy_code?: boolean;
}

export interface DSAExample {
  example_num: number;
  example_text: string;
}

export interface DSAProblemDetail extends DSAProblemSummary {
  description: string;
  examples: DSAExample[];
  constraints: string[];
  hints: string[];
  buggy_code?: string | null;
  code_snippets: {
    python?: string;
    javascript?: string;
    typescript?: string;
    java?: string;
  };
  test_cases?: any[];
}

export interface ExecutionResult {
  status: string;
  language: string;
  passed: boolean;
  passed_count: number;
  total_count: number;
  execution_time_ms: number;
  stdout: string;
  stderr: string;
  error: {
    type: string;
    message: string;
    line: number;
    column: number;
  } | null;
  test_results: {
    case_num: number;
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    stdout?: string;
    time_ms: number;
    error_line?: number;
  }[];
  ast_analysis: {
    valid: boolean;
    max_loop_depth: number;
    branch_count?: number;
    function_count?: number;
    estimated_complexity: string;
    uses_hash_lookup?: boolean;
    quality_score: number;
    warnings: string[];
  };
  sls: {
    logic_score: number;
    delta: number;
    rank_label: string;
  };
  mode?: string;
  authorship?: {
    verdict: 'VERIFIED_SELF_WRITTEN' | 'COPY_PASTE_DETECTED' | 'STUB_UNMODIFIED';
    is_self_written: boolean;
    human_flow_pct: number;
    self_typed_chars: number;
    pasted_chars: number;
    paste_events: number;
    keystroke_count: number;
    wpm: number;
    summary: string;
  };
}

export interface WorkspaceTelemetrySnapshot {
  selfTypedChars: number;
  pastedChars: number;
  pasteEvents: number;
  keystrokeCount: number;
  backspaces: number;
  wpm: number;
  humanFlowPct: number;
  verdict: 'VERIFIED_SELF_WRITTEN' | 'COPY_PASTE_DETECTED' | 'STUB_UNMODIFIED';
  lastEvent?: string | null;
}

interface DSAWorkspaceProps {
  editorTheme: 'dark' | 'nude';
  setEditorTheme: (t: 'dark' | 'nude') => void;
  onBackToDashboard: () => void;
  onBackToCourses?: () => void;
  initialTrack?: 'all' | 'dsa' | 'ml_debug' | 'ai_agents' | 'system_design';
  showToolsPanel?: boolean;
  onToggleToolsPanel?: () => void;
  activeMicroChallenge: { title: string; desc: string; code: string } | null;
  onClearMicroChallenge?: () => void;
  challengeTimer: number | null;
  proctorIntegrity: number;
  onHintsUpdate?: (hints: string[]) => void;
  onSlsUpdate?: (slsResult: { logic_score: number; delta: number; passed: boolean }) => void;
  onTelemetryChange?: (snapshot: WorkspaceTelemetrySnapshot) => void;
  onExecutionUpdate?: (ctx: {
    problemTitle: string;
    problemDescription: string;
    language: string;
    code: string;
    execResult: ExecutionResult;
    authorship: WorkspaceTelemetrySnapshot;
  }) => void;
}

export default function DSAWorkspace({
  editorTheme,
  setEditorTheme,
  onBackToDashboard,
  onBackToCourses,
  initialTrack = 'dsa',
  showToolsPanel = false,
  onToggleToolsPanel,
  activeMicroChallenge,
  onClearMicroChallenge,
  challengeTimer,
  proctorIntegrity,
  onHintsUpdate,
  onSlsUpdate,
  onTelemetryChange,
  onExecutionUpdate,
}: DSAWorkspaceProps) {
  // Problem Bank State
  const [problems, setProblems] = useState<DSAProblemSummary[]>([]);
  const [topicsList, setTopicsList] = useState<string[]>([]);
  const [companiesList, setCompaniesList] = useState<string[]>([
    'Meta',
    'Apple',
    'Nvidia',
    'Google',
    'OpenAI',
    'Amazon',
    'Microsoft',
  ]);
  const [isLoadingBank, setIsLoadingBank] = useState(true);
  const [showProblemList, setShowProblemList] = useState(true);
  const [trackFilter, setTrackFilter] = useState<'all' | 'dsa' | 'ml_debug' | 'ai_agents' | 'system_design'>(initialTrack);
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(150);
  const [solvedSlugs, setSolvedSlugs] = useState<Record<string, boolean>>({});
  const [showDiffView, setShowDiffView] = useState<boolean>(false);

  // Active Problem State
  const [selectedSlug, setSelectedSlug] = useState<string>('longest-substring-without-repeating-characters');
  const [activeProblem, setActiveProblem] = useState<DSAProblemDetail | null>(null);
  const [isLoadingProblem, setIsLoadingProblem] = useState(false);

  // Editor & Resize / Fullscreen State
  const [language, setLanguage] = useState<CodeLanguage>('python');
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>({});
  const [fontSize, setFontSize] = useState<number>(13);
  const [isEditorExpanded, setIsEditorExpanded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editorHeight, setEditorHeight] = useState<number>(420);
  const [terminalHeight, setTerminalHeight] = useState<number>(220);
  const [copied, setCopied] = useState(false);
  const isResizingRef = useRef<boolean>(false);
  const dragStartYRef = useRef<number>(0);
  const dragStartEditorHRef = useRef<number>(420);
  const dragStartTerminalHRef = useRef<number>(220);

  // Escape exits Fullscreen coding mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Smooth vertical drag-to-resize between Code Editor and Output Terminal
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      const dy = e.clientY - dragStartYRef.current;
      const nextEditorH = Math.max(240, Math.min(760, dragStartEditorHRef.current + dy));
      const nextTermH = Math.max(130, Math.min(540, dragStartTerminalHRef.current - dy));
      setEditorHeight(nextEditorH);
      setTerminalHeight(nextTermH);
    };
    const onMouseUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const startResizeDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    dragStartYRef.current = e.clientY;
    dragStartEditorHRef.current = editorHeight;
    dragStartTerminalHRef.current = terminalHeight;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  };

  // Panel Tabs
  const [problemTab, setProblemTab] = useState<'problem' | 'editorial' | 'hints'>('problem');
  const [terminalTab, setTerminalTab] = useState<'terminal' | 'tests' | 'ast' | 'logs'>('terminal');
  const [selectedTestCase, setSelectedTestCase] = useState(0);

  // Execution State
  const [isRunning, setIsRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [execLogs, setExecLogs] = useState<string[]>([
    '[saturn-sandbox] Python 3.12 + Node.js ES2022 + TypeScript 5 runtime ready.',
    '[saturn-ast] Select a DSA problem or edit code and press Run (Ctrl+Enter).',
  ]);

  // Real-time typing, paste vs self-written telemetry
  const [wpm, setWpm] = useState<number>(68);
  const keyCountRef = useRef<number>(0);
  const typingStartRef = useRef<number>(Date.now());
  const telemetryMapRef = useRef<
    Record<string, { selfTypedChars: number; pastedChars: number; pasteEvents: number; keystrokeCount: number; backspaces: number }>
  >({});
  const isPastingRef = useRef<boolean>(false);
  const prevLenMapRef = useRef<Record<string, number>>({});
  const [authorshipSnapshot, setAuthorshipSnapshot] = useState<WorkspaceTelemetrySnapshot>({
    selfTypedChars: 0,
    pastedChars: 0,
    pasteEvents: 0,
    keystrokeCount: 0,
    backspaces: 0,
    wpm: 68,
    humanFlowPct: 100,
    verdict: 'STUB_UNMODIFIED',
    lastEvent: null,
  });

  // Monaco & terminal refs
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const terminalSectionRef = useRef<HTMLDivElement | null>(null);
  const latestExecuteRef = useRef<(mode: 'run' | 'submit') => void>(() => {});
  const codeKeyRef = useRef<string>('');
  const currentCodeRef = useRef<string>('');

  const codeKey = activeMicroChallenge
    ? `micro::${activeMicroChallenge.title}::${language}`
    : `${selectedSlug}::${language}`;

  const currentStarter = activeMicroChallenge
    ? activeMicroChallenge.code
    : activeProblem?.code_snippets?.[language] || '';

  const currentCode = codeByKey[codeKey] ?? currentStarter;
  codeKeyRef.current = codeKey;
  currentCodeRef.current = currentCode;

  const computeAndEmitSnapshot = useCallback(
    (key: string, currentWpm: number, eventNote?: string | null) => {
      const rec = telemetryMapRef.current[key] || {
        selfTypedChars: 0,
        pastedChars: 0,
        pasteEvents: 0,
        keystrokeCount: 0,
        backspaces: 0,
      };
      const total = rec.selfTypedChars + rec.pastedChars;
      const isPasted = rec.pastedChars > 25 || (rec.pasteEvents >= 1 && total > 0 && rec.pastedChars / total > 0.35);
      const flowPct = isPasted
        ? Number(Math.max(5, (rec.selfTypedChars / Math.max(1, total)) * 100).toFixed(1))
        : Number(Math.max(90, Math.min(100, 100 - rec.pastedChars * 0.4)).toFixed(1));
      const verdict: WorkspaceTelemetrySnapshot['verdict'] = isPasted
        ? 'COPY_PASTE_DETECTED'
        : rec.selfTypedChars > 0 || rec.keystrokeCount > 2
        ? 'VERIFIED_SELF_WRITTEN'
        : 'STUB_UNMODIFIED';
      const snap: WorkspaceTelemetrySnapshot = {
        ...rec,
        wpm: currentWpm,
        humanFlowPct: flowPct,
        verdict,
        lastEvent: eventNote ?? null,
      };
      setAuthorshipSnapshot(snap);
      onTelemetryChange?.(snap);
      return snap;
    },
    [onTelemetryChange]
  );

  // Sync snapshot whenever user switches problem or language tab
  useEffect(() => {
    computeAndEmitSnapshot(codeKey, wpm);
  }, [codeKey]);

  // 1. Fetch ALL DSA + ML + AI/Agents + System Design Problems + MANGO Company Tags
  useEffect(() => {
    setTrackFilter(initialTrack);
  }, [initialTrack]);

  useEffect(() => {
    if (problems.length === 0 || trackFilter === 'all') return;
    const activeMatchesTrack = problems.some(
      (p) => p.problem_slug === selectedSlug && (p.track || 'dsa') === trackFilter
    );
    if (!activeMatchesTrack) {
      const firstInTrack = problems.find((p) => (p.track || 'dsa') === trackFilter);
      if (firstInTrack) {
        setSelectedSlug(firstInTrack.problem_slug);
      }
    }
  }, [trackFilter, problems]);

  useEffect(() => {
    let cancelled = false;
    const loadProblems = async () => {
      setIsLoadingBank(true);
      try {
        const res = await fetch('/api/problems?limit=3000');
        const data = await res.json();
        if (!cancelled && data.status === 'success') {
          setProblems(data.problems || []);
          setTopicsList(data.topics || []);
          if (Array.isArray(data.companies) && data.companies.length > 0) {
            setCompaniesList(data.companies);
          }
        }
      } catch (e) {
        console.error('Failed to fetch problem bank', e);
      } finally {
        if (!cancelled) setIsLoadingBank(false);
      }
    };
    loadProblems();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Fetch Active Problem Details
  useEffect(() => {
    if (!selectedSlug) return;
    let cancelled = false;
    const loadDetail = async () => {
      setIsLoadingProblem(true);
      setShowDiffView(false);
      try {
        const res = await fetch(`/api/problems/${encodeURIComponent(selectedSlug)}`);
        const data = await res.json();
        if (!cancelled && data.status === 'success' && data.problem) {
          setActiveProblem(data.problem);
          if (data.problem.track === 'ml_debug') {
            setLanguage('python');
          }
          setExecResult(null);
          setSelectedTestCase(0);
          clearMonacoMarkers();
          if (onHintsUpdate && Array.isArray(data.problem.hints) && data.problem.hints.length > 0) {
            onHintsUpdate(data.problem.hints);
          }
        }
      } catch (e) {
        console.error('Failed to load problem detail', e);
      } finally {
        if (!cancelled) setIsLoadingProblem(false);
      }
    };
    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  // Clear or update Monaco inline squiggles on execution errors
  const clearMonacoMarkers = () => {
    if (monacoRef.current && editorRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        monacoRef.current.editor.setModelMarkers(model, 'saturn-executor', []);
      }
    }
  };

  const applyMonacoErrorMarker = (error: ExecutionResult['error']) => {
    if (!monacoRef.current || !editorRef.current || !error) return;
    const model = editorRef.current.getModel();
    if (!model) return;
    const lineCount = model.getLineCount();
    const line = Math.max(1, Math.min(lineCount, error.line || 1));
    const maxCol = model.getLineMaxColumn(line);
    const col = Math.max(1, Math.min(maxCol, error.column || 1));

    monacoRef.current.editor.setModelMarkers(model, 'saturn-executor', [
      {
        startLineNumber: line,
        startColumn: col,
        endLineNumber: line,
        endColumn: maxCol,
        message: `${error.type}: ${error.message}`,
        severity: monacoRef.current.MarkerSeverity.Error,
      },
    ]);
  };

  // Detect appropriate language when a Micro-Challenge arrives from Tech Radar
  useEffect(() => {
    if (activeMicroChallenge?.code) {
      const c = activeMicroChallenge.code.trim();
      if (c.startsWith('#') || c.includes('def ')) {
        setLanguage('python');
      } else if (c.includes(': string') || c.includes(': number') || c.includes(': unknown')) {
        setLanguage('typescript');
      } else {
        setLanguage('javascript');
      }
      setExecResult(null);
    }
  }, [activeMicroChallenge]);

  // 3. Execute Code against POST /api/execute
  const handleExecuteCode = useCallback(
    async (mode: 'run' | 'submit' = 'run') => {
      if (isRunning) return;
      setIsRunning(true);
      clearMonacoMarkers();
      const targetSlug = activeMicroChallenge ? null : selectedSlug;
      const startTimestamp = new Date().toLocaleTimeString();
      const liveCode = currentCodeRef.current;
      const liveKey = codeKeyRef.current;
      const snap = computeAndEmitSnapshot(liveKey, wpm);

      setExecLogs((prev) => [
        ...prev.slice(-15),
        `[${startTimestamp}] [${mode.toUpperCase()}] Running ${language.toUpperCase()} (${targetSlug || 'micro-challenge'})...`,
      ]);

      try {
        const res = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language,
            code: liveCode,
            problem_slug: targetSlug,
            mode,
            telemetry: {
              self_typed_chars: snap.selfTypedChars,
              pasted_chars: snap.pastedChars,
              paste_events: snap.pasteEvents,
              keystroke_count: snap.keystrokeCount,
              wpm: snap.wpm,
            },
          }),
        });
        const data: ExecutionResult = await res.json();
        setExecResult(data);

        if (data.error) {
          applyMonacoErrorMarker(data.error);
          setTerminalTab('terminal');
          setExecLogs((prev) => [
            ...prev.slice(-15),
            `[${new Date().toLocaleTimeString()}] ERROR (${data.error?.type}) at line ${data.error?.line}: ${data.error?.message}`,
          ]);
        } else if (data.passed) {
          if (targetSlug && mode === 'submit') {
            setSolvedSlugs((prev) => ({ ...prev, [targetSlug]: true }));
          }
          setTerminalTab(data.test_results?.length > 0 ? 'tests' : 'terminal');
          setExecLogs((prev) => [
            ...prev.slice(-15),
            `[${new Date().toLocaleTimeString()}] PASSED ${data.passed_count}/${data.total_count} cases in ${data.execution_time_ms}ms | Complexity: ${data.ast_analysis?.estimated_complexity} | Logic Score: ${data.sls?.logic_score}/100`,
          ]);
        } else {
          setTerminalTab(data.status === 'executed' || data.test_results?.length === 0 ? 'terminal' : 'tests');
          setExecLogs((prev) => [
            ...prev.slice(-15),
            `[${new Date().toLocaleTimeString()}] ${data.status.toUpperCase()}: Passed ${data.passed_count}/${data.total_count} cases (${data.execution_time_ms}ms)`,
          ]);
        }

        // Scroll output panel cleanly into view so Run/Submit results are immediately visible
        setTimeout(() => {
          terminalSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 50);

        onSlsUpdate?.({
          logic_score: data.sls?.logic_score ?? 0,
          delta: data.sls?.delta ?? 0,
          passed: data.passed,
        });

        // Fire-and-forget telemetry sync to DB
        fetch('/api/telemetry/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: codeKeyRef.current || 'workspace-session',
            tab_switches: 0,
            gaze_away_count: proctorIntegrity < 100 ? Math.max(1, Math.round((100 - proctorIntegrity) / 5)) : 0,
            paste_spikes: snap.pasteEvents || 0,
            self_typed_chars: snap.selfTypedChars || 0,
            pasted_chars: snap.pastedChars || 0,
          }),
        }).catch(() => {});

        onExecutionUpdate?.({
          problemTitle: activeMicroChallenge?.title || activeProblem?.title || selectedSlug,
          problemDescription: activeMicroChallenge?.desc || activeProblem?.description || '',
          language,
          code: liveCode,
          execResult: data,
          authorship: snap,
        });
      } catch (err: any) {
        setExecResult({
          status: 'runtime_error',
          language,
          mode,
          passed: false,
          passed_count: 0,
          total_count: 0,
          execution_time_ms: 0,
          stdout: '',
          stderr: `Network/Sandbox error: ${err?.message || 'Could not reach /api/execute'}`,
          error: { type: 'SandboxError', message: err?.message || 'Execution failed', line: 1, column: 1 },
          test_results: [],
          ast_analysis: { valid: false, max_loop_depth: 0, estimated_complexity: 'N/A', quality_score: 0, warnings: [] },
          sls: { logic_score: 0, delta: 0, rank_label: 'Error' },
        });
        setTerminalTab('terminal');
        setExecLogs((prev) => [
          ...prev.slice(-15),
          `[ERROR] Sandbox network failure: ${err?.message || 'Unknown error'}`,
        ]);
      } finally {
        setIsRunning(false);
      }
    },
    [isRunning, activeMicroChallenge, activeProblem, selectedSlug, language, wpm, computeAndEmitSnapshot, onSlsUpdate, onExecutionUpdate]
  );

  latestExecuteRef.current = handleExecuteCode;

  // Handle typing updates & live WPM + self-typed vs paste delta
  const handleEditorChange = (value: string | undefined) => {
    const val = value ?? '';
    const key = codeKeyRef.current;
    const prevLen = prevLenMapRef.current[key] ?? currentStarter.length;
    const diff = val.length - prevLen;
    prevLenMapRef.current[key] = val.length;

    setCodeByKey((prev) => ({ ...prev, [key]: val }));
    clearMonacoMarkers();

    if (!telemetryMapRef.current[key]) {
      telemetryMapRef.current[key] = { selfTypedChars: 0, pastedChars: 0, pasteEvents: 0, keystrokeCount: 0, backspaces: 0 };
    }
    const rec = telemetryMapRef.current[key];
    if (isPastingRef.current) {
      // Paste delta handled by onDidPaste, just clear flag
      isPastingRef.current = false;
    } else if (diff > 0 && diff <= 12) {
      rec.selfTypedChars += diff;
      rec.keystrokeCount += 1;
    } else if (diff > 12) {
      // Large sudden jump outside onDidPaste (e.g., drag-drop or programmatic paste)
      rec.pastedChars += diff;
      rec.pasteEvents += 1;
    } else if (diff < 0) {
      rec.backspaces += 1;
      rec.keystrokeCount += 1;
    }

    keyCountRef.current += 1;
    const elapsedMin = Math.max(0.1, (Date.now() - typingStartRef.current) / 60000);
    const computed = Math.min(135, Math.max(32, Math.round(keyCountRef.current / 5 / elapsedMin) + 45));
    setWpm(computed);
    computeAndEmitSnapshot(key, computed);
  };

  const handleResetCode = () => {
    setCodeByKey((prev) => {
      const next = { ...prev };
      delete next[codeKey];
      return next;
    });
    setExecResult(null);
    clearMonacoMarkers();
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(currentCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const filteredProblems = problems.filter((p) => {
    if (trackFilter !== 'all' && (p.track || 'dsa') !== trackFilter) return false;
    if (
      companyFilter !== 'All' &&
      !(p.company_tags || []).some((c) => c.toLowerCase() === companyFilter.toLowerCase())
    ) {
      return false;
    }
    if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
    if (topicFilter !== 'All' && !p.topics.includes(topicFilter)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.problem_slug.toLowerCase().includes(q) ||
        String(p.frontend_id).includes(q)
      );
    }
    return true;
  });

  const difficultyBadgeClass = (diff: string) => {
    if (diff === 'Easy') return 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0]';
    if (diff === 'Hard') return 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]';
    return 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
  };

  const langFileMap: Record<CodeLanguage, { file: string; label: string; monacoLang: string }> = {
    python: { file: 'Solution.py', label: 'Python 3.12', monacoLang: 'python' },
    javascript: { file: 'Solution.js', label: 'JavaScript (Node)', monacoLang: 'javascript' },
    typescript: { file: 'Solution.ts', label: 'TypeScript 5.x', monacoLang: 'typescript' },
  };

  const stripHtml = (html: string) =>
    html
      .replace(/<code>/g, '`')
      .replace(/<\/code>/g, '`')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');

  return (
    <div
      className={
        isFullscreen
          ? `fixed inset-0 z-[95] p-3 sm:p-4 flex flex-col gap-2.5 overflow-y-auto ${
              editorTheme === 'dark' ? 'bg-[#080B14]' : 'bg-[#EDF1F7]'
            }`
          : 'flex-1 flex flex-col gap-3 min-w-0 overflow-y-auto pr-1'
      }
    >
      {/* ============================================================= */}
      {/* 1. PROBLEM METADATA STRIP (Preserving Saturn.ai UI Style)     */}
      {/* ============================================================= */}
      <div className="luminous-white-card p-4 rounded-2xl flex flex-col gap-2">
        <div className="text-[11px] font-medium text-[#64748B] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            {isFullscreen ? (
              <button
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#0F172A] text-white font-semibold cursor-pointer"
              >
                <Minimize2 className="w-3 h-3" />
                <span>Exit Full Screen (Esc)</span>
              </button>
            ) : onBackToCourses ? (
              <button
                onClick={onBackToCourses}
                className="hover:text-[#6F52E6] font-semibold flex items-center gap-1 cursor-pointer"
              >
                &larr; All Courses
              </button>
            ) : (
              <button
                onClick={onBackToDashboard}
                className="hover:text-[#6F52E6] font-semibold flex items-center gap-1 cursor-pointer"
              >
                &larr; Back to Dashboard
              </button>
            )}
            <span>/</span>
            <button
              onClick={() => setShowProblemList((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg font-semibold transition-all cursor-pointer border ${
                showProblemList
                  ? 'bg-[#6F52E6] text-white border-[#6F52E6] shadow-xs'
                  : 'bg-[#F8FAFC] text-[#334155] border-slate-200 hover:border-[#6F52E6]'
              }`}
              title="Toggle Problem Bank"
            >
              <ListFilter className="w-3 h-3" />
              <span>Problems ({filteredProblems.length})</span>
            </button>
            {onToggleToolsPanel && (
              <button
                onClick={onToggleToolsPanel}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-semibold transition-all cursor-pointer border ${
                  showToolsPanel
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-[#475569] border-slate-200 hover:border-[#6F52E6]'
                }`}
                title="Show or hide optional AI Mentor, Camera Proctor, and Productivity panel"
              >
                <Sparkles className="w-3 h-3" />
                <span>{showToolsPanel ? 'Hide Proctor & Mentor' : 'Proctor & Mentor (Hidden)'}</span>
              </button>
            )}
            {activeMicroChallenge && onClearMicroChallenge && (
              <>
                <span>/</span>
                <button
                  onClick={onClearMicroChallenge}
                  className="text-[#E11D48] hover:underline font-semibold cursor-pointer"
                >
                  Exit Micro-Challenge
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-[#64748B]">
            {challengeTimer !== null && (
              <span className="flex items-center gap-1 font-mono text-[10px] font-bold text-[#E11D48] bg-[#FFF1F2] px-2.5 py-1 rounded-lg border border-[#FFE4E6]">
                <Clock className="w-3 h-3" />
                5-Min Challenge: {Math.floor(challengeTimer / 60)}:{('0' + (challengeTimer % 60)).slice(-2)}
              </span>
            )}

            <button
              onClick={() => setIsFullscreen((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                isFullscreen
                  ? 'bg-[#6F52E6] text-white border-[#6F52E6]'
                  : 'bg-white/90 border-slate-200 text-[#0F172A] hover:border-[#6F52E6] hover:text-[#6F52E6]'
              }`}
              title="Toggle Full-Screen Coding Studio"
            >
              {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
              <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
            </button>

            <button
              onClick={() => setEditorTheme(editorTheme === 'dark' ? 'nude' : 'dark')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white/80 text-[10px] font-semibold text-[#334155] hover:bg-white cursor-pointer"
              title="Toggle Editor Color Theme"
            >
              {editorTheme === 'dark' ? (
                <Moon className="w-3 h-3 text-[#6F52E6]" />
              ) : (
                <Sun className="w-3 h-3 text-[#D97706]" />
              )}
              <span>Theme: {editorTheme === 'dark' ? 'Obsidian' : 'Warm Paper'}</span>
            </button>
            <button className="p-1 hover:text-slate-900 rounded hover:bg-slate-100 cursor-pointer" title="Bookmark Problem">
              <Bookmark className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <h1 className="text-base font-extrabold text-slate-900 tracking-tight">
              {activeMicroChallenge
                ? activeMicroChallenge.title
                : activeProblem
                ? `${activeProblem.frontend_id}. ${activeProblem.title}`
                : '3. Longest Substring Without Repeating Characters'}
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${difficultyBadgeClass(
                activeProblem?.difficulty || 'Medium'
              )}`}
            >
              {activeMicroChallenge ? 'Micro-Drill' : activeProblem?.difficulty || 'Medium'}
            </span>
            {solvedSlugs[selectedSlug] && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3" /> Solved
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs flex-wrap">
            {(activeProblem?.topics || ['Sliding Window', 'Hash Table']).slice(0, 2).map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center gap-1 font-medium bg-[#F2EFFE] text-[#6F52E6] border border-[#DDD5FA] px-2.5 py-0.5 rounded-full text-[11px]"
              >
                <Flame className="w-3 h-3 text-[#6F52E6]" /> {topic}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 font-medium bg-[#FEF4E8] text-[#9A4C0B] border border-[#FCDCB2] px-2.5 py-0.5 rounded-full text-[11px]">
              <Trophy className="w-3 h-3 text-[#E66E19]" />
              {execResult?.sls ? `Logic Score: ${execResult.sls.logic_score}/100` : 'SLS Rank: Top 8%'}
            </span>
            <span className="inline-flex items-center gap-1 font-medium bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] px-2.5 py-0.5 rounded-full text-[11px]">
              {execResult?.ast_analysis?.estimated_complexity
                ? `AST: ${execResult.ast_analysis.estimated_complexity}`
                : 'AST Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 2. SPLIT WORKSPACE: [Problem List] + [Description] + [Monaco] */}
      {/* ============================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3" style={{ minHeight: `${editorHeight}px` }}>
        {/* Optional Left Problem List Rail (2-3 cols when open) */}
        {showProblemList && !isEditorExpanded && !activeMicroChallenge && (
          <div
            className="lg:col-span-3 luminous-white-card rounded-2xl flex flex-col overflow-hidden"
            style={{ height: `${editorHeight}px` }}
          >
            <div className="p-3 border-b border-slate-200/80 bg-[#F8FAFC] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-[#6F52E6]" />
                  All DSA ({filteredProblems.length})
                </span>
                <button
                  onClick={() => setShowProblemList(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Collapse Problem List"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search #id or problem..."
                  className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#6F52E6]"
                />
              </div>

              {/* Track Switcher (All / DSA / ML / AI Agents / Sys Design) */}
              <div className="grid grid-cols-5 gap-1 text-[9px]">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'dsa', label: 'DSA' },
                  { id: 'ml_debug', label: 'ML' },
                  { id: 'ai_agents', label: 'AI' },
                  { id: 'system_design', label: 'Sys' },
                ].map((tr) => (
                  <button
                    key={tr.id}
                    onClick={() => setTrackFilter(tr.id as any)}
                    className={`py-1 px-1 rounded-md font-bold transition-all cursor-pointer truncate ${
                      trackFilter === tr.id
                        ? tr.id !== 'all' && tr.id !== 'dsa'
                          ? 'bg-[#6F52E6] text-white'
                          : 'bg-[#0F172A] text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>

              {/* Difficulty Pills */}
              <div className="grid grid-cols-4 gap-1 text-[10px]">
                {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficultyFilter(diff)}
                    className={`py-1 px-1 rounded-md font-semibold transition-all cursor-pointer truncate ${
                      difficultyFilter === diff
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {diff === 'Medium' ? 'Med' : diff}
                  </button>
                ))}
              </div>

              {/* MANGO Company & Topic Filters */}
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="w-full px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-semibold text-slate-700 focus:outline-none focus:border-[#6F52E6]"
                  title="Filter by MANGO Company Tag"
                >
                  <option value="All">MANGO: All</option>
                  {companiesList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="w-full px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-medium text-slate-700 focus:outline-none focus:border-[#6F52E6]"
                >
                  <option value="All">Topics ({topicsList.length})</option>
                  {topicsList.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Scrollable Problem Items */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-white">
              {isLoadingBank ? (
                <div className="p-4 text-center text-[11px] text-slate-400 font-mono">
                  Loading DSA + AI/ML problem bank...
                </div>
              ) : filteredProblems.length === 0 ? (
                <div className="p-4 text-center text-[11px] text-slate-400">
                  No matching problems found.
                </div>
              ) : (
                <>
                  {filteredProblems.slice(0, visibleCount).map((p) => {
                    const isActive = p.problem_slug === selectedSlug;
                    return (
                      <button
                        key={p.problem_slug}
                        onClick={() => setSelectedSlug(p.problem_slug)}
                        className={`w-full text-left px-3 py-2.5 transition-all flex items-start justify-between gap-2 cursor-pointer ${
                          isActive
                            ? 'bg-[#F2EFFE] border-l-2 border-l-[#6F52E6]'
                            : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-slate-900 truncate flex items-center gap-1">
                            {solvedSlugs[p.problem_slug] && (
                              <CheckCircle2 className="w-3 h-3 text-[#10B981] shrink-0" />
                            )}
                            {p.track === 'ml_debug' && (
                              <Brain className="w-3 h-3 text-[#6F52E6] shrink-0" />
                            )}
                            <span className="truncate">
                              {p.frontend_id}. {p.title}
                            </span>
                          </div>
                          <div className="text-[9px] text-slate-500 truncate mt-0.5 flex items-center gap-1 flex-wrap">
                            <span>{p.topics.slice(0, 2).join(' • ')}</span>
                            {(p.company_tags || []).slice(0, 2).map((co) => (
                              <span
                                key={co}
                                className="px-1 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold text-[8px]"
                              >
                                {co}
                              </span>
                            ))}
                          </div>
                        </div>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            p.difficulty === 'Easy'
                              ? 'text-[#15803D] bg-[#ECFDF5]'
                              : p.difficulty === 'Hard'
                              ? 'text-[#BE123C] bg-[#FFF1F2]'
                              : 'text-[#B45309] bg-[#FEF3C7]'
                          }`}
                        >
                          {p.difficulty === 'Medium' ? 'Med' : p.difficulty}
                        </span>
                      </button>
                    );
                  })}
                  {filteredProblems.length > visibleCount && (
                    <div className="p-2.5 bg-[#F8FAFC] flex items-center gap-2">
                      <button
                        onClick={() => setVisibleCount((c) => c + 200)}
                        className="flex-1 py-1.5 rounded-lg bg-[#6F52E6] hover:bg-[#5E42D4] text-white text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        Load +200 More ({filteredProblems.length - visibleCount} remaining)
                      </button>
                      <button
                        onClick={() => setVisibleCount(filteredProblems.length)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        All
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Middle: Problem Statement Tabbed Box */}
        {!isEditorExpanded && (
          <div
            className={`${
              showProblemList && !activeMicroChallenge ? 'lg:col-span-4' : 'lg:col-span-5'
            } luminous-white-card rounded-2xl flex flex-col overflow-hidden`}
            style={{ height: `${editorHeight}px` }}
          >
            <div className="flex items-center gap-5 px-4 border-b border-slate-200/80 text-xs font-semibold bg-[#F8FAFC]">
              {(['problem', 'editorial', 'hints'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setProblemTab(tab)}
                  className={`py-2.5 border-b-2 transition-all capitalize cursor-pointer ${
                    problemTab === tab
                      ? 'border-[#6F52E6] text-[#6F52E6] font-bold'
                      : 'border-transparent text-[#64748B] hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-4 text-xs text-[#334155] leading-relaxed overflow-y-auto space-y-3 flex-1 bg-white">
              {isLoadingProblem && !activeMicroChallenge ? (
                <div className="py-10 text-center text-slate-400 font-mono text-[11px]">
                  Loading problem specification...
                </div>
              ) : problemTab === 'problem' ? (
                <>
                  <div className="whitespace-pre-line text-[12px] text-slate-800 leading-relaxed">
                    {activeMicroChallenge
                      ? activeMicroChallenge.desc
                      : stripHtml(activeProblem?.description || '')}
                  </div>

                  {!activeMicroChallenge && activeProblem?.examples && activeProblem.examples.length > 0 && (
                    <div className="space-y-2 font-mono text-[11px] pt-1">
                      <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider font-sans">
                        Examples ({activeProblem.examples.length})
                      </span>
                      {activeProblem.examples.slice(0, 3).map((ex, i) => (
                        <div
                          key={i}
                          className="bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-200/80 whitespace-pre-wrap text-[11px] text-slate-700"
                        >
                          {stripHtml(ex.example_text)}
                        </div>
                      ))}
                    </div>
                  )}

                  {!activeMicroChallenge && activeProblem?.constraints && activeProblem.constraints.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider font-sans">
                        Constraints
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-[#475569] font-mono text-[11px]">
                        {activeProblem.constraints.map((c, idx) => (
                          <li key={idx}>{stripHtml(c)}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : problemTab === 'editorial' ? (
                <div className="space-y-2.5">
                  <h4 className="font-bold text-slate-900">Saturn.ai Complexity & AST Target</h4>
                  <p className="text-[#475569]">
                    Aim for optimal time & space complexity with clean function boundaries. Saturn&apos;s AST analyzer inspects loop nesting depth and hash-lookup structures to compute your Logic Score.
                  </p>
                  <div className="p-3 bg-[#F8FAFC] rounded-xl border border-slate-200/80 font-mono text-[11px] space-y-1.5">
                    <div>
                      • Target Topics:{' '}
                      <strong className="text-[#6F52E6]">
                        {(activeProblem?.topics || ['Algorithms']).join(', ')}
                      </strong>
                    </div>
                    <div>
                      • Last AST Loop Nesting:{' '}
                      <strong className="text-[#10B981]">
                        {execResult?.ast_analysis
                          ? `${execResult.ast_analysis.max_loop_depth} (${execResult.ast_analysis.estimated_complexity})`
                          : 'Run code to inspect'}
                      </strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-900">Progressive Socratic Hints</h4>
                  {(activeProblem?.hints && activeProblem.hints.length > 0
                    ? activeProblem.hints
                    : [
                        'Can you avoid nested loops by caching seen values in a hash map or set?',
                        'Check boundary edge cases: empty input, single element, and negative numbers.',
                      ]
                  ).map((h, i) => (
                    <div key={i} className="p-2.5 bg-[#F8FAFC] rounded-xl border border-slate-200/80 space-y-1">
                      <div className="font-bold text-[#6F52E6] text-[11px]">Hint {i + 1}:</div>
                      <p className="text-[#475569] text-[11px]">{stripHtml(h)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================== */}
        {/* Right: ATTRACTIVE REAL MONACO CODE EDITOR (Py / JS / TS)     */}
        {/* =========================================================== */}
        <div
          style={{ height: `${editorHeight}px` }}
          className={`${
            isEditorExpanded
              ? 'lg:col-span-12'
              : showProblemList && !activeMicroChallenge
              ? 'lg:col-span-5'
              : 'lg:col-span-7'
          } rounded-2xl border shadow-lg flex flex-col overflow-hidden relative transition-all ${
            editorTheme === 'dark'
              ? 'bg-[#0D111A] text-slate-200 border-slate-700/80 shadow-[0_0_25px_rgba(111,82,230,0.18)]'
              : 'bg-[#FFFFFF] text-[#2C2621] border-white shadow-[0_0_22px_rgba(255,255,255,0.95)]'
          }`}
        >
          {/* Sleek Editor Top Chrome + Language Tabs */}
          <div
            className={`h-11 px-3 border-b flex items-center justify-between text-xs z-10 ${
              editorTheme === 'dark'
                ? 'bg-gradient-to-r from-[#131926] via-[#171E2E] to-[#131926] border-slate-800 text-slate-300'
                : 'bg-[#F8FAFC] border-slate-200/90 text-[#334155]'
            }`}
          >
            <div className="flex items-center gap-1.5">
              {/* macOS Traffic Lights accent */}
              <div className="hidden sm:flex items-center gap-1.5 mr-2 pr-2 border-r border-slate-700/40">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]/85" />
              </div>

              {(['python', 'javascript', 'typescript'] as CodeLanguage[]).map((lang) => {
                const isSelected = language === lang;
                const badgeColor =
                  lang === 'python'
                    ? 'text-[#38BDF8]'
                    : lang === 'javascript'
                    ? 'text-[#FBBF24]'
                    : 'text-[#60A5FA]';
                return (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? editorTheme === 'dark'
                          ? 'bg-[#0D111A] text-white font-bold border border-[#6F52E6]/60 shadow-[0_0_12px_rgba(111,82,230,0.3)]'
                          : 'bg-white text-[#6F52E6] font-bold shadow-xs border border-slate-200'
                        : editorTheme === 'dark'
                        ? 'text-slate-400 hover:text-white hover:bg-white/5'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <span className={`font-black text-[10px] ${badgeColor}`}>
                      {lang === 'python' ? 'PY' : lang === 'javascript' ? 'JS' : 'TS'}
                    </span>
                    <span>{langFileMap[lang].file}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 text-[#64748B]">
              {activeProblem?.buggy_code && (
                <button
                  onClick={() => setShowDiffView((v) => !v)}
                  className={`px-2 py-1 rounded flex items-center gap-1 text-[10px] font-bold transition-colors cursor-pointer ${
                    showDiffView
                      ? 'bg-[#6F52E6] text-white'
                      : 'hover:bg-white/10 text-amber-400 border border-amber-400/30'
                  }`}
                  title="Compare original buggy ML pipeline vs your fixed code"
                >
                  <GitCompare className="w-3 h-3" />
                  <span>{showDiffView ? 'Code Editor' : 'Diff View'}</span>
                </button>
              )}
              <button
                onClick={() => setFontSize((f) => Math.max(11, f - 1))}
                className="px-1.5 py-0.5 rounded hover:bg-white/10 text-[10px] font-mono font-bold cursor-pointer"
                title="Decrease Font Size"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize((f) => Math.min(18, f + 1))}
                className="px-1.5 py-0.5 rounded hover:bg-white/10 text-[10px] font-mono font-bold cursor-pointer"
                title="Increase Font Size"
              >
                A+
              </button>
              <button
                onClick={handleResetCode}
                className="p-1.5 rounded hover:bg-white/10 hover:text-amber-400 transition-colors cursor-pointer"
                title="Reset to Starter Code"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCopyCode}
                className="p-1.5 rounded hover:bg-white/10 hover:text-emerald-400 transition-colors cursor-pointer"
                title="Copy Code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsEditorExpanded((v) => !v)}
                className="px-2 py-1 rounded hover:bg-white/10 hover:text-[#6F52E6] transition-colors cursor-pointer text-[10px] font-semibold"
                title={isEditorExpanded ? 'Show Problem Panel' : 'Expand Code Width'}
              >
                {isEditorExpanded ? 'Split' : 'Wide'}
              </button>
              <button
                onClick={() => setIsFullscreen((v) => !v)}
                className="p-1.5 rounded hover:bg-white/10 hover:text-[#6F52E6] transition-colors cursor-pointer"
                title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Full Screen Coding Mode'}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-[#6F52E6]" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Real Interactive Monaco Editor (with ML Bug Diff View support) */}
          <div className="relative flex-1 min-h-[340px]">
            {showDiffView && activeProblem?.buggy_code ? (
              <MonacoDiffEditor
                height="100%"
                language={langFileMap[language].monacoLang}
                theme={editorTheme === 'dark' ? 'vs-dark' : 'light'}
                original={activeProblem.buggy_code}
                modified={currentCode}
                onMount={(diffEditor) => {
                  const modEditor = diffEditor.getModifiedEditor();
                  editorRef.current = modEditor;
                  modEditor.onDidChangeModelContent(() => {
                    handleEditorChange(modEditor.getValue());
                  });
                }}
                options={{
                  fontSize,
                  fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                  minimap: { enabled: false },
                  renderSideBySide: true,
                  automaticLayout: true,
                  readOnly: false,
                  originalEditable: false,
                }}
              />
            ) : (
              <MonacoEditor
                height="100%"
                language={langFileMap[language].monacoLang}
                theme={editorTheme === 'dark' ? 'vs-dark' : 'light'}
                value={currentCode}
                onChange={handleEditorChange}
                onMount={(editor, monaco) => {
                  editorRef.current = editor;
                  monacoRef.current = monaco;
                  // Ctrl+Enter always runs latest code via ref
                  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
                    latestExecuteRef.current('run');
                  });
                  // Real-time Copy-Paste detector directly inside Monaco
                  editor.onDidPaste((e: any) => {
                    isPastingRef.current = true;
                    const model = editor.getModel();
                    const pastedText = model ? model.getValueInRange(e.range) : '';
                    const pastedLen = pastedText.length;
                    const key = codeKeyRef.current;
                    if (!telemetryMapRef.current[key]) {
                      telemetryMapRef.current[key] = { selfTypedChars: 0, pastedChars: 0, pasteEvents: 0, keystrokeCount: 0, backspaces: 0 };
                    }
                    if (pastedLen > 0) {
                      telemetryMapRef.current[key].pastedChars += pastedLen;
                      telemetryMapRef.current[key].pasteEvents += 1;
                      computeAndEmitSnapshot(key, wpm, `Pasted ${pastedLen} chars`);
                    }
                  });
                }}
                options={{
                  fontSize,
                  fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                  fontLigatures: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  bracketPairColorization: { enabled: true },
                  automaticLayout: true,
                  tabSize: language === 'python' ? 4 : 2,
                  padding: { top: 12, bottom: 12 },
                  lineNumbersMinChars: 3,
                  renderLineHighlight: 'all',
                }}
              />
            )}

            {/* Floating Keyboard Hint Pill */}
            <div className="pointer-events-none absolute bottom-2 right-3 px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-xs text-[10px] font-mono text-slate-400 border border-white/10">
              Ctrl + Enter to Run
            </div>
          </div>

          {/* Editor Bottom Action & Telemetry Bar */}
          <div
            className={`h-11 px-3 border-t flex items-center justify-between text-xs z-10 ${
              editorTheme === 'dark'
                ? 'bg-[#131926] border-slate-800 text-slate-300'
                : 'bg-[#F8FAFC] border-slate-200/90 text-[#334155]'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] px-2.5 py-1 rounded-lg border font-mono font-semibold ${
                  editorTheme === 'dark'
                    ? 'bg-slate-800/90 text-slate-200 border-slate-700'
                    : 'bg-white text-[#334155] border-slate-200'
                }`}
              >
                {langFileMap[language].label}
              </span>

              <button
                onClick={() => handleExecuteCode('run')}
                disabled={isRunning}
                className="flex items-center gap-1.5 bg-gradient-to-r from-[#6F52E6] to-[#4F46E5] hover:from-[#5E42D4] hover:to-[#4338CA] text-white font-bold text-[11px] px-3.5 py-1.5 rounded-lg shadow-sm transition-all disabled:opacity-60 cursor-pointer active:scale-95"
              >
                <Play className={`w-3 h-3 fill-current ${isRunning ? 'animate-spin' : ''}`} />
                <span>{isRunning ? 'Running...' : 'Run Code'}</span>
              </button>

              <button
                onClick={() => handleExecuteCode('submit')}
                disabled={isRunning}
                className="flex items-center gap-1.5 font-bold text-[11px] px-3.5 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white shadow-sm transition-all disabled:opacity-60 cursor-pointer active:scale-95"
              >
                <Send className="w-3 h-3" />
                <span>Submit</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-[#64748B] font-mono">
              <span
                className={`px-2 py-0.5 rounded-md font-bold border text-[10px] ${
                  authorshipSnapshot.verdict === 'COPY_PASTE_DETECTED'
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    : authorshipSnapshot.verdict === 'VERIFIED_SELF_WRITTEN'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                }`}
              >
                {authorshipSnapshot.verdict === 'COPY_PASTE_DETECTED'
                  ? `⚠ Copy-Paste (${authorshipSnapshot.pastedChars}ch)`
                  : authorshipSnapshot.verdict === 'VERIFIED_SELF_WRITTEN'
                  ? `✓ Self-Written (${authorshipSnapshot.humanFlowPct}%)`
                  : 'Stub Ready'}
              </span>
              <span>|</span>
              <span>
                WPM: <strong className={editorTheme === 'dark' ? 'text-slate-200' : 'text-slate-900'}>{wpm}</strong>
              </span>
              <span>|</span>
              <span>
                Integrity: <strong className="text-[#10B981]">{proctorIntegrity.toFixed(1)}%</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* DRAG-TO-RESIZE SPLITTER BAR (Editor <-> Output Terminal)      */}
      {/* ============================================================= */}
      <div
        onMouseDown={startResizeDrag}
        title="Drag up/down to resize Code Editor & Output Terminal"
        className="h-2.5 -my-1.5 flex items-center justify-center cursor-row-resize group select-none z-20"
      >
        <div className="w-24 h-1 rounded-full bg-slate-400/50 group-hover:bg-[#6F52E6] group-hover:w-36 transition-all" />
      </div>

      {/* ============================================================= */}
      {/* 3. REAL EXECUTION TERMINAL, ERRORS, TESTS & AST DIAGNOSTICS   */}
      {/* ============================================================= */}
      <div
        ref={terminalSectionRef}
        style={{ height: `${terminalHeight}px` }}
        className={`rounded-2xl border shadow-sm overflow-hidden flex flex-col relative transition-colors ${
          editorTheme === 'dark'
            ? 'bg-[#0D111A] border-slate-800 text-slate-200'
            : 'luminous-white-card text-[#2C2621]'
        }`}
      >
        <div
          className={`px-4 py-2 border-b flex items-center justify-between text-xs ${
            editorTheme === 'dark' ? 'bg-[#131926] border-slate-800' : 'bg-[#F8FAFC] border-slate-200/80'
          }`}
        >
          <div className="flex items-center gap-5 overflow-x-auto">
            <button
              onClick={() => setTerminalTab('terminal')}
              className={`flex items-center gap-1.5 font-bold whitespace-nowrap cursor-pointer transition-colors ${
                terminalTab === 'terminal' ? 'text-[#6F52E6]' : 'text-[#64748B] hover:text-slate-900'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>&gt;_ Output & Errors</span>
            </button>

            <button
              onClick={() => setTerminalTab('tests')}
              className={`flex items-center gap-1.5 font-bold whitespace-nowrap cursor-pointer transition-colors ${
                terminalTab === 'tests'
                  ? execResult?.passed
                    ? 'text-[#10B981]'
                    : execResult
                    ? 'text-[#E11D48]'
                    : 'text-[#6F52E6]'
                  : 'text-[#64748B] hover:text-slate-900'
              }`}
            >
              {execResult?.error || (execResult && !execResult.passed) ? (
                <XCircle className="w-3.5 h-3.5 text-[#E11D48]" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
              )}
              <span>
                Test Cases{' '}
                {execResult
                  ? `(${execResult.passed_count}/${execResult.total_count})`
                  : activeProblem?.test_cases
                  ? `(${activeProblem.test_cases.length})`
                  : ''}
              </span>
            </button>

            <button
              onClick={() => setTerminalTab('ast')}
              className={`flex items-center gap-1.5 font-bold whitespace-nowrap cursor-pointer transition-colors ${
                terminalTab === 'ast' ? 'text-[#6F52E6]' : 'text-[#64748B] hover:text-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>AST & SLS Analysis</span>
            </button>

            <button
              onClick={() => setTerminalTab('logs')}
              className={`flex items-center gap-1.5 font-bold whitespace-nowrap cursor-pointer transition-colors ${
                terminalTab === 'logs' ? 'text-[#6F52E6]' : 'text-[#64748B] hover:text-slate-900'
              }`}
            >
              <span>Execution Logs</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {execResult && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                  execResult.passed
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                }`}
              >
                {execResult.status.toUpperCase()} • {execResult.execution_time_ms}ms
              </span>
            )}

            {/* Terminal Resize Presets */}
            <div className="flex items-center gap-1 bg-slate-500/10 p-0.5 rounded-lg border border-slate-500/20 text-[10px] font-mono">
              {[
                { label: 'S', h: 160, title: 'Compact Terminal' },
                { label: 'M', h: 240, title: 'Medium Terminal' },
                { label: 'L', h: 360, title: 'Tall Terminal' },
                { label: 'Max', h: 480, title: 'Maximize Terminal' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => setTerminalHeight(preset.h)}
                  title={preset.title}
                  className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                    Math.abs(terminalHeight - preset.h) < 25
                      ? 'bg-[#6F52E6] text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 font-mono text-xs flex-1 overflow-y-auto">
          {terminalTab === 'terminal' && (
            <>
              {!execResult ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-8 space-y-1.5 text-[#64748B]">
                    <div className="flex items-center gap-2 text-[#6F52E6] font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ready to Execute {langFileMap[language].file}</span>
                    </div>
                    <p className="font-sans text-xs">
                      Write your solution in <strong>Python</strong>, <strong>JavaScript</strong>, or{' '}
                      <strong>TypeScript</strong> and click <strong>Run Code</strong> (or press{' '}
                      <code>Ctrl + Enter</code>). Syntax errors, TypeScript type mismatches, runtime tracebacks, and test assertions appear here live.
                    </p>
                  </div>
                  <div
                    className={`md:col-span-4 p-3 rounded-xl border text-[11px] space-y-1 ${
                      editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                    }`}
                  >
                    <div className="font-bold text-[#6F52E6] font-sans">Active Sandboxes</div>
                    <div>• Python 3.12 (AST + Subprocess)</div>
                    <div>• Node.js ES2022 VM Sandbox</div>
                    <div>• TypeScript 5 Compiler Diagnostics</div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-8 space-y-2">
                    {/* Status Headline */}
                    {execResult.error ? (
                      <div
                        onClick={() => {
                          if (editorRef.current && execResult.error?.line) {
                            editorRef.current.revealLineInCenter(execResult.error.line);
                            editorRef.current.setPosition({ lineNumber: execResult.error.line, column: execResult.error.column || 1 });
                            editorRef.current.focus();
                          }
                        }}
                        title="Click to jump to error line in Monaco"
                        className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-400 space-y-1.5 cursor-pointer hover:bg-rose-500/15 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-sm">
                          <span className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>
                              {execResult.error.type} at Line {execResult.error.line}: {execResult.error.message}
                            </span>
                          </span>
                          <span className="text-[10px] underline shrink-0">Jump to line</span>
                        </div>
                        {execResult.stderr && (
                          <pre className="text-[11px] whitespace-pre-wrap text-rose-300/90 bg-black/30 p-2.5 rounded-lg border border-rose-500/20 overflow-x-auto">
                            {execResult.stderr}
                          </pre>
                        )}
                      </div>
                    ) : execResult.passed ? (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-emerald-400 space-y-1.5">
                        <div className="flex items-center justify-between flex-wrap gap-2 font-bold text-sm">
                          <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>
                              {execResult.mode === 'submit' ? 'Submission Accepted' : 'Accepted'} — {execResult.passed_count}/{execResult.total_count} Test Cases Passed ({execResult.execution_time_ms} ms)
                            </span>
                          </span>
                        </div>
                        <div className="text-[11px] text-emerald-300/90">
                          AST Complexity: {execResult.ast_analysis.estimated_complexity} • Saturn Logic Score:{' '}
                          <strong>{execResult.sls.logic_score}/100</strong> ({execResult.sls.rank_label})
                        </div>
                      </div>
                    ) : execResult.status === 'executed' ? (
                      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/35 text-blue-400 space-y-1">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Executed Cleanly in {execResult.execution_time_ms} ms (No Automated Test Cases for This Item)</span>
                        </div>
                        <p className="text-[11px] font-sans text-blue-300/90">
                          AST Complexity: {execResult.ast_analysis.estimated_complexity} • Inspect Stdout below or write print/console.log checks.
                        </p>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-400 space-y-1">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>
                            {execResult.mode === 'submit' ? 'Submission Rejected — ' : ''}Wrong Answer ({execResult.passed_count}/{execResult.total_count} Test Cases Passed)
                          </span>
                        </div>
                        <p className="text-[11px] font-sans">
                          Inspect the Test Cases tab to compare your actual return values against expected outputs.
                        </p>
                      </div>
                    )}

                    {/* Authorship Verdict Banner */}
                    {execResult.authorship && (
                      <div
                        className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
                          execResult.authorship.verdict === 'COPY_PASTE_DETECTED'
                            ? 'bg-rose-500/10 border-rose-500/35 text-rose-400'
                            : execResult.authorship.verdict === 'VERIFIED_SELF_WRITTEN'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-slate-500/10 border-slate-500/25 text-slate-400'
                        }`}
                      >
                        <span className="font-semibold">{execResult.authorship.summary}</span>
                        <span className="font-mono font-bold shrink-0">
                          Human Flow: {execResult.authorship.human_flow_pct}%
                        </span>
                      </div>
                    )}

                    {/* Console stdout output if user printed anything */}
                    {execResult.stdout && (
                      <div
                        className={`p-2.5 rounded-xl border ${
                          editorTheme === 'dark' ? 'bg-black/40 border-slate-800' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">Stdout</div>
                        <pre className="text-[11px] whitespace-pre-wrap">{execResult.stdout}</pre>
                      </div>
                    )}
                  </div>

                  {/* Right Diagnostics Card */}
                  <div
                    className={`md:col-span-4 p-3 rounded-xl border space-y-1.5 text-[11px] ${
                      editorTheme === 'dark' ? 'bg-slate-900/80 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#6F52E6] font-sans mb-1">&lt;/&gt; Execution Telemetry</div>
                    <div>
                      Runtime: <strong>{execResult.execution_time_ms} ms</strong>
                    </div>
                    <div>
                      Loop Nesting Depth: <strong>{execResult.ast_analysis.max_loop_depth}</strong>
                    </div>
                    <div>
                      Est. Complexity: <strong className="text-[#10B981]">{execResult.ast_analysis.estimated_complexity}</strong>
                    </div>
                    <div>
                      Saturn Logic Score:{' '}
                      <strong className={execResult.sls.logic_score >= 75 ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                        {execResult.sls.logic_score} / 100
                      </strong>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {terminalTab === 'tests' && (
            <div className="space-y-3 font-sans">
              {!execResult || execResult.test_results.length === 0 ? (
                <div className="text-xs text-[#64748B] py-3">
                  {execResult?.error
                    ? `Execution stopped with ${execResult.error.type} at line ${execResult.error.line}. Fix the error in Output & Errors to run test cases.`
                    : 'Click Run Code or Submit to evaluate your solution against the problem test cases.'}
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-700/20 flex-wrap">
                    {execResult.test_results.map((tc, idx) => (
                      <button
                        key={tc.case_num}
                        onClick={() => setSelectedTestCase(idx)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          selectedTestCase === idx
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${tc.passed ? 'bg-[#10B981]' : 'bg-[#EF4444]'}`}
                        />
                        Case {tc.case_num}
                      </button>
                    ))}
                    <span
                      className={`ml-auto text-xs font-mono font-bold ${
                        execResult.passed ? 'text-[#10B981]' : 'text-[#EF4444]'
                      }`}
                    >
                      {execResult.passed_count}/{execResult.total_count} Passed ({execResult.execution_time_ms}ms)
                    </span>
                  </div>

                  {execResult.test_results[selectedTestCase] && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                      <div
                        className={`p-2.5 rounded-xl border ${
                          editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                        }`}
                      >
                        <span className="text-[10px] uppercase font-bold text-[#64748B] block mb-1">Input</span>
                        <span className="break-all">{execResult.test_results[selectedTestCase].input}</span>
                      </div>
                      <div
                        className={`p-2.5 rounded-xl border ${
                          editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                        }`}
                      >
                        <span className="text-[10px] uppercase font-bold text-[#64748B] block mb-1">Your Output</span>
                        <span
                          className={`break-all ${
                            execResult.test_results[selectedTestCase].passed ? 'text-[#10B981]' : 'text-[#EF4444]'
                          }`}
                        >
                          {execResult.test_results[selectedTestCase].actual}
                        </span>
                      </div>
                      <div
                        className={`p-2.5 rounded-xl border ${
                          editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                        }`}
                      >
                        <span className="text-[10px] uppercase font-bold text-[#64748B] block mb-1">Expected</span>
                        <span className="text-[#10B981] break-all">
                          {execResult.test_results[selectedTestCase].expected}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {terminalTab === 'ast' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans">
              <div
                className={`p-3 rounded-xl border ${
                  editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <span className="text-[10px] font-bold uppercase text-[#64748B]">AST Complexity</span>
                <div className="text-base font-bold text-[#10B981] font-mono mt-1">
                  {execResult?.ast_analysis?.estimated_complexity || 'Run code'}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  Max loop nesting depth: {execResult?.ast_analysis?.max_loop_depth ?? 0}
                </p>
              </div>
              <div
                className={`p-3 rounded-xl border ${
                  editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <span className="text-[10px] font-bold uppercase text-[#64748B]">Code Quality & Lookup</span>
                <div className="text-base font-bold text-[#6F52E6] font-mono mt-1">
                  {execResult ? `Score: ${execResult.ast_analysis.quality_score} / 100` : 'Pending Run'}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  {execResult?.ast_analysis?.uses_hash_lookup
                    ? 'Hash/Set O(1) lookup structures detected.'
                    : 'Branch count: ' + (execResult?.ast_analysis?.branch_count ?? 0)}
                </p>
              </div>
              <div
                className={`p-3 rounded-xl border ${
                  editorTheme === 'dark' ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <span className="text-[10px] font-bold uppercase text-[#64748B]">Saturn Logic Score (SLS)</span>
                <div className="text-base font-bold text-[#F59E0B] font-mono mt-1">
                  {execResult ? `${execResult.sls.logic_score} / 100` : 'Pending Run'}
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">
                  {execResult?.ast_analysis?.warnings?.[0] || execResult?.sls?.rank_label || 'Awaiting execution'}
                </p>
              </div>
            </div>
          )}

          {terminalTab === 'logs' && (
            <div className="space-y-1 text-xs font-mono max-h-36 overflow-y-auto">
              {execLogs.map((log, i) => (
                <p
                  key={i}
                  className={
                    log.includes('ERROR')
                      ? 'text-rose-400'
                      : log.includes('PASSED')
                      ? 'text-emerald-400'
                      : 'text-[#64748B]'
                  }
                >
                  {log}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
