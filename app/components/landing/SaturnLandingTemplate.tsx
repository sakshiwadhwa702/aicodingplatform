'use client';

import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogIn, ArrowRight, Sparkles, Terminal, Code2, Compass } from 'lucide-react';
import { TopNav } from './TopNav';
import { SaturnCanvas } from './SaturnCanvas';
import { SaturnDock } from './SaturnDock';

const TITLE_LETTERS = 'saturn.ai'.split('');

interface SaturnLandingTemplateProps {
  onEnterLogin: () => void;
  onEnterPlatform: () => void;
}

export function SaturnLandingTemplate({
  onEnterLogin,
  onEnterPlatform,
}: SaturnLandingTemplateProps) {
  const [progress, setProgress] = useState(0);
  const [targetProgress, setTargetProgress] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);

  const handleProgressChange = useCallback((p: number) => {
    setProgress(p);
  }, []);

  const handleSelectStage = (target: number) => {
    setAutoPlay(false);
    setTargetProgress(target);
  };

  const handleScrub = (value: number) => {
    setAutoPlay(false);
    setTargetProgress(value);
  };

  const handleReplay = () => {
    setTargetProgress(null);
    setAutoPlay(true);
    setReplayTrigger((n) => n + 1);
  };

  const handleToggleMotion = () => {
    setMotionEnabled((prev) => !prev);
  };

  const handleResetCamera = () => {
    setResetCameraTrigger((n) => n + 1);
  };

  // Reveal lowercase saturn.ai right in the center once Saturn zooms close
  const showTitle = progress >= 0.82;

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#06060B] text-slate-100 relative select-none">
      {/* Top Header Navigation */}
      <TopNav
        motionEnabled={motionEnabled}
        onReplay={handleReplay}
        onEnterLogin={onEnterLogin}
        onEnterPlatform={onEnterPlatform}
      />

      <main id="saturn-opener" className="relative h-full w-full overflow-hidden">
        {/* Three.js WebGL Particle Assembly Canvas */}
        <SaturnCanvas
          targetProgress={targetProgress}
          autoPlay={autoPlay}
          motionEnabled={motionEnabled}
          ringTiltDeg={24}
          replayTrigger={replayTrigger}
          resetCameraTrigger={resetCameraTrigger}
          onProgressChange={handleProgressChange}
        />

        {/* Centered saturn.ai wordmark + Call to Actions */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 -translate-y-4">
          <AnimatePresence>
            {showTitle && (
              <motion.div
                key={`title-wrap-${replayTrigger}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center justify-center"
              >
                {/* Soft emitting white light halo in between saturn.ai */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute -inset-x-20 -inset-y-12 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.40)_0%,rgba(224,242,254,0.18)_40%,transparent_75%)]"
                />

                {/* Animated typography */}
                <motion.h1
                  aria-label="saturn.ai"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.9,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative font-display text-5xl sm:text-6xl md:text-[4.5rem] font-semibold tracking-[0.02em] leading-none select-none flex items-center [filter:drop-shadow(0_0_16px_rgba(255,255,255,0.55))_drop-shadow(0_2px_10px_rgba(0,0,0,0.9))]"
                >
                  {TITLE_LETTERS.map((char, index) => {
                    const spreadX = (index - (TITLE_LETTERS.length - 1) / 2) * 14;
                    return (
                      <motion.span
                        key={`${index}-${char}`}
                        initial={{
                          opacity: 0,
                          x: spreadX,
                          filter: 'blur(10px)',
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          filter: 'blur(0px)',
                        }}
                        transition={{
                          duration: 0.85,
                          delay: index * 0.05,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="inline-block saturn-wordmark-shade pb-1"
                      >
                        {char}
                      </motion.span>
                    );
                  })}
                </motion.h1>

                {/* Tagline */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.7 }}
                  className="text-xs sm:text-sm font-light tracking-widest uppercase text-slate-300/80 mt-2 text-center"
                >
                  Autonomous Engineering & Intelligent Proctoring Studio
                </motion.p>

                {/* Direct Action Buttons to Login or Platform */}
                <motion.div
                  initial={{ opacity: 0, y: 18, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.65, duration: 0.7 }}
                  className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    onClick={onEnterLogin}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-medium text-slate-100 bg-white/10 hover:bg-white/20 border border-white/20 shadow-lg shadow-black/40 backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-95"
                  >
                    <LogIn className="w-3.5 h-3.5 text-blue-400" />
                    <span>Developer Sign In</span>
                  </button>

                  <button
                    type="button"
                    onClick={onEnterPlatform}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 shadow-xl shadow-blue-500/25 transition-all duration-200 cursor-pointer active:scale-95 border border-blue-400/30"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Launch AI Studio</span>
                    <ArrowRight className="w-3.5 h-3.5 text-white/80" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Collapsible Single-Row Bottom Control Dock */}
        <SaturnDock
          progress={progress}
          motionEnabled={motionEnabled}
          onSelectStage={handleSelectStage}
          onScrub={handleScrub}
          onReplay={handleReplay}
          onToggleMotion={handleToggleMotion}
          onResetCamera={handleResetCamera}
        />
      </main>
    </div>
  );
}

