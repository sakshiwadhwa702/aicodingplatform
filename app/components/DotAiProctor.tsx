'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  AlertTriangle,
  Camera,
  CameraOff,
  RefreshCw,
  X,
  CheckCircle2,
  ClipboardPaste,
} from 'lucide-react';

export interface EditorTelemetrySnapshot {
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

interface DotAiProctorProps {
  onIntegrityChange?: (score: number) => void;
  onSocraticTrigger?: (reason: string) => void;
  editorTelemetry?: EditorTelemetrySnapshot;
}

export default function DotAiProctor({
  onIntegrityChange,
  onSocraticTrigger,
  editorTelemetry,
}: DotAiProctorProps) {
  const [cameraWanted, setCameraWanted] = useState<boolean>(true);
  const [cameraLive, setCameraLive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [visionMode, setVisionMode] = useState<'initializing' | 'mediapipe' | 'camera-only' | 'telemetry-only'>('initializing');

  const [faceCount, setFaceCount] = useState<number>(0);
  const [pitch, setPitch] = useState<number>(0);
  const [yaw, setYaw] = useState<number>(0);
  const [gazeFocused, setGazeFocused] = useState<boolean>(true);
  const [focusLostSeconds, setFocusLostSeconds] = useState<number>(0);
  const [tabViolations, setTabViolations] = useState<number>(0);
  const [integrityScore, setIntegrityScore] = useState<number>(100);
  const [showSoftWarning, setShowSoftWarning] = useState<boolean>(false);
  const [warningMessage, setWarningMessage] = useState<string>('');
  const [anomalyBanner, setAnomalyBanner] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const eyeCoordsRef = useRef<{ left: { x: number; y: number }; right: { x: number; y: number } } | null>(null);
  const rafRef = useRef<number | null>(null);
  const awayTicksRef = useRef<number>(0);
  const lastPasteCountRef = useRef<number>(0);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync paste alerts directly from Monaco editor telemetry
  useEffect(() => {
    if (!editorTelemetry) return;
    if (editorTelemetry.pasteEvents > lastPasteCountRef.current) {
      lastPasteCountRef.current = editorTelemetry.pasteEvents;
      if (editorTelemetry.pastedChars > 25) {
        setIntegrityScore((prev) => {
          const next = Math.max(45, Number((prev - 8).toFixed(1)));
          onIntegrityChange?.(next);
          return next;
        });
        setAnomalyBanner(
          `COPY_PASTE_DETECTED: ${editorTelemetry.pastedChars} pasted chars in editor (-8% integrity).`
        );
        onSocraticTrigger?.(
          `Copy-paste detected (${editorTelemetry.pastedChars} chars pasted). Ask the student to explain the pasted logic.`
        );
      }
    }
  }, [editorTelemetry, onIntegrityChange, onSocraticTrigger]);

  // 1. Real Webcam + MediaPipe FaceLandmarker Initialization
  const startCameraAndVision = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraLive(false);
      setVisionMode('telemetry-only');
      setCameraError('Browser camera API unavailable.');
      return;
    }

    try {
      setCameraError(null);
      setVisionMode('initializing');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
      });
      streamRef.current = stream;
      setCameraLive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      // Initialize real MediaPipe FaceLandmarker
      try {
        const mp = await import('@mediapipe/tasks-vision');
        const fileset = await mp.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );
        const landmarker = await mp.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 2,
        });
        setVisionMode('mediapipe');

        let lastTime = -1;
        const detectLoop = () => {
          const vid = videoRef.current;
          if (!streamRef.current) return;
          if (vid && vid.readyState >= 2 && vid.currentTime !== lastTime) {
            lastTime = vid.currentTime;
            try {
              const res = landmarker.detectForVideo(vid, performance.now());
              const faces = res?.faceLandmarks || [];
              setFaceCount(faces.length);

              if (faces.length > 1) {
                setGazeFocused(false);
                setShowSoftWarning(true);
                setWarningMessage('Multiple faces detected in webcam frame.');
                setAnomalyBanner('MULTIPLE_FACES_DETECTED in proctoring camera.');
              } else if (faces.length === 0) {
                eyeCoordsRef.current = null;
                setGazeFocused(false);
                awayTicksRef.current += 1;
              } else {
                const lm = faces[0];
                const leftIris = lm[468] || lm[33];
                const rightIris = lm[473] || lm[362];
                const nose = lm[1];
                const leftCheek = lm[234];
                const rightCheek = lm[454];

                if (leftIris && rightIris) {
                  eyeCoordsRef.current = {
                    left: { x: 1.0 - leftIris.x, y: leftIris.y },
                    right: { x: 1.0 - rightIris.x, y: rightIris.y },
                  };
                }

                if (nose && leftCheek && rightCheek) {
                  const yDeg = Math.round((nose.x - (leftCheek.x + rightCheek.x) / 2) * 100);
                  const pDeg = Math.round((nose.y - 0.5) * 80);
                  setYaw(yDeg);
                  setPitch(pDeg);
                  const lookingOk = Math.abs(yDeg) <= 22 && Math.abs(pDeg) <= 18;
                  setGazeFocused(lookingOk);
                  if (!lookingOk) {
                    awayTicksRef.current += 1;
                  } else {
                    awayTicksRef.current = 0;
                    setFocusLostSeconds(0);
                  }
                }
              }

              drawEyeOverlay();
            } catch {
              // ignore transient frame errors
            }
          }
          rafRef.current = requestAnimationFrame(detectLoop);
        };
        rafRef.current = requestAnimationFrame(detectLoop);
      } catch {
        setVisionMode('camera-only');
      }
    } catch (err: any) {
      setCameraLive(false);
      setVisionMode('telemetry-only');
      setCameraError(err?.name === 'NotAllowedError' ? 'Camera permission denied' : 'Camera unavailable');
    }
  };

  const drawEyeOverlay = () => {
    const canvas = canvasRef.current;
    const vid = videoRef.current;
    if (!canvas || !vid) return;
    if (canvas.width !== vid.clientWidth || canvas.height !== vid.clientHeight) {
      canvas.width = vid.clientWidth || 160;
      canvas.height = vid.clientHeight || 100;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const coords = eyeCoordsRef.current;
    if (!coords) return;

    const color = gazeFocused ? '#10B981' : '#EF4444';
    [coords.left, coords.right].forEach((pt) => {
      const x = pt.x * canvas.width;
      const y = pt.y * canvas.height;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraLive(false);
  };

  useEffect(() => {
    if (cameraWanted) {
      startCameraAndVision();
    } else {
      stopCamera();
      setVisionMode('telemetry-only');
    }
    return () => stopCamera();
  }, [cameraWanted]);

  // 2. Focus-lost second counter (real MediaPipe telemetry)
  useEffect(() => {
    const timer = setInterval(() => {
      if (visionMode === 'mediapipe' && !gazeFocused) {
        setFocusLostSeconds((s) => {
          const next = s + 1;
          if (next === 4) {
            setShowSoftWarning(true);
            setWarningMessage('Gaze deflected away from editor for > 4s.');
            setIntegrityScore((prev) => {
              const updated = Math.max(50, Number((prev - 3).toFixed(1)));
              onIntegrityChange?.(updated);
              return updated;
            });
          }
          return next;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [visionMode, gazeFocused, onIntegrityChange]);

  // 3. Tab-Switch / Window Blur Guardian (3-second grace)
  useEffect(() => {
    let tabTimer: NodeJS.Timeout | null = null;
    const onHide = () => {
      if (document.hidden) {
        tabTimer = setTimeout(() => {
          setTabViolations((v) => v + 1);
          setIntegrityScore((prev) => {
            const next = Math.max(50, Number((prev - 4).toFixed(1)));
            onIntegrityChange?.(next);
            return next;
          });
          setAnomalyBanner('TAB_SWITCH_VIOLATION: Left Saturn.ai tab during coding (-4%).');
        }, 3000);
      } else if (tabTimer) {
        clearTimeout(tabTimer);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      if (tabTimer) clearTimeout(tabTimer);
    };
  }, [onIntegrityChange]);

  // 4. 45-second editor idle mentor trigger
  useEffect(() => {
    const resetIdle = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        onSocraticTrigger?.('Idle on editor for 45s — offering Socratic diagnostic prompt.');
      }, 45000);
    };
    window.addEventListener('keydown', resetIdle);
    resetIdle();
    return () => {
      window.removeEventListener('keydown', resetIdle);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [onSocraticTrigger]);

  const isCopyPasted = editorTelemetry?.verdict === 'COPY_PASTE_DETECTED';

  return (
    <div className="luminous-white-card rounded-2xl p-3.5 text-xs space-y-2.5">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,245,249,0.85)]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-[#6F52E6] text-white flex items-center justify-center text-[10px]">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-[#0F172A] text-xs">Orbit Proctor & Telemetry</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              isCopyPasted
                ? 'text-[#BE123C] bg-[#FFF1F2] border-[#FECDD3]'
                : 'text-[#10B981] bg-[#ECFDF5] border-[#A7F3D0]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                isCopyPasted ? 'bg-[#E11D48]' : 'bg-[#10B981]'
              }`}
            />
            {isCopyPasted ? 'PASTE FLAG' : 'LIVE'}
          </span>
          <button
            onClick={() => setCameraWanted((v) => !v)}
            className="p-1 hover:bg-slate-100 rounded text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            title="Toggle Proctor Camera"
          >
            {cameraWanted ? <Camera className="w-3.5 h-3.5" /> : <CameraOff className="w-3.5 h-3.5 text-[#E11D48]" />}
          </button>
        </div>
      </div>

      {/* Anomaly Floating Warning */}
      <AnimatePresence>
        {anomalyBanner && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="p-2 rounded-xl bg-[#FFF1F2] border border-[#FFE4E6] text-[#9F1239] text-[10px] font-medium flex items-center justify-between gap-1.5"
          >
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 text-[#E11D48]" />
              <span>{anomalyBanner}</span>
            </div>
            <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => setAnomalyBanner(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera & Gaze Tracking HUD */}
      <div className="grid grid-cols-12 gap-2.5 items-center">
        <div className="col-span-5 relative h-24 bg-[#0F172A] rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center">
          {cameraWanted && cameraLive ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover transform -scale-x-100"
              />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
              <span
                className={`absolute bottom-1 left-1 text-[8px] font-mono px-1.5 py-0.5 rounded bg-black/75 ${
                  gazeFocused ? 'text-[#A7F3D0]' : 'text-[#FCA5A5]'
                }`}
              >
                {visionMode === 'mediapipe' ? `Face:${faceCount} ${gazeFocused ? 'OK' : 'AWAY'}` : 'Cam Live'}
              </span>
            </>
          ) : (
            <div className="text-center text-slate-400 text-[9px] p-1.5 space-y-1">
              <CameraOff className="w-4 h-4 mx-auto opacity-60" />
              <div className="leading-tight">{cameraError || 'Camera Off'}</div>
              <button
                onClick={() => {
                  setCameraWanted(true);
                  startCameraAndVision();
                }}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white text-[8px] cursor-pointer"
              >
                <RefreshCw className="w-2.5 h-2.5" /> Retry
              </button>
            </div>
          )}
        </div>

        {/* Real Live Telemetry Metrics */}
        <div className="col-span-7 space-y-1 text-[10px] font-mono">
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Integrity:</span>
            <strong
              className={`text-xs ${
                integrityScore >= 90 ? 'text-[#10B981]' : integrityScore >= 75 ? 'text-[#D97706]' : 'text-[#E11D48]'
              }`}
            >
              {integrityScore}%
            </strong>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Head Pose:</span>
            <span className="text-[#334155]">
              {visionMode === 'mediapipe' ? `P:${pitch}° Y:${yaw}°` : 'Telemetry'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Self-Typed:</span>
            <span className="text-[#0F172A] font-bold">{editorTelemetry?.selfTypedChars ?? 0} chars</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Pasted:</span>
            <span className={(editorTelemetry?.pastedChars ?? 0) > 25 ? 'text-[#E11D48] font-bold' : 'text-[#334155]'}>
              {editorTelemetry?.pastedChars ?? 0} chars
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Tab Switches:</span>
            <span className={tabViolations > 0 ? 'text-[#E11D48] font-bold' : 'text-[#10B981]'}>
              {tabViolations}
            </span>
          </div>
        </div>
      </div>

      {/* Live Authorship Verdict Strip (Copy-Paste vs Self-Written) */}
      <div
        className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-mono flex items-center justify-between ${
          isCopyPasted
            ? 'bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]'
            : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#15803D]'
        }`}
      >
        <span className="flex items-center gap-1.5 font-bold">
          {isCopyPasted ? <ClipboardPaste className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
          <span>{isCopyPasted ? 'Copy-Paste Detected' : 'Self-Written Code'}</span>
        </span>
        <span className="font-bold">Flow: {editorTelemetry?.humanFlowPct ?? 100}%</span>
      </div>

      {/* Soft Warning Notice */}
      {showSoftWarning && (
        <div className="p-2 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-[10px] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] flex-shrink-0" />
            <span>{warningMessage}</span>
          </div>
          <button
            onClick={() => setShowSoftWarning(false)}
            className="text-[9px] font-bold underline ml-2 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}
    </div>
  );
}
