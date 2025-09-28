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

// Advanced audio analysis functions (from synthwave-orbs)
float detectPeak(float current, float threshold) {
  return smoothstep(threshold - 0.1, threshold + 0.1, current);
}

float detectValley(float current, float threshold) {
  return 1.0 - smoothstep(threshold - 0.1, threshold + 0.1, current);
}

float detectDrop(float volume, float bass) {
  float dropIntensity = volume * bass;
  return smoothstep(0.3, 0.8, dropIntensity);
}

float detectSilence(float volume) {
  return smoothstep(0.05, 0.01, volume);
}

// Improved noise function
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

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;

  // Enhanced audio feature extraction with volume weighting
  float volumeBoost = 1.0 + u_volume * 2.0;
  float smoothVolume = smoothstep(0.0, 0.8, u_volume);

  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  // Audio event detection
  float bassPeak = detectPeak(bassReact, 0.4 - u_volume * 0.2);
  float midPeak = detectPeak(midReact, 0.3 - u_volume * 0.15);
  float dropEvent = detectDrop(u_volume, bassReact) * (0.5 + u_volume * 1.5);
  float silenceEvent = detectSilence(u_volume);

  // Dynamic system state
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;
  energyLevel = mix(energyLevel * 0.3, energyLevel, smoothVolume);

  // Fluid coordinate distortion
  vec2 fluidUV = uv;
  float distortionAmount = (energyLevel + u_volume) * 0.1;
  fluidUV += vec2(
    sin(time * 0.8 + uv.y * 3.0) * distortionAmount,
    cos(time * 0.6 + uv.x * 2.5) * distortionAmount
  );

  float dist = length(fluidUV);
  vec3 finalColor = vec3(0.0);

  // FLUID CONCENTRIC RING SYSTEM
  // Dynamic ring count based on energy and volume
  float maxRingsFloat = 6.0 + u_volume * 4.0 + energyLevel * 2.0;
  maxRingsFloat = maxRingsFloat > 10.0 ? 10.0 : maxRingsFloat;

  for (int i = 0; i < 10; i++) {
    float fi = float(i);

    // Ring visibility (like synthwave-orbs technique)
    float ringVisibility = fi < maxRingsFloat ? 1.0 : 0.0;

    // FLUID RING POSITIONING
    // Organic radius with breathing
    float baseRadius = fi * 0.12 + sin(time * 0.4 + fi * 0.8) * 0.03;

    // Volume-responsive expansion
    float volumeExpansion = u_volume * (0.05 + fi * 0.02);

    // Bass-driven pulsing
    float bassPulse = bassReact * sin(time * 2.0 + fi * 1.5) * 0.08;

    // Peak-driven expansion bursts
    float peakBurst = (bassPeak * 0.06 + midPeak * 0.04) * sin(time * 3.0 + fi);

    float ringRadius = baseRadius + volumeExpansion + bassPulse + peakBurst;

    // FLUID RING ANIMATION
    // Multi-layered wave propagation
    float waveSpeed1 = time * (0.8 + fi * 0.15 + u_volume * 0.5);
    float waveSpeed2 = time * (1.2 - fi * 0.1 + energyLevel * 0.3);

    // Organic wave patterns
    float wave1 = sin(dist * (12.0 + fi * 2.0) - waveSpeed1) * 0.5 + 0.5;
    float wave2 = cos(dist * (8.0 + fi * 1.5) - waveSpeed2 * 0.7) * 0.3 + 0.7;

    // Combined wave with breathing
    float combinedWave = wave1 * wave2 * (0.8 + sin(time * 1.5 + fi) * 0.2);

    // RING FALLOFF (distance-based intensity)
    float distanceFromRing = abs(dist - ringRadius);
    float ringSharpness = 6.0 + energyLevel * 4.0 + u_volume * 6.0;
    float ringFalloff = exp(-distanceFromRing * ringSharpness);

    // Drop event ring expansion
    float dropRing = 0.0;
    if (dropEvent > 0.3) {
      float dropRadius = dropEvent * (0.3 + u_volume * 0.4) + sin(time * 4.0 + fi) * 0.05;
      float dropDistance = abs(dist - dropRadius);
      dropRing = exp(-dropDistance * 15.0) * dropEvent * 0.8;
    }

    float ring = (combinedWave * ringFalloff + dropRing) * ringVisibility;

    // FLUID COLOR SYSTEM
    // Base color with spectral influence
    float colorPhase = fi * 0.5 + time * 0.2 + u_colorShift;
    vec3 baseColor = vec3(
      0.5 + 0.5 * sin(colorPhase),
      0.5 + 0.5 * sin(colorPhase + 2.094),
      0.5 + 0.5 * sin(colorPhase + 4.188)
    );

    // Frequency-based color enhancement
    vec3 freqColor = vec3(
      trebleReact * 0.6,   // Reds for treble
      midReact * 0.5,      // Greens for mids
      bassReact * 0.8      // Blues for bass
    );

    // Ring position influence on color
    vec3 radiusColor = vec3(
      sin(ringRadius * 8.0 + time) * 0.3,
      cos(ringRadius * 6.0 + time * 1.2) * 0.3,
      sin(ringRadius * 10.0 + time * 0.8) * 0.3
    );

    vec3 ringColor = baseColor + freqColor + radiusColor;
    ringColor = normalize(ringColor) * length(ringColor);

    // FLUID INTENSITY MODULATION
    float baseIntensity = 0.2 + energyLevel * 0.5 + u_volume * 0.6;

    // Ring-specific intensity (inner rings brighter)
    float ringIntensity = (1.0 - fi * 0.08) * baseIntensity;

    // Silence fade
    float silenceFade = 1.0 - silenceEvent * 0.8;

    // Volume breathing
    float volumeBreath = 1.0 + u_volume * sin(time * 2.0 + fi * 0.6) * 0.3;

    float finalRingIntensity = ringIntensity * silenceFade * volumeBreath;

    finalColor += ring * ringColor * finalRingIntensity;
  }

  // FLUID CENTRAL NEXUS
  // Volume-responsive central core
  float centralFalloff = 3.0 + energyLevel * 2.0 + u_volume * 4.0;
  float centralPulse = exp(-dist * centralFalloff);

  // Multi-frequency central pulsing
  float centralPulse1 = (0.4 + bassReact * 0.6) * sin(time * 2.5) * 0.5 + 0.5;
  float centralPulse2 = (0.3 + midReact * 0.4) * cos(time * 3.2) * 0.3 + 0.7;

  centralPulse *= centralPulse1 * centralPulse2;

  // Dynamic central color
  vec3 centralColor = mix(
    vec3(0.8, 0.3, 0.9),  // Purple base
    vec3(1.0, 0.7, 0.4),  // Warm when loud
    smoothVolume
  );

  // Add frequency coloring to center
  centralColor.r += trebleReact * 0.4;
  centralColor.g += midReact * 0.3;
  centralColor.b += bassReact * 0.5;

  finalColor += centralPulse * centralColor * (0.6 + u_volume * 0.8);

  // FLUID RIPPLE SYSTEM
  // Multiple ripple layers with different frequencies
  float ripple1 = sin(dist * 18.0 - time * (2.5 + u_volume * 1.5)) * exp(-dist * 1.8);
  float ripple2 = cos(dist * 24.0 - time * (3.2 + energyLevel * 2.0)) * exp(-dist * 2.2);
  float ripple3 = sin(dist * 32.0 - time * (4.0 + bassReact * 3.0)) * exp(-dist * 2.8);

  // Combine ripples with audio reactivity
  float combinedRipple = (ripple1 * bassReact * 0.4 +
                         ripple2 * midReact * 0.3 +
                         ripple3 * trebleReact * 0.2);

  vec3 rippleColor = vec3(
    1.0 * trebleReact + 0.3,
    0.8 * midReact + 0.5,
    0.6 * bassReact + 0.7
  );

  finalColor += combinedRipple * rippleColor * (0.2 + u_volume * 0.4);

  // GLOBAL EFFECTS
  // Volume-reactive flash (smoother)
  if (u_volume > 0.3) {
    float flash = smoothstep(0.3, 0.8, u_volume) * (u_volume - 0.3) * 0.6;
    finalColor += vec3(flash * 0.8, flash * 0.6, flash * 0.4);
  }

  // Drop event global flash
  if (dropEvent > 0.5) {
    float dropFlash = exp(-(time - floor(time * 3.0) / 3.0) * 8.0);
    finalColor += vec3(1.0, 0.9, 0.7) * dropFlash * (dropEvent - 0.5) * 1.5;
  }

  // Silence pulse (heartbeat when quiet)
  if (silenceEvent > 0.3) {
    float pulse = sin(time * 6.0) * 0.5 + 0.5;
    pulse = smoothstep(0.7, 1.0, pulse);
    finalColor += vec3(0.1, 0.05, 0.15) * pulse * silenceEvent;
  }

  // Volume strobe effect (high volume only)
  if (u_volume > 0.7) {
    float strobe = step(0.5, fract(time * (8.0 + u_volume * 8.0)));
    finalColor += vec3(0.2, 0.15, 0.25) * strobe * (u_volume - 0.7) * 2.0;
  }

  // Final alpha with volume influence
  float finalAlpha = u_opacity * (0.4 + u_volume * 0.6);

  gl_FragColor = vec4(finalColor, finalAlpha);
}