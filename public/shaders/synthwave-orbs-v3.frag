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
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;

  // Audio reactivity
  float volumeBoost = 1.0 + u_volume * 3.0;
  float bassReact = u_bass * u_intensity * volumeBoost;
  float midReact = u_mid * u_intensity * volumeBoost;
  float trebleReact = u_treble * u_intensity * volumeBoost;

  float bassPeak = detectPeak(bassReact, 0.4);
  float dropEvent = detectDrop(u_volume, bassReact);
  float silenceEvent = detectSilence(u_volume);
  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;

  vec3 color = vec3(0.0);

  // SPIRAL GALAXY SYSTEM
  float centerDistance = length(uv);
  float angle = atan(uv.y, uv.x);

  // Number of spiral arms based on volume
  float numArms = 2.0 + u_volume * 4.0; // 2-6 arms

  // Spiral equation: r = a * theta
  for (float arm = 0.0; arm < 6.0; arm += 1.0) {
    if (arm >= numArms) break;

    // Each arm has different phase and tightness
    float armPhase = arm * 6.28318 / numArms;
    float spiralTightness = 0.3 + u_volume * 0.5; // Volume controls how tight the spiral is

    // Multiple spiral density layers
    for (float layer = 0.0; layer < 3.0; layer += 1.0) {
      float layerOffset = layer * 0.1;

      // Calculate spiral position along this arm
      for (float r = 0.1; r < 1.5; r += 0.08) {
        float spiralAngle = armPhase + r / spiralTightness + time * (0.5 + u_volume * 1.5);

        // Add galactic rotation based on distance from center
        float galacticRotation = time * (0.2 + u_volume * 0.8) * (1.0 - r * 0.3);
        spiralAngle += galacticRotation;

        vec2 spiralPos = vec2(cos(spiralAngle), sin(spiralAngle)) * (r + layerOffset);

        // Star size varies by distance and volume
        float starSize = (0.01 + u_volume * 0.02) * (1.0 - r * 0.3);

        // Add volume-based spiral warping
        float warp = sin(spiralAngle * 3.0 + time * 2.0) * u_volume * 0.1;
        spiralPos += vec2(cos(spiralAngle + 1.57), sin(spiralAngle + 1.57)) * warp;

        // Frequency-based size modulation
        float freqMod = 0.0;
        float armMod = mod(arm, 3.0);
        if (armMod < 1.0) {
          freqMod = bassReact * sin(time * 3.0 + r * 10.0);
        } else if (armMod < 2.0) {
          freqMod = midReact * cos(time * 4.0 + r * 12.0);
        } else {
          freqMod = trebleReact * sin(time * 5.0 + r * 15.0);
        }

        starSize += freqMod * 0.01;

        // Create star
        float star = smoothCircle(uv, spiralPos, starSize, 0.005);

        // Star brightness varies with distance and audio
        float brightness = (1.0 - r * 0.7) * (0.3 + energyLevel * 0.7);
        brightness *= (1.0 - silenceEvent);

        // Spiral arm color based on position and audio
        vec3 starColor = vec3(
          0.3 + 0.7 * sin(r * 5.0 + spectralCentroid * 6.28318 + u_colorShift),
          0.3 + 0.7 * sin(r * 5.0 + spectralCentroid * 6.28318 + u_colorShift + 2.094),
          0.3 + 0.7 * sin(r * 5.0 + spectralCentroid * 6.28318 + u_colorShift + 4.188)
        );

        // Frequency coloring
        starColor.r += trebleReact * 0.5;
        starColor.g += midReact * 0.4;
        starColor.b += bassReact * 0.6;

        // Add star to galaxy
        color += star * starColor * brightness;

        // Add stellar wind/glow effect on high volume
        if (u_volume > 0.4) {
          float windDistance = length(uv - spiralPos);
          float wind = exp(-windDistance * (5.0 + u_volume * 10.0)) * u_volume * 0.2;
          color += wind * starColor * 0.5;
        }
      }
    }
  }

  // Galactic core
  float coreSize = 0.03 + dropEvent * 0.05 + u_volume * 0.04;
  float core = smoothCircle(uv, vec2(0.0), coreSize, 0.01);

  // Core glow expands with volume
  float coreGlow = exp(-centerDistance * (3.0 + u_volume * 7.0)) * (0.2 + u_volume * 0.6);

  vec3 coreColor = mix(
    vec3(0.8, 0.4, 0.1), // Orange core
    vec3(1.0, 0.9, 0.7), // White hot
    u_volume
  );

  color += (core * 2.0 + coreGlow) * coreColor;

  // Galactic dust clouds (volume reactive)
  if (u_volume > 0.2) {
    float dustNoise = noise(uv * (4.0 + u_volume * 2.0) + time * 0.1);
    float dustDensity = smoothstep(0.4, 0.8, dustNoise) * u_volume * 0.3;
    vec3 dustColor = vec3(0.1, 0.05, 0.2) * dustDensity;
    color += dustColor;
  }

  // Supernova flash on big drops
  if (dropEvent > 0.6) {
    float flash = exp(-centerDistance * 2.0) * (dropEvent - 0.6) * 2.5;
    color += vec3(1.0, 0.9, 0.8) * flash;
  }

  float finalAlpha = u_opacity * (0.1 + energyLevel * 0.3 + u_volume * 0.5);
  finalAlpha = clamp(finalAlpha, 0.0, 0.9);

  gl_FragColor = vec4(color, finalAlpha);
}