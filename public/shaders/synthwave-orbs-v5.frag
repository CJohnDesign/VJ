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

// Fractal branch function
float fractalBranch(vec2 p, float angle, float length, float width, float time) {
  // Rotate point to branch direction
  mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 rp = rot * p;

  // Distance to branch line
  float distToLine = abs(rp.y);
  float alongBranch = rp.x;

  // Branch length modulation
  float branchLength = length * (0.5 + 0.5 * sin(time * 2.0 + angle));

  // Branch exists only within its length
  if (alongBranch < 0.0 || alongBranch > branchLength) return 0.0;

  // Branch width tapers toward the end
  float taper = 1.0 - alongBranch / branchLength;
  float branchWidth = width * taper;

  // Smooth branch edge
  return 1.0 - smoothstep(0.0, branchWidth, distToLine);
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

  // FRACTAL BLOOM SYSTEM
  float centerDist = length(uv);

  // Number of main branches based on volume
  float numMainBranches = 3.0 + u_volume * 5.0; // 3-8 main branches

  // Main trunk/stem from center
  float trunkWidth = 0.02 + u_volume * 0.03;
  float trunk = 1.0 - smoothstep(0.0, trunkWidth, abs(uv.x));
  trunk *= smoothstep(-1.0, 0.0, uv.y); // Only grows upward
  trunk *= smoothstep(0.0, 0.5 + u_volume * 0.5, uv.y); // Length based on volume

  // Trunk color - earthy base
  vec3 trunkColor = vec3(0.3, 0.2, 0.1) + vec3(bassReact * 0.2, midReact * 0.1, trebleReact * 0.1);
  color += trunk * trunkColor * (0.5 + energyLevel * 0.5);

  // Fractal branching system
  for (float generation = 0.0; generation < 4.0; generation += 1.0) {
    float genSize = pow(0.7, generation); // Each generation gets smaller
    float genCount = numMainBranches * pow(2.0, generation); // More branches each generation

    // Skip higher generations if volume is low
    if (generation > 0.0 && u_volume < generation * 0.25) continue;

    for (float branch = 0.0; branch < 32.0; branch += 1.0) {
      if (branch >= genCount) break;

      // Branch parameters
      float branchSeed = hash(vec2(generation, branch));
      float branchAngle = (branch / genCount) * 6.28318 + branchSeed * 0.5;

      // Add organic growth wobble
      branchAngle += sin(time * (1.0 + branchSeed) + generation) * 0.3;

      // Branch starting position (from center or previous generation)
      vec2 branchStart = vec2(0.0);
      if (generation > 0.0) {
        float parentDist = (generation - 1.0) * 0.2 + u_volume * 0.3;
        branchStart = vec2(cos(branchAngle), sin(branchAngle)) * parentDist;
      }

      // Branch length and width
      float branchLength = (0.3 + u_volume * 0.4) * genSize;
      float branchWidth = (0.015 + u_volume * 0.01) * genSize;

      // Audio modulation for branch growth
      float audioMod = 0.0;
      float branchMod = mod(branch, 3.0);
      if (branchMod < 1.0) {
        audioMod = bassReact * sin(time * 2.0 + branch * 0.5);
      } else if (branchMod < 2.0) {
        audioMod = midReact * cos(time * 3.0 + branch * 0.7);
      } else {
        audioMod = trebleReact * sin(time * 4.0 + branch * 0.9);
      }

      branchLength *= (1.0 + audioMod * 0.3);
      branchWidth *= (1.0 + audioMod * 0.2);

      // Create fractal branch
      vec2 branchPos = uv - branchStart;
      float branchValue = fractalBranch(branchPos, branchAngle, branchLength, branchWidth, time + generation);

      // Branch color evolution
      vec3 branchColor = vec3(0.0);
      if (generation == 0.0) {
        // Main branches - green to yellow
        branchColor = mix(vec3(0.2, 0.6, 0.1), vec3(0.6, 0.8, 0.2), u_volume);
      } else if (generation == 1.0) {
        // Secondary branches - yellow to orange
        branchColor = mix(vec3(0.6, 0.8, 0.2), vec3(0.9, 0.6, 0.1), u_volume);
      } else if (generation == 2.0) {
        // Tertiary branches - orange to red
        branchColor = mix(vec3(0.9, 0.6, 0.1), vec3(0.9, 0.3, 0.1), u_volume);
      } else {
        // Final generation - flowers/blooms
        branchColor = mix(vec3(0.9, 0.3, 0.1), vec3(1.0, 0.8, 0.9), u_volume);
      }

      // Spectral influence on color
      branchColor.r += spectralCentroid * 0.3 + u_colorShift * 0.4;
      branchColor.g += (1.0 - spectralCentroid) * 0.2;
      branchColor.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.2;

      // Peak highlights
      if (bassPeak > 0.5) branchColor *= 1.3;
      if (midPeak > 0.5) branchColor.g *= 1.4;
      if (treblePeak > 0.5) branchColor.r *= 1.2;

      // Branch brightness
      float brightness = genSize * (0.4 + energyLevel * 0.6);
      brightness *= (1.0 - silenceEvent * 0.5);

      color += branchValue * branchColor * brightness;
    }
  }

  // Bloom flowers at branch tips (high volume only)
  if (u_volume > 0.5) {
    for (float flower = 0.0; flower < 12.0; flower += 1.0) {
      float flowerAngle = (flower / 12.0) * 6.28318;
      float flowerDist = 0.4 + u_volume * 0.4;
      vec2 flowerPos = vec2(cos(flowerAngle), sin(flowerAngle)) * flowerDist;

      // Flower size pulses with audio
      float flowerSize = (0.02 + u_volume * 0.03) * (1.0 + sin(time * 5.0 + flower) * 0.3);

      // Add audio reactivity to flower size
      if (mod(flower, 3.0) < 1.0) flowerSize *= (1.0 + bassReact * 0.5);
      else if (mod(flower, 3.0) < 2.0) flowerSize *= (1.0 + midReact * 0.4);
      else flowerSize *= (1.0 + trebleReact * 0.6);

      float flowerDist2 = length(uv - flowerPos);
      float flower_circle = 1.0 - smoothstep(0.0, flowerSize, flowerDist2);

      // Flower petal glow
      float petalGlow = exp(-flowerDist2 * (5.0 + u_volume * 10.0)) * u_volume * 0.3;

      // Flower colors - bright and vibrant
      vec3 flowerColor = vec3(
        0.8 + 0.2 * sin(flower + spectralCentroid * 6.28318 + u_colorShift),
        0.6 + 0.4 * cos(flower + spectralCentroid * 4.0 + u_colorShift),
        0.9 + 0.1 * sin(flower * 2.0 + spectralCentroid * 8.0 + u_colorShift)
      );

      color += (flower_circle + petalGlow) * flowerColor * (u_volume - 0.5) * 2.0;
    }
  }

  // Organic background texture
  float bgTexture = noise(uv * 3.0 + time * 0.2) * u_volume * 0.1;
  color += vec3(0.05, 0.08, 0.03) * bgTexture;

  // Growth burst on drops
  if (dropEvent > 0.6) {
    float burst = exp(-centerDist * (2.0 + u_volume * 3.0)) * (dropEvent - 0.6) * 2.5;
    color += vec3(0.2, 0.8, 0.1) * burst;
  }

  float finalAlpha = u_opacity * (0.1 + energyLevel * 0.3 + u_volume * 0.5);
  finalAlpha = clamp(finalAlpha, 0.0, 0.9);

  gl_FragColor = vec4(color, finalAlpha);
}