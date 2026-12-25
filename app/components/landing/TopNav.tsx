'use client';

import { RotateCcw, ArrowRight, ShieldCheck, LogIn } from 'lucide-react';
import { HeaderPlanet } from './HeaderPlanet';

interface TopNavProps {
  motionEnabled: boolean;
  onReplay: () => void;
  onEnterLogin?: () => void;
  onEnterPlatform?: () => void;
}

export function TopNav({ motionEnabled, onReplay, onEnterLogin, onEnterPlatform }: TopNavProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-white/10 bg-[#06060B]/88 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Small colorful rotating planet + lowercase saturn.ai wordmark */}
        <div
          className="flex items-center gap-2.5 text-sm font-medium tracking-wide text-white whitespace-nowrap shrink-0 cursor-pointer select-none"
        >
          <HeaderPlanet motionEnabled={motionEnabled} />
          <span className="font-display text-[19px] font-semibold tracking-[0.02em] leading-none text-slate-100">
            saturn.ai
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 ml-1">
            v2.4
          </span>
        </div>

        {/* Actions: Replay, Login, and Enter Platform */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={onEnterLogin}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </button>

          <button
            type="button"
            onClick={onEnterPlatform}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-lg shadow-sm shadow-blue-500/20 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Launch Platform</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

