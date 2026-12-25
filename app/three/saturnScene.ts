import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  blueCoreFragmentShader,
  blueCoreVertexShader,
  lightRingFragmentShader,
  lightRingVertexShader,
  particleFragmentShader,
  particleVertexShader,
  ripplePlaneFragmentShader,
  ripplePlaneVertexShader,
} from './saturnShaders';

export interface SaturnSceneState {
  progress: number;
  autoPlay: boolean;
  motionEnabled: boolean;
  ringTiltDeg: number;
}

export interface SaturnSceneController {
  setTargetProgress: (p: number) => void;
  setAutoPlay: (auto: boolean) => void;
  setMotionEnabled: (enabled: boolean) => void;
  setRingTilt: (deg: number) => void;
  replay: () => void;
  resetCamera: () => void;
  dispose: () => void;
}

export interface SaturnSceneCallbacks {
  onProgressUpdate: (progress: number) => void;
  onContextLost: (lost: boolean) => void;
}

// Pre-allocated math helpers outside render loop (zero GC in tick)
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _hitPoint = new THREE.Vector3();
const _interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const _planeNormal = new THREE.Vector3();
const _saturnWorldPos = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Deterministic pseudo-random generator for reproducible particle choreography
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSaturnParticlesGeometry(): THREE.BufferGeometry {
  const rand = mulberry32(20261114);
  const planetCount = 7600;
  const ringCount = 6900;
  const totalCount = planetCount + ringCount;

  const positions = new Float32Array(totalCount * 3);
  const scatterPos = new Float32Array(totalCount * 3);
  const targetPos = new Float32Array(totalCount * 3);
  const colorWarm = new Float32Array(totalCount * 3);
  const colorFinal = new Float32Array(totalCount * 3);
  const isRing = new Float32Array(totalCount);
  const seed = new Float32Array(totalCount * 4);

  const planetRadius = 1.48;

  // Image 3 warm-to-violet gradient stops: amber gold -> rose crimson -> deep indigo violet
  const colGold = new THREE.Color('#F5B041');
  const colAmberLight = new THREE.Color('#FDE68A');
  const colRose = new THREE.Color('#D9468F');
  const colViolet = new THREE.Color('#6366F1');
  const colDeepIndigo = new THREE.Color('#3B2F8F');

  // Image 1 & 5 final Saturn colors: deep cobalt blue core + light icy-silver ring
  const colCobaltDeep = new THREE.Color('#132E88');
  const colCobaltMid = new THREE.Color('#2563EB');
  const colSapphireBright = new THREE.Color('#60A5FA');
  const colIceWhite = new THREE.Color('#F0F9FF');
  const colSkyMist = new THREE.Color('#BAE6FD');
  const colSilverMist = new THREE.Color('#CBD5E1');

  const tmpColor = new THREE.Color();

  // 1. Planet Sphere Particles (Fibonacci + slight shell thickness)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < planetCount; i++) {
    const idx3 = i * 3;
    const idx4 = i * 4;

    // Wide scatter distribution (Image 4)
    const sRadius = 3.2 + Math.pow(rand(), 0.72) * 7.5;
    const sTheta = rand() * Math.PI * 2;
    const sPhi = Math.acos(2 * rand() - 1);
    scatterPos[idx3] = sRadius * Math.sin(sPhi) * Math.cos(sTheta);
    scatterPos[idx3 + 1] = sRadius * Math.cos(sPhi) * 0.78;
    scatterPos[idx3 + 2] = sRadius * Math.sin(sPhi) * Math.sin(sTheta);

    // Fibonacci sphere target with slight oblateness (Saturn is ~10% oblate)
    const yNorm = 1 - (i / (planetCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i + (rand() - 0.5) * 0.08;
    const shellJitter = planetRadius * (0.96 + rand() * 0.08);

    const tx = Math.cos(theta) * radiusAtY * shellJitter;
    const ty = yNorm * shellJitter * 0.92;
    const tz = Math.sin(theta) * radiusAtY * shellJitter;

    targetPos[idx3] = tx;
    targetPos[idx3 + 1] = ty;
    targetPos[idx3 + 2] = tz;

    positions[idx3] = scatterPos[idx3];
    positions[idx3 + 1] = scatterPos[idx3 + 1];
    positions[idx3 + 2] = scatterPos[idx3 + 2];

    // Image 3 warm-gold crown -> crimson-magenta equator -> deep violet lower hemisphere
    const lat = (yNorm + 1) * 0.5; // 0 bottom .. 1 top
    if (lat > 0.6) {
      const t = (lat - 0.6) / 0.4;
      tmpColor.copy(colRose).lerp(colGold, Math.min(1, t * 1.15));
      if (rand() > 0.72) tmpColor.lerp(colAmberLight, 0.45);
    } else if (lat > 0.35) {
      const t = (lat - 0.35) / 0.25;
      tmpColor.copy(colViolet).lerp(colRose, t);
    } else {
      const t = lat / 0.35;
      tmpColor.copy(colDeepIndigo).lerp(colViolet, t);
    }
    colorWarm[idx3] = tmpColor.r;
    colorWarm[idx3 + 1] = tmpColor.g;
    colorWarm[idx3 + 2] = tmpColor.b;

    // Image 1 final cobalt blue sphere gradient (brightest on upper crown)
    const highlightMix = Math.max(0, yNorm * 0.55 - (tx / planetRadius) * 0.25 + 0.35);
    tmpColor.copy(colCobaltDeep).lerp(colCobaltMid, Math.min(1, highlightMix));
    if (highlightMix > 0.72) {
      tmpColor.lerp(colSapphireBright, (highlightMix - 0.72) * 2.4);
    }
    colorFinal[idx3] = tmpColor.r;
    colorFinal[idx3 + 1] = tmpColor.g;
    colorFinal[idx3 + 2] = tmpColor.b;

    isRing[i] = 0.0;
    seed[idx4] = rand();
    seed[idx4 + 1] = rand();
    seed[idx4 + 2] = 0.35 + rand() * 0.65;
    seed[idx4 + 3] = rand();
  }

  // 2. Saturn Ring Particles (C, B, Cassini Gap, A, F bands)
  const innerR = 2.05;
  const outerR = 4.35;
  for (let j = 0; j < ringCount; j++) {
    const i = planetCount + j;
    const idx3 = i * 3;
    const idx4 = i * 4;

    // Wide scatter distribution
    const sRadius = 3.8 + Math.pow(rand(), 0.7) * 8.2;
    const sTheta = rand() * Math.PI * 2;
    const sPhi = Math.acos(2 * rand() - 1);
    scatterPos[idx3] = sRadius * Math.sin(sPhi) * Math.cos(sTheta);
    scatterPos[idx3 + 1] = sRadius * Math.cos(sPhi) * 0.72;
    scatterPos[idx3 + 2] = sRadius * Math.sin(sPhi) * Math.sin(sTheta);

    // Sample radial band avoiding Cassini Division (0.58..0.67 normalized)
    let bandT = rand();
    if (bandT > 0.57 && bandT < 0.66) {
      bandT = rand() > 0.5 ? 0.25 + rand() * 0.30 : 0.68 + rand() * 0.24;
    }
    // Slight clustering into dense B-ring and crisp F-ring filament
    if (rand() > 0.92) {
      bandT = 0.945 + (rand() - 0.5) * 0.018;
    }

    const r = innerR + bandT * (outerR - innerR);
    const angle = rand() * Math.PI * 2;
    const diskThickness = (rand() - 0.5) * 0.065;

    targetPos[idx3] = Math.cos(angle) * r;
    targetPos[idx3 + 1] = diskThickness;
    targetPos[idx3 + 2] = Math.sin(angle) * r;

    positions[idx3] = scatterPos[idx3];
    positions[idx3 + 1] = scatterPos[idx3 + 1];
    positions[idx3 + 2] = scatterPos[idx3 + 2];

    // Stage 2 Image 3 nebula colors across ring
    if (bandT < 0.45) {
      tmpColor.copy(colGold).lerp(colRose, bandT / 0.45);
    } else {
      tmpColor.copy(colRose).lerp(colViolet, (bandT - 0.45) / 0.55);
    }
    colorWarm[idx3] = tmpColor.r;
    colorWarm[idx3 + 1] = tmpColor.g;
    colorWarm[idx3 + 2] = tmpColor.b;

    // Stage 3 Light-colored luminous ring (icy white -> pale sky -> soft silver)
    if (bandT < 0.55) {
      tmpColor.copy(colSkyMist).lerp(colIceWhite, bandT / 0.55);
    } else {
      tmpColor.copy(colIceWhite).lerp(colSilverMist, (bandT - 0.55) / 0.45);
    }
    colorFinal[idx3] = tmpColor.r;
    colorFinal[idx3 + 1] = tmpColor.g;
    colorFinal[idx3 + 2] = tmpColor.b;

    isRing[i] = 1.0;
    seed[idx4] = rand();
    seed[idx4 + 1] = rand();
    seed[idx4 + 2] = 0.25 + rand() * 0.6;
    seed[idx4 + 3] = rand();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScatterPos', new THREE.BufferAttribute(scatterPos, 3));
  geometry.setAttribute('aTargetPos', new THREE.BufferAttribute(targetPos, 3));
  geometry.setAttribute('aColorWarm', new THREE.BufferAttribute(colorWarm, 3));
  geometry.setAttribute('aColorFinal', new THREE.BufferAttribute(colorFinal, 3));
  geometry.setAttribute('aIsRing', new THREE.BufferAttribute(isRing, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));

  return geometry;
}

function buildStarfieldGeometry(): THREE.BufferGeometry {
  const rand = mulberry32(990123);
  const count = 1350;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const c1 = new THREE.Color('#CBD5E1');
  const c2 = new THREE.Color('#93C5FD');
  const c3 = new THREE.Color('#E2E8F0');
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = 24 + rand() * 52;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const pick = rand();
    tmp.copy(pick < 0.5 ? c1 : pick < 0.85 ? c2 : c3);
    const dim = 0.4 + rand() * 0.6;
    colors[i * 3] = tmp.r * dim;
    colors[i * 3 + 1] = tmp.g * dim;
    colors[i * 3 + 2] = tmp.b * dim;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

export function createSaturnScene(
  container: HTMLElement,
  initialState: SaturnSceneState,
  callbacks: SaturnSceneCallbacks,
): SaturnSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#06060b');
  scene.fog = new THREE.FogExp2('#06060b', 0.015);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
  const wideCamPos = new THREE.Vector3(0.0, 2.35, 10.8);
  const closeCamPos = new THREE.Vector3(0.0, 0.95, 4.75);
  const wideTarget = new THREE.Vector3(0.0, -0.25, 0.0);
  const closeTarget = new THREE.Vector3(0.0, -0.35, 0.0);
  camera.position.copy(wideCamPos);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  // Studio environment reflections for glass atmosphere & outer ring trim
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // 3-Point Studio Lighting Rig (warm key + cool fill + cobalt rim)
  const hemiLight = new THREE.HemisphereLight('#93c5fd', '#090b16', 0.75);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff5e6', 1.65);
  keyLight.position.set(-4.5, 6.5, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#38bdf8', 1.45);
  rimLight.position.set(5.5, -2.5, -6.0);
  scene.add(rimLight);

  // Controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 17.5;
  controls.target.copy(wideTarget);
  controls.update();

  // Deep space background starfield
  const starGeo = buildStarfieldGeometry();
  const starMat = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Composite Saturn Group (Tilted at Saturn's axial tilt)
  const saturnGroup = new THREE.Group();
  saturnGroup.position.set(0, -0.35, 0);
  saturnGroup.rotation.z = THREE.MathUtils.degToRad(initialState.ringTiltDeg);
  saturnGroup.rotation.x = THREE.MathUtils.degToRad(14);
  scene.add(saturnGroup);

  // 1. Hero Particle System (14,500 particles)
  const particleGeo = buildSaturnParticlesGeometry();
  const particleMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: initialState.progress },
      uPixelRatio: { value: pixelRatio },
      uMotionScale: { value: initialState.motionEnabled ? 1.0 : 0.0 },
      uMouse3D: { value: new THREE.Vector3(0, 0, 0) },
      uMouseActive: { value: 0.0 },
    },
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particlePoints = new THREE.Points(particleGeo, particleMat);
  particlePoints.frustumCulled = false;
  particlePoints.renderOrder = 4;
  saturnGroup.add(particlePoints);

  // 2. Inner Cobalt Blue Saturn Core (Image 1 glowing blue orb)
  const coreGeo = new THREE.SphereGeometry(1.42, 64, 64);
  const coreMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
    },
    vertexShader: blueCoreVertexShader,
    fragmentShader: blueCoreFragmentShader,
    transparent: true,
    depthWrite: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.scale.set(1, 0.92, 1); // Subtle Saturnian oblateness
  coreMesh.renderOrder = 1;
  saturnGroup.add(coreMesh);

  // 3. Translucent Glass Atmospheric Rim Shell (Image 1 glass orb outer shell)
  const atmoGeo = new THREE.SphereGeometry(1.56, 64, 64);
  const atmoMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#60a5fa'),
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    ior: 1.45,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const atmosphereShell = new THREE.Mesh(atmoGeo, atmoMat);
  atmosphereShell.scale.set(1, 0.92, 1);
  atmosphereShell.renderOrder = 2;
  saturnGroup.add(atmosphereShell);

  // 4. Light-Colored Translucent Saturn Ring (Image 1 + Image 5 light icy ring)
  const ringInner = 2.02;
  const ringOuter = 4.42;
  const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 128, 4);
  const ringMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uInnerRadius: { value: ringInner },
      uOuterRadius: { value: ringOuter },
    },
    vertexShader: lightRingVertexShader,
    fragmentShader: lightRingFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ringDiskMesh = new THREE.Mesh(ringGeo, ringMat);
  ringDiskMesh.rotation.x = -Math.PI / 2;
  ringDiskMesh.renderOrder = 3;
  saturnGroup.add(ringDiskMesh);

  // 5. Crisp Gossamer F-Ring Filament Torus
  const fRingGeo = new THREE.TorusGeometry(4.24, 0.011, 12, 140);
  const fRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e0f2fe'),
    emissive: new THREE.Color('#7dd3fc'),
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.65,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const fRingMesh = new THREE.Mesh(fRingGeo, fRingMat);
  fRingMesh.rotation.x = Math.PI / 2;
  fRingMesh.renderOrder = 3;
  saturnGroup.add(fRingMesh);

  // 6. Concentric Dark Gravitational Ripple Ground (Image 1 base ripples)
  const rippleGeo = new THREE.PlaneGeometry(24, 24, 1, 1);
  const rippleMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
    },
    vertexShader: ripplePlaneVertexShader,
    fragmentShader: ripplePlaneFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ripplePlane = new THREE.Mesh(rippleGeo, rippleMat);
  ripplePlane.rotation.x = -Math.PI / 2;
  ripplePlane.position.set(0, -2.55, 0);
  ripplePlane.renderOrder = 0;
  scene.add(ripplePlane);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Mutable animation state
  let currentProgress = initialState.progress;
  let targetProgress = initialState.progress;
  let autoPlay = initialState.autoPlay;
  let motionEnabled = initialState.motionEnabled;
  let targetTiltRad = THREE.MathUtils.degToRad(initialState.ringTiltDeg);
  let currentTiltRad = targetTiltRad;
  let mouseActive = 0;
  let targetMouseActive = 0;
  let lastReportedProgress = -1;
  let userOverrideCamera = false;
  let resettingCamera = false;
  let disposed = false;
  let frameId = 0;

  // Pointer interaction on Saturn's equatorial plane
  const onPointerMove = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    saturnGroup.getWorldPosition(_saturnWorldPos);
    camera.getWorldDirection(_planeNormal).negate();
    _interactionPlane.setFromNormalAndCoplanarPoint(_planeNormal, _saturnWorldPos);

    _raycaster.setFromCamera(_pointerNdc, camera);
    if (_raycaster.ray.intersectPlane(_interactionPlane, _hitPoint)) {
      particleMat.uniforms.uMouse3D.value.copy(_hitPoint);
      targetMouseActive = 1.0;
    }
  };

  const onPointerLeave = () => {
    targetMouseActive = 0.0;
  };

  const onControlsStart = () => {
    userOverrideCamera = true;
    resettingCamera = false;
  };

  controls.addEventListener('start', onControlsStart);
  renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
  renderer.domElement.addEventListener('pointerleave', onPointerLeave, { passive: true });

  // WebGL context loss/restore handlers
  const handleContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost(true);
  };
  const handleContextRestored = () => {
    callbacks.onContextLost(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

  // Resize observer
  const handleResize = () => {
    if (disposed) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pr);
    particleMat.uniforms.uPixelRatio.value = pr;
  };
  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  // Clock & loop
  const clock = new THREE.Clock();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;

    const rawDelta = clock.getDelta();
    const delta = Math.min(rawDelta, 0.1);
    const elapsed = clock.getElapsedTime();

    // Advance automatic assembly choreography (~8.8 seconds from 0 -> 1)
    if (autoPlay && targetProgress < 1.0) {
      targetProgress = Math.min(1.0, targetProgress + delta / 8.8);
      if (targetProgress >= 1.0) {
        autoPlay = false;
      }
    }

    currentProgress = THREE.MathUtils.damp(currentProgress, targetProgress, 5.0, delta);
    if (Math.abs(currentProgress - targetProgress) < 0.0008) {
      currentProgress = targetProgress;
    }

    // Report progress throttled when changed noticeably
    if (Math.abs(currentProgress - lastReportedProgress) > 0.004) {
      lastReportedProgress = currentProgress;
      callbacks.onProgressUpdate(currentProgress);
    }

    // Smooth axial tilt and mouse influence
    currentTiltRad = THREE.MathUtils.damp(currentTiltRad, targetTiltRad, 6.0, delta);
    saturnGroup.rotation.z = currentTiltRad;

    mouseActive = THREE.MathUtils.damp(mouseActive, targetMouseActive, 7.0, delta);
    particleMat.uniforms.uMouseActive.value = mouseActive;

    // Update shader uniforms
    particleMat.uniforms.uTime.value = elapsed;
    particleMat.uniforms.uProgress.value = currentProgress;
    particleMat.uniforms.uMotionScale.value = motionEnabled ? 1.0 : 0.0;

    // Stage 3 reveal curve (0.64 -> 0.94): Cobalt blue Saturn core + light ring + base ripples
    const stage3Reveal = THREE.MathUtils.smoothstep(currentProgress, 0.64, 0.94);

    coreMat.uniforms.uTime.value = elapsed;
    coreMat.uniforms.uReveal.value = stage3Reveal;

    atmoMat.opacity = stage3Reveal * 0.18;
    ringMat.uniforms.uTime.value = elapsed;
    ringMat.uniforms.uReveal.value = stage3Reveal;
    fRingMat.opacity = stage3Reveal * 0.52;

    rippleMat.uniforms.uTime.value = elapsed;
    rippleMat.uniforms.uReveal.value = stage3Reveal;

    // Continuous 360-degree rotation on Saturn & background starfield
    if (motionEnabled) {
      saturnGroup.rotation.y += delta * 0.38;
      saturnGroup.position.y = -0.35 + Math.sin(elapsed * 0.7) * 0.03 * stage3Reveal;
      starField.rotation.y = elapsed * 0.014;
    }

    // Smooth camera choreography: wide during scatter/merge -> zooms close so Saturn fills viewport
    if (!userOverrideCamera || resettingCamera) {
      const zoomT = THREE.MathUtils.smoothstep(currentProgress, 0.62, 0.96);
      _desiredCamPos.lerpVectors(wideCamPos, closeCamPos, zoomT);
      _desiredTarget.lerpVectors(wideTarget, closeTarget, zoomT);

      const dampSpeed = resettingCamera ? 4.8 : 3.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, dampSpeed, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, dampSpeed, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, dampSpeed, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, dampSpeed, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, dampSpeed, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, dampSpeed, delta);

      if (resettingCamera && camera.position.distanceTo(_desiredCamPos) < 0.03) {
        camera.position.copy(_desiredCamPos);
        controls.target.copy(_desiredTarget);
        resettingCamera = false;
        userOverrideCamera = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setTargetProgress(p: number) {
      targetProgress = THREE.MathUtils.clamp(p, 0, 1);
      autoPlay = false;
      userOverrideCamera = false;
    },
    setAutoPlay(auto: boolean) {
      autoPlay = auto;
    },
    setMotionEnabled(enabled: boolean) {
      motionEnabled = enabled;
    },
    setRingTilt(deg: number) {
      targetTiltRad = THREE.MathUtils.degToRad(deg);
    },
    replay() {
      currentProgress = 0;
      targetProgress = 0;
      autoPlay = true;
      userOverrideCamera = false;
      resettingCamera = false;
      lastReportedProgress = -1;
      callbacks.onProgressUpdate(0);
    },
    resetCamera() {
      userOverrideCamera = false;
      resettingCamera = true;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      particleGeo.dispose();
      particleMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      fRingGeo.dispose();
      fRingMat.dispose();
      rippleGeo.dispose();
      rippleMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
