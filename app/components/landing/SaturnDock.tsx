'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, Compass } from 'lucide-react';

interface SaturnDockProps {
  progress: number;
  motionEnabled: boolean;
  onSelectStage: (targetProgress: number) => void;
  onScrub: (value: number) => void;
  onReplay: () => void;
  onToggleMotion: () => void;
  onResetCamera: () => void;
}

export function SaturnDock({
  progress,
  motionEnabled,
  onSelectStage,
  onScrub,
  onReplay,
  onToggleMotion,
  onResetCamera,
}: SaturnDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeStage = progress < 0.22 ? 1 : progress < 0.68 ? 2 : 3;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(760px,94vw)] pointer-events-none">
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-white/10 bg-[#0B0E1A]/95 text-[11px] font-medium text-slate-300 hover:text-white hover:border-white/20 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      <div
        className={`pointer-events-auto w-full rounded-xl border border-white/10 bg-[#0B0E1A]/95 px-3.5 py-2 transition-all duration-200 ease-out ${
          collapsed
            ? 'opacity-0 translate-y-6 pointer-events-none max-h-0 py-0 overflow-hidden border-transparent'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Stage Quick-Jump Segmented Controls */}
          <div
            role="group"
            aria-label="Assembly stages"
            className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.04] border border-white/10"
          >
            <button
              type="button"
              onClick={() => onSelectStage(0.05)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeStage === 1
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              01. Scatter
            </button>
            <button
              type="button"
              onClick={() => onSelectStage(0.48)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeStage === 2
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              02. Merge
            </button>
            <button
              type="button"
              onClick={() => onSelectStage(1.0)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeStage === 3
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              03. Saturn
            </button>
          </div>

          {/* Timeline Scrub */}
          <div className="flex items-center gap-2.5 flex-1 min-w-[140px] max-w-[220px]">
            <label htmlFor="saturn-timeline" className="sr-only">
              Assembly progress
            </label>
            <input
              id="saturn-timeline"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(progress * 100)}
              onChange={(e) => onScrub(Number(e.target.value) / 100)}
              className="saturn-slider w-full"
            />
            <span className="font-mono text-xs text-slate-300 tabular-nums w-9 text-right shrink-0">
              {Math.round(progress * 100)}%
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={onToggleMotion}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {motionEnabled ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Motion</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onResetCamera}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

