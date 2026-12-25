'use client';

import { useEffect, useRef } from 'react';

interface HeaderPlanetProps {
  motionEnabled: boolean;
}

/**
 * Small colorful rotating Earth/Saturn sphere matching motionai12_22c0dde6.jpg
 * (cobalt-blue crown, electric violet-magenta continents/bands, cyan-violet tilted ring)
 */
export function HeaderPlanet({ motionEnabled }: HeaderPlanetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 34;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    let angle = 0;
    let frameId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      if (motionEnabled) {
        angle += dt * 1.15;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const r = 9.2;

      // Back half of glowing cyan-violet tilted ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, 14.5, 4.4, 0, Math.PI, Math.PI * 2);
      const backRingGrad = ctx.createLinearGradient(-14, 0, 14, 0);
      backRingGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
      backRingGrad.addColorStop(0.5, 'rgba(167, 139, 250, 0.7)');
      backRingGrad.addColorStop(1, 'rgba(56, 189, 248, 0.55)');
      ctx.strokeStyle = backRingGrad;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Colorful rotating planet sphere (blue -> cyan -> violet -> magenta)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      const sphereGrad = ctx.createRadialGradient(
        cx - 3.2,
        cy - 3.6,
        1.2,
        cx,
        cy,
        r * 1.25,
      );
      sphereGrad.addColorStop(0, '#60A5FA');
      sphereGrad.addColorStop(0.38, '#2563EB');
      sphereGrad.addColorStop(0.72, '#7C3AED');
      sphereGrad.addColorStop(1, '#4C1D95');
      ctx.fillStyle = sphereGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Rotating colorful continent / cloud swirls
      for (let i = 0; i < 4; i++) {
        const lon = angle + i * 1.57;
        const projX = Math.sin(lon) * r * 0.72;
        const vis = Math.cos(lon);
        if (vis > -0.2) {
          const latY = cy + (i % 2 === 0 ? -2.4 : 2.8);
          const blobW = Math.max(1.2, (0.55 + 0.45 * vis) * 5.2);
          const blobH = 3.2;
          const swatch =
            i === 0
              ? 'rgba(56, 189, 248, 0.68)'
              : i === 1
                ? 'rgba(232, 121, 249, 0.62)'
                : i === 2
                  ? 'rgba(52, 211, 153, 0.52)'
                  : 'rgba(192, 132, 252, 0.65)';

          ctx.fillStyle = swatch;
          ctx.beginPath();
          ctx.ellipse(cx + projX, latY, blobW, blobH, 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Specular rim shading
      const rimGrad = ctx.createRadialGradient(cx - 3, cy - 3.5, 1, cx, cy, r);
      rimGrad.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
      rimGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      rimGrad.addColorStop(1, 'rgba(6, 6, 18, 0.55)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      // Front half of glowing cyan-violet tilted ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, 14.5, 4.4, 0, 0, Math.PI);
      const frontRingGrad = ctx.createLinearGradient(-14, 0, 14, 0);
      frontRingGrad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      frontRingGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.95)');
      frontRingGrad.addColorStop(1, 'rgba(192, 132, 252, 0.85)');
      ctx.strokeStyle = frontRingGrad;
      ctx.lineWidth = 1.75;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
      frameId = requestAnimationFrame(draw);
    };

    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, [motionEnabled]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: 34, height: 34 }}
      aria-hidden="true"
      className="shrink-0 block"
    />
  );
}

