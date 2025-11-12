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

  // DNA HELIX SYSTEM
  // Helix parameters
  float helixRadius = 0.3 + u_volume * 0.2; // Volume affects helix width
  float helixPitch = 1.0 + u_volume * 2.0; // Volume affects helix tightness
  float helixSpeed = 0.5 + u_volume * 1.5; // Volume affects rotation speed

  // Number of base pairs along the helix
  float numBasePairs = 20.0 + u_volume * 30.0; // 20-50 base pairs

  // Create double helix
  for (float i = 0.0; i < 50.0; i += 1.0) {
    float baseActive = step(i, numBasePairs - 1.0);

    // Position along helix (Y axis)
    float y = (i / numBasePairs) * 2.0 - 1.0; // -1 to 1

    // Helix rotation angle
    float angle1 = (i / numBasePairs) * helixPitch * 6.28318 + time * helixSpeed;
    float angle2 = angle1 + 3.14159; // Opposite side of helix

    // Audio modulation of helix twist
    float audioTwist = 0.0;
    if (mod(i, 3.0) < 1.0) {
      audioTwist = bassReact * sin(time * 3.0 + i * 0.2) * 0.3;
    } else if (mod(i, 3.0) < 2.0) {
      audioTwist = midReact * cos(time * 4.0 + i * 0.3) * 0.2;
    } else {
      audioTwist = trebleReact * sin(time * 5.0 + i * 0.4) * 0.4;
    }

    angle1 += audioTwist;
    angle2 += audioTwist;

    // Calculate helix positions
    vec2 helix1 = vec2(cos(angle1) * helixRadius, y);
    vec2 helix2 = vec2(cos(angle2) * helixRadius, y);

    // Base pair size varies with audio
    float baseSize = 0.015 + u_volume * 0.02;

    // Frequency-specific size modulation
    if (mod(i, 3.0) < 1.0) {
      baseSize *= (1.0 + bassReact * 0.6);
    } else if (mod(i, 3.0) < 2.0) {
      baseSize *= (1.0 + midReact * 0.5);
    } else {
      baseSize *= (1.0 + trebleReact * 0.8);
    }

    // Peak events make bases pulse
    float peakMult = 1.0;
    if (bassPeak > 0.5) peakMult += bassPeak * 0.5;
    if (midPeak > 0.5) peakMult += midPeak * 0.4;
    if (treblePeak > 0.5) peakMult += treblePeak * 0.6;
    baseSize *= peakMult;

    // Create nucleotide bases (A, T, G, C represented by different colors)
    float base1dist = length(uv - helix1);
    float base2dist = length(uv - helix2);

    float base1 = 1.0 - smoothstep(0.0, baseSize, base1dist);
    float base2 = 1.0 - smoothstep(0.0, baseSize, base2dist);

    // Connecting bridge between base pairs
    vec2 bridgeDir = normalize(helix2 - helix1);
    vec2 toBridge = uv - helix1;
    float bridgeProj = dot(toBridge, bridgeDir);
    bridgeProj = clamp(bridgeProj, 0.0, length(helix2 - helix1));
    vec2 bridgePoint = helix1 + bridgeDir * bridgeProj;
    float bridgeDist = length(uv - bridgePoint);

    float bridgeWidth = 0.005 + u_volume * 0.01;
    float bridge = 1.0 - smoothstep(0.0, bridgeWidth, bridgeDist);
    bridge *= smoothstep(0.0, 0.02, bridgeProj) * smoothstep(length(helix2 - helix1) - 0.02, length(helix2 - helix1), bridgeProj);

    // Genetic code coloring (ATGC)
    vec3 base1Color, base2Color, bridgeColor;

    // Simulate genetic base pairs
    float basePairType = mod(hash(vec2(i, 0.0)) * 4.0, 4.0);

    if (basePairType < 1.0) {
      // Adenine-Thymine (A-T) - Red/Blue
      base1Color = vec3(0.8, 0.2, 0.2); // Adenine - Red
      base2Color = vec3(0.2, 0.2, 0.8); // Thymine - Blue
    } else if (basePairType < 2.0) {
      // Thymine-Adenine (T-A) - Blue/Red
      base1Color = vec3(0.2, 0.2, 0.8); // Thymine - Blue
      base2Color = vec3(0.8, 0.2, 0.2); // Adenine - Red
    } else if (basePairType < 3.0) {
      // Guanine-Cytosine (G-C) - Green/Yellow
      base1Color = vec3(0.2, 0.8, 0.2); // Guanine - Green
      base2Color = vec3(0.8, 0.8, 0.2); // Cytosine - Yellow
    } else {
      // Cytosine-Guanine (C-G) - Yellow/Green
      base1Color = vec3(0.8, 0.8, 0.2); // Cytosine - Yellow
      base2Color = vec3(0.2, 0.8, 0.2); // Guanine - Green
    }

    // Bridge color is mix of both bases
    bridgeColor = mix(base1Color, base2Color, 0.5);

    // Apply spectral modulation
    base1Color.r += spectralCentroid * 0.3 + u_colorShift * 0.4;
    base1Color.g += (1.0 - spectralCentroid) * 0.2;
    base1Color.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.2;

    base2Color.r += spectralCentroid * 0.3 + u_colorShift * 0.4;
    base2Color.g += (1.0 - spectralCentroid) * 0.2;
    base2Color.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.2;

    bridgeColor.r += spectralCentroid * 0.2 + u_colorShift * 0.3;
    bridgeColor.g += (1.0 - spectralCentroid) * 0.15;
    bridgeColor.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.15;

    // Base brightness
    float brightness = (0.4 + energyLevel * 0.6);
    brightness *= (1.0 - silenceEvent * 0.5);

    // Add glowing effects on high volume
    float glow1 = 0.0, glow2 = 0.0;
    if (u_volume > 0.3) {
      glow1 = exp(-base1dist * (8.0 + u_volume * 12.0)) * u_volume * 0.3;
      glow2 = exp(-base2dist * (8.0 + u_volume * 12.0)) * u_volume * 0.3;
    }

    // Add to scene
    color += (base1 + glow1) * base1Color * brightness * baseActive;
    color += (base2 + glow2) * base2Color * brightness * baseActive;
    color += bridge * bridgeColor * brightness * 0.7 * baseActive;
  }

  // DNA background field - genetic information pattern
  if (u_volume > 0.2) {
    float dnaField = noise(uv * (2.0 + u_volume * 3.0) + time * 0.3);
    dnaField = pow(dnaField, 3.0) * u_volume * 0.15;

    vec3 fieldColor = vec3(
      dnaField * (0.1 + trebleReact * 0.2),
      dnaField * (0.15 + midReact * 0.2),
      dnaField * (0.1 + bassReact * 0.3)
    );
    color += fieldColor;
  }

  // Genetic mutation flash on drops
  if (dropEvent > 0.6) {
    float mutation = exp(-length(uv) * 1.5) * (dropEvent - 0.6) * 2.5;
    // Mutation causes color shift - like radiation
    color += vec3(mutation * 0.8, mutation * 0.4, mutation * 0.9);
  }

  // DNA replication effect on high energy
  if (energyLevel > 0.8) {
    float replication = sin(uv.y * 10.0 + time * 8.0) * (energyLevel - 0.8) * 5.0;
    replication = replication > 0.0 ? replication * 0.3 : 0.0;
    color += vec3(replication * 0.5, replication * 0.8, replication * 0.6);
  }

  // Central axis visualization
  float axisWidth = 0.003 + u_volume * 0.007;
  float axis = 1.0 - smoothstep(0.0, axisWidth, abs(uv.x));
  axis *= smoothstep(-1.0, -0.9, uv.y) * smoothstep(0.9, 1.0, uv.y);

  vec3 axisColor = vec3(0.4, 0.4, 0.4) + vec3(energyLevel * 0.3);
  color += axis * axisColor;

  float finalAlpha = u_opacity * (0.1 + energyLevel * 0.3 + u_volume * 0.5);
  finalAlpha = clamp(finalAlpha, 0.0, 0.9);

  gl_FragColor = vec4(color, finalAlpha);
}