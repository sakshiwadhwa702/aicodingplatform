'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Zap,
  ArrowLeft,
  CheckCircle2,
  Terminal,
  Cpu,
  Github,
  KeyRound
} from 'lucide-react';
import { HeaderPlanet } from '../landing/HeaderPlanet';

interface DeveloperLoginPageProps {
  onLoginSuccess: (developerName?: string) => void;
  onBackToOpener: () => void;
}

export function DeveloperLoginPage({
  onLoginSuccess,
  onBackToOpener,
}: DeveloperLoginPageProps) {
  const [email, setEmail] = useState('geeta.wadhwa@saturn.ai');
  const [password, setPassword] = useState('••••••••••••');
  const [developerRole, setDeveloperRole] = useState<'fullstack' | 'dsa' | 'ml'>('fullstack');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess('Geeta Wadhwa');
    }, 700);
  };

  const handleQuickDemoLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess('Geeta Wadhwa');
    }, 450);
  };

  return (
    <div className="relative min-h-screen w-screen overflow-y-auto bg-[#06060B] text-slate-100 flex flex-col justify-between p-4 sm:p-8">
      {/* Dynamic Celestial Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-blue-600/15 via-indigo-600/10 to-transparent blur-[120px] rounded-full" />
        <div className="absolute -bottom-40 -left-20 w-[500px] h-[400px] bg-purple-600/10 blur-[130px] rounded-full" />
        <div className="absolute -bottom-40 -right-20 w-[500px] h-[400px] bg-cyan-600/10 blur-[130px] rounded-full" />
      </div>

      {/* Top Header Bar */}
      <header className="relative z-10 flex items-center justify-between max-w-5xl mx-auto w-full pb-4 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={onBackToOpener}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer px-3 py-1.5 rounded-lg hover:bg-white/[0.05]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to 3D Orbit</span>
        </button>

        <div className="flex items-center gap-2 select-none">
          <HeaderPlanet motionEnabled={true} />
          <span className="font-display text-lg font-semibold tracking-wide text-white">
            saturn.ai
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Auth v2
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Dot.ai Defense Online</span>
        </div>
      </header>

      {/* Main Login Card Center */}
      <main className="relative z-10 my-auto py-8 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-[#0D111E]/90 border border-white/[0.12] rounded-2xl p-7 sm:p-8 shadow-2xl shadow-black/80 backdrop-blur-xl relative overflow-hidden"
        >
          {/* Subtle Top Accent Border */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

          {/* Heading */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-3">
              <Code2 className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Developer Sign In</h1>
            <p className="text-xs text-slate-400 mt-1">
              Access the Next-Gen IDE, Socratic Mentor & Dot.ai Proctor
            </p>
          </div>

          {/* 1-Click Demo Login Banner */}
          <div className="mb-5 p-3 rounded-xl bg-gradient-to-r from-blue-900/30 via-indigo-900/20 to-purple-900/30 border border-blue-500/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-xs font-semibold text-blue-300">
                GW
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white">Geeta Wadhwa</div>
                <div className="text-[10px] text-blue-300/80">Senior Systems & AI Engineer</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-sm cursor-pointer whitespace-nowrap active:scale-95 disabled:opacity-50"
            >
              1-Click Demo
            </button>
          </div>

          {/* Social OAuth Buttons */}
          <div className="grid grid-cols-2 gap-2.5 mb-5">
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition-colors cursor-pointer"
            >
              <Github className="w-4 h-4 text-white" />
              <span>GitHub</span>
            </button>
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Google</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-white/10 w-full" />
            <span className="bg-[#0D111E] px-3 text-[10px] uppercase font-mono tracking-widest text-slate-500 absolute">
              or developer credentials
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Engineering Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="developer@saturn.ai"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black/40 border border-white/15 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-medium text-slate-300">
                  Access Key / Password
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Demo Mode: Use 1-Click Login to proceed instantly.');
                  }}
                  className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black/40 border border-white/15 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Track / Workspace Selector */}
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1.5">
                Target Workspace Track
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 text-[11px]">
                <button
                  type="button"
                  onClick={() => setDeveloperRole('fullstack')}
                  className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                    developerRole === 'fullstack'
                      ? 'bg-blue-600 text-white font-medium shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Full-Stack
                </button>
                <button
                  type="button"
                  onClick={() => setDeveloperRole('dsa')}
                  className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                    developerRole === 'dsa'
                      ? 'bg-blue-600 text-white font-medium shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  DSA Studio
                </button>
                <button
                  type="button"
                  onClick={() => setDeveloperRole('ml')}
                  className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
                    developerRole === 'ml'
                      ? 'bg-blue-600 text-white font-medium shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  AI Defense
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-black/40 border-white/20 text-blue-600 focus:ring-0 w-3.5 h-3.5"
                />
                <span>Remember session</span>
              </label>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                SSL 256-Bit
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-3 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 shadow-lg shadow-blue-500/25 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating Developer...</span>
                </>
              ) : (
                <>
                  <span>Enter Saturn Platform</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="text-center text-[11px] text-slate-500 mt-5">
            Protected by Saturn.ai biometric & continuous telemetry engine.
          </p>
        </motion.div>
      </main>

      {/* Footer Bar */}
      <footer className="relative z-10 max-w-5xl mx-auto w-full pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <div>Saturn.ai Autonomous Engineering Platform © 2026</div>
        <div className="flex items-center gap-4">
          <span className="hover:text-slate-300 transition-colors cursor-pointer">Security Protocol</span>
          <span className="hover:text-slate-300 transition-colors cursor-pointer">API Keys</span>
          <span className="hover:text-slate-300 transition-colors cursor-pointer">Status: 99.99%</span>
        </div>
      </footer>
    </div>
  );
}

