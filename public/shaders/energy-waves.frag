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

// Enhanced random functions for different aspects
float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float random2(vec2 st) {
  return fract(sin(dot(st.xy, vec2(269.5, 183.3))) * 125648.19238);
}

float random3(vec2 st) {
  return fract(sin(dot(st.xy, vec2(420.69, 631.2))) * 98765.4321);
}

// Stable randomness based on fixed session seed
// This creates consistent randomness for the entire performance session
float sessionRandom(vec2 seed) {
  // Use a stable base that doesn't change during performance
  // This will give the same result throughout the session
  return random(seed + vec2(42.123, 17.456)); // Fixed session seed
}

// Still allow some dynamic effects but much more subtle
float dynamicRandom(vec2 seed, float timeScale) {
  float timeSlice = floor(u_time * timeScale);
  return random2(seed + vec2(timeSlice * 235.7, timeSlice * 467.2));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;

  // Audio responsiveness
  float bassReact = u_bass * u_intensity;
  float midReact = u_mid * u_intensity;
  float trebleReact = u_treble * u_intensity;
  float volumeReact = u_volume * u_intensity;

  vec3 finalColor = vec3(0.0);

  // MASTER RANDOMIZATION SYSTEM
  // This determines the overall "mode" of the energy waves - STABLE for entire session
  float masterSeed = sessionRandom(vec2(42.0, 17.0)); // Same throughout performance

  // RANDOM PATTERN SELECTION (5 different modes) - STABLE
  int patternMode = int(masterSeed * 5.0);

  // RANDOM SCALE SELECTION (1 giant, few medium, or millions tiny) - STABLE
  float scaleSeed = sessionRandom(vec2(123.0, 456.0));
  float scaleMode;
  int waveCount;
  float baseSize;

  if (scaleSeed < 0.2) {
    // 20% chance: ONE GIANT WAVE
    scaleMode = 0.0;
    waveCount = 1;
    baseSize = 0.8;
  } else if (scaleSeed < 0.5) {
    // 30% chance: FEW MEDIUM WAVES
    scaleMode = 1.0;
    waveCount = int(3.0 + random(vec2(scaleSeed)) * 8.0); // 3-10 waves
    baseSize = 0.3;
  } else {
    // 50% chance: MANY TINY WAVES
    scaleMode = 2.0;
    waveCount = int(15.0 + random(vec2(scaleSeed * 2.0)) * 35.0); // 15-50 waves
    baseSize = 0.1;
  }

  // RANDOM COLOR SCHEME SELECTION - STABLE
  float colorSeed = sessionRandom(vec2(789.0, 321.0));
  int colorScheme = int(colorSeed * 6.0);

  // Calculate distance from center
  float dist = length(uv);

  // GENERATE DYNAMIC ENERGY WAVES
  for (int i = 0; i < 50; i++) {
    if (i >= waveCount) break;

    float fi = float(i);
    vec2 waveSeed = vec2(fi * 23.456, fi * 78.901);

    // RANDOM WAVE CHARACTERISTICS - STABLE for each wave
    // Each wave gets completely random properties that stay consistent

    // Random wave center position - STABLE
    vec2 waveCenter = vec2(
      (sessionRandom(waveSeed) - 0.5) * (2.0 - baseSize), // Stay within bounds for large waves
      (sessionRandom(waveSeed + vec2(1.0)) - 0.5) * (2.0 - baseSize)
    );

    // Random wave speed and direction - STABLE base with audio modulation
    float waveSpeed = 0.5 + sessionRandom(waveSeed + vec2(2.0)) * 3.0;
    float speedMultiplier = 1.0 + bassReact * sessionRandom(waveSeed + vec2(3.0)) * 2.0;
    waveSpeed *= speedMultiplier;

    // Random wave frequency - STABLE
    float waveFreq = (2.0 + sessionRandom(waveSeed + vec2(4.0)) * 20.0) / baseSize;

    // Random wave size and amplitude - STABLE base with audio modulation
    float waveSize = baseSize * (0.5 + sessionRandom(waveSeed + vec2(5.0)) * 1.0);
    float waveAmp = 0.2 + sessionRandom(waveSeed + vec2(6.0)) * 0.6;
    waveAmp *= (1.0 + volumeReact * 1.5);

    // Calculate distance from this wave's center
    float waveDist = length(uv - waveCenter);

    float wave = 0.0;

    // RANDOM PATTERN GENERATION based on pattern mode
    if (patternMode == 0) {
      // CLASSIC RADIAL RINGS
      wave = sin(waveDist * waveFreq - time * waveSpeed);

    } else if (patternMode == 1) {
      // SPIRAL WAVES
      float angle = atan(uv.y - waveCenter.y, uv.x - waveCenter.x);
      float spiral = sessionRandom(waveSeed + vec2(7.0)) * 8.0; // Random spiral tightness - STABLE
      wave = sin(waveDist * waveFreq - time * waveSpeed + angle * spiral);

    } else if (patternMode == 2) {
      // INTERFERENCE PATTERNS
      wave = sin(waveDist * waveFreq - time * waveSpeed) *
             cos(waveDist * (waveFreq * 0.7) - time * (waveSpeed * 1.3));

    } else if (patternMode == 3) {
      // PULSING BLOBS
      float pulseFreq = 1.0 + sessionRandom(waveSeed + vec2(8.0)) * 4.0; // STABLE frequency
      wave = sin(time * pulseFreq + sessionRandom(waveSeed + vec2(9.0)) * 6.28318); // STABLE phase offset
      wave *= exp(-waveDist / waveSize);

    } else {
      // CHAOTIC ENERGY BURSTS
      float chaos1 = sin(waveDist * waveFreq - time * waveSpeed);
      float chaos2 = cos(waveDist * (waveFreq * 1.3) + time * (waveSpeed * 0.8));
      float chaos3 = sin(waveDist * (waveFreq * 0.6) - time * (waveSpeed * 1.7));
      wave = (chaos1 + chaos2 * 0.7 + chaos3 * 0.5) / 2.2;
    }

    // Random wave falloff - STABLE
    float falloffType = sessionRandom(waveSeed + vec2(10.0));
    float falloff;

    if (falloffType < 0.33) {
      // Sharp falloff
      falloff = exp(-waveDist * (3.0 + sessionRandom(waveSeed + vec2(11.0)) * 8.0));
    } else if (falloffType < 0.66) {
      // Smooth falloff
      falloff = 1.0 / (1.0 + waveDist * (2.0 + sessionRandom(waveSeed + vec2(12.0)) * 6.0));
    } else {
      // Linear falloff
      float maxDist = 0.5 + sessionRandom(waveSeed + vec2(13.0)) * 1.0;
      falloff = max(0.0, 1.0 - waveDist / maxDist);
    }

    // Apply wave amplitude and falloff
    wave *= waveAmp * falloff;

    // Subtle wave intensity breathing (only dynamic element)
    float intensityMod = dynamicRandom(waveSeed + vec2(14.0), 0.8); // Slow, subtle changes
    wave *= (0.85 + intensityMod * 0.3); // Much more subtle variation

    // RANDOM COLOR GENERATION
    vec3 waveColor;

    if (colorScheme == 0) {
      // FIRE COLORS (reds, oranges, yellows) - STABLE
      float fireHue = sessionRandom(waveSeed + vec2(15.0)) * 0.4; // 0-0.4 range
      waveColor = vec3(
        1.0,
        0.3 + fireHue * 1.5,
        fireHue * 0.5
      );
    } else if (colorScheme == 1) {
      // ELECTRIC COLORS (blues, cyans, whites) - STABLE
      float elecHue = 0.5 + sessionRandom(waveSeed + vec2(16.0)) * 0.3; // 0.5-0.8 range
      waveColor = vec3(
        elecHue * 0.5,
        0.7 + elecHue * 0.6,
        1.0
      );
    } else if (colorScheme == 2) {
      // PLASMA COLORS (purples, magentas, pinks) - STABLE
      float plasmaHue = 0.7 + sessionRandom(waveSeed + vec2(17.0)) * 0.6;
      waveColor = vec3(
        0.8 + sin(plasmaHue * 6.28318) * 0.4,
        0.2 + cos(plasmaHue * 6.28318) * 0.3,
        0.9
      );
    } else if (colorScheme == 3) {
      // NATURE COLORS (greens, teals) - STABLE
      float natureHue = 0.25 + sessionRandom(waveSeed + vec2(18.0)) * 0.35;
      waveColor = vec3(
        natureHue * 0.6,
        0.6 + natureHue * 0.8,
        0.4 + natureHue * 0.7
      );
    } else if (colorScheme == 4) {
      // RAINBOW CHAOS (full spectrum) - STABLE
      float rainbowHue = sessionRandom(waveSeed + vec2(19.0)) * 6.28318;
      waveColor = vec3(
        sin(rainbowHue) * 0.5 + 0.5,
        sin(rainbowHue + 2.094) * 0.5 + 0.5,
        sin(rainbowHue + 4.188) * 0.5 + 0.5
      );
    } else {
      // MONOCHROME ENERGY (whites, grays) - STABLE
      float monoIntensity = 0.5 + sessionRandom(waveSeed + vec2(20.0)) * 0.5;
      waveColor = vec3(monoIntensity, monoIntensity, monoIntensity * 1.1);
    }

    // Apply color shift
    float colorShiftInfluence = u_colorShift * 0.3;
    waveColor.r += sin(colorShiftInfluence) * 0.2;
    waveColor.g += sin(colorShiftInfluence + 2.094) * 0.2;
    waveColor.b += sin(colorShiftInfluence + 4.188) * 0.2;

    // Random color intensity variation - STABLE
    float colorIntensity = 0.6 + sessionRandom(waveSeed + vec2(21.0)) * 0.8;
    waveColor *= colorIntensity;

    // Audio-reactive color enhancement - STABLE response pattern
    if (bassReact > 0.3) {
      waveColor.r += bassReact * sessionRandom(waveSeed + vec2(22.0)) * 0.3;
    }
    if (midReact > 0.3) {
      waveColor.g += midReact * sessionRandom(waveSeed + vec2(23.0)) * 0.3;
    }
    if (trebleReact > 0.3) {
      waveColor.b += trebleReact * sessionRandom(waveSeed + vec2(24.0)) * 0.3;
    }

    // Random wave contribution to final color - STABLE
    float contribution = 0.4 + sessionRandom(waveSeed + vec2(25.0)) * 0.8;
    finalColor += wave * waveColor * contribution;
  }

  // RANDOM GLOBAL EFFECTS

  // Subtle sparkle overlay (minimal dynamic effect)
  float sparkleChance = dynamicRandom(uv * 50.0, 2.0);
  if (sparkleChance > 0.995 && trebleReact > 0.2) {
    float sparkleIntensity = trebleReact * sessionRandom(uv + vec2(1000.0)) * 0.4;
    vec3 sparkleColor;
    if (colorScheme < 2) {
      sparkleColor = vec3(1.0, 1.0, 0.8); // Warm sparkles
    } else {
      sparkleColor = vec3(0.8, 0.9, 1.0); // Cool sparkles
    }
    finalColor += sparkleIntensity * sparkleColor;
  }

  // Central energy pulse - STABLE pattern
  float pulseSeed = sessionRandom(vec2(999.0));
  if (pulseSeed > 0.7) {
    float pulse = exp(-dist * (1.0 + sessionRandom(vec2(pulseSeed)) * 4.0));
    pulse *= sin(time * (2.0 + sessionRandom(vec2(pulseSeed * 2.0)) * 6.0)) * 0.5 + 0.5;
    pulse *= (0.3 + volumeReact * 0.7);

    vec3 pulseColor;
    if (colorScheme == 0) pulseColor = vec3(1.0, 0.5, 0.0); // Fire pulse
    else if (colorScheme == 1) pulseColor = vec3(0.3, 0.8, 1.0); // Electric pulse
    else pulseColor = vec3(0.8, 0.3, 1.0); // Plasma pulse

    finalColor += pulse * pulseColor;
  }

  // Bass flash - STABLE pattern but audio-triggered
  if (bassReact > 0.8) {
    float flashChance = sessionRandom(vec2(1234.0));
    if (flashChance > 0.8) { // More likely to have flash capability
      float flash = (bassReact - 0.8) * 2.0; // 0.8-1.0 maps to 0.0-0.4
      vec3 flashColor = vec3(1.0, 0.9, 0.7);
      finalColor += flash * flashColor * 0.3;
    }
  }

  // Chromatic aberration - STABLE pattern
  float aberrationSeed = sessionRandom(vec2(777.0));
  if (aberrationSeed > 0.8) {
    float aberrationAmount = (aberrationSeed - 0.8) * volumeReact * 0.02;
    // Simple chromatic shift simulation
    finalColor.r *= (1.0 + sin(dist * 20.0 + time) * aberrationAmount);
    finalColor.g *= (1.0 + sin(dist * 20.0 + time + 2.094) * aberrationAmount);
    finalColor.b *= (1.0 + sin(dist * 20.0 + time + 4.188) * aberrationAmount);
  }

  // FINAL STABLE CONFIGURATION
  // Breathing pattern - STABLE rate
  float breathSeed = sessionRandom(vec2(888.0));
  float breathRate = 1.0 + breathSeed * 3.0; // Consistent breathing rate
  float breathIntensity = sin(time * breathRate) * 0.2 + 0.9;
  finalColor *= breathIntensity;

  // Final color boost - STABLE
  float boostSeed = sessionRandom(vec2(555.0));
  float finalBoost = 0.8 + boostSeed * 0.6;
  finalColor *= finalBoost;

  // Ensure energy is visible
  finalColor = max(finalColor, vec3(0.05, 0.03, 0.02)); // Minimum glow

  gl_FragColor = vec4(finalColor * u_opacity, u_opacity);
}