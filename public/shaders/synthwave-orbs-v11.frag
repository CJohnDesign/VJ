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

// Electromagnetic wave equation
float emWave(vec2 p, vec2 source, float frequency, float amplitude, float time, float phase) {
  float distance = length(p - source);
  float waveValue = amplitude * sin(frequency * distance - time + phase);
  float attenuation = 1.0 / (1.0 + distance * 0.5);
  return waveValue * attenuation;
}

// Electric field visualization
vec2 electricField(vec2 p, vec2 charge, float strength) {
  vec2 r = p - charge;
  float dist = length(r);
  if (dist < 0.001) return vec2(0.0);

  float field = strength / (dist * dist + 0.001);
  return normalize(r) * field;
}

// Magnetic field visualization (circular around current)
vec2 magneticField(vec2 p, vec2 current, float strength) {
  vec2 r = p - current;
  float dist = length(r);
  if (dist < 0.001) return vec2(0.0);

  float field = strength / (dist + 0.001);
  // Perpendicular to radius vector
  return vec2(-r.y, r.x) * field / dist;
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
  float midPeak = detectPeak(midReact, 0.3);
  float treblePeak = detectPeak(trebleReact, 0.25);
  float dropEvent = detectDrop(u_volume, bassReact);
  float silenceEvent = detectSilence(u_volume);
  float spectralCentroid = calculateSpectralCentroid(bassReact, midReact, trebleReact);
  float energyLevel = (bassReact + midReact + trebleReact) / 3.0;

  vec3 color = vec3(0.0);

  // ELECTROMAGNETIC SPECTRUM VISUALIZATION
  float lightSpeed = 10.0 + u_volume * 15.0; // c approximation

  // Multiple wave sources with different frequencies
  float numSources = 3.0 + u_volume * 5.0; // 3-8 sources

  vec2 electricFieldTotal = vec2(0.0);
  vec2 magneticFieldTotal = vec2(0.0);
  float waveFieldTotal = 0.0;

  for (float i = 0.0; i < 8.0; i += 1.0) {
    float sourceActive = step(i, numSources - 1.0);

    float sourceSeed = hash(vec2(i, 0.0));
    float sourceSeed2 = hash(vec2(i, 1.0));

    // Wave source position
    vec2 sourcePos = vec2(
      (sourceSeed - 0.5) * 1.6,
      (sourceSeed2 - 0.5) * 1.6
    );

    // Frequency based on audio - different bands for different sources
    float frequency = 0.0;
    float amplitude = 0.0;
    vec3 waveColor = vec3(0.0);

    float sourceMod = mod(i, 3.0);
    if (sourceMod < 1.0) {
      // Radio waves (bass)
      frequency = 2.0 + bassReact * 3.0;
      amplitude = bassReact * 0.4;
      waveColor = vec3(1.0, 0.2, 0.2); // Red for radio
    } else if (sourceMod < 2.0) {
      // Visible light (mid)
      frequency = 8.0 + midReact * 8.0;
      amplitude = midReact * 0.5;
      waveColor = vec3(0.2, 1.0, 0.2); // Green for visible
    } else {
      // Gamma rays (treble)
      frequency = 20.0 + trebleReact * 20.0;
      amplitude = trebleReact * 0.3;
      waveColor = vec3(0.2, 0.2, 1.0); // Blue for gamma
    }

    // Phase modulation based on time and source
    float phase = i * 2.0 + sin(time * 0.5 + i) * u_volume * 2.0;

    // Electromagnetic wave propagation
    float wave = emWave(uv, sourcePos, frequency, amplitude, time * lightSpeed, phase);
    waveFieldTotal += wave;

    // Wave intensity visualization
    float waveIntensity = abs(wave) * 0.8;
    color += waveIntensity * waveColor;

    // Electric field from oscillating charge
    float chargeStrength = amplitude * sin(frequency * time + phase) * 0.3;
    vec2 eField = electricField(uv, sourcePos, chargeStrength) * sourceActive;
    electricFieldTotal += eField;

    // Magnetic field from oscillating current
    float currentStrength = amplitude * cos(frequency * time + phase) * 0.3;
    vec2 bField = magneticField(uv, sourcePos, currentStrength) * sourceActive;
    magneticFieldTotal += bField;

    // Point source visualization
    float sourceDist = length(uv - sourcePos);
    float sourceGlow = exp(-sourceDist * (8.0 + amplitude * 20.0)) * amplitude * 0.5 * sourceActive;
    color += sourceGlow * waveColor * (1.0 + sin(frequency * time + phase) * 0.5);
  }

  // Electric field lines visualization
  float eFieldMagnitude = length(electricFieldTotal);
  if (eFieldMagnitude > 0.1) {
    float eFieldIntensity = smoothstep(0.1, 0.5, eFieldMagnitude) * 0.3;
    vec3 eFieldColor = vec3(1.0, 1.0, 0.2); // Yellow for electric
    color += eFieldIntensity * eFieldColor;

    // Field line direction indicator
    vec2 eFieldDir = normalize(electricFieldTotal);
    float directionStripe = sin(dot(uv, eFieldDir) * 20.0 + time * 5.0);
    directionStripe = smoothstep(0.3, 0.7, directionStripe) * eFieldIntensity * 0.2;
    color += directionStripe * eFieldColor;
  }

  // Magnetic field lines visualization
  float bFieldMagnitude = length(magneticFieldTotal);
  if (bFieldMagnitude > 0.1) {
    float bFieldIntensity = smoothstep(0.1, 0.5, bFieldMagnitude) * 0.3;
    vec3 bFieldColor = vec3(0.2, 1.0, 1.0); // Cyan for magnetic
    color += bFieldIntensity * bFieldColor;

    // Circular magnetic field pattern
    float angle = atan(magneticFieldTotal.y, magneticFieldTotal.x);
    float circularPattern = sin(angle * 8.0 + time * 3.0);
    circularPattern = smoothstep(0.2, 0.8, circularPattern) * bFieldIntensity * 0.2;
    color += circularPattern * bFieldColor;
  }

  // Wave interference patterns
  float interference = waveFieldTotal;
  interference = smoothstep(-0.3, 0.3, interference);
  vec3 interferenceColor = mix(vec3(0.1, 0.0, 0.3), vec3(1.0, 0.8, 0.2), interference);
  color += interferenceColor * energyLevel * 0.2;

  // Polarization visualization
  if (u_volume > 0.4) {
    float polarization = sin(time * 8.0 + length(uv) * 10.0);
    polarization = abs(polarization) * (u_volume - 0.4) * 2.5;

    // Linear polarization stripes
    float polStripes = sin(uv.x * 20.0 + time * 2.0) * sin(uv.y * 20.0 + time * 2.0);
    polStripes = smoothstep(0.2, 0.8, polStripes) * polarization * 0.15;
    color += vec3(polStripes * 0.8, polStripes * 0.6, polStripes * 1.0);
  }

  // Doppler effect visualization during drops
  if (dropEvent > 0.5) {
    float doppler = (dropEvent - 0.5) * 2.0;
    // Frequency shift visualization
    float dopplerWave = sin(length(uv) * (15.0 + doppler * 10.0) - time * 20.0);
    dopplerWave = abs(dopplerWave) * doppler * 0.3;

    // Redshift/blueshift colors
    if (dopplerWave > 0.15) {
      color += vec3(dopplerWave * 1.2, dopplerWave * 0.4, dopplerWave * 0.2); // Redshift
    } else {
      color += vec3(dopplerWave * 0.2, dopplerWave * 0.4, dopplerWave * 1.2); // Blueshift
    }
  }

  // Photon particles at high energy
  if (energyLevel > 0.7) {
    for (float p = 0.0; p < 10.0; p += 1.0) {
      float photonSeed = hash(vec2(p, time * 2.0));
      float photonSeed2 = hash(vec2(p + 5.0, time * 2.0));

      vec2 photonPos = vec2(
        (photonSeed - 0.5) * 2.0,
        (photonSeed2 - 0.5) * 2.0
      );

      // Photon motion at light speed
      photonPos += vec2(cos(time * lightSpeed + p), sin(time * lightSpeed + p)) * 0.1;

      float photonDist = length(uv - photonPos);
      float photon = exp(-photonDist * 40.0) * (energyLevel - 0.7) * 3.33 * 0.2;

      // Photon energy determines color (Planck's relation)
      float energy = 0.5 + photonSeed * 0.5;
      vec3 photonColor = vec3(energy, 1.0 - energy, 0.5 + energy * 0.5);
      color += photon * photonColor;
    }
  }

  // Blackbody radiation during silence (thermal equilibrium)
  if (silenceEvent > 0.2) {
    float thermal = noise(uv * 8.0 + time * 0.5) * silenceEvent * 0.12;
    // Wien's displacement law colors
    vec3 thermalColor = vec3(
      thermal * (0.8 + sin(time * 0.3) * 0.2),
      thermal * (0.6 + cos(time * 0.4) * 0.2),
      thermal * (0.4 + sin(time * 0.5) * 0.3)
    );
    color += thermalColor;
  }

  // Spectral lines based on audio frequencies
  float spectralLine1 = smoothstep(0.48, 0.52, uv.y) * smoothstep(0.52, 0.48, uv.y);
  spectralLine1 *= bassReact * 0.4;
  color += spectralLine1 * vec3(1.0, 0.2, 0.2);

  float spectralLine2 = smoothstep(-0.02, 0.02, uv.y) * smoothstep(0.02, -0.02, uv.y);
  spectralLine2 *= midReact * 0.4;
  color += spectralLine2 * vec3(0.2, 1.0, 0.2);

  float spectralLine3 = smoothstep(-0.52, -0.48, uv.y) * smoothstep(-0.48, -0.52, uv.y);
  spectralLine3 *= trebleReact * 0.4;
  color += spectralLine3 * vec3(0.2, 0.2, 1.0);

  // Color modulation based on spectral centroid
  color.r += spectralCentroid * 0.3 + u_colorShift * 0.4;
  color.g += (1.0 - spectralCentroid) * 0.2;
  color.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.3;

  float finalAlpha = u_opacity * (0.2 + energyLevel * 0.4 + u_volume * 0.4);
  finalAlpha = clamp(finalAlpha, 0.0, 0.95);

  gl_FragColor = vec4(color, finalAlpha);
}