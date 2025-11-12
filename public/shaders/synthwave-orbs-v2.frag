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

// Audio analysis functions (keeping all the sophisticated audio reactivity)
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

float calculateSpectralCentroid(float bass, float mid, float treble) {
  return (bass * 0.2 + mid * 0.5 + treble * 0.8) / (bass + mid + treble + 0.001);
}

float calculateSpectralSpread(float bass, float mid, float treble, float centroid) {
  float bassWeight = abs(0.2 - centroid);
  float midWeight = abs(0.5 - centroid);
  float trebleWeight = abs(0.8 - centroid);
  return (bass * bassWeight + mid * midWeight + treble * trebleWeight) / (bass + mid + treble + 0.001);
}

// NEW: Hexagonal crystal lattice functions
vec2 hexLatticePoint(int q, int r) {
  // Convert hex coordinates to cartesian
  float x = float(q) * 0.866025 + float(r) * 0.433013; // sqrt(3)/2 and sqrt(3)/4
  float y = float(r) * 0.75;
  return vec2(x, y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;

  // Gentle audio feature extraction
  float volumeBoost = 1.0 + u_volume * 0.4;
  float smoothVolume = smoothstep(0.0, 0.8, u_volume);

  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  float bassPeak = detectPeak(bassReact, 0.4 - u_volume * 0.1);
  float midPeak = detectPeak(midReact, 0.3 - u_volume * 0.08);
  float treblePeak = detectPeak(trebleReact, 0.25 - u_volume * 0.05);
  float bassValley = detectValley(bassReact, 0.15 + u_volume * 0.05);

  float dropEvent = detectDrop(u_volume, bassReact) * (0.5 + u_volume * 0.4);
  float silenceEvent = detectSilence(u_volume);

  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float spectralSpread = calculateSpectralSpread(bassReact, midReact, trebleReact, spectralCentroid);

  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;
  energyLevel = mix(energyLevel * 0.6, energyLevel, smoothVolume);
  float timbralComplexity = spectralSpread * (1.0 + u_volume * 0.3);

  vec3 color = vec3(0.0);

  // Much subtler background energy field
  float bgNoise = noise(uv * (3.0 + u_volume * 0.5) + time * (0.2 + u_volume * 0.1)) * (0.05 + u_volume * 0.03);
  float bgIntensity = (1.0 - silenceEvent) * energyLevel * (0.02 + u_volume * 0.04);
  vec3 bgColor = vec3(
    bgNoise * (0.005 + trebleReact * 0.02),  // Reduced red
    bgNoise * (0.02 + midReact * 0.06),      // Enhanced green
    bgNoise * (0.015 + bassReact * 0.05)     // Moderate blue for teal
  ) * bgIntensity;
  color += bgColor;

  // NEW: HEXAGONAL CRYSTAL LATTICE SYSTEM
  // Wider crystal spacing for fewer, more distinct crystals
  float crystalSpacing = 0.4 + u_volume * 0.1 + energyLevel * 0.05;

  // Create smaller hexagonal lattice (fewer crystals)
  for (int q = -2; q <= 2; q++) {
    for (int r = -2; r <= 2; r++) {
      // Skip if too far from center - only inner crystals
      int absQ = q < 0 ? -q : q;
      int absR = r < 0 ? -r : r;
      int absS = (-q-r) < 0 ? -(-q-r) : (-q-r);
      if (absQ + absR + absS > 4) continue;

      vec2 hexPos = hexLatticePoint(q, r) * crystalSpacing;

      // Crystal vibration - each crystal oscillates based on audio
      float crystalId = float(q * 7 + r * 13); // Unique ID for each crystal

      // Different frequency responses for different crystals
      float freqResponse = 0.0;
      float idMod = mod(crystalId, 3.0);
      if (idMod < 1.0) {
        freqResponse = bassReact;
      } else if (idMod < 2.0) {
        freqResponse = midReact;
      } else {
        freqResponse = trebleReact;
      }

      // Crystal lattice deformation - like stress waves through crystal
      float wavePhase = time * 2.0 + crystalId * 0.3;
      vec2 deformation = vec2(
        sin(wavePhase) * (0.02 + freqResponse * 0.08 + u_volume * 0.05),
        cos(wavePhase * 1.3) * (0.02 + freqResponse * 0.08 + u_volume * 0.05)
      );

      // Drop shockwave through lattice
      if (dropEvent > 0.3) {
        float shockDistance = length(hexPos);
        float shockPhase = dropEvent * 10.0 - shockDistance * 3.0;
        vec2 shockDeform = normalize(hexPos) * sin(shockPhase) * dropEvent * 0.15;
        deformation += shockDeform;
      }

      // Peak compression/expansion
      float peakInfluence = (bassPeak + midPeak + treblePeak) * 0.3;
      deformation *= (1.0 + peakInfluence);

      vec2 finalPos = hexPos + deformation;

      // Much smaller, more geometric crystals
      float localVibration = freqResponse * 0.3 + u_volume * 0.2;
      float baseSize = 0.015 + localVibration * 0.01;

      // Subtle size modulation
      float breathPhase = time * 0.8 + crystalId * 0.5;
      float sizeModulation = sin(breathPhase) * (0.002 + u_volume * 0.005);

      float finalSize = baseSize + sizeModulation;

      // Sharp geometric crystal core (more defined edge)
      float core = smoothCircle(uv, finalPos, finalSize, 0.003);

      // Much more subtle glow effects
      float distToCrystal = length(uv - finalPos);

      // Very subtle inner glow only
      float innerGlow = exp(-distToCrystal * (8.0 + u_volume * 1.0)) * (0.1 + u_volume * 0.05);

      // No outer glow - make it more geometric
      float outerGlow = 0.0;

      // Only show resonance rings at high energy
      float resonance = 0.0;
      if (freqResponse > 0.6 && u_volume > 0.4) {
        float ringPhase = time * 2.0 + crystalId * 0.3;
        float ringRadius = mod(ringPhase, 3.14159) / 3.14159 * 0.2;
        float ringDistance = abs(distToCrystal - ringRadius);
        resonance = exp(-ringDistance * 20.0) * freqResponse * 0.1;
      }

      // Teal/greenish crystal color system
      float colorSeed = crystalId * 0.618 + spectralCentroid * 2.0 + u_colorShift;
      vec3 baseColor = vec3(
        0.1 + 0.4 * sin(colorSeed + 3.14159),     // Reduced red, shifted phase for teal
        0.4 + 0.6 * sin(colorSeed),               // Enhanced green
        0.3 + 0.5 * sin(colorSeed + 1.57)        // Moderate blue for teal
      );

      // Frequency-specific coloring (teal/green theme)
      vec3 freqColor = vec3(
        trebleReact * 0.3,  // Reduced red
        midReact * 0.9,     // Enhanced green
        bassReact * 0.7     // Moderate blue-green
      );

      // Peak enhancement (teal/cyan highlights)
      vec3 peakColor = vec3(0.3, 1.0, 0.8) * (bassPeak + midPeak + treblePeak) * 0.5;

      // Crystal lattice stress coloring (teal/green stress shifts)
      float stress = length(deformation) * 10.0;
      vec3 stressColor = vec3(
        sin(stress) * 0.2,      // Reduced red stress
        cos(stress) * 0.5,      // Enhanced green stress
        sin(stress + 1.57) * 0.4 // Moderate blue stress
      );

      vec3 finalColor = baseColor + freqColor + peakColor + stressColor;
      finalColor = normalize(finalColor) * length(finalColor);

      // Much lower crystal intensity
      float intensity = 0.1 + energyLevel * 0.15 + u_volume * 0.1;
      intensity *= (1.0 - silenceEvent);
      intensity *= (1.0 + dropEvent * 0.4);

      // Add crystal to scene with much lower contribution
      float crystalContribution = (core * 1.2 + innerGlow + outerGlow + resonance);
      color += crystalContribution * finalColor * intensity;
    }
  }

  // Much more subtle central nexus
  if (energyLevel > 0.3 || u_volume > 0.5) {
    float centralSize = 0.01 + dropEvent * 0.05 + energyLevel * 0.02 + u_volume * 0.03;
    float central = smoothCircle(uv, vec2(0.0), centralSize, 0.005);

    float centralGlow = exp(-length(uv) * (6.0 + u_volume * 4.0)) * (0.15 + u_volume * 0.2);

    // Teal crystal formation center color
    vec3 centralColor = mix(
      vec3(0.05, 0.3, 0.25),  // Teal base
      vec3(0.1, 0.5, 0.4),    // Brighter teal
      smoothVolume
    );

    centralColor.r += spectralCentroid * 0.2;
    centralColor.g += spectralSpread * 0.15;
    centralColor.b += (1.0 - spectralCentroid) * 0.2;

    float centralPulse = 1.0 + u_volume * sin(time * 4.0) * 0.2;

    color += (central * 1.5 + centralGlow) * centralColor * (energyLevel * 0.5 + u_volume * 0.3) * centralPulse;
  }

  // Much more subtle global effects
  if (silenceEvent > 0.3) {
    float pulse = sin(time * 6.0) * 0.5 + 0.5;
    pulse = smoothstep(0.7, 1.0, pulse);
    color += vec3(0.02, 0.01, 0.03) * pulse * silenceEvent;
  }

  if (dropEvent > 0.7) {
    float flash = exp(-(time - floor(time * 3.0) / 3.0) * 8.0);
    color += vec3(0.3, 0.25, 0.2) * flash * (dropEvent - 0.7) * 0.8;
  }

  if (u_volume > 0.8) {
    float strobe = step(0.5, fract(time * 8.0));
    color += vec3(0.05, 0.03, 0.07) * strobe * (u_volume - 0.8) * 0.5;
  }

  float baseAlpha = u_opacity * (0.2 + energyLevel * 0.1 + u_volume * 0.15);
  float dropAlpha = dropEvent * 0.05;
  float silenceAlpha = silenceEvent * 0.08;
  float volumeAlpha = u_volume * 0.1;

  float finalAlpha = baseAlpha + dropAlpha + volumeAlpha - silenceAlpha;
  finalAlpha = clamp(finalAlpha, 0.0, 0.8);

  gl_FragColor = vec4(color, finalAlpha);
}