'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface SaturnParticleBackgroundProps {
  className?: string;
  intensity?: number;
}

/**
 * Celestial Particle Saturn with Sparkling Stardust Rings (Matching Image 3 & User Request)
 * Renders a magnificent luminous particle planet with multicolored stardust rings
 * (gold, magenta, violet, electric blue) over deep cosmic void.
 */
export default function SaturnParticleBackground({
  className = '',
  intensity = 1.0,
}: SaturnParticleBackgroundProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animId: number;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene, Camera & WebGL Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050509, 0.0012);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(0, 40, 260);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Root Group for smooth tilt and rotation
    const saturnGroup = new THREE.Group();
    // Tilt the Saturn system by 24 degrees
    saturnGroup.rotation.z = THREE.MathUtils.degToRad(22);
    saturnGroup.rotation.x = THREE.MathUtils.degToRad(14);
    saturnGroup.position.set(40, -10, 0); // Positioned elegantly behind the dashboard
    scene.add(saturnGroup);

    // Color Palette inspired directly by Image 3 (gold, magenta, violet, cyan dust)
    const colorStardust = [
      new THREE.Color(0xf59e0b), // Radiant Gold / Amber
      new THREE.Color(0xf43f5e), // Rose Magenta
      new THREE.Color(0x8b5cf6), // Royal Violet
      new THREE.Color(0x38bdf8), // Starlight Cyan
      new THREE.Color(0xc084fc), // Lavender Dust
      new THREE.Color(0xffffff), // Diamond White Spark
    ];

    // 2. Generate Planet Sphere Particles (Dense Multicolored Stardust Sphere)
    const sphereParticleCount = 2800;
    const sphereGeo = new THREE.BufferGeometry();
    const spherePositions = new Float32Array(sphereParticleCount * 3);
    const sphereColors = new Float32Array(sphereParticleCount * 3);
    const sphereSizes = new Float32Array(sphereParticleCount);

    const planetRadius = 46;

    for (let i = 0; i < sphereParticleCount; i++) {
      // Golden spiral distribution on sphere surface + volume depth
      const phi = Math.acos(-1 + (2 * i) / sphereParticleCount);
      const theta = Math.sqrt(sphereParticleCount * Math.PI) * phi;
      const r = planetRadius + (Math.random() - 0.5) * 4;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      spherePositions[i * 3] = x;
      spherePositions[i * 3 + 1] = y;
      spherePositions[i * 3 + 2] = z;

      // Color distribution based on latitude / bands (like Image 3's gradient)
      const latNorm = (y + planetRadius) / (planetRadius * 2);
      let col: THREE.Color;
      if (latNorm < 0.25) {
        col = colorStardust[2].clone().lerp(colorStardust[3], Math.random() * 0.5); // Violet to Cyan
      } else if (latNorm < 0.55) {
        col = colorStardust[1].clone().lerp(colorStardust[0], Math.random() * 0.7); // Magenta to Gold
      } else if (latNorm < 0.8) {
        col = colorStardust[0].clone().lerp(colorStardust[4], Math.random() * 0.5); // Gold to Lavender
      } else {
        col = colorStardust[3].clone().lerp(colorStardust[5], Math.random() * 0.6); // Cyan to White
      }

      sphereColors[i * 3] = col.r;
      sphereColors[i * 3 + 1] = col.g;
      sphereColors[i * 3 + 2] = col.b;

      sphereSizes[i] = (Math.random() * 2.8 + 1.2) * (window.devicePixelRatio || 1);
    }

    sphereGeo.setAttribute('position', new THREE.BufferAttribute(spherePositions, 3));
    sphereGeo.setAttribute('color', new THREE.BufferAttribute(sphereColors, 3));
    sphereGeo.setAttribute('size', new THREE.BufferAttribute(sphereSizes, 1));

    // Particle Shader / Material for Planet
    const particleTexture = createCircularParticleTexture();
    const sphereMat = new THREE.PointsMaterial({
      size: 3.2,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const planetPoints = new THREE.Points(sphereGeo, sphereMat);
    saturnGroup.add(planetPoints);

    // Inner Solid Core with Velvet Atmospheric Falloff
    const coreGeo = new THREE.SphereGeometry(planetRadius * 0.94, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x09081a,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    saturnGroup.add(coreMesh);

    // 3. Generate Saturn Rings Particles (Concentric Sparkling Stardust Discs)
    const ringParticleCount = 5200;
    const ringGeo = new THREE.BufferGeometry();
    const ringPositions = new Float32Array(ringParticleCount * 3);
    const ringColors = new Float32Array(ringParticleCount * 3);
    const ringSizes = new Float32Array(ringParticleCount);

    const innerRadius = planetRadius * 1.35; // ~62
    const outerRadius = planetRadius * 2.85; // ~131
    const cassiniInner = planetRadius * 2.05;
    const cassiniOuter = planetRadius * 2.18;

    for (let i = 0; i < ringParticleCount; i++) {
      let r = innerRadius + Math.random() * (outerRadius - innerRadius);

      // Cassini division gap
      if (r > cassiniInner && r < cassiniOuter && Math.random() > 0.12) {
        r = r > (cassiniInner + cassiniOuter) / 2 ? cassiniOuter + Math.random() * 4 : cassiniInner - Math.random() * 4;
      }

      const angle = Math.random() * Math.PI * 2;
      // Slight vertical scattering for volume depth
      const ySpread = (Math.random() - 0.5) * (1.8 + (r / outerRadius) * 2.2);

      ringPositions[i * 3] = r * Math.cos(angle);
      ringPositions[i * 3 + 1] = ySpread;
      ringPositions[i * 3 + 2] = r * Math.sin(angle);

      // Ring colors: luminous gold in inner, vivid rose magenta in middle, violet/cyan on outer rim
      const normR = (r - innerRadius) / (outerRadius - innerRadius);
      let col: THREE.Color;
      if (normR < 0.3) {
        col = colorStardust[0].clone().lerp(colorStardust[5], Math.random() * 0.4); // Gold + White
      } else if (normR < 0.65) {
        col = colorStardust[1].clone().lerp(colorStardust[2], Math.random() * 0.5); // Magenta + Violet
      } else {
        col = colorStardust[3].clone().lerp(colorStardust[4], Math.random() * 0.7); // Cyan + Lavender
      }

      ringColors[i * 3] = col.r;
      ringColors[i * 3 + 1] = col.g;
      ringColors[i * 3 + 2] = col.b;

      ringSizes[i] = (Math.random() * 2.4 + 1.0) * (window.devicePixelRatio || 1);
    }

    ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
    ringGeo.setAttribute('color', new THREE.BufferAttribute(ringColors, 3));
    ringGeo.setAttribute('size', new THREE.BufferAttribute(ringSizes, 1));

    const ringMat = new THREE.PointsMaterial({
      size: 2.8,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const ringPoints = new THREE.Points(ringGeo, ringMat);
    saturnGroup.add(ringPoints);

    // 4. Subtle Distant Cosmic Stars Field
    const starsCount = 600;
    const starsGeo = new THREE.BufferGeometry();
    const starsPositions = new Float32Array(starsCount * 3);
    const starsColors = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount; i++) {
      starsPositions[i * 3] = (Math.random() - 0.5) * 1200;
      starsPositions[i * 3 + 1] = (Math.random() - 0.5) * 800;
      starsPositions[i * 3 + 2] = (Math.random() - 0.5) * 800 - 200;

      const starCol = Math.random() > 0.4 ? colorStardust[3] : colorStardust[0];
      starsColors[i * 3] = starCol.r;
      starsColors[i * 3 + 1] = starCol.g;
      starsColors[i * 3 + 2] = starCol.b;
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starsColors, 3));

    const starsMat = new THREE.PointsMaterial({
      size: 1.6,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const starsPoints = new THREE.Points(starsGeo, starsMat);
    scene.add(starsPoints);

    // 5. Mouse Parallax
    let targetX = 0;
    let targetY = 0;
    const onMouseMove = (e: MouseEvent) => {
      const halfX = window.innerWidth / 2;
      const halfY = window.innerHeight / 2;
      targetX = (e.clientX - halfX) * 0.04;
      targetY = (e.clientY - halfY) * 0.04;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 6. Smooth Animation Loop
    let time = 0;
    const animate = () => {
      time += 0.005;

      // Slow majestic rotation of Saturn body and its rings
      planetPoints.rotation.y += 0.0018;
      ringPoints.rotation.y += 0.0028;

      // Soft breathing float
      saturnGroup.position.y = -10 + Math.sin(time * 1.5) * 3;

      // Gentle mouse parallax damping
      saturnGroup.position.x += (40 + targetX - saturnGroup.position.x) * 0.05;
      saturnGroup.position.y += (-10 - targetY - saturnGroup.position.y) * 0.05;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      sphereGeo.dispose();
      sphereMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      starsGeo.dispose();
      starsMat.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, [intensity]);

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
      style={{ background: '#05050A' }}
    />
  );
}

// Utility: Create soft circular radial glow sprite for particles
function createCircularParticleTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.9)');
    gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.25)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

