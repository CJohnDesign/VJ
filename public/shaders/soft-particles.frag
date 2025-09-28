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

// Multi-layered noise for organic randomness
float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  f = f * f * (3.0 - 2.0 * f);

  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));

  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Temporal randomness that changes over time
float timeRandom(vec2 seed, float timeScale) {
  float timeSlice = floor(u_time * timeScale);
  return random(seed + vec2(timeSlice * 127.1, timeSlice * 311.7));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed * 0.3;

  // Audio responsiveness with randomness
  float bassReact = u_bass * u_intensity;
  float midReact = u_mid * u_intensity;
  float trebleReact = u_treble * u_intensity;
  float volumeReact = u_volume * u_intensity;

  vec3 finalColor = vec3(0.0);

  // RANDOM PARTICLE COUNT based on audio and time
  // Particles appear and disappear unpredictably
  float particleCountRandom = timeRandom(vec2(41.2, 83.7), 0.8);
  float audioInfluence = (bassReact + midReact + trebleReact) / 3.0;
  int maxParticles = int(8.0 + particleCountRandom * 25.0 + audioInfluence * 15.0);

  // Particle generation with comprehensive randomness
  for (int i = 0; i < 40; i++) {
    if (i >= maxParticles) break;

    float fi = float(i);
    vec2 baseSeed = vec2(fi * 12.345, fi * 67.890);

    // RANDOM PARTICLE EXISTENCE
    // Each particle has random chance to exist at any moment
    float existenceRandom = timeRandom(baseSeed + vec2(100.0), 1.2);
    float existenceChance = 0.3 + audioInfluence * 0.4 + sin(time * 0.7 + fi) * 0.2;
    if (existenceRandom > existenceChance) continue;

    // RANDOM TEMPORAL BEHAVIOR
    // Each particle has its own random time scale and offset
    float timeOffset = random(baseSeed) * 6.28318;
    float timeScale = 0.3 + random(baseSeed + vec2(10.0)) * 1.2;
    float particleTime = time * timeScale + timeOffset;

    // RANDOM MOVEMENT PATTERNS
    // Completely unpredictable movement with multiple randomness layers
    float moveRandomX = timeRandom(baseSeed + vec2(20.0), 0.6);
    float moveRandomY = timeRandom(baseSeed + vec2(30.0), 0.8);

    // Random movement style: gelatinous vs rigid
    float rigidness = random(baseSeed + vec2(40.0));
    float gelatinousFactor = 1.0 - rigidness;

    // Base movement with randomness
    vec2 baseMove = vec2(
      sin(particleTime + moveRandomX * 6.28318) * (0.4 + random(baseSeed + vec2(50.0)) * 0.8),
      cos(particleTime * 0.7 + moveRandomY * 6.28318) * (0.3 + random(baseSeed + vec2(60.0)) * 0.9)
    );

    // Gelatinous wobble (organic, flowing)
    vec2 gelatinousMove = vec2(
      sin(particleTime * 3.0 + random(baseSeed + vec2(70.0)) * 6.28318) * gelatinousFactor * 0.15,
      cos(particleTime * 2.5 + random(baseSeed + vec2(80.0)) * 6.28318) * gelatinousFactor * 0.12
    );

    // Rigid movement (more linear, structured)
    vec2 rigidMove = vec2(
      sin(particleTime * 0.8) * rigidness * 0.1,
      cos(particleTime * 0.6) * rigidness * 0.08
    );

    // RANDOM GRAVITATIONAL BIAS
    // Random tendency toward top, bottom, or sides
    float gravityBias = random(baseSeed + vec2(90.0)) * 2.0 - 1.0; // -1 to 1
    float sidesBias = random(baseSeed + vec2(100.0)) * 2.0 - 1.0;

    vec2 gravityPull = vec2(
      sidesBias * 0.1 * (1.0 + random(baseSeed + vec2(110.0)) * 0.5),
      gravityBias * 0.15 * (1.0 + random(baseSeed + vec2(120.0)) * 0.6)
    );

    // Audio-reactive random drift
    vec2 audioDrift = vec2(
      sin(particleTime + bassReact * 3.0) * random(baseSeed + vec2(130.0)) * 0.2,
      cos(particleTime + midReact * 2.5) * random(baseSeed + vec2(140.0)) * 0.18
    );

    // FINAL POSITION with all randomness combined
    vec2 particlePos = baseMove + gelatinousMove + rigidMove + gravityPull + audioDrift;

    // Random position offset
    particlePos += vec2(
      random(baseSeed + vec2(150.0)) * 2.0 - 1.0,
      random(baseSeed + vec2(160.0)) * 2.0 - 1.0
    ) * (0.2 + random(baseSeed + vec2(170.0)) * 0.4);

    // RANDOM SIZE with multi-layered variation
    float sizeBase = 0.01 + random(baseSeed + vec2(200.0)) * 0.08;
    float sizeVariation = timeRandom(baseSeed + vec2(210.0), 0.9);
    float audioSizeInfluence = (trebleReact * 0.5 + midReact * 0.3) * (0.5 + random(baseSeed + vec2(220.0)) * 0.8);

    float particleSize = sizeBase * (0.8 + sizeVariation * 1.5) * (1.0 + audioSizeInfluence);

    // Random size breathing
    float breathScale = 1.0 + sin(particleTime * (2.0 + random(baseSeed + vec2(230.0)) * 4.0)) *
                       random(baseSeed + vec2(240.0)) * 0.3;
    particleSize *= breathScale;

    // RANDOM DENSITY VARIATIONS
    // Some particles dense, others sparse/cloudy
    float densityType = random(baseSeed + vec2(300.0));
    float densityModulation = timeRandom(baseSeed + vec2(310.0), 1.1);

    float dist = length(uv - particlePos);
    float particle = 0.0;

    if (densityType < 0.3) {
      // Dense particles
      particle = 1.0 - smoothstep(0.0, particleSize * 0.6, dist);
    } else if (densityType < 0.7) {
      // Medium density with random falloff
      float falloffRate = 0.8 + random(baseSeed + vec2(320.0)) * 0.4;
      particle = exp(-dist / (particleSize * falloffRate));
    } else {
      // Sparse, cloudy particles
      float cloudiness = 0.3 + random(baseSeed + vec2(330.0)) * 0.5;
      particle = exp(-dist / (particleSize * 2.0)) * cloudiness;
    }

    // Random density fluctuations
    particle *= (0.7 + densityModulation * 0.6);

    // RANDOM GLOW with varying characteristics
    float glowIntensity = random(baseSeed + vec2(400.0)) * 0.4;
    float glowSize = 8.0 + random(baseSeed + vec2(410.0)) * 15.0;
    float glow = exp(-dist * glowSize) * glowIntensity;

    // Random glow pulsing
    float glowPulse = sin(particleTime * (1.5 + random(baseSeed + vec2(420.0)) * 3.0)) * 0.5 + 0.5;
    glow *= (0.6 + glowPulse * 0.4);

    // RANDOM COLOR SYSTEM
    // Each particle gets completely random color characteristics
    float hueBase = random(baseSeed + vec2(500.0)) * 6.28318;
    float hueShift = timeRandom(baseSeed + vec2(510.0), 0.7) * 2.0 - 1.0;
    float hue = hueBase + hueShift * 0.8 + u_colorShift * 0.3;

    // Random color saturation and brightness with occasional bright moments
    float saturation = 0.2 + random(baseSeed + vec2(520.0)) * 0.6;

    // Brightness system: mostly subtle, but 15% chance to be bright
    float brightnessRoll = random(baseSeed + vec2(530.0));
    float brightness;
    if (brightnessRoll < 0.15) {
      // 15% chance: bright particles
      brightness = 0.7 + random(baseSeed + vec2(535.0)) * 0.5; // 0.7-1.2
    } else {
      // 85% chance: subtle particles
      brightness = 0.25 + random(baseSeed + vec2(540.0)) * 0.4; // 0.25-0.65
    }

    // Base color with randomness
    vec3 particleColor = vec3(
      sin(hue) * saturation + brightness,
      sin(hue + 2.094) * saturation + brightness,
      sin(hue + 4.188) * saturation + brightness
    );

    // Random color mixing with different base tones
    float colorMixType = random(baseSeed + vec2(540.0));
    if (colorMixType < 0.25) {
      // Warm tones
      particleColor = mix(particleColor, vec3(0.8, 0.7, 0.5), 0.4);
    } else if (colorMixType < 0.5) {
      // Cool tones
      particleColor = mix(particleColor, vec3(0.5, 0.7, 0.8), 0.4);
    } else if (colorMixType < 0.75) {
      // Neutral tones
      particleColor = mix(particleColor, vec3(0.7, 0.7, 0.7), 0.3);
    } else {
      // Subtle rainbow
      particleColor = mix(particleColor, vec3(0.6, 0.8, 0.9), 0.2);
    }

    // Random brightness modulation over time - allow bright particles to stay bright
    float brightnessModulation = timeRandom(baseSeed + vec2(550.0), 1.3);
    if (brightnessRoll < 0.15) {
      // For bright particles: less dimming
      particleColor *= (0.8 + brightnessModulation * 0.4);
    } else {
      // For subtle particles: keep dim
      particleColor *= (0.6 + brightnessModulation * 0.3);
    }

    // Audio-reactive color shifts (subtle)
    particleColor.r += bassReact * random(baseSeed + vec2(560.0)) * 0.1;
    particleColor.g += midReact * random(baseSeed + vec2(570.0)) * 0.1;
    particleColor.b += trebleReact * random(baseSeed + vec2(580.0)) * 0.1;

    // RANDOM INTENSITY with audio interaction and bright particle boost
    float intensityRandom = random(baseSeed + vec2(600.0));
    float audioIntensity = (bassReact * 0.3 + midReact * 0.4 + trebleReact * 0.3);
    float particleIntensity = (0.3 + intensityRandom * 0.4) * (0.7 + audioIntensity * 0.5);

    // Bright particles get extra intensity boost during audio peaks
    if (brightnessRoll < 0.15 && audioIntensity > 0.3) {
      particleIntensity *= (1.2 + audioIntensity * 0.8); // Extra brightness for bright particles during peaks
    }

    // Random intensity breathing
    float intensityBreath = sin(particleTime * (1.0 + random(baseSeed + vec2(610.0)) * 2.0)) * 0.5 + 0.5;
    particleIntensity *= (0.8 + intensityBreath * 0.3);

    // Combine particle and glow with random weighting
    float glowWeight = random(baseSeed + vec2(700.0));
    float combinedParticle = particle * (1.0 - glowWeight * 0.5) + glow * (0.5 + glowWeight * 0.5);

    finalColor += combinedParticle * particleColor * particleIntensity;
  }

  // RANDOM AMBIENT ATMOSPHERE
  // Subtle background variations
  float ambientRandom = timeRandom(vec2(800.0, 900.0), 0.4);
  float ambientGlow = 1.0 - smoothstep(0.0, 1.8, length(uv));
  ambientGlow *= (0.05 + volumeReact * 0.1) * (0.8 + ambientRandom * 0.4);

  vec3 ambientColor = vec3(
    0.3 + sin(time * 0.3 + ambientRandom * 6.28318) * 0.1,
    0.4 + cos(time * 0.4 + ambientRandom * 4.0) * 0.1,
    0.5 + sin(time * 0.5 + ambientRandom * 3.0) * 0.1
  );
  finalColor += ambientGlow * ambientColor;

  // RANDOM SPARKLE EFFECTS
  // Completely unpredictable sparkles
  float sparkleChance = timeRandom(uv * 100.0, 2.0);
  if (sparkleChance > 0.992 && trebleReact > 0.2) {
    float sparkleIntensity = random(uv + vec2(time)) * trebleReact * 0.3; // Keep subtle
    vec3 sparkleColor = vec3(
      0.8 + random(uv) * 0.2,
      0.7 + random(uv + vec2(1.0)) * 0.3,
      0.6 + random(uv + vec2(2.0)) * 0.4
    );
    finalColor += sparkleIntensity * sparkleColor;
  }

  // FINAL OPACITY with random variations
  float opacityVariation = timeRandom(vec2(1000.0), 0.6);
  float finalOpacity = u_opacity * (0.8 + opacityVariation * 0.4);

  // Allow brightness variation but prevent extreme brightness
  finalColor = clamp(finalColor, 0.0, 1.2); // Allow bright particles but cap extremes

  gl_FragColor = vec4(finalColor * finalOpacity, finalOpacity);
}