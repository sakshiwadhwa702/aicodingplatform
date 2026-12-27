'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  Terminal,
  Play,
  Send,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Flame,
  LayoutDashboard,
  Settings,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Copy,
  SlidersHorizontal,
  FolderGit2,
  BarChart3,
  Rocket,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Zap,
  Activity,
  FileCode2,
  Check,
  SplitSquareVertical
} from 'lucide-react';

export default function SaturnWorkspace() {
  // Navigation & Layout States
  const [activeNav, setActiveNav] = useState('Workspace');
  const [editorLanguage, setEditorLanguage] = useState<'python' | 'typescript'>('python');
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  
  // Terminal States
  const [terminalTab, setTerminalTab] = useState<'testcases' | 'custom' | 'ast' | 'console'>('testcases');
  const [selectedTestCase, setSelectedTestCase] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [terminalHeight, setTerminalHeight] = useState<'normal' | 'expanded' | 'collapsed'>('normal');
  const [customInput, setCustomInput] = useState('"pwwkew"');
  const [copied, setCopied] = useState(false);

  // Socratic Copilot
  const [socraticStep, setSocraticStep] = useState(0);
  const hints = [
    "Consider tracking the last seen index of each character in a dictionary. How would your window's left boundary jump?",
    "Notice: when a duplicate character is found, your left boundary should jump to `max(left, last_seen[char] + 1)`. Why `max`?",
    "Optimal achieved: This approach scans the string in O(N) time with O(min(N, M)) auxiliary space."
  ];

  const testCases = [
    { id: 1, input: 's = "abcabcbb"', expected: '3', actual: '3', passed: true, time: '1.8ms', memory: '14.2 MB' },
    { id: 2, input: 's = "bbbbb"', expected: '1', actual: '1', passed: true, time: '1.2ms', memory: '13.9 MB' },
    { id: 3, input: 's = "pwwkew"', expected: '3', actual: '3', passed: true, time: '2.1ms', memory: '14.3 MB' }
  ];

  const handleRunCode = () => {
    setIsRunning(true);
    if (terminalHeight === 'collapsed') setTerminalHeight('normal');
    setTimeout(() => setIsRunning(false), 450);
  };

  const handleCopyCode = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] text-slate-800 font-sans antialiased overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      <aside className="w-14 bg-white border-r border-slate-200/90 flex flex-col items-center justify-between py-4 z-40 flex-shrink-0">
        <div className="flex flex-col items-center gap-6">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black shadow-sm text-sm tracking-tighter">S<span className="text-indigo-400">.</span></div>
          <nav className="flex flex-col gap-2">
            {[
              {
              id: 'Dashboard', icon: LayoutDashboard, title: 'Dashboard' },
              { id: 'Workspace', icon: Code2, title: 'Practice Workspace' },
              { id: 'Projects', icon: FolderGit2, title: 'Project Labs' },
              { id: 'Analytics', icon: BarChart3, title: 'Intelligence Analytics' },
              { id: 'Launchpad', icon: Rocket, title: 'Launchpad VC' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return <button key={item.id} title={item.title} onClick={() => setActiveNav(item.id)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isActive ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100/70'}`}><Icon className="w-5 h-5" /></button>;
            })}
          </nav>
        </div>
        <button className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100"><Settings className="w-5 h-5" /></button>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200/90 px-5 flex items-center justify-between flex-shrink-0 z-30">
          <div className="flex items-center gap-3"><span className="font-mono text-xs font-bold text-slate-400">WORKSPACE</span><span className="text-slate-300">/</span><div className="flex items-center gap-2"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70">Medium</span><h1 className="text-xs font-bold text-slate-900 tracking-tight">3. Longest Substring Without Repeating Characters</h1></div></div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-lg"><Activity className="w-3.5 h-3.5 text-indigo-600" /><div className="flex items-baseline gap-1.5"><span className="text-[10px] uppercase font-bold text-slate-400">SLS Score</span><span className="text-xs font-mono font-bold text-slate-900">885</span><span className="text-[10px] text-emerald-600 font-semibold font-mono">▲ Top 6%</span></div></div>
            <button onClick={handleRunCode} disabled={isRunning} className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-sm transition-all active:scale-95 disabled:opacity-70"><Play className={`w-3.5 h-3.5 fill-current ${isRunning ? 'animate-spin' : ''}`} /><span>{isRunning ? 'Evaluating...' : 'Run Code'}</span></button>
            <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-sm shadow-indigo-600/20 transition-all active:scale-95"><Send className="w-3.5 h-3.5" /><span>Submit</span></button>
            <button onClick={() => setRightPanelOpen(!rightPanelOpen)} className={`p-1.5 rounded-lg border transition-all ${rightPanelOpen ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`} title="Toggle Dot.ai Copilot"><Sparkles className="w-4 h-4" /></button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div className="w-[380px] xl:w-[420px] bg-white border-r border-slate-200/90 flex flex-col flex-shrink-0">
            <div className="h-10 px-4 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium bg-slate-50/50"><span className="font-semibold text-slate-900 flex items-center gap-1.5"><FileCode2 className="w-3.5 h-3.5 text-indigo-600" /> Problem Statement</span><span className="text-[11px] font-mono text-slate-400">Time Limit: 2.0s</span></div>
            <div className="flex-1 overflow-y-auto p-5 text-slate-700 text-xs leading-relaxed space-y-4">
              <p>Given a string <code className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-800">s</code>, find the length of the <strong>longest substring</strong> without duplicate characters.</p>
              <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/60 font-mono text-[11px]"><div className="font-bold text-slate-900 font-sans text-xs">Example 1</div><div><strong className="text-slate-500">Input:</strong> s = "abcabcbb"</div><div><strong className="text-slate-500">Output:</strong> 3</div><div className="text-slate-500 font-sans italic text-[11px]">Explanation: The answer is "abc", with the length of 3.</div></div>
              <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl border border-slate-200/60 font-mono text-[11px]"><div className="font-bold text-slate-900 font-sans text-xs">Example 2</div><div><strong className="text-slate-500">Input:</strong> s = "bbbbb"</div><div><strong className="text-slate-500">Output:</strong> 1</div><div className="text-slate-500 font-sans italic text-[11px]">Explanation: The answer is "b", with length of 1.</div></div>
              <div className="pt-2"><h4 className="text-xs font-bold text-slate-900 mb-2">Constraints</h4><ul className="list-disc pl-4 space-y-1 text-slate-600 font-mono text-[11px]"><li>0 &le; s.length &le; 5 &times; 10<sup>4</sup></li><li><code>s</code> consists of English letters, digits, symbols and spaces.</li></ul></div>
              <div className="pt-2"><h4 className="text-xs font-bold text-slate-900 mb-2">Pattern Tags</h4><div className="flex flex-wrap gap-1.5"><span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-semibold border border-indigo-100">Sliding Window</span><span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">Hash Map Lookup</span><span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">Two Pointers</span></div></div>
            </div>
          </div>

          <div className="flex-1 flex flex-col min-w-0 bg-[#0d1117] text-slate-200 overflow-hidden">
            <div className="h-10 px-4 bg-[#161b22] border-b border-slate-800 flex items-center justify-between text-xs text-slate-300"><div className="flex items-center gap-3"><select value={editorLanguage} onChange={(e) => setEditorLanguage(e.target.value as 'python' | 'typescript')} className="bg-[#0d1117] border border-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-md focus:outline-none focus:border-indigo-500 font-mono"><option value="python">Python 3.12</option><option value="typescript">TypeScript 5.4</option></select><span className="text-slate-500">|</span><span className="text-slate-400 font-mono text-[11px]">solution.py</span></div><div className="flex items-center gap-2 text-slate-400"><button onClick={handleCopyCode} className="hover:text-slate-100 p-1 rounded hover:bg-slate-800" title="Copy code">{copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button><button className="hover:text-slate-100 p-1 rounded hover:bg-slate-800" title="Reset default code"><RotateCcw className="w-3.5 h-3.5" /></button></div></div>
            <div className="flex-1 flex overflow-auto font-mono text-[13px] leading-6 bg-[#0d1117] p-3"><div className="select-none text-slate-600 text-right pr-4 pl-1 space-y-0.5 border-r border-slate-800/80">{Array.from({ length: 15 }).map((_, i) => <div key={i} className="leading-6 text-xs">{i + 1}</div>)}</div><div className="flex-1 pl-4 space-y-0.5 overflow-x-auto text-slate-200"><div><span className="text-purple-400">class</span> <span className="text-sky-300">Solution</span>:</div><div className="pl-4"><span className="text-purple-400">def</span> <span className="text-sky-400">lengthOfLongestSubstring</span>(self, s: <span className="text-emerald-400">str</span>) -&gt; <span className="text-emerald-400">int</span>:</div><div className="pl-8 text-slate-500 italic"># Dictionary to store last observed character indices</div><div className="pl-8">last_seen: dict[str, int] = {'{}'}</div><div className="pl-8">left = max_len = <span className="text-amber-400">0</span></div><div className="pl-8">&nbsp;</div><div className="pl-8"><span className="text-purple-400">for</span> right, char <span className="text-purple-400">in</span> <span className="text-sky-400">enumerate</span>(s):</div><div className="pl-12"><span className="text-purple-400">if</span> char <span className="text-purple-400">in</span> last_seen <span className="text-purple-400">and</span> last_seen[char] &gt;= left:</div><div className="pl-16">left = last_seen[char] + <span className="text-amber-400">1</span></div><div className="pl-12"><span className="text-purple-400">else</span>:</div><div className="pl-16">max_len = <span className="text-sky-400">max</span>(max_len, right - left + <span className="text-amber-400">1</span>)</div><div className="pl-12">last_seen[char] = right</div><div className="pl-8">&nbsp;</div><div className="pl-8"><span className="text-purple-400">return</span> max_len</div></div></div>

            <div className={`border-t border-slate-800 bg-[#161b22] flex flex-col transition-all duration-200 ${terminalHeight === 'expanded' ? 'h-[440px]' : terminalHeight === 'collapsed' ? 'h-9' : 'h-[250px]'}`}>
              <div className="h-9 px-4 bg-[#11141a] border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 select-none"><div className="flex items-center gap-1">{(['testcases', 'custom', 'ast', 'console'] as const).map((tab) => <button key={tab} onClick={() => setTerminalTab(tab)} className={`px-3 py-1.5 rounded-t font-medium transition-colors flex items-center gap-1.5 ${terminalTab === tab ? 'bg-[#161b22] text-slate-100 border-t-2 border-indigo-500' : 'hover:text-slate-200'}`}>{tab === 'testcases' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : tab === 'custom' ? <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" /> : tab === 'ast' ? <Zap className="w-3.5 h-3.5 text-amber-400" /> : <Terminal className="w-3.5 h-3.5 text-slate-400" />}{tab === 'testcases' ? 'Test Results' : tab === 'custom' ? 'Custom Testcase' : tab === 'ast' ? 'AST & Complexity' : 'Stdout Log'}</button>)}</div><div className="flex items-center gap-2"><button onClick={() => setTerminalHeight(terminalHeight === 'expanded' ? 'normal' : 'expanded')} className="p-1 hover:text-white" title="Toggle Expand">{terminalHeight === 'expanded' ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}</button><button onClick={() => setTerminalHeight(terminalHeight === 'collapsed' ? 'normal' : 'collapsed')} className="p-1 hover:text-white" title="Collapse / Expand">{terminalHeight === 'collapsed' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5 rotate-90" />}</button></div></div>
              {terminalHeight !== 'collapsed' && <div className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-300 bg-[#0d1117]">
                {terminalTab === 'testcases' && <div className="flex flex-col h-full gap-3"><div className="flex items-center gap-2 pb-1 border-b border-slate-800">{testCases.map((tc, idx) => <button key={tc.id} onClick={() => setSelectedTestCase(idx)} className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${selectedTestCase === idx ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-500 hover:text-slate-300'}`}><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Case {tc.id}</button>)}<span className="ml-auto text-[11px] text-emerald-400 font-mono font-medium">All 3 testcases passed in 5.1ms</span></div><div className="grid grid-cols-2 gap-4">{[['Input', testCases[selectedTestCase].input], ['Output', testCases[selectedTestCase].actual], ['Expected', testCases[selectedTestCase].expected], ['Runtime & Memory', `Latency: ${testCases[selectedTestCase].time}  Memory: ${testCases[selectedTestCase].memory}`]].map(([label, value]) => <div key={label} className="space-y-1"><span className="text-[10px] uppercase font-bold text-slate-500">{label}</span><div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">{value}</div></div>)}</div></div>}
                {terminalTab === 'custom' && <div className="space-y-3"><p className="text-slate-400 text-xs">Enter any raw parameter to test your code with custom runtime inputs:</p><input type="text" value={customInput} onChange={(e) => setCustomInput(e.target.value)} placeholder='e.g. "aabccbb"' className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-indigo-300 font-mono text-xs focus:outline-none focus:border-indigo-500" /><button onClick={handleRunCode} className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">Execute Custom Input</button></div>}
                {terminalTab === 'ast' && <div className="grid grid-cols-3 gap-4">{[['Time Complexity', 'O(N) — Linear', 'Single pass with hash map index jumping.'], ['Space Complexity', 'O(min(N, M))', 'Bounded by the charset alphabet cardinality.'], ['Cyclomatic Quality', 'Score: 96 / 100', 'Zero dead branches or nested loops detected.']].map(([title, score, desc]) => <div key={title} className="p-3 rounded-lg bg-slate-900 border border-slate-800"><div className="text-[10px] uppercase text-slate-500 font-bold mb-1">{title}</div><div className="text-sm font-bold text-emerald-400 font-mono">{score}</div><p className="text-[11px] text-slate-400 mt-1">{desc}</p></div>)}</div>}
                {terminalTab === 'console' && <div className="space-y-1 text-slate-400 text-xs font-mono"><p>[saturn-runtime] Spawning Python 3.12 isolated WASM worker...</p><p>[saturn-runtime] Memory heap baseline: 11.2 MB</p><p className="text-emerald-400">[saturn-runtime] Executed 3 test cases in 5.1ms with exit code 0.</p></div>}
              </div>}
            </div>
          </div>

          <AnimatePresence>{rightPanelOpen && <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 340, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.15 }} className="bg-white border-l border-slate-200/90 flex flex-col flex-shrink-0 overflow-hidden">
            <div className="h-10 px-4 border-b border-slate-100 flex items-center justify-between text-xs bg-slate-50/50"><div className="flex items-center gap-2 font-bold text-slate-900"><Sparkles className="w-3.5 h-3.5 text-indigo-600" /><span>Dot.ai Socratic Mentor</span></div><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /></div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs"><div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-50/60 to-purple-50/40 border border-indigo-100 space-y-2.5"><div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Socratic Guidance (Step {socraticStep + 1}/3)</span></div><p className="text-slate-700 leading-relaxed font-sans text-xs">{hints[socraticStep]}</p><button onClick={() => setSocraticStep((prev) => (prev + 1) % hints.length)} className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5"><HelpCircle className="w-3 h-3" /><span>Next Step Hint</span></button></div>
              <div className="space-y-2 pt-2 border-t border-slate-100"><h4 className="text-xs font-bold text-slate-900">Real-time Telemetry</h4><div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2"><div className="flex justify-between items-center text-[11px]"><span className="text-slate-500">Typing Cadence:</span><strong className="text-slate-800 font-mono">72 WPM</strong></div><div className="flex justify-between items-center text-[11px]"><span className="text-slate-500">Authenticity Score:</span><strong className="text-emerald-600 font-mono">99.1%</strong></div><div className="flex justify-between items-center text-[11px]"><span className="text-slate-500">Orbit Proctor:</span><span className="inline-flex items-center gap-1 text-emerald-600 font-semibold font-mono text-[10px]"><ShieldCheck className="w-3 h-3" /> ACTIVE</span></div></div></div>
              <div className="space-y-2 pt-2 border-t border-slate-100"><h4 className="text-xs font-bold text-slate-900">Skill Competency</h4><div className="space-y-2 text-[11px]"><div><div className="flex justify-between mb-1"><span className="text-slate-600">Sliding Window</span><span className="font-mono font-bold text-indigo-600">92%</span></div><div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-600 rounded-full w-[92%]" /></div></div><div><div className="flex justify-between mb-1"><span className="text-slate-600">String Manipulation</span><span className="font-mono font-bold text-emerald-600">88%</span></div><div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full w-[88%]" /></div></div></div></div>
            </div>
          </motion.div>}</AnimatePresence>
        </div>
      </div>
    </div>
  );
}
