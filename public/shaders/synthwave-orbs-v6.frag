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

  // PARTICLE STORM SYSTEM
  // Number of particles based on volume
  float numParticles = 20.0 + u_volume * 180.0; // 20-200 particles

  // Create chaotic particle field
  for (float i = 0.0; i < 200.0; i += 1.0) {
    if (i >= numParticles) break;

    float particleSeed = hash(vec2(i, 0.0));
    float particleSeed2 = hash(vec2(i, 1.0));

    // Particle motion - multiple overlapping flow fields
    float flowSpeed = 0.3 + u_volume * 1.2;

    // Primary vortex motion
    float vortexAngle = time * flowSpeed + particleSeed * 6.28318;
    float vortexRadius = 0.3 + sin(time * 0.8 + particleSeed * 10.0) * 0.4;
    vortexRadius *= (0.5 + u_volume * 1.0); // Volume expands the vortex

    // Secondary chaotic motion
    float chaosX = sin(time * 2.3 + particleSeed * 15.0) * 0.2;
    float chaosY = cos(time * 1.7 + particleSeed2 * 12.0) * 0.2;

    // Audio-reactive motion modulation
    float audioMotion = 0.0;
    float particleMod = mod(i, 3.0);
    if (particleMod < 1.0) {
      audioMotion = bassReact * sin(time * 3.0 + i * 0.1);
    } else if (particleMod < 2.0) {
      audioMotion = midReact * cos(time * 4.0 + i * 0.15);
    } else {
      audioMotion = trebleReact * sin(time * 5.0 + i * 0.2);
    }

    vec2 particlePos = vec2(
      cos(vortexAngle) * vortexRadius + chaosX + audioMotion * 0.3,
      sin(vortexAngle) * vortexRadius + chaosY + audioMotion * 0.2
    );

    // Drop event creates explosion effect
    if (dropEvent > 0.4) {
      float explosionForce = (dropEvent - 0.4) * 1.5;
      vec2 explosionDir = normalize(particlePos + vec2(particleSeed - 0.5, particleSeed2 - 0.5));
      particlePos += explosionDir * explosionForce * sin(time * 8.0 + i * 0.3);
    }

    // Particle size varies with audio and distance from center
    float particleSize = 0.008 + u_volume * 0.02;
    float distFromCenter = length(particlePos);
    particleSize *= (2.0 - distFromCenter); // Smaller particles further out

    // Audio size modulation
    if (particleMod < 1.0) {
      particleSize *= (1.0 + bassReact * 0.8);
    } else if (particleMod < 2.0) {
      particleSize *= (1.0 + midReact * 0.6);
    } else {
      particleSize *= (1.0 + trebleReact * 1.0);
    }

    // Peak events make particles grow
    if (bassPeak > 0.5) particleSize *= (1.0 + bassPeak);
    if (midPeak > 0.5) particleSize *= (1.0 + midPeak * 0.8);
    if (treblePeak > 0.5) particleSize *= (1.0 + treblePeak * 1.2);

    // Create particle
    float dist = length(uv - particlePos);
    float particle = 1.0 - smoothstep(0.0, particleSize, dist);

    // Particle trail effect
    float trailLength = 0.05 + u_volume * 0.15;
    vec2 velocity = vec2(
      -sin(vortexAngle) * vortexRadius * flowSpeed,
      cos(vortexAngle) * vortexRadius * flowSpeed
    );

    // Create motion blur trail
    for (float t = 0.0; t < 5.0; t += 1.0) {
      vec2 trailPos = particlePos - velocity * (t * 0.01);
      float trailDist = length(uv - trailPos);
      float trailFade = 1.0 - (t / 5.0);
      float trail = (1.0 - smoothstep(0.0, particleSize * 0.5, trailDist)) * trailFade * 0.3;
      particle = max(particle, trail);
    }

    // Particle color based on motion and audio
    float speed = length(velocity);
    vec3 particleColor = vec3(0.0);

    // Speed-based coloring
    particleColor.r = speed * 2.0 + trebleReact * 0.8;
    particleColor.g = (1.0 - speed) * 1.5 + midReact * 0.6;
    particleColor.b = sin(speed * 10.0) * 0.5 + 0.5 + bassReact * 1.0;

    // Spectral influence
    particleColor.r += spectralCentroid * 0.6 + u_colorShift * 0.5;
    particleColor.g += (1.0 - spectralCentroid) * 0.4;
    particleColor.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.4;

    // Distance-based color shift
    particleColor *= (1.0 + distFromCenter * 0.3);

    // Particle brightness
    float brightness = (0.4 + energyLevel * 0.8) * (2.0 - distFromCenter);
    brightness *= (1.0 - silenceEvent * 0.7);

    // Add particle glow on high volume
    float glow = 0.0;
    if (u_volume > 0.3) {
      glow = exp(-dist * (6.0 + u_volume * 15.0)) * u_volume * 0.4;
    }

    color += (particle + glow) * particleColor * brightness;
  }

  // Storm background turbulence
  float turbulence = noise(uv * (3.0 + u_volume * 4.0) + time * (1.0 + u_volume * 2.0));
  turbulence = pow(turbulence, 2.0) * u_volume * 0.2;

  vec3 turbulenceColor = vec3(
    turbulence * (0.3 + trebleReact * 0.4),
    turbulence * (0.2 + midReact * 0.3),
    turbulence * (0.4 + bassReact * 0.5)
  );
  color += turbulenceColor;

  // Electric arcs between particles on high energy
  if (energyLevel > 0.8) {
    float arcNoise = noise(uv * 15.0 + time * 5.0);
    if (arcNoise > 0.7) {
      float arc = (arcNoise - 0.7) * 3.333 * (energyLevel - 0.8) * 5.0;
      color += vec3(arc * 0.8, arc * 0.9, arc * 1.0);
    }
  }

  // Storm eye effect - calm center
  float eyeSize = 0.1 - u_volume * 0.05;
  float eyeDist = length(uv);
  if (eyeDist < eyeSize) {
    float eyeFade = 1.0 - (eyeDist / eyeSize);
    color *= (1.0 - eyeFade * 0.8);
  }

  // Chaos amplification on drops
  if (dropEvent > 0.5) {
    float chaos = noise(uv * 20.0 + time * 15.0) * (dropEvent - 0.5) * 2.0;
    color += vec3(chaos * 0.6, chaos * 0.4, chaos * 0.8);
  }

  float finalAlpha = u_opacity * (0.15 + energyLevel * 0.4 + u_volume * 0.45);
  finalAlpha = clamp(finalAlpha, 0.0, 0.95);

  gl_FragColor = vec4(color, finalAlpha);
}