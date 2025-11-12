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

  // DIGITAL RAIN SYSTEM
  // Number of rain columns based on volume
  float numColumns = 8.0 + u_volume * 24.0; // 8-32 columns
  float columnWidth = 2.0 / numColumns;

  for (float col = 0.0; col < 32.0; col += 1.0) {
    if (col >= numColumns) break;

    float x = -1.0 + (col + 0.5) * columnWidth;

    // Each column has its own timing and characteristics
    float columnSeed = hash(vec2(col, 0.0));
    float columnSpeed = 0.8 + columnSeed * 1.2; // Different fall speeds

    // Volume affects fall speed globally
    columnSpeed *= (1.0 + u_volume * 2.0);

    // Frequency-specific speed modulation
    float freqMod = mod(col, 3.0);
    if (freqMod < 1.0) {
      columnSpeed *= (1.0 + bassReact * 0.5);
    } else if (freqMod < 2.0) {
      columnSpeed *= (1.0 + midReact * 0.4);
    } else {
      columnSpeed *= (1.0 + trebleReact * 0.6);
    }

    // Rain drops in this column
    for (float drop = 0.0; drop < 15.0; drop += 1.0) {
      float dropSeed = hash(vec2(col, drop));

      // Drop starting position and timing
      float dropPhase = dropSeed * 6.28318 + time * columnSpeed;
      float y = 1.5 - mod(dropPhase, 3.0); // Falls from top to bottom

      // Skip if drop is outside visible area
      if (y < -1.5 || y > 1.5) continue;

      vec2 dropPos = vec2(x, y);

      // Drop size varies with audio and position
      float dropSize = 0.015 + u_volume * 0.02;

      // Drops get smaller as they fall (fade out)
      float fadeout = smoothstep(-1.5, 1.5, y);
      dropSize *= fadeout;

      // Audio-reactive size modulation
      float audioMod = 0.0;
      if (freqMod < 1.0) {
        audioMod = bassReact * sin(dropPhase + time * 2.0);
      } else if (freqMod < 2.0) {
        audioMod = midReact * cos(dropPhase + time * 3.0);
      } else {
        audioMod = trebleReact * sin(dropPhase + time * 4.0);
      }
      dropSize += audioMod * 0.01;

      // Create drop
      float dist = length(uv - dropPos);
      float drop_circle = 1.0 - smoothstep(0.0, dropSize, dist);

      // Rain trail effect
      float trailLength = 0.1 + u_volume * 0.3;
      if (uv.x > dropPos.x - columnWidth * 0.5 && uv.x < dropPos.x + columnWidth * 0.5) {
        if (uv.y < dropPos.y && uv.y > dropPos.y - trailLength) {
          float trailFade = 1.0 - (dropPos.y - uv.y) / trailLength;
          drop_circle = max(drop_circle, trailFade * 0.3);
        }
      }

      // Drop color based on audio characteristics
      vec3 dropColor = vec3(0.0, 0.8, 0.2); // Base green

      // Spectral coloring
      dropColor.r += spectralCentroid * 0.6 + u_colorShift * 0.5;
      dropColor.g += (1.0 - spectralCentroid) * 0.4;
      dropColor.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.3;

      // Peak highlights
      if (bassPeak > 0.5) dropColor.b += 0.5;
      if (midPeak > 0.5) dropColor.g += 0.3;
      if (treblePeak > 0.5) dropColor.r += 0.4;

      // Drop brightness varies with position and audio
      float brightness = fadeout * (0.3 + energyLevel * 0.7);
      brightness *= (1.0 - silenceEvent * 0.5);

      // Add drop to scene
      color += drop_circle * dropColor * brightness;

      // Add glow effect on high volume
      if (u_volume > 0.5) {
        float glow = exp(-dist * (8.0 + u_volume * 12.0)) * u_volume * 0.2;
        color += glow * dropColor * 0.5;
      }
    }
  }

  // Digital rain background scanning lines
  if (u_volume > 0.2) {
    float scanline = sin(uv.y * 100.0 + time * 20.0) * 0.02 * u_volume;
    color += vec3(0.0, scanline, scanline * 0.5);
  }

  // Matrix-style flash effect on drops
  if (dropEvent > 0.5) {
    float flash = exp(-time + floor(time * 8.0) / 8.0) * (dropEvent - 0.5) * 2.0;
    color += vec3(0.0, flash, flash * 0.5);
  }

  // Digital glitch effect on high energy
  if (energyLevel > 0.7) {
    float glitch = noise(uv * 20.0 + time * 10.0) * (energyLevel - 0.7) * 0.3;
    color.g += glitch;
    color.r += glitch * 0.3;
  }

  // Rain intensity falls off during silence
  color *= (1.0 - silenceEvent * 0.7);

  float finalAlpha = u_opacity * (0.1 + energyLevel * 0.4 + u_volume * 0.5);
  finalAlpha = clamp(finalAlpha, 0.0, 0.9);

  gl_FragColor = vec4(color, finalAlpha);
}