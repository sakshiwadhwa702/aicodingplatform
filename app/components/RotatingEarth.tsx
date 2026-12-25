'use client';

import React, { useEffect, useRef } from 'react';

interface RotatingEarthProps {
  size?: number;
  className?: string;
  speed?: number; // rotation duration in seconds
  showAtmosphere?: boolean;
}

/**
 * Ultra-Vibrant, Luminous 3D Rotating Earth (No Black Shading)
 * Features brilliant azure & tropical cyan oceans, lush emerald continents,
 * polar ice caps, realistic cloud swirl parallax, and glowing cyan ozone halo.
 */
export default function RotatingEarth({
  size = 128,
  className = '',
  speed = 18,
  showAtmosphere = true,
}: RotatingEarthProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let offset = 0;
    let cloudOffset = 0;

    // High DPI scaling for ultra-crisp retina rendering
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const radius = (size / 2) - 8;
    const cx = size / 2;
    const cy = size / 2;

    // Map width scaled for seamless 360° cylindrical wrap
    const mapWidth = radius * 5.2;

    // Rich continent dataset with realistic contours & archipelago details
    const continents = [
      // North America
      { x: 0.10, y: 0.22, w: 0.20, h: 0.22, color: '#10B981', innerColor: '#34D399' },
      { x: 0.16, y: 0.36, w: 0.12, h: 0.16, color: '#059669', innerColor: '#10B981' },
      { x: 0.22, y: 0.44, w: 0.06, h: 0.10, color: '#10B981', innerColor: '#6EE7B7' },
      // South America
      { x: 0.26, y: 0.52, w: 0.13, h: 0.28, color: '#10B981', innerColor: '#34D399' },
      { x: 0.29, y: 0.72, w: 0.08, h: 0.15, color: '#059669', innerColor: '#10B981' },
      // Greenland (Ice/Snow)
      { x: 0.33, y: 0.14, w: 0.09, h: 0.10, color: '#F1F5F9', innerColor: '#FFFFFF' },
      // Europe
      { x: 0.46, y: 0.24, w: 0.12, h: 0.14, color: '#10B981', innerColor: '#34D399' },
      { x: 0.44, y: 0.20, w: 0.05, h: 0.08, color: '#059669', innerColor: '#6EE7B7' },
      // Africa
      { x: 0.48, y: 0.38, w: 0.16, h: 0.26, color: '#059669', innerColor: '#F59E0B' }, // Savanna gold highlight
      { x: 0.51, y: 0.58, w: 0.12, h: 0.22, color: '#10B981', innerColor: '#34D399' },
      // Asia
      { x: 0.60, y: 0.18, w: 0.28, h: 0.28, color: '#10B981', innerColor: '#34D399' },
      { x: 0.68, y: 0.38, w: 0.16, h: 0.16, color: '#059669', innerColor: '#F59E0B' },
      { x: 0.62, y: 0.42, w: 0.10, h: 0.12, color: '#10B981', innerColor: '#34D399' },
      // India Peninsula
      { x: 0.65, y: 0.44, w: 0.07, h: 0.14, color: '#10B981', innerColor: '#34D399' },
      // Australia
      { x: 0.81, y: 0.60, w: 0.14, h: 0.18, color: '#F59E0B', innerColor: '#FCD34D' }, // Golden outback
      // Japan & Archipelago
      { x: 0.85, y: 0.32, w: 0.04, h: 0.12, color: '#10B981', innerColor: '#34D399' },
      { x: 0.76, y: 0.54, w: 0.05, h: 0.08, color: '#10B981', innerColor: '#6EE7B7' },
      // North & South Polar Ice Caps
      { x: 0.00, y: 0.05, w: 0.50, h: 0.07, color: '#FFFFFF', innerColor: '#E0F2FE' },
      { x: 0.50, y: 0.05, w: 0.50, h: 0.07, color: '#FFFFFF', innerColor: '#E0F2FE' },
      { x: 0.00, y: 0.92, w: 0.50, h: 0.08, color: '#FFFFFF', innerColor: '#E0F2FE' },
      { x: 0.50, y: 0.92, w: 0.50, h: 0.08, color: '#FFFFFF', innerColor: '#E0F2FE' },
    ];

    // Swirling multi-density cloud systems
    const clouds = [
      { x: 0.06, y: 0.20, w: 0.24, h: 0.07, op: 0.75 },
      { x: 0.28, y: 0.34, w: 0.30, h: 0.09, op: 0.65 },
      { x: 0.52, y: 0.16, w: 0.32, h: 0.08, op: 0.70 },
      { x: 0.70, y: 0.46, w: 0.26, h: 0.08, op: 0.60 },
      { x: 0.86, y: 0.26, w: 0.22, h: 0.07, op: 0.65 },
      { x: 0.38, y: 0.64, w: 0.28, h: 0.09, op: 0.55 },
      { x: 0.14, y: 0.78, w: 0.22, h: 0.07, op: 0.60 },
      { x: 0.62, y: 0.74, w: 0.26, h: 0.08, op: 0.55 },
    ];

    const render = () => {
      ctx.clearRect(0, 0, size, size);

      // 1. Radiant Outer Atmosphere Halo (Luminous Ozone Glow - Zero Black)
      if (showAtmosphere) {
        const outerHalo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.35);
        outerHalo.addColorStop(0, 'rgba(56, 189, 248, 0.65)');  // Bright cyan bloom
        outerHalo.addColorStop(0.4, 'rgba(14, 165, 233, 0.35)'); // Soft azure aura
        outerHalo.addColorStop(0.75, 'rgba(99, 102, 241, 0.15)'); // Subtle violet edge
        outerHalo.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = outerHalo;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();

      // Clip strictly inside the spherical planet circle
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // 2. Base Ocean: Bright, Radiant Azure & Turquoise Gradient (No Black!)
      const oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      oceanGrad.addColorStop(0, '#38BDF8');   // Sunlit tropical turquoise
      oceanGrad.addColorStop(0.35, '#2563EB'); // Brilliant royal blue
      oceanGrad.addColorStop(0.75, '#1D4ED8'); // Rich deep cobalt
      oceanGrad.addColorStop(1, '#1E40AF');    // Sapphire edge (Warm blue, NOT black!)
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, size, size);

      // 3. Draw Continents with 3D Spherical Curvature & Wrapping
      const drawContinents = (baseOffset: number) => {
        continents.forEach(c => {
          for (let loop = -1; loop <= 1; loop++) {
            const worldX = (c.x * mapWidth + baseOffset + loop * mapWidth) % mapWidth;
            // Map flat X coordinate onto spherical hemisphere perspective
            const normX = (worldX - mapWidth * 0.25) / (mapWidth * 0.5);
            if (normX >= -1.08 && normX <= 1.08) {
              const sphereX = cx + normX * radius * 0.96;
              const sphereY = cy - radius + c.y * (radius * 2);

              // 3D curvature distortion factor
              const curveDist = Math.cos(normX * (Math.PI / 2.35));
              if (curveDist > 0.04) {
                const w = c.w * mapWidth * 0.42 * curveDist;
                const h = c.h * (radius * 1.85);

                ctx.save();
                
                // Continent Base Body
                ctx.fillStyle = c.color;
                ctx.beginPath();
                ctx.ellipse(
                  sphereX,
                  sphereY,
                  Math.max(w / 2, 2),
                  Math.max(h / 2, 2),
                  0,
                  0,
                  Math.PI * 2
                );
                ctx.fill();

                // Inner Mountain Elevation / Savanna Highlight
                ctx.fillStyle = c.innerColor;
                ctx.beginPath();
                ctx.ellipse(
                  sphereX - w * 0.08,
                  sphereY - h * 0.08,
                  Math.max(w * 0.36, 1.5),
                  Math.max(h * 0.36, 1.5),
                  0,
                  0,
                  Math.PI * 2
                );
                ctx.fill();

                ctx.restore();
              }
            }
          }
        });
      };

      drawContinents(offset);

      // 4. Drifting White Cloud Swirls with Parallax
      clouds.forEach(c => {
        for (let loop = -1; loop <= 1; loop++) {
          const worldX = (c.x * mapWidth + cloudOffset + loop * mapWidth) % mapWidth;
          const normX = (worldX - mapWidth * 0.25) / (mapWidth * 0.5);
          if (normX >= -1.08 && normX <= 1.08) {
            const sphereX = cx + normX * radius * 0.96;
            const sphereY = cy - radius + c.y * (radius * 2);
            const curveDist = Math.cos(normX * (Math.PI / 2.35));

            if (curveDist > 0.04) {
              const w = c.w * mapWidth * 0.38 * curveDist;
              const h = c.h * (radius * 1.45);

              ctx.save();
              ctx.fillStyle = `rgba(255, 255, 255, ${c.op})`;
              ctx.beginPath();
              ctx.ellipse(
                sphereX,
                sphereY,
                Math.max(w / 2, 2),
                Math.max(h / 2, 2),
                -0.08,
                0,
                Math.PI * 2
              );
              ctx.fill();

              // Soft cloud puff detail
              ctx.fillStyle = `rgba(255, 255, 255, ${c.op * 0.6})`;
              ctx.beginPath();
              ctx.ellipse(
                sphereX + w * 0.15,
                sphereY - h * 0.1,
                Math.max(w * 0.3, 1.5),
                Math.max(h * 0.3, 1.5),
                0,
                0,
                Math.PI * 2
              );
              ctx.fill();

              ctx.restore();
            }
          }
        }
      });

      // 5. Crystalline Sunlight Specular Gleam (Bright highlight - NO black night shadow!)
      const sunSpecular = ctx.createRadialGradient(
        cx - radius * 0.42,
        cy - radius * 0.42,
        radius * 0.05,
        cx - radius * 0.3,
        cy - radius * 0.3,
        radius * 0.95
      );
      sunSpecular.addColorStop(0, 'rgba(255, 255, 255, 0.48)'); // Pure light gleam
      sunSpecular.addColorStop(0.3, 'rgba(255, 255, 255, 0.15)');
      sunSpecular.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
      sunSpecular.addColorStop(1, 'rgba(30, 64, 175, 0.15)'); // Soft royal blue vignette (Zero black!)
      ctx.fillStyle = sunSpecular;
      ctx.fillRect(0, 0, size, size);

      // 6. Glowing Cyan Atmospheric Rim / Fresnel Edge (Luminous planetary boundary)
      const rimFresnel = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
      rimFresnel.addColorStop(0, 'rgba(56, 189, 248, 0)');
      rimFresnel.addColorStop(0.7, 'rgba(56, 189, 248, 0.45)');
      rimFresnel.addColorStop(0.92, 'rgba(186, 230, 253, 0.85)');
      rimFresnel.addColorStop(1, 'rgba(255, 255, 255, 0.95)'); // Ultra-bright edge ring
      ctx.fillStyle = rimFresnel;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();

      // Smooth, continuous orbital rotation
      offset = (offset + (radius / 15)) % mapWidth;
      cloudOffset = (cloudOffset + (radius / 12)) % mapWidth; // Clouds move slightly faster for realistic 3D parallax

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [size, speed, showAtmosphere]);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="filter drop-shadow-[0_0_28px_rgba(56,189,248,0.65)] drop-shadow-[0_4px_16px_rgba(37,99,235,0.4)]"
      />
    </div>
  );
}
