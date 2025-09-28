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

// Session-stable randomness for variety on activation
float sessionRandom(vec2 seed) {
  return fract(sin(dot(seed.xy, vec2(12.9898, 78.233))) * 43758.5453123 + 42.123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  float time = u_time * u_speed * 0.4;

  // RANDOM WAVE CONFIGURATION (stable per session)
  // Generate different wave patterns each time shader is activated

  // Random wave count and intensity for each frequency band
  float bassWaveCount = 2.0 + sessionRandom(vec2(10.0, 20.0)) * 4.0; // 2-6 bass waves
  float midWaveCount = 3.0 + sessionRandom(vec2(30.0, 40.0)) * 5.0;  // 3-8 mid waves
  float trebleWaveCount = 4.0 + sessionRandom(vec2(50.0, 60.0)) * 6.0; // 4-10 treble waves

  // Random base frequencies for variety
  float bassFreqBase = 2.0 + sessionRandom(vec2(70.0, 80.0)) * 3.0; // 2-5 base frequency
  float midFreqBase = 6.0 + sessionRandom(vec2(90.0, 100.0)) * 4.0; // 6-10 base frequency
  float trebleFreqBase = 12.0 + sessionRandom(vec2(110.0, 120.0)) * 8.0; // 12-20 base frequency

  // Random speed multipliers
  float bassSpeedMult = 0.4 + sessionRandom(vec2(130.0, 140.0)) * 0.6; // 0.4-1.0
  float midSpeedMult = 0.6 + sessionRandom(vec2(150.0, 160.0)) * 0.8; // 0.6-1.4
  float trebleSpeedMult = 1.0 + sessionRandom(vec2(170.0, 180.0)) * 1.5; // 1.0-2.5

  // Enhanced audio responsiveness
  float bassReact = u_bass * u_intensity;
  float midReact = u_mid * u_intensity;
  float trebleReact = u_treble * u_intensity;

  vec3 finalColor = vec3(0.0);

  // FREQUENCY-SEPARATED WAVE BANDS

  // === BASS WAVES (BOTTOM THIRD) ===
  // Strong, slow, powerful waves at the bottom
  if (uv.y < 0.4) {
    float bassRegion = smoothstep(0.4, 0.0, uv.y); // Stronger toward bottom

    // RANDOM BASS WAVE GENERATION
    float bassPattern = 0.0;

    // Generate random number of bass waves with random characteristics
    for (int i = 0; i < 6; i++) {
      if (float(i) >= bassWaveCount) break;

      float fi = float(i);

      // Random wave parameters for each wave
      float waveFreqX = bassFreqBase * (0.5 + sessionRandom(vec2(200.0 + fi, 210.0 + fi)) * 1.0);
      float waveFreqY = bassFreqBase * 0.7 * (0.5 + sessionRandom(vec2(220.0 + fi, 230.0 + fi)) * 1.0);
      float waveSpeedX = bassSpeedMult * (0.4 + sessionRandom(vec2(240.0 + fi, 250.0 + fi)) * 0.6);
      float waveSpeedY = bassSpeedMult * (0.3 + sessionRandom(vec2(260.0 + fi, 270.0 + fi)) * 0.7);

      // Random wave type (sin/cos combinations)
      float waveTypeX = sessionRandom(vec2(280.0 + fi, 290.0 + fi));
      float waveTypeY = sessionRandom(vec2(300.0 + fi, 310.0 + fi));

      float waveX = waveTypeX > 0.5 ? sin(uv.x * waveFreqX + time * waveSpeedX) : cos(uv.x * waveFreqX + time * waveSpeedX);
      float waveY = waveTypeY > 0.5 ? sin(uv.y * waveFreqY + time * waveSpeedY) : cos(uv.y * waveFreqY + time * waveSpeedY);

      // Random amplitude for each wave
      float amplitude = 0.3 + sessionRandom(vec2(320.0 + fi, 330.0 + fi)) * 0.7;

      bassPattern += waveX * waveY * amplitude;
    }

    bassPattern /= bassWaveCount; // Normalize by wave count

    // Strong bass reactivity
    float bassIntensity = bassPattern * (0.3 + bassReact * 1.5) * bassRegion;

    // Bass colors - deep blues and purples
    vec3 bassColor1 = vec3(0.2, 0.3, 0.9); // Deep blue
    vec3 bassColor2 = vec3(0.4, 0.2, 0.7); // Purple
    vec3 bassColor3 = vec3(0.1, 0.5, 0.8); // Ocean blue

    float bassColorPhase = bassPattern + time * 0.15 + u_colorShift * 0.3;
    vec3 bassColor = mix(bassColor1, bassColor2, sin(bassColorPhase) * 0.5 + 0.5);
    bassColor = mix(bassColor, bassColor3, cos(bassColorPhase * 1.3) * 0.5 + 0.5);

    // Apply bass intensity
    bassIntensity = smoothstep(0.0, 0.8, bassIntensity);
    finalColor += bassColor * bassIntensity;

    // Bass-triggered bottom edge enhancement
    if (uv.y < 0.15 && bassReact > 0.3) {
      float bottomPulse = sin(time * 2.0 + bassReact * 4.0) * bassReact;
      bottomPulse = smoothstep(0.0, 0.7, bottomPulse);
      finalColor += vec3(0.2, 0.3, 1.0) * bottomPulse * 0.4;
    }
  }

  // === MID WAVES (MIDDLE THIRD) ===
  // Melodic, flowing waves in the center
  if (uv.y >= 0.25 && uv.y <= 0.75) {
    float midRegion = 1.0 - abs(uv.y - 0.5) * 2.0; // Strongest in center
    midRegion = smoothstep(0.0, 1.0, midRegion);

    // RANDOM MID WAVE GENERATION
    float midPattern = 0.0;

    // Generate random number of mid waves with random characteristics
    for (int i = 0; i < 8; i++) {
      if (float(i) >= midWaveCount) break;

      float fi = float(i);

      // Random wave parameters for each wave
      float waveFreqX = midFreqBase * (0.6 + sessionRandom(vec2(400.0 + fi, 410.0 + fi)) * 0.8);
      float waveFreqY = midFreqBase * 0.8 * (0.5 + sessionRandom(vec2(420.0 + fi, 430.0 + fi)) * 1.0);
      float waveSpeedX = midSpeedMult * (0.7 + sessionRandom(vec2(440.0 + fi, 450.0 + fi)) * 0.8);
      float waveSpeedY = midSpeedMult * (0.6 + sessionRandom(vec2(460.0 + fi, 470.0 + fi)) * 0.9);

      // Random wave type (sin/cos combinations)
      float waveTypeX = sessionRandom(vec2(480.0 + fi, 490.0 + fi));
      float waveTypeY = sessionRandom(vec2(500.0 + fi, 510.0 + fi));

      float waveX = waveTypeX > 0.5 ? sin(uv.x * waveFreqX + time * waveSpeedX) : cos(uv.x * waveFreqX + time * waveSpeedX);
      float waveY = waveTypeY > 0.5 ? sin(uv.y * waveFreqY + time * waveSpeedY) : cos(uv.y * waveFreqY + time * waveSpeedY);

      // Random amplitude for each wave
      float amplitude = 0.2 + sessionRandom(vec2(520.0 + fi, 530.0 + fi)) * 0.6;

      midPattern += waveX * waveY * amplitude;
    }

    midPattern /= midWaveCount; // Normalize by wave count

    // Mid frequency reactivity
    float midIntensity = midPattern * (0.4 + midReact * 1.2) * midRegion;

    // Mid colors - greens and teals
    vec3 midColor1 = vec3(0.3, 0.8, 0.6); // Teal
    vec3 midColor2 = vec3(0.5, 0.9, 0.4); // Green
    vec3 midColor3 = vec3(0.2, 0.7, 0.8); // Cyan

    float midColorPhase = midPattern + time * 0.25 + u_colorShift * 0.5;
    vec3 midColor = mix(midColor1, midColor2, sin(midColorPhase * 1.2) * 0.5 + 0.5);
    midColor = mix(midColor, midColor3, cos(midColorPhase * 0.8 + 1.5) * 0.5 + 0.5);

    // Apply mid intensity
    midIntensity = smoothstep(0.0, 0.7, midIntensity);
    finalColor += midColor * midIntensity;

    // Mid-triggered center enhancement
    if (abs(uv.y - 0.5) < 0.1 && midReact > 0.25) {
      float centerFlow = sin(uv.x * 15.0 + time * 2.5 + midReact * 3.0) * midReact;
      centerFlow = smoothstep(0.0, 0.6, centerFlow);
      finalColor += vec3(0.3, 0.9, 0.6) * centerFlow * 0.3;
    }
  }

  // === TREBLE WAVES (TOP THIRD) ===
  // Fast, sparkly, high-energy waves at the top
  if (uv.y > 0.6) {
    float trebleRegion = smoothstep(0.6, 1.0, uv.y); // Stronger toward top

    // RANDOM TREBLE WAVE GENERATION
    float treblePattern = 0.0;

    // Generate random number of treble waves with random characteristics
    for (int i = 0; i < 10; i++) {
      if (float(i) >= trebleWaveCount) break;

      float fi = float(i);

      // Random wave parameters for each wave
      float waveFreqX = trebleFreqBase * (0.8 + sessionRandom(vec2(600.0 + fi, 610.0 + fi)) * 0.7);
      float waveFreqY = trebleFreqBase * 0.9 * (0.7 + sessionRandom(vec2(620.0 + fi, 630.0 + fi)) * 0.8);
      float waveSpeedX = trebleSpeedMult * (1.0 + sessionRandom(vec2(640.0 + fi, 650.0 + fi)) * 1.0);
      float waveSpeedY = trebleSpeedMult * (0.8 + sessionRandom(vec2(660.0 + fi, 670.0 + fi)) * 1.2);

      // Random wave type (sin/cos combinations)
      float waveTypeX = sessionRandom(vec2(680.0 + fi, 690.0 + fi));
      float waveTypeY = sessionRandom(vec2(700.0 + fi, 710.0 + fi));

      float waveX = waveTypeX > 0.5 ? sin(uv.x * waveFreqX + time * waveSpeedX) : cos(uv.x * waveFreqX + time * waveSpeedX);
      float waveY = waveTypeY > 0.5 ? sin(uv.y * waveFreqY + time * waveSpeedY) : cos(uv.y * waveFreqY + time * waveSpeedY);

      // Random amplitude for each wave (smaller for treble)
      float amplitude = 0.1 + sessionRandom(vec2(720.0 + fi, 730.0 + fi)) * 0.4;

      treblePattern += waveX * waveY * amplitude;
    }

    treblePattern /= trebleWaveCount; // Normalize by wave count

    // Treble frequency reactivity
    float trebleIntensity = treblePattern * (0.2 + trebleReact * 1.8) * trebleRegion;

    // Treble colors - bright yellows, whites, and warm tones
    vec3 trebleColor1 = vec3(1.0, 0.9, 0.5); // Bright yellow
    vec3 trebleColor2 = vec3(0.9, 0.8, 0.9); // Soft pink
    vec3 trebleColor3 = vec3(1.0, 0.9, 0.7); // Warm white

    float trebleColorPhase = treblePattern + time * 0.4 + u_colorShift * 0.7;
    vec3 trebleColor = mix(trebleColor1, trebleColor2, sin(trebleColorPhase * 2.0) * 0.5 + 0.5);
    trebleColor = mix(trebleColor, trebleColor3, cos(trebleColorPhase * 1.5 + 2.5) * 0.5 + 0.5);

    // Apply treble intensity
    trebleIntensity = smoothstep(0.0, 0.6, trebleIntensity);
    finalColor += trebleColor * trebleIntensity;

    // Treble sparkles at the top
    if (uv.y > 0.85 && trebleReact > 0.2) {
      float sparkle = sin(uv.x * 40.0 + time * 4.0 + trebleReact * 6.0) *
                     cos(uv.y * 35.0 + time * 3.5);
      sparkle = smoothstep(0.7, 1.0, sparkle) * trebleReact;
      finalColor += vec3(1.0, 1.0, 0.8) * sparkle * 0.4;
    }
  }

  // CROSS-FREQUENCY INTERACTIONS
  // Subtle blending between frequency bands
  float crossBlend = sin(time * 0.8) * 0.5 + 0.5;

  // Bass-mid interaction
  if (uv.y >= 0.3 && uv.y <= 0.5) {
    float interaction = sin(uv.x * 8.0 + time + bassReact * 2.0) *
                       cos(uv.y * 6.0 + time + midReact * 1.5);
    interaction *= crossBlend * 0.2;
    vec3 blendColor = mix(vec3(0.2, 0.4, 0.8), vec3(0.3, 0.7, 0.5), 0.5);
    finalColor += blendColor * interaction * (bassReact + midReact) * 0.3;
  }

  // Mid-treble interaction
  if (uv.y >= 0.65 && uv.y <= 0.75) {
    float interaction = sin(uv.x * 12.0 + time + midReact * 2.0) *
                       cos(uv.y * 10.0 + time + trebleReact * 2.5);
    interaction *= crossBlend * 0.2;
    vec3 blendColor = mix(vec3(0.4, 0.8, 0.4), vec3(1.0, 0.8, 0.5), 0.5);
    finalColor += blendColor * interaction * (midReact + trebleReact) * 0.3;
  }

  // GLOBAL EFFECTS
  // Overall volume breathing
  float globalBreath = sin(time * 1.2) * 0.15 + 0.85;
  globalBreath *= (1.0 + u_volume * 0.4);

  // Frequency balance visualization
  float freqBalance = (bassReact + midReact + trebleReact) / 3.0;
  float balanceBoost = 1.0 + freqBalance * 0.5;

  finalColor *= globalBreath * balanceBoost;

  // Add subtle overall shimmer that responds to all frequencies
  float overallShimmer = sin(uv.x * 25.0 + time * 1.5) * sin(uv.y * 20.0 + time * 1.3);
  overallShimmer = smoothstep(0.8, 1.0, overallShimmer) * 0.1;
  overallShimmer *= (bassReact * 0.3 + midReact * 0.4 + trebleReact * 0.3);

  finalColor += overallShimmer * vec3(0.9, 0.9, 1.0);

  // Gentle transparency for overlay effect
  float finalAlpha = u_opacity * (0.7 + u_volume * 0.3);

  gl_FragColor = vec4(finalColor * finalAlpha, finalAlpha);
}