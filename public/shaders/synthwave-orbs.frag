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

  // Gentle audio feature extraction with reduced volume impact
  float volumeBoost = 1.0 + u_volume * 0.3; // Much reduced volume multiplier
  float smoothVolume = smoothstep(0.0, 0.8, u_volume); // Smooth volume curve

  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  // Volume-weighted peak detection (more sensitive when loud)
  float bassPeak = detectPeak(bassReact, 0.4 - u_volume * 0.2);
  float midPeak = detectPeak(midReact, 0.3 - u_volume * 0.15);
  float treblePeak = detectPeak(trebleReact, 0.25 - u_volume * 0.1);
  float bassValley = detectValley(bassReact, 0.15 + u_volume * 0.1);

  // Gentle drop and silence detection
  float dropEvent = detectDrop(u_volume, bassReact) * (0.5 + u_volume * 0.3);
  float silenceEvent = detectSilence(u_volume);

  // Subtle timbral analysis
  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float spectralSpread = calculateSpectralSpread(bassReact, midReact, trebleReact, spectralCentroid);

  // Dynamic system state with reduced volume influence
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;
  energyLevel = mix(energyLevel * 0.7, energyLevel, smoothVolume); // Gentler boost
  float timbralComplexity = spectralSpread * (1.0 + u_volume * 0.2);

  vec3 color = vec3(0.0);

  // ADAPTIVE ORB SYSTEM - gently volume responsive
  // Orb count responds more subtly to volume, energy, and complexity
  float baseOrbsFloat = 2.0 + u_volume * 2.0 + energyLevel * 1.0 + timbralComplexity * 0.5;
  float maxOrbsFloat = baseOrbsFloat > 8.0 ? 8.0 : baseOrbsFloat;

  // Gentle background energy field
  float bgNoise = noise(uv * (6.0 + u_volume * 1.0) + time * (0.3 + u_volume * 0.2)) * (0.2 + u_volume * 0.1);
  float bgIntensity = (1.0 - silenceEvent) * energyLevel * (0.1 + u_volume * 0.15);
  vec3 bgColor = vec3(
    bgNoise * (0.05 + trebleReact * 0.15 + u_volume * 0.05),
    bgNoise * (0.03 + midReact * 0.12 + u_volume * 0.04),
    bgNoise * (0.08 + bassReact * 0.2 + u_volume * 0.06)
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
    float driftSpeed = 0.08 + u_volume * 0.03;
    float angleOffset = time * driftSpeed + seed * 6.28318;

    // Fluid wave motion
    float waveMotion = sin(time * 0.4 + fi * 1.2) * 0.4 + cos(time * 0.25 + fi * 0.9) * 0.2;

    // Very gentle peak influence
    float peakFlow = (bassPeak * 0.08 + midPeak * 0.06 + treblePeak * 0.04) * sin(time * 1.5 + fi);

    float finalAngle = baseAngle + angleOffset + waveMotion + peakFlow;

    // FLUID DISTANCE MODULATION
    // Organic breathing pattern
    float breathPhase1 = sin(time * 0.3 + fi * 0.7) * 0.08;
    float breathPhase2 = cos(time * 0.45 + fi * 1.1) * 0.05;
    float baseDistance = 0.35 + breathPhase1 + breathPhase2;

    // Gentle volume expansion
    float volumeExpansion = smoothstep(0.0, 0.8, u_volume) * 0.05;

    // Subtle drop waves
    float dropWave = dropEvent * sin(time * 2.5 + fi * 0.8) * (0.05 + u_volume * 0.08);

    // Gentle valley contraction
    float valleyFlow = bassValley * (0.03 - u_volume * 0.01) * cos(time * 1.2 + fi);

    // Subtle spectral drift
    float spectralDrift = sin(spectralCentroid * 3.14159 + time * 0.6) * (0.03 + u_volume * 0.02);

    float finalDistance = baseDistance + volumeExpansion + dropWave - valleyFlow + spectralDrift;

    vec2 pos = vec2(cos(finalAngle), sin(finalAngle)) * finalDistance;

    // FLUID SIZE SYSTEM
    // Organic size pulsing
    float sizePulse1 = sin(time * 0.8 + fi * 2.1) * 0.015;
    float sizePulse2 = cos(time * 1.2 + fi * 1.7) * 0.01;
    float baseSize = 0.025 + energyLevel * 0.01 + u_volume * 0.015 + sizePulse1 + sizePulse2;

    // Subtle frequency-specific size modulation
    float freqInfluence = 0.0;
    if (fi < 3.0) {
      freqInfluence = bassReact * (0.015 + u_volume * 0.008) * sin(time * 1.5 + fi);
    } else if (fi < 6.0) {
      freqInfluence = midReact * (0.012 + u_volume * 0.006) * cos(time * 1.8 + fi);
    } else {
      freqInfluence = trebleReact * (0.008 + u_volume * 0.005) * sin(time * 2.2 + fi);
    }

    // Very gentle peak growth
    float peakGrowth = (bassPeak * 0.015 + midPeak * 0.012 + treblePeak * 0.008);
    peakGrowth *= smoothstep(0.0, 1.0, u_volume) * (1.0 + sin(time * 3.0 + fi) * 0.1);

    float finalSize = baseSize + freqInfluence + peakGrowth;

    // VISUAL RENDERING
    float core = smoothCircle(uv, pos, finalSize, 0.01);

    // FLUID MULTI-LAYER AURA SYSTEM
    float distToOrb = length(uv - pos);

    // Breathing inner aura with gentle pulsing
    float innerPulse = sin(time * 1.2 + fi * 1.8) * 0.15 + 1.0;
    float innerFalloff = 3.0 + energyLevel * 0.5 + u_volume * 0.8;
    float innerAura = exp(-distToOrb * innerFalloff) * (0.15 + u_volume * 0.15) * innerPulse;

    // Subtle outer atmosphere
    float outerPulse = cos(time * 0.8 + fi * 1.3) * 0.1 + 1.0;
    float outerFalloff = 1.2 + timbralComplexity * 0.3 + u_volume * 0.4;
    float outerAura = exp(-distToOrb * outerFalloff) * (0.08 + u_volume * 0.1) * outerPulse;

    // Very subtle shockwave
    float shockwave = 0.0;
    if (dropEvent > 0.4) {
      float wavePhase = time * 2.0 + fi * 0.6;
      float waveRadius = dropEvent * (0.15 + u_volume * 0.1) + sin(wavePhase) * 0.05;
      float waveDistance = abs(distToOrb - waveRadius);
      float waveIntensity = dropEvent * (0.1 + u_volume * 0.15);
      shockwave = exp(-waveDistance * 12.0) * waveIntensity * (0.2 + sin(wavePhase) * 0.1);
    }

    // Subtle volume rings
    float volumeRing = 0.0;
    if (u_volume > 0.4) {
      float ringPhase = time * (2.5 + u_volume * 0.5) + fi * 0.4;
      float ringRadius = mod(ringPhase, 3.14159) / 3.14159 * 0.6;
      float ringDistance = abs(distToOrb - ringRadius);
      volumeRing = exp(-ringDistance * 20.0) * u_volume * 0.08 * sin(ringPhase);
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

    // GENTLE INTENSITY MODULATION
    // Organic base intensity with subtle waves
    float baseIntensity = 0.4 + energyLevel * 0.2 + u_volume * 0.2;

    // Smooth silence transition
    float silenceFade = smoothstep(0.1, 0.0, silenceEvent);

    // Subtle drop enhancement
    float dropFlow = 1.0 + dropEvent * (0.2 + u_volume * 0.3) * sin(time * 2.0 + fi);

    // Gentle volume breathing
    float volumeBreath = 1.0 + u_volume * (sin(time * 2.5 + fi * 0.7) * 0.08 + cos(time * 1.8 + fi * 1.1) * 0.05);

    // Subtle timbral flow influence
    float timbralFlow = 1.0 + timbralComplexity * sin(time * 1.5 + spectralCentroid * 6.28318) * 0.05;

    float finalIntensity = baseIntensity * silenceFade * dropFlow * volumeBreath * timbralFlow;

    // Combine all elements with reduced intensity
    float orbContribution = (core * (1.5 + u_volume * 0.5) + innerAura + outerAura + shockwave + volumeRing);
    color += orbContribution * finalColor * finalIntensity * orbVisibility;
  }

  // GENTLE CENTRAL NEXUS
  if (energyLevel > 0.05 || u_volume > 0.1) {
    float centralSize = 0.02 + dropEvent * 0.05 + energyLevel * 0.02 + u_volume * 0.03;
    float central = smoothCircle(uv, vec2(0.0), centralSize, 0.01);

    // Subtle central glow
    float centralGlow = exp(-length(uv) * (2.0 + energyLevel * 1.0 + u_volume * 2.0)) * (0.3 + u_volume * 0.3);

    // Gentle central color transition
    vec3 centralColor = mix(
      vec3(0.1, 0.2, 0.8),                    // Cool quiet
      vec3(1.0, 0.7, 0.3),                    // Hot loud
      smoothVolume
    );

    // Subtle spectral tinting
    centralColor.r += (spectralCentroid + u_volume * 0.1) * 0.2;
    centralColor.g += (spectralSpread + u_volume * 0.08) * 0.15;
    centralColor.b += ((1.0 - spectralCentroid) + u_volume * 0.12) * 0.18;

    // Gentle pulsing
    float centralPulse = 1.0 + u_volume * sin(time * 8.0) * 0.15;

    color += (central * (1.8 + u_volume * 0.8) + centralGlow) * centralColor * (energyLevel + u_volume * 0.2) * centralPulse;
  }

  // GLOBAL EFFECTS

  // Silence pulse (heartbeat when quiet)
  if (silenceEvent > 0.3) {
    float pulse = sin(time * 6.0) * 0.5 + 0.5;
    pulse = smoothstep(0.7, 1.0, pulse);
    color += vec3(0.1, 0.05, 0.15) * pulse * silenceEvent;
  }

  // Subtle drop flash
  if (dropEvent > 0.6) {
    float flash = exp(-(time - floor(time * (3.0 + u_volume * 0.5)) / (3.0 + u_volume * 0.5)) * (6.0 + u_volume * 1.0));
    color += vec3(1.0, 0.9, 0.7) * flash * (dropEvent - 0.6) * (0.3 + u_volume * 0.4);
  }

  // Gentle strobe effect (very high volume only)
  if (u_volume > 0.8) {
    float strobe = step(0.5, fract(time * (8.0 + u_volume * 3.0)));
    color += vec3(0.15, 0.1, 0.2) * strobe * (u_volume - 0.8) * 1.0;
  }

  // Balanced final alpha
  float baseAlpha = u_opacity * (0.3 + energyLevel * 0.2 + u_volume * 0.2);
  float dropAlpha = dropEvent * (0.1 + u_volume * 0.15);
  float silenceAlpha = silenceEvent * 0.2;
  float volumeAlpha = u_volume * 0.15;

  float finalAlpha = baseAlpha + dropAlpha + volumeAlpha - silenceAlpha;
  finalAlpha = clamp(finalAlpha, 0.0, 0.9);

  gl_FragColor = vec4(color, finalAlpha);
}