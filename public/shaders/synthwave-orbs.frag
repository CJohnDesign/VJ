precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_bass;
uniform float u_mid;
uniform float u_treble;
uniform float u_volume;
uniform float u_opacity;
uniform float u_speed;
uniform float u_intensity;
uniform float u_colorShift;

// Enhanced distance functions
float sdCircle(vec2 p, float r) {
  return length(p) - r;
}

float smoothCircle(vec2 uv, vec2 center, float radius, float edge) {
  float d = sdCircle(uv - center, radius);
  return 1.0 - smoothstep(-edge, edge, d);
}

// Advanced noise functions
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Audio analysis functions
float detectPeak(float current, float threshold) {
  return smoothstep(threshold - 0.1, threshold + 0.1, current);
}

float detectValley(float current, float threshold) {
  return 1.0 - smoothstep(threshold - 0.1, threshold + 0.1, current);
}

float detectDrop(float volume, float bass) {
  // Detect sudden volume/bass increases (drops)
  float dropIntensity = volume * bass;
  return smoothstep(0.3, 0.8, dropIntensity);
}

float detectSilence(float volume) {
  // Detect when music drops out
  return smoothstep(0.05, 0.01, volume);
}

// Timbral texture analysis
float calculateSpectralCentroid(float bass, float mid, float treble) {
  // Weighted average of frequency content
  return (bass * 0.2 + mid * 0.5 + treble * 0.8) / (bass + mid + treble + 0.001);
}

float calculateSpectralSpread(float bass, float mid, float treble, float centroid) {
  // Measure of frequency distribution width
  float bassWeight = abs(0.2 - centroid);
  float midWeight = abs(0.5 - centroid);
  float trebleWeight = abs(0.8 - centroid);
  return (bass * bassWeight + mid * midWeight + treble * trebleWeight) / (bass + mid + treble + 0.001);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;

  // Enhanced audio feature extraction with volume weighting
  float volumeBoost = 1.0 + u_volume * 2.0; // Volume multiplier
  float smoothVolume = smoothstep(0.0, 0.8, u_volume); // Smooth volume curve

  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  // Volume-weighted peak detection (more sensitive when loud)
  float bassPeak = detectPeak(bassReact, 0.4 - u_volume * 0.2);
  float midPeak = detectPeak(midReact, 0.3 - u_volume * 0.15);
  float treblePeak = detectPeak(trebleReact, 0.25 - u_volume * 0.1);
  float bassValley = detectValley(bassReact, 0.15 + u_volume * 0.1);

  // Enhanced drop and silence detection
  float dropEvent = detectDrop(u_volume, bassReact) * (0.5 + u_volume * 1.5);
  float silenceEvent = detectSilence(u_volume);

  // Volume-responsive timbral analysis
  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float spectralSpread = calculateSpectralSpread(bassReact, midReact, trebleReact, spectralCentroid);

  // Dynamic system state with heavy volume influence
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;
  energyLevel = mix(energyLevel * 0.3, energyLevel, smoothVolume); // Boost with volume
  float timbralComplexity = spectralSpread * (1.0 + u_volume) * 2.0;

  vec3 color = vec3(0.0);

  // ADAPTIVE ORB SYSTEM - heavily volume responsive
  // Orb count responds to volume, energy, and complexity
  float baseOrbsFloat = 1.0 + u_volume * 6.0 + energyLevel * 3.0 + timbralComplexity * 2.0;
  float maxOrbsFloat = baseOrbsFloat > 10.0 ? 10.0 : baseOrbsFloat;

  // Volume-reactive background energy field
  float bgNoise = noise(uv * (6.0 + u_volume * 4.0) + time * (0.3 + u_volume * 0.7)) * (0.2 + u_volume * 0.4);
  float bgIntensity = (1.0 - silenceEvent) * energyLevel * (0.1 + u_volume * 0.5);
  vec3 bgColor = vec3(
    bgNoise * (0.05 + trebleReact * 0.4 + u_volume * 0.2),
    bgNoise * (0.03 + midReact * 0.3 + u_volume * 0.15),
    bgNoise * (0.08 + bassReact * 0.5 + u_volume * 0.25)
  ) * bgIntensity;
  color += bgColor;

  // MAIN ORB SYSTEM
  for (int i = 0; i < 10; i++) {
    float fi = float(i);

    // Calculate orb visibility (0.0 = invisible, 1.0 = fully visible)
    float orbVisibility = fi < maxOrbsFloat ? 1.0 : 0.0;

    float seed = hash(vec2(fi, floor(time * 0.1))); // Evolving randomness

    // FLUID POSITION SYSTEM
    // Flowing base movement with organic drift
    float flowPhase = time * 0.15 + fi * 0.8;
    float baseAngle = fi * 6.28318 / maxOrbsFloat + sin(flowPhase) * 0.3;

    // Smooth orbital drift
    float driftSpeed = 0.08 + u_volume * 0.12;
    float angleOffset = time * driftSpeed + seed * 6.28318;

    // Fluid wave motion
    float waveMotion = sin(time * 0.4 + fi * 1.2) * 0.4 + cos(time * 0.25 + fi * 0.9) * 0.2;

    // Gentle peak influence (less chaotic, more flowing)
    float peakFlow = (bassPeak * 0.3 + midPeak * 0.2 + treblePeak * 0.15) * sin(time * 1.5 + fi);

    float finalAngle = baseAngle + angleOffset + waveMotion + peakFlow;

    // FLUID DISTANCE MODULATION
    // Organic breathing pattern
    float breathPhase1 = sin(time * 0.3 + fi * 0.7) * 0.08;
    float breathPhase2 = cos(time * 0.45 + fi * 1.1) * 0.05;
    float baseDistance = 0.35 + breathPhase1 + breathPhase2;

    // Volume-responsive expansion (smoother)
    float volumeExpansion = smoothstep(0.0, 0.8, u_volume) * 0.2;

    // Flowing drop waves (less jarring)
    float dropWave = dropEvent * sin(time * 2.5 + fi * 0.8) * (0.15 + u_volume * 0.25);

    // Gentle valley contraction
    float valleyFlow = bassValley * (0.1 - u_volume * 0.05) * cos(time * 1.2 + fi);

    // Spectral drift (more fluid)
    float spectralDrift = sin(spectralCentroid * 3.14159 + time * 0.6) * (0.1 + u_volume * 0.1);

    float finalDistance = baseDistance + volumeExpansion + dropWave - valleyFlow + spectralDrift;

    vec2 pos = vec2(cos(finalAngle), sin(finalAngle)) * finalDistance;

    // FLUID SIZE SYSTEM
    // Organic size pulsing
    float sizePulse1 = sin(time * 0.8 + fi * 2.1) * 0.015;
    float sizePulse2 = cos(time * 1.2 + fi * 1.7) * 0.01;
    float baseSize = 0.025 + energyLevel * 0.03 + u_volume * 0.04 + sizePulse1 + sizePulse2;

    // Smooth frequency-specific size modulation
    float freqInfluence = 0.0;
    if (fi < 3.0) {
      freqInfluence = bassReact * (0.04 + u_volume * 0.03) * sin(time * 1.5 + fi);
    } else if (fi < 6.0) {
      freqInfluence = midReact * (0.035 + u_volume * 0.025) * cos(time * 1.8 + fi);
    } else {
      freqInfluence = trebleReact * (0.025 + u_volume * 0.02) * sin(time * 2.2 + fi);
    }

    // Gentle peak growth (less explosive, more flowing)
    float peakGrowth = (bassPeak * 0.04 + midPeak * 0.03 + treblePeak * 0.02);
    peakGrowth *= smoothstep(0.0, 1.0, u_volume) * (1.0 + sin(time * 3.0 + fi) * 0.3);

    float finalSize = baseSize + freqInfluence + peakGrowth;

    // VISUAL RENDERING
    float core = smoothCircle(uv, pos, finalSize, 0.01);

    // FLUID MULTI-LAYER AURA SYSTEM
    float distToOrb = length(uv - pos);

    // Breathing inner aura with organic pulsing
    float innerPulse = sin(time * 1.2 + fi * 1.8) * 0.3 + 1.0;
    float innerFalloff = 3.0 + energyLevel * 2.0 + u_volume * 3.0;
    float innerAura = exp(-distToOrb * innerFalloff) * (0.3 + u_volume * 0.5) * innerPulse;

    // Flowing outer atmosphere
    float outerPulse = cos(time * 0.8 + fi * 1.3) * 0.2 + 1.0;
    float outerFalloff = 1.2 + timbralComplexity * 1.0 + u_volume * 1.5;
    float outerAura = exp(-distToOrb * outerFalloff) * (0.15 + u_volume * 0.3) * outerPulse;

    // Gentle flowing shockwave (less aggressive)
    float shockwave = 0.0;
    if (dropEvent > 0.2) {
      float wavePhase = time * 2.0 + fi * 0.6;
      float waveRadius = dropEvent * (0.4 + u_volume * 0.3) + sin(wavePhase) * 0.1;
      float waveDistance = abs(distToOrb - waveRadius);
      float waveIntensity = dropEvent * (0.4 + u_volume * 0.6);
      shockwave = exp(-waveDistance * 12.0) * waveIntensity * (0.5 + sin(wavePhase) * 0.3);
    }

    // Gentle volume rings (more organic)
    float volumeRing = 0.0;
    if (u_volume > 0.2) {
      float ringPhase = time * (2.5 + u_volume * 1.5) + fi * 0.4;
      float ringRadius = mod(ringPhase, 3.14159) / 3.14159 * 0.6;
      float ringDistance = abs(distToOrb - ringRadius);
      volumeRing = exp(-ringDistance * 20.0) * u_volume * 0.2 * sin(ringPhase);
    }

    // COLOR SYSTEM
    // Base color from spectral analysis
    float colorSeed = fi * 0.618 + spectralCentroid * 2.0 + u_colorShift;
    vec3 baseColor = vec3(
      0.5 + 0.5 * sin(colorSeed),
      0.5 + 0.5 * sin(colorSeed + 2.094),
      0.5 + 0.5 * sin(colorSeed + 4.188)
    );

    // Frequency weighting on color
    vec3 freqColor = vec3(
      trebleReact * 0.8,   // Reds for treble
      midReact * 0.6,      // Greens for mids
      bassReact * 1.0      // Blues for bass
    );

    // Peak color intensification
    vec3 peakColor = vec3(1.0, 0.9, 0.8) * (bassPeak + midPeak + treblePeak) * 0.5;

    // Timbral color shift
    vec3 timbralShift = vec3(
      sin(timbralComplexity * 3.0) * 0.3,
      cos(timbralComplexity * 2.5) * 0.3,
      sin(timbralComplexity * 4.0 + 1.57) * 0.3
    );

    vec3 finalColor = baseColor + freqColor + peakColor + timbralShift;
    finalColor = normalize(finalColor) * length(finalColor);

    // FLUID INTENSITY MODULATION
    // Organic base intensity with gentle waves
    float baseIntensity = 0.3 + energyLevel * 0.5 + u_volume * 0.6;

    // Smooth silence transition
    float silenceFade = smoothstep(0.1, 0.0, silenceEvent);

    // Flowing drop enhancement
    float dropFlow = 1.0 + dropEvent * (0.8 + u_volume * 1.2) * sin(time * 2.0 + fi);

    // Gentle volume breathing
    float volumeBreath = 1.0 + u_volume * (sin(time * 2.5 + fi * 0.7) * 0.25 + cos(time * 1.8 + fi * 1.1) * 0.15);

    // Timbral flow influence
    float timbralFlow = 1.0 + timbralComplexity * sin(time * 1.5 + spectralCentroid * 6.28318) * 0.2;

    float finalIntensity = baseIntensity * silenceFade * dropFlow * volumeBreath * timbralFlow;

    // Combine all elements with volume ring and apply visibility
    float orbContribution = (core * (2.0 + u_volume * 2.0) + innerAura + outerAura + shockwave + volumeRing);
    color += orbContribution * finalColor * finalIntensity * orbVisibility;
  }

  // VOLUME-REACTIVE CENTRAL NEXUS
  if (energyLevel > 0.1 || u_volume > 0.2) {
    float centralSize = 0.02 + dropEvent * 0.2 + energyLevel * 0.06 + u_volume * 0.12;
    float central = smoothCircle(uv, vec2(0.0), centralSize, 0.01);

    // Volume-boosted central glow
    float centralGlow = exp(-length(uv) * (2.0 + energyLevel * 3.0 + u_volume * 8.0)) * (0.5 + u_volume * 1.0);

    // Volume-responsive central color
    vec3 centralColor = mix(
      vec3(0.1, 0.2, 0.8),                    // Cool quiet
      vec3(1.0, 0.7, 0.3),                    // Hot loud
      smoothVolume
    );

    // Enhanced spectral tinting with volume
    centralColor.r += (spectralCentroid + u_volume * 0.3) * 0.6;
    centralColor.g += (spectralSpread + u_volume * 0.2) * 0.4;
    centralColor.b += ((1.0 - spectralCentroid) + u_volume * 0.4) * 0.5;

    // Volume pulsing
    float centralPulse = 1.0 + u_volume * sin(time * 8.0) * 0.6;

    color += (central * (3.0 + u_volume * 3.0) + centralGlow) * centralColor * (energyLevel + u_volume * 0.5) * centralPulse;
  }

  // GLOBAL EFFECTS

  // Silence pulse (heartbeat when quiet)
  if (silenceEvent > 0.3) {
    float pulse = sin(time * 6.0) * 0.5 + 0.5;
    pulse = smoothstep(0.7, 1.0, pulse);
    color += vec3(0.1, 0.05, 0.15) * pulse * silenceEvent;
  }

  // Volume-reactive drop flash
  if (dropEvent > 0.5) {
    float flash = exp(-(time - floor(time * (3.0 + u_volume * 2.0)) / (3.0 + u_volume * 2.0)) * (6.0 + u_volume * 4.0));
    color += vec3(1.0, 0.9, 0.7) * flash * (dropEvent - 0.5) * (1.5 + u_volume * 1.5);
  }

  // Volume strobe effect (high volume only)
  if (u_volume > 0.6) {
    float strobe = step(0.5, fract(time * (10.0 + u_volume * 10.0)));
    color += vec3(0.3, 0.2, 0.4) * strobe * (u_volume - 0.6) * 2.5;
  }

  // Volume-dominated final alpha
  float baseAlpha = u_opacity * (0.2 + energyLevel * 0.3 + u_volume * 0.7);
  float dropAlpha = dropEvent * (0.2 + u_volume * 0.4);
  float silenceAlpha = silenceEvent * 0.3;
  float volumeAlpha = u_volume * 0.4;

  float finalAlpha = baseAlpha + dropAlpha + volumeAlpha - silenceAlpha;
  finalAlpha = clamp(finalAlpha, 0.0, 1.0);

  gl_FragColor = vec4(color, finalAlpha);
}