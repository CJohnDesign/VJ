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

// Smooth noise function for fluid patterns
float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  f = f * f * (3.0 - 2.0 * f); // Hermite smoothing

  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));

  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Fractal noise for organic patterns
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;

  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }

  return value;
}

// Advanced audio analysis (from synthwave-orbs)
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

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  float time = u_time * u_speed;

  // Enhanced audio feature extraction
  float volumeBoost = 1.0 + u_volume * 2.0;
  float smoothVolume = smoothstep(0.0, 0.8, u_volume);

  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  // ADVANCED MUSICAL EVENT DETECTION
  float bassPeak = detectPeak(bassReact, 0.4 - u_volume * 0.2);
  float midPeak = detectPeak(midReact, 0.3 - u_volume * 0.15);
  float treblePeak = detectPeak(trebleReact, 0.25 - u_volume * 0.1);

  float bassValley = detectValley(bassReact, 0.15 + u_volume * 0.1);
  float dropEvent = detectDrop(u_volume, bassReact) * (0.5 + u_volume * 1.5);
  float silenceEvent = detectSilence(u_volume);

  // Spectral analysis for musical content
  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;

  // COMPREHENSIVE MUSICAL PATTERN GENERATION
  // Frequency-specific flow vectors (each freq range creates different movement)
  vec2 bassFlow = vec2(sin(time * 0.25 + bassPeak * 3.14159), cos(time * 0.3 + bassValley * 2.0)) * (0.08 + bassReact * 0.06);
  vec2 midFlow = vec2(cos(time * 0.35 + midPeak * 2.5), sin(time * 0.28 + spectralCentroid * 4.0)) * (0.06 + midReact * 0.05);
  vec2 trebleFlow = vec2(sin(time * 0.42 + treblePeak * 1.8), cos(time * 0.38 + energyLevel * 3.0)) * (0.04 + trebleReact * 0.04);

  // Drop event creates chaotic flow disruption
  vec2 dropFlow = vec2(
    sin(time * 8.0 + dropEvent * 6.28318) * dropEvent * 0.15,
    cos(time * 6.0 + dropEvent * 4.0) * dropEvent * 0.12
  );

  // Silence creates gentle drift
  vec2 silenceFlow = vec2(sin(time * 0.15), cos(time * 0.18)) * silenceEvent * 0.03;

  // Combined flow - all frequencies contributing
  vec2 totalFlow = bassFlow + midFlow + trebleFlow + dropFlow + silenceFlow;

  // MULTI-SCALE MUSICAL PATTERNS
  // Bass-driven large scale structures (foundation)
  float bassScale = 2.5 + bassReact * 1.0 + bassPeak * 0.8;
  float bassPattern = fbm(uv * bassScale + bassFlow + time * (0.06 + bassReact * 0.02));

  // Mid-frequency flowing patterns (melody/harmony)
  float midScale = 4.0 + midReact * 1.2 + midPeak * 1.0;
  float midPattern = fbm(uv * midScale + midFlow + time * (0.09 + midReact * 0.03));

  // Treble sparkle details (percussion/brightness)
  float trebleScale = 7.0 + trebleReact * 2.0 + treblePeak * 1.5;
  float treblePattern = noise(uv * trebleScale + trebleFlow + time * (0.12 + trebleReact * 0.04));

  // Spectral centroid affects pattern density
  float spectralScale = 5.0 + spectralCentroid * 3.0;
  float spectralPattern = fbm(uv * spectralScale + totalFlow + time * 0.1);

  // Volume affects overall pattern intensity
  float volumePattern = fbm(uv * (3.5 + u_volume * 2.0) + totalFlow * 0.5 + time * 0.08);

  // Peak events create temporary pattern bursts
  float peakBurst = (bassPeak + midPeak + treblePeak) / 3.0;
  float burstPattern = noise(uv * (10.0 + peakBurst * 5.0) + time * (0.2 + peakBurst * 0.3));

  // INTELLIGENT PATTERN MIXING based on musical content
  // Weight patterns based on which frequencies are most active
  float bassWeight = bassReact / (energyLevel + 0.001) * 0.4;
  float midWeight = midReact / (energyLevel + 0.001) * 0.35;
  float trebleWeight = trebleReact / (energyLevel + 0.001) * 0.25;

  // Normalize weights
  float totalWeight = bassWeight + midWeight + trebleWeight;
  if (totalWeight > 0.001) {
    bassWeight /= totalWeight;
    midWeight /= totalWeight;
    trebleWeight /= totalWeight;
  }

  // Combine patterns with much stronger weighting for visibility
  float basePattern = bassPattern * (bassWeight * 1.5 + 0.8) +
                     midPattern * (midWeight * 1.2 + 0.6) +
                     treblePattern * (trebleWeight * 1.0 + 0.4) +
                     spectralPattern * 0.5 +
                     volumePattern * (u_volume * 0.8) +
                     burstPattern * (peakBurst * 0.4);

  // ADVANCED REACTION-DIFFUSION SIMULATION
  // Multi-frequency reaction rates
  float bassReactionRate = 0.35 + bassReact * 0.2 + bassPeak * 0.15;
  float midReactionRate = 0.45 + midReact * 0.18 + midPeak * 0.12;
  float trebleReactionRate = 0.55 + trebleReact * 0.15 + treblePeak * 0.1;

  // Spectral centroid affects reaction mixing
  float reactionMix = spectralCentroid;
  float combinedReactionRate = mix(
    mix(bassReactionRate, midReactionRate, 0.5),
    trebleReactionRate,
    reactionMix
  ) + sin(time * 0.3 + basePattern * 3.14159) * 0.08;

  // Drop events cause reaction explosions
  combinedReactionRate += dropEvent * 0.25;

  // Silence dampens reactions
  combinedReactionRate *= (1.0 - silenceEvent * 0.4);

  // Create multiple cellular layers for different frequencies
  float bassCells = smoothstep(bassReactionRate - 0.2, bassReactionRate + 0.2, bassPattern);
  float midCells = smoothstep(midReactionRate - 0.18, midReactionRate + 0.18, midPattern);
  float trebleCells = smoothstep(trebleReactionRate - 0.15, trebleReactionRate + 0.15, treblePattern);

  // Combine cellular layers with frequency weighting
  float cellPattern = bassCells * bassWeight + midCells * midWeight + trebleCells * trebleWeight;

  // MULTI-FREQUENCY DIFFUSION SYSTEM
  // Each frequency range creates different diffusion patterns
  vec2 bassDiffusionFlow = vec2(
    sin(time * 0.2 + uv.y * 1.5 + bassReact * 2.0) * (0.04 + bassReact * 0.03),
    cos(time * 0.25 + uv.x * 1.2 + bassPeak * 3.0) * (0.035 + bassReact * 0.025)
  );

  vec2 midDiffusionFlow = vec2(
    cos(time * 0.3 + uv.y * 2.2 + midReact * 1.8) * (0.03 + midReact * 0.025),
    sin(time * 0.35 + uv.x * 1.8 + midPeak * 2.5) * (0.028 + midReact * 0.02)
  );

  vec2 trebleDiffusionFlow = vec2(
    sin(time * 0.4 + uv.y * 3.0 + trebleReact * 1.5) * (0.025 + trebleReact * 0.02),
    cos(time * 0.45 + uv.x * 2.5 + treblePeak * 2.0) * (0.022 + trebleReact * 0.018)
  );

  // Volume affects all diffusion
  vec2 volumeDiffusionFlow = vec2(
    sin(time * 0.28 + uv.y * 1.8) * u_volume * 0.04,
    cos(time * 0.32 + uv.x * 1.6) * u_volume * 0.035
  );

  // Combined diffusion flow
  vec2 totalDiffusionFlow = bassDiffusionFlow + midDiffusionFlow + trebleDiffusionFlow + volumeDiffusionFlow;

  // Create frequency-specific diffusion patterns
  float bassDiffusion = fbm(uv * (3.0 + bassReact * 0.8) + bassDiffusionFlow + time * 0.08);
  float midDiffusion = fbm(uv * (4.5 + midReact * 1.0) + midDiffusionFlow + time * 0.1);
  float trebleDiffusion = fbm(uv * (6.0 + trebleReact * 1.2) + trebleDiffusionFlow + time * 0.12);

  // Combine diffusion patterns
  float diffusionPattern = bassDiffusion * bassWeight + midDiffusion * midWeight + trebleDiffusion * trebleWeight;

  // INTELLIGENT PATTERN COMBINATION
  // Mix cellular and diffusion based on musical characteristics
  float cellularWeight = 0.4 + energyLevel * 0.3; // More energy = more cellular
  float diffusionWeight = 1.0 - cellularWeight;

  float finalPattern = cellPattern * cellularWeight + diffusionPattern * diffusionWeight;

  // Add spectral-based modulation
  float spectralModulation = sin(time * (1.0 + spectralCentroid * 2.0) + finalPattern * 8.0) * 0.15 + 0.85;
  finalPattern *= spectralModulation;

  // Multi-frequency breathing/pulsing with stronger intensity
  float bassPulse = sin(time * 1.2 + bassReact * 4.0) * bassReact * 0.2;
  float midPulse = cos(time * 1.6 + midReact * 3.0) * midReact * 0.15;
  float treblePulse = sin(time * 2.0 + trebleReact * 2.5) * trebleReact * 0.1;

  float combinedPulse = 1.2 + bassPulse + midPulse + treblePulse + u_volume * 0.5;
  finalPattern *= combinedPulse;

  // Ensure minimum visibility even without audio
  finalPattern = max(finalPattern, 0.3 + sin(time * 0.5) * 0.1);

  // ADVANCED MUSICAL COLOR SYSTEM
  // Frequency-specific blue variations
  vec3 bassBlue = vec3(0.05, 0.15, 0.7);     // Deep bass blue
  vec3 midBlue = vec3(0.2, 0.4, 0.85);       // Mid blue
  vec3 trebleBlue = vec3(0.4, 0.6, 0.95);    // Bright treble blue
  vec3 energyBlue = vec3(0.6, 0.8, 1.0);     // High energy blue

  // Base color mixing based on frequency content
  vec3 baseColor = bassBlue * bassWeight + midBlue * midWeight + trebleBlue * trebleWeight;

  // Pattern intensity affects brightness layers
  vec3 darkLayer = baseColor * 0.6;
  vec3 midLayer = mix(baseColor, energyBlue, 0.4);
  vec3 brightLayer = mix(energyBlue, vec3(0.9, 0.95, 1.0), 0.3);
  vec3 peakLayer = vec3(0.95, 0.98, 1.0); // Almost white for peaks

  // Multi-threshold color blending with higher contrast
  vec3 color = mix(darkLayer, midLayer, smoothstep(0.05, 0.35, finalPattern));
  color = mix(color, brightLayer, smoothstep(0.25, 0.55, finalPattern));
  color = mix(color, peakLayer, smoothstep(0.45, 0.75, finalPattern));

  // FREQUENCY-SPECIFIC COLOR ENHANCEMENTS
  // Bass adds depth (darker blues)
  color = mix(color, bassBlue * 0.8, bassReact * 0.3 * smoothstep(0.0, 0.4, finalPattern));

  // Mids add warmth (slight purple tint)
  vec3 midTint = vec3(0.3, 0.4, 0.9);
  color = mix(color, midTint, midReact * 0.2 * smoothstep(0.2, 0.7, finalPattern));

  // Treble adds sparkle (lighter blues)
  vec3 trebleTint = vec3(0.7, 0.85, 1.0);
  color = mix(color, trebleTint, trebleReact * 0.25 * smoothstep(0.4, 0.9, finalPattern));

  // PEAK EVENT COLOR BURSTS
  // Bass peaks create dark blue pulses
  color += vec3(0.0, 0.1, 0.4) * bassPeak * sin(time * 4.0 + finalPattern * 8.0) * 0.3;

  // Mid peaks create cyan highlights
  color += vec3(0.1, 0.3, 0.5) * midPeak * cos(time * 5.0 + finalPattern * 6.0) * 0.25;

  // Treble peaks create bright blue sparkles
  color += vec3(0.3, 0.4, 0.6) * treblePeak * sin(time * 6.0 + finalPattern * 10.0) * 0.2;

  // DROP EVENT SPECIAL COLORING
  if (dropEvent > 0.3) {
    vec3 dropColor = vec3(0.8, 0.9, 1.0); // Bright flash
    float dropFlash = sin(time * 8.0 + dropEvent * 6.28318) * 0.5 + 0.5;
    color = mix(color, dropColor, dropEvent * dropFlash * 0.4);
  }

  // SILENCE EVENT DIMMING
  color *= (1.0 - silenceEvent * 0.6); // Fade during silence

  // SPECTRAL CENTROID COLOR SHIFTING
  // Bright spectral content shifts toward lighter blues
  float spectralShift = spectralCentroid * 0.3;
  color = mix(color, vec3(0.5, 0.7, 1.0), spectralShift * smoothstep(0.3, 0.8, finalPattern));

  // LIMITED COLOR SHIFT while maintaining blue dominance
  float colorShift = u_colorShift * 0.25; // Reduced to maintain blue theme
  color.r += sin(colorShift) * 0.08;
  color.g += sin(colorShift + 2.094) * 0.08;
  color.b = max(color.b, 0.45); // Strong blue dominance

  // MUCH STRONGER VOLUME-REACTIVE INTENSITY
  float volumeIntensity = 1.0 + u_volume * 2.0 + energyLevel * 1.5;
  color *= volumeIntensity;

  // MUSICAL BRIGHTNESS VARIATIONS
  // Different frequencies create different brightness patterns
  float bassBrightness = 1.0 + sin(finalPattern * 8.0 + time * 1.5) * bassReact * 0.12;
  float midBrightness = 1.0 + cos(finalPattern * 10.0 + time * 2.0) * midReact * 0.1;
  float trebleBrightness = 1.0 + sin(finalPattern * 12.0 + time * 2.5) * trebleReact * 0.08;

  float combinedBrightness = bassBrightness * bassWeight + midBrightness * midWeight + trebleBrightness * trebleWeight;
  color *= combinedBrightness;

  // MUCH MORE VISIBLE OVERLAY ALPHA
  // Create strong, clearly visible patterns
  float softAlpha = smoothstep(0.05, 0.6, finalPattern);

  // Less aggressive smoothing for more visibility
  softAlpha = smoothstep(0.0, 1.0, softAlpha);

  // Much higher base opacity for visibility
  float baseAlpha = u_opacity * (0.6 + u_volume * 0.8); // Much more visible

  // Strong volume reactivity
  float volumeBoostAlpha = 1.0 + u_volume * 1.5;

  // Final alpha with strong breathing
  float breathAlpha = 1.0 + sin(time * 1.2) * 0.3;
  float finalAlpha = softAlpha * baseAlpha * breathAlpha * volumeBoostAlpha;

  // Allow much higher opacity for visibility
  finalAlpha = clamp(finalAlpha, 0.0, 1.0); // Allow full opacity when needed

  gl_FragColor = vec4(color, finalAlpha);
}