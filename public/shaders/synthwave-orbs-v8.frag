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

// Constants
const float VOLUME_THRESHOLD = 0.15;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Audio analysis
float detectPeak(float current, float threshold) {
  return smoothstep(threshold - 0.1, threshold + 0.1, current);
}

float detectDrop(float volume, float bass) {
  return smoothstep(0.3, 0.8, volume * bass);
}

float detectSilence(float volume) {
  return smoothstep(0.05, 0.01, volume);
}

float calculateSpectralCentroid(float bass, float mid, float treble) {
  return (bass * 0.2 + mid * 0.5 + treble * 0.8) / (bass + mid + treble + 0.001);
}

// Metaball/blob function
float metaball(vec2 p, vec2 center, float radius) {
  float d = length(p - center);
  return radius / (d * d + 0.001);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;

  // Audio reactivity
  float volumeBoost = 1.0 + u_volume * 2.0;
  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  float bassPeak = detectPeak(bassReact, 0.4);
  float midPeak = detectPeak(midReact, 0.3);
  float treblePeak = detectPeak(trebleReact, 0.25);
  float dropEvent = detectDrop(u_volume, bassReact);
  float silenceEvent = detectSilence(u_volume);
  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;

  vec3 color = vec3(0.0);

  // LIQUID MERCURY SYSTEM
  float metaballField = 0.0;
  vec3 mercuryColor = vec3(0.0);

  // Only render when volume is above threshold
  float volumeActive = step(VOLUME_THRESHOLD, u_volume);

  // Create liquid mercury metaballs (simplified)
  for (float i = 0.0; i < 8.0; i += 1.0) {
    float blobSeed = hash(vec2(i, 0.0));
    float blobSeed2 = hash(vec2(i, 1.0));

    // Blob motion - fluid, organic movement
    float blobSpeed = 0.2 + blobSeed * 0.3;
    float phase1 = time * blobSpeed + blobSeed * 6.28318;
    float phase2 = time * blobSpeed * 0.7 + blobSeed2 * 6.28318;

    // Organic flowing motion (reduced range)
    vec2 blobPos = vec2(
      sin(phase1) * 0.2 + cos(phase1 * 0.3) * 0.05,
      cos(phase2) * 0.15 + sin(phase2 * 0.4) * 0.08
    );

    // Blob size based on volume and audio
    float baseSize = u_volume * 0.08;
    float audioSize = (bassReact + midReact + trebleReact) * 0.03;
    float blobSize = (baseSize + audioSize) * volumeActive;

    // Create metaball contribution
    float metaContrib = metaball(uv, blobPos, blobSize);
    metaballField += metaContrib;

    // Individual blob coloring
    vec3 blobColor = vec3(0.6, 0.7, 0.8); // Base metallic color
    blobColor.r += spectralCentroid * 0.4;
    blobColor.g += (1.0 - spectralCentroid) * 0.3;
    blobColor.b += sin(spectralCentroid * 6.28318) * 0.4;

    // Accumulate color weighted by blob contribution
    mercuryColor += blobColor * metaContrib;
  }

  // Create liquid mercury surface
  float mercuryThreshold = 0.8;
  float mercury = smoothstep(mercuryThreshold - 0.1, mercuryThreshold + 0.1, metaballField);
  mercury *= volumeActive;

  // Mercury surface normal calculation for reflection
  float epsilon = 0.01;
  vec2 grad = vec2(
    metaballField - metaball(uv + vec2(epsilon, 0.0), vec2(0.0), 0.1),
    metaballField - metaball(uv + vec2(0.0, epsilon), vec2(0.0), 0.1)
  );
  float normalStrength = length(grad) * 2.0;

  // Metallic reflection effect
  vec2 reflection = normalize(grad) * normalStrength;
  vec2 reflectionUV = uv + reflection * 0.1;

  // Reflected environment (simplified)
  float envReflection = noise(reflectionUV * 3.0 + time * 0.5);
  envReflection = envReflection * envReflection;

  // Mercury metallic properties
  vec3 baseMetallic = vec3(0.8, 0.85, 0.9);
  vec3 reflectionTint = vec3(envReflection * 0.4);

  // Combine mercury color with metallic properties
  if (metaballField > 0.001) {
    mercuryColor = mercuryColor / metaballField;
  }

  vec3 finalMercuryColor = mix(mercuryColor, baseMetallic + reflectionTint, 0.6);

  // Add mercury to scene
  color += mercury * finalMercuryColor;

  // Liquid mercury highlights and specularity
  float specular = pow(normalStrength, 3.0) * u_volume;
  color += vec3(specular * 1.2) * mercury * volumeActive;

  // Mercury surface tension waves
  if (u_volume > 0.3) {
    float waveNoise = noise(uv * 8.0 + time * 2.0);
    float waves = sin(waveNoise * 6.28318) * mercury * u_volume * 0.2;
    color += vec3(waves * 0.8, waves * 0.9, waves * 1.0);
  }

  // Mercury oxidation effect
  float oxidation = sin(time * 0.1 + length(uv) * 2.0) * 0.1;
  color.r += oxidation * u_volume * 0.2;
  color.g -= oxidation * u_volume * 0.1;

  float finalAlpha = u_opacity * (0.2 + energyLevel * 0.4 + u_volume * 0.4) * volumeActive;
  finalAlpha = clamp(finalAlpha, 0.0, 0.95);

  gl_FragColor = vec4(color, finalAlpha);
}