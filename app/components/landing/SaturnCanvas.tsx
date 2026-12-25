'use client';

import { useEffect, useRef, useState } from 'react';
import { createSaturnScene, SaturnSceneController } from '../../three/saturnScene';

interface SaturnCanvasProps {
  targetProgress: number | null;
  autoPlay: boolean;
  motionEnabled: boolean;
  ringTiltDeg: number;
  replayTrigger: number;
  resetCameraTrigger: number;
  onProgressChange: (progress: number) => void;
}

export function SaturnCanvas({
  targetProgress,
  autoPlay,
  motionEnabled,
  ringTiltDeg,
  replayTrigger,
  resetCameraTrigger,
  onProgressChange,
}: SaturnCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SaturnSceneController | null>(null);
  const onProgressRef = useRef(onProgressChange);
  const [contextLost, setContextLost] = useState(false);

  onProgressRef.current = onProgressChange;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const controller = createSaturnScene(
      container,
      {
        progress: prefersReduced ? 1.0 : 0.0,
        autoPlay: !prefersReduced,
        motionEnabled: !prefersReduced,
        ringTiltDeg: 24,
      },
      {
        onProgressUpdate: (p) => onProgressRef.current(p),
        onContextLost: (lost) => setContextLost(lost),
      },
    );

    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (targetProgress !== null) {
      controllerRef.current?.setTargetProgress(targetProgress);
    }
  }, [targetProgress]);

  useEffect(() => {
    controllerRef.current?.setAutoPlay(autoPlay);
  }, [autoPlay]);

  useEffect(() => {
    controllerRef.current?.setMotionEnabled(motionEnabled);
  }, [motionEnabled]);

  useEffect(() => {
    controllerRef.current?.setRingTilt(ringTiltDeg);
  }, [ringTiltDeg]);

  useEffect(() => {
    if (replayTrigger > 0) {
      controllerRef.current?.replay();
    }
  }, [replayTrigger]);

  useEffect(() => {
    if (resetCameraTrigger > 0) {
      controllerRef.current?.resetCamera();
    }
  }, [resetCameraTrigger]);

  return (
    <div className="relative w-full h-full bg-[#06060B] overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Saturn particle assembly"
      />
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#06060B] text-center px-6">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-400 via-blue-700 to-slate-950 border border-sky-200/30 mb-6" />
          <p className="font-display text-2xl font-semibold text-white">Saturn.ai</p>
          <p className="text-sm text-slate-400 mt-2 max-w-sm">
            WebGL context paused or suspended. Refresh or click below to restore 3D particles.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-500 transition-colors"
          >
            Reload Scene
          </button>
        </div>
      )}
    </div>
  );
}

