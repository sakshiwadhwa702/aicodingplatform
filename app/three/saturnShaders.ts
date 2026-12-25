export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uMotionScale;
  uniform vec3 uMouse3D;
  uniform float uMouseActive;

  attribute vec3 aScatterPos;
  attribute vec3 aTargetPos;
  attribute vec3 aColorWarm;
  attribute vec3 aColorFinal;
  attribute float aIsRing;
  attribute vec4 aSeed; // x: phase, y: speed, z: size, w: layerOffset

  varying vec3 vColor;
  varying float vAlpha;
  varying float vIsRing;
  varying float vSparkle;

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  float easeOutQuint(float t) {
    return 1.0 - pow(1.0 - t, 5.0);
  }

  vec3 rotateY(vec3 p, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
  }

  void main() {
    // Staggered arrival per particle for organic coalescence
    float stagger = aSeed.x * 0.16;
    float mergeRaw = clamp((uProgress - 0.14 - stagger) / 0.52, 0.0, 1.0);
    float mergeT = easeInOutCubic(mergeRaw);

    // Stage 3 blue + light-ring transformation wave (from center outward)
    float radialDist = length(aTargetPos) / 4.8;
    float colorRaw = clamp((uProgress - 0.64 - radialDist * 0.12) / 0.24, 0.0, 1.0);
    float colorT = easeOutQuint(colorRaw);

    // Gentle floating drift in the initial scatter cloud (Image 4)
    float floatT = uTime * (0.28 + aSeed.y * 0.22) * uMotionScale;
    vec3 scatterDrift = vec3(
      sin(floatT + aSeed.x * 6.2831),
      cos(floatT * 0.8 + aSeed.w * 6.2831),
      sin(floatT * 0.6 + aSeed.y * 6.2831)
    ) * (0.35 * (1.0 - mergeT));

    vec3 startPos = aScatterPos + scatterDrift;

    // Continuous Keplerian orbit once assembled
    float radiusXZ = max(length(aTargetPos.xz), 0.35);
    float orbitRate = mix(0.08, 0.42 / pow(radiusXZ, 1.15), aIsRing);
    float orbitAngle = uTime * orbitRate * uMotionScale * (0.35 + 0.65 * mergeT);
    vec3 orbitedTarget = rotateY(aTargetPos, orbitAngle);

    // Spiral swirl trajectory during coalescence
    float spiralAmount = (1.0 - mergeT) * mergeT * (3.6 + aSeed.w * 1.4);
    vec3 blendedPos = mix(startPos, orbitedTarget, mergeT);
    blendedPos = rotateY(blendedPos, spiralAmount);

    // Subtle organic turbulence wave during Nebula Merge stage (Image 3 vibe)
    float nebulaEnergy = sin(mergeT * 3.14159);
    vec3 curlOffset = vec3(
      sin(blendedPos.y * 2.1 + uTime * 1.4 + aSeed.x * 10.0),
      cos(blendedPos.x * 2.1 - uTime * 1.2 + aSeed.y * 10.0),
      sin(blendedPos.z * 2.1 + uTime * 1.1 + aSeed.w * 10.0)
    ) * (0.38 * nebulaEnergy * uMotionScale);
    blendedPos += curlOffset;

    // Interactive pointer repulsion & shimmer
    vec4 localPos = vec4(blendedPos, 1.0);
    vec4 worldPos = modelMatrix * localPos;
    float distToMouse = distance(worldPos.xyz, uMouse3D);
    float mouseInfluence = smoothstep(2.4, 0.0, distToMouse) * uMouseActive;
    if (mouseInfluence > 0.001) {
      vec3 pushDir = normalize(worldPos.xyz - uMouse3D + vec3(0.0001, 0.01, 0.0));
      worldPos.xyz += pushDir * (mouseInfluence * 0.55);
    }

    // Color progression:
    // 0.0 -> 0.22: Pure luminous scatter specks (Image 4)
    // 0.22 -> 0.66: Warm amber-gold / crimson-magenta / deep violet nebula (Image 3)
    // 0.66 -> 1.00: Cobalt blue Saturn + light icy-silver ring (Image 1 & 5)
    vec3 scatterWhite = vec3(0.86, 0.91, 1.0);
    float warmReveal = smoothstep(0.08, 0.36, uProgress);
    vec3 stageColor = mix(scatterWhite, aColorWarm, warmReveal);
    vec3 finalColor = mix(stageColor, aColorFinal, colorT);

    // Add subtle pointer highlight
    finalColor += vec3(0.28, 0.48, 0.85) * mouseInfluence * 0.65;

    vColor = finalColor;
    vIsRing = aIsRing;
    vSparkle = 0.72 + 0.28 * sin(uTime * 2.2 + aSeed.x * 31.4);

    // Fade planet-surface particles slightly once solid blue core emerges so core looks crisp & dimensional
    float surfaceFade = mix(1.0, mix(0.42, 0.92, aIsRing), colorT);
    vAlpha = (0.55 + 0.45 * smoothstep(0.0, 0.2, uProgress)) * surfaceFade;

    vec4 mvPosition = viewMatrix * worldPos;
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(13.0, 22.0, aSeed.z);
    float ringScale = mix(1.0, 0.88, aIsRing * colorT);
    float sizePulse = 1.0 + nebulaEnergy * 0.28 + mouseInfluence * 0.45;
    gl_PointSize = (baseSize * ringScale * sizePulse * uPixelRatio) / max(-mvPosition.z, 1.2);
  }
`;

export const particleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vIsRing;
  varying float vSparkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp luminous core with soft atmospheric halo
    float core = smoothstep(0.5, 0.06, d);
    float hotCenter = smoothstep(0.22, 0.0, d);
    vec3 col = vColor + vec3(0.35, 0.45, 0.65) * hotCenter * 0.55;

    float alpha = pow(core, 1.55) * vAlpha * vSparkle;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const blueCoreVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vNormalView = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const blueCoreFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;

  varying vec3 vNormalWorld;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    if (uReveal <= 0.005) discard;

    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);

    // Key light aligned upper-front-center so the white-light circle sits cleanly on the sphere face
    vec3 L = normalize(vec3(0.0, 0.34, 0.94));
    float NdotL = max(dot(N, L), 0.0);

    // 3D longitudinal + zonal atmospheric currents so continuous rotation is clearly visible
    float lon = atan(vLocalPos.z, vLocalPos.x);
    float lat = vLocalPos.y;
    float swirl = sin(lon * 3.0 + lat * 4.2 + uTime * 0.35) * 0.055
                + cos(lon * 5.0 - lat * 6.0 - uTime * 0.25) * 0.035;
    float bands = sin(lat * 8.5 + swirl * 5.0) * 0.045 + swirl;
    float diff = clamp(pow(NdotL, 1.18) + bands, 0.0, 1.0);

    // Deep obsidian-navy base -> rich cobalt -> electric cyan-blue highlight
    vec3 deepShadow = vec3(0.015, 0.035, 0.14);
    vec3 midCobalt = vec3(0.08, 0.28, 0.78);
    vec3 brightSapphire = vec3(0.24, 0.62, 1.0);
    vec3 whiteLightCore = vec3(0.80, 0.91, 1.0);

    vec3 baseColor = mix(deepShadow, midCobalt, smoothstep(0.0, 0.52, diff));
    baseColor = mix(baseColor, brightSapphire, smoothstep(0.42, 0.84, diff));

    // Luminous white-light circular spotlight on the sphere
    vec3 H = normalize(L + V);
    float HdotN = max(dot(N, H), 0.0);
    float softBloom = pow(HdotN, 8.0);
    float whiteCircle = smoothstep(0.84, 0.975, HdotN);
    baseColor = mix(baseColor, whiteLightCore, clamp(softBloom * 0.38 + whiteCircle * 0.72, 0.0, 0.84));

    // Atmospheric Fresnel rim glow
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 rimColor = vec3(0.36, 0.72, 1.0);
    baseColor += rimColor * fresnel * 0.65;

    gl_FragColor = vec4(baseColor, uReveal);
  }
`;

export const lightRingVertexShader = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const lightRingFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uInnerRadius;
  uniform float uOuterRadius;

  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    if (uReveal <= 0.005) discard;

    float r = length(vLocalPos.xy);
    float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);

    // Soft inner and outer edges
    float edgeFade = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.88, 1.0, t));

    // Authentic Saturn ring structure: C-ring (faint), B-ring (bright), Cassini Division gap, A-ring, F-ring filament
    float cRing = smoothstep(0.02, 0.22, t) * 0.38;
    float bRing = smoothstep(0.20, 0.26, t) * (1.0 - smoothstep(0.56, 0.60, t)) * 0.92;
    float cassiniGap = 1.0 - (smoothstep(0.57, 0.60, t) * (1.0 - smoothstep(0.66, 0.69, t))) * 0.88;
    float aRing = smoothstep(0.67, 0.72, t) * (1.0 - smoothstep(0.88, 0.92, t)) * 0.68;
    float fRing = exp(-pow((t - 0.955) / 0.012, 2.0)) * 0.85;

    // Fine concentric micro-ringlets
    float ringlets = 0.84 + 0.16 * sin(t * 145.0 - uTime * 0.45);
    float density = (cRing + bRing + aRing + fRing) * cassiniGap * ringlets * edgeFade;

    // Subtle azimuthal shimmer
    float angle = atan(vLocalPos.y, vLocalPos.x);
    float shimmer = 0.90 + 0.10 * sin(angle * 3.0 + uTime * 0.6);

    // Light-colored ring palette: icy pearl-white, pale sky cyan, soft silver
    vec3 innerTint = vec3(0.78, 0.90, 1.0);
    vec3 brightIce = vec3(0.92, 0.97, 1.0);
    vec3 outerSilver = vec3(0.70, 0.82, 0.96);

    vec3 ringColor = mix(innerTint, brightIce, smoothstep(0.18, 0.48, t));
    ringColor = mix(ringColor, outerSilver, smoothstep(0.65, 0.96, t));

    // Subtle planetary shadow on the far back side (-Z)
    float backShadow = smoothstep(-1.9, 0.6, vWorldPos.z);
    float shadowMask = mix(0.42, 1.0, backShadow);

    float alpha = clamp(density * shimmer * uReveal * 0.62, 0.0, 0.82);
    gl_FragColor = vec4(ringColor * shadowMask, alpha);
  }
`;

export const ripplePlaneVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ripplePlaneFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;

  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    if (uReveal <= 0.005) discard;

    float d = length(vLocalPos.xy);
    // Concentric gravitational ripples like Image 1
    float wave1 = sin(d * 2.8 - uTime * 1.15);
    float wave2 = sin(d * 5.2 - uTime * 0.85 + 1.2) * 0.4;
    float ripple = smoothstep(0.25, 0.95, (wave1 + wave2) * 0.5 + 0.5);

    // Radial falloff so ripples vanish seamlessly into deep space
    float radialFade = smoothstep(0.9, 2.4, d) * (1.0 - smoothstep(5.5, 11.5, d));

    vec3 rippleCol = vec3(0.16, 0.34, 0.72);
    float alpha = ripple * radialFade * uReveal * 0.14;

    gl_FragColor = vec4(rippleCol, alpha);
  }
`;
