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

// Conway's Game of Life rules
float gameOfLifeRule(float center, float neighbors) {
  // Standard Game of Life rules
  if (center > 0.5) {
    // Cell is alive
    if (neighbors < 2.0) return 0.0; // Dies from underpopulation
    if (neighbors > 3.0) return 0.0; // Dies from overpopulation
    return 1.0; // Survives
  } else {
    // Cell is dead
    if (neighbors > 2.9 && neighbors < 3.1) return 1.0; // Born from reproduction
    return 0.0; // Stays dead
  }
}

// Elementary cellular automaton (Rule 30/110/184)
float elementaryRule(float left, float center, float right, float rule) {
  // Convert to binary representation
  float pattern = left * 4.0 + center * 2.0 + right;

  // Rule 30 (chaotic)
  if (rule < 1.0) {
    if (pattern > 6.5) return 0.0; // 111 -> 0
    if (pattern > 5.5) return 0.0; // 110 -> 0
    if (pattern > 4.5) return 0.0; // 101 -> 0
    if (pattern > 3.5) return 1.0; // 100 -> 1
    if (pattern > 2.5) return 1.0; // 011 -> 1
    if (pattern > 1.5) return 1.0; // 010 -> 1
    if (pattern > 0.5) return 1.0; // 001 -> 1
    return 0.0; // 000 -> 0
  }
  // Rule 110 (complex/universal)
  else if (rule < 2.0) {
    if (pattern > 6.5) return 0.0; // 111 -> 0
    if (pattern > 5.5) return 1.0; // 110 -> 1
    if (pattern > 4.5) return 1.0; // 101 -> 1
    if (pattern > 3.5) return 0.0; // 100 -> 0
    if (pattern > 2.5) return 1.0; // 011 -> 1
    if (pattern > 1.5) return 1.0; // 010 -> 1
    if (pattern > 0.5) return 1.0; // 001 -> 1
    return 0.0; // 000 -> 0
  }
  // Rule 184 (traffic flow)
  else {
    if (pattern > 6.5) return 1.0; // 111 -> 1
    if (pattern > 5.5) return 0.0; // 110 -> 0
    if (pattern > 4.5) return 1.0; // 101 -> 1
    if (pattern > 3.5) return 1.0; // 100 -> 1
    if (pattern > 2.5) return 1.0; // 011 -> 1
    if (pattern > 1.5) return 0.0; // 010 -> 0
    if (pattern > 0.5) return 0.0; // 001 -> 0
    return 0.0; // 000 -> 0
  }
}

// Langton's Ant cellular automaton
vec2 langtonAnt(vec2 pos, vec2 dir, float cellState) {
  if (cellState > 0.5) {
    // On black cell: turn right
    return vec2(-dir.y, dir.x);
  } else {
    // On white cell: turn left
    return vec2(dir.y, -dir.x);
  }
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

  // CELLULAR AUTOMATA VISUALIZATION
  float gridSize = 20.0 + u_volume * 30.0; // 20-50 cells
  vec2 cellCoord = floor((uv + 1.0) * gridSize * 0.5);
  vec2 cellUV = fract((uv + 1.0) * gridSize * 0.5);

  // Game of Life simulation
  float gameSpeed = 0.5 + u_volume * 2.0;
  float generation = floor(time * gameSpeed);

  // Initialize with audio-reactive patterns
  float initialSeed = hash(cellCoord + vec2(generation * 0.1));
  float cellState = 0.0;

  // Different initialization patterns based on audio
  if (bassReact > 0.3) {
    // Glider patterns from bass
    float gliderPattern = hash(cellCoord + vec2(bassReact * 10.0));
    if (gliderPattern > 0.7) cellState = 1.0;
  }

  if (midReact > 0.3) {
    // Oscillator patterns from mid
    float oscillatorX = sin(cellCoord.x * 0.5 + generation * 0.2) * 0.5 + 0.5;
    float oscillatorY = cos(cellCoord.y * 0.5 + generation * 0.3) * 0.5 + 0.5;
    if (oscillatorX * oscillatorY > 0.6) cellState = 1.0;
  }

  if (trebleReact > 0.3) {
    // Random noise from treble
    float randomNoise = hash(cellCoord + vec2(generation, trebleReact * 5.0));
    if (randomNoise > 0.5) cellState = 1.0;
  }

  // Count neighbors for Game of Life
  float neighbors = 0.0;
  for (float dx = -1.0; dx <= 1.0; dx += 1.0) {
    for (float dy = -1.0; dy <= 1.0; dy += 1.0) {
      if (dx == 0.0 && dy == 0.0) continue;

      vec2 neighborCoord = cellCoord + vec2(dx, dy);
      float neighborSeed = hash(neighborCoord + vec2(generation * 0.1));

      // Neighbor state based on same rules
      float neighborState = 0.0;
      if (bassReact > 0.3 && hash(neighborCoord + vec2(bassReact * 10.0)) > 0.7) neighborState = 1.0;
      if (midReact > 0.3) {
        float nOscX = sin(neighborCoord.x * 0.5 + generation * 0.2) * 0.5 + 0.5;
        float nOscY = cos(neighborCoord.y * 0.5 + generation * 0.3) * 0.5 + 0.5;
        if (nOscX * nOscY > 0.6) neighborState = 1.0;
      }
      if (trebleReact > 0.3 && hash(neighborCoord + vec2(generation, trebleReact * 5.0)) > 0.5) neighborState = 1.0;

      neighbors += neighborState;
    }
  }

  // Apply Game of Life rules
  float nextState = gameOfLifeRule(cellState, neighbors);

  // Elementary cellular automaton overlay
  if (abs(uv.y) < 0.1 && u_volume > 0.4) {
    float rowY = floor((uv.y + 0.1) * 10.0);
    float timeStep = floor(time * 3.0) - rowY;

    vec2 elemCoord = vec2(floor((uv.x + 1.0) * gridSize * 0.5), timeStep);

    float leftState = hash(elemCoord + vec2(-1.0, 0.0) + bassReact) > 0.5 ? 1.0 : 0.0;
    float centerState = hash(elemCoord + midReact) > 0.5 ? 1.0 : 0.0;
    float rightState = hash(elemCoord + vec2(1.0, 0.0) + trebleReact) > 0.5 ? 1.0 : 0.0;

    float rule = floor(spectralCentroid * 3.0);
    float elemState = elementaryRule(leftState, centerState, rightState, rule);

    nextState = nextState > (elemState * 0.8) ? nextState : (elemState * 0.8);
  }

  // Langton's Ant overlay
  if (u_volume > 0.6) {
    vec2 antPos = vec2(sin(time * 2.0 + bassReact), cos(time * 1.5 + midReact)) * 0.5;
    float antDist = length(cellCoord / gridSize * 2.0 - antPos);

    if (antDist < 0.1) {
      float antTrail = 1.0 - antDist * 10.0;
      nextState = nextState > antTrail ? nextState : antTrail;
    }
  }

  // Cell visualization
  float cellBorder = smoothstep(0.05, 0.15, min(cellUV.x, cellUV.y)) *
                    smoothstep(0.05, 0.15, min(1.0 - cellUV.x, 1.0 - cellUV.y));

  float cellFill = smoothstep(0.15, 0.85, min(cellUV.x, cellUV.y)) *
                  smoothstep(0.15, 0.85, min(1.0 - cellUV.x, 1.0 - cellUV.y));

  // Cell colors based on state and audio
  vec3 aliveColor = vec3(0.0);
  vec3 deadColor = vec3(0.0);

  if (nextState > 0.5) {
    // Alive cell colors
    aliveColor = vec3(0.2, 0.9, 0.3); // Base green

    // Modulate with audio
    aliveColor.r += spectralCentroid * 0.6 + u_colorShift * 0.5;
    aliveColor.g += (1.0 - spectralCentroid) * 0.4;
    aliveColor.b += sin(spectralCentroid * 6.28318 + u_colorShift) * 0.4;

    // Birth/survival effects
    if (cellState < 0.5) {
      // Birth - bright flash
      aliveColor += vec3(0.8, 0.8, 0.2) * (1.0 + bassPeak * 2.0);
    }

    color += cellFill * aliveColor * (0.6 + energyLevel * 0.6);
  } else {
    // Dead cell colors
    deadColor = vec3(0.1, 0.1, 0.2); // Dark blue base

    // Death fade effect
    if (cellState > 0.5) {
      float deathFade = 1.0 - generation * 0.1;
      deathFade = deathFade > 0.0 ? deathFade : 0.0;
      deadColor += vec3(0.8, 0.2, 0.2) * deathFade; // Red death
    }

    color += cellFill * deadColor * (0.3 + silenceEvent * 0.4);
  }

  // Grid lines
  color += cellBorder * vec3(0.3, 0.3, 0.4) * (0.5 + u_volume * 0.5);

  // Emergence patterns - complex behavior from simple rules
  if (energyLevel > 0.7) {
    float emergence = noise(uv * 5.0 + time * 2.0) * (energyLevel - 0.7) * 3.33;
    emergence = pow(emergence, 3.0) * 0.2;

    vec3 emergenceColor = vec3(
      emergence * (0.8 + sin(time * 3.0) * 0.2),
      emergence * (0.6 + cos(time * 4.0) * 0.3),
      emergence * (1.0 + sin(time * 5.0) * 0.1)
    );
    color += emergenceColor;
  }

  // Complexity indicators - measure of pattern complexity
  float complexity = abs(nextState - cellState) + neighbors / 8.0;
  complexity *= u_volume * 0.15;
  color += vec3(complexity * 0.4, complexity * 0.6, complexity * 0.8);

  // Self-organization during drops
  if (dropEvent > 0.6) {
    float organization = exp(-length(uv) * 1.5) * (dropEvent - 0.6) * 2.5;
    // Sudden pattern formation
    color += vec3(organization * 1.0, organization * 0.8, organization * 1.2);
  }

  // Critical transitions at peaks
  if (bassPeak > 0.7 || midPeak > 0.7 || treblePeak > 0.7) {
    float criticality = bassPeak > midPeak ? bassPeak : midPeak;
    criticality = criticality > treblePeak ? criticality : treblePeak;
    float criticalGlow = sin(time * 10.0 + length(uv) * 5.0) * criticality * 0.3;
    color += vec3(criticalGlow * 1.2, criticalGlow * 0.9, criticalGlow * 0.6);
  }

  float finalAlpha = u_opacity * (0.2 + energyLevel * 0.4 + u_volume * 0.4);
  finalAlpha = clamp(finalAlpha, 0.0, 0.95);

  gl_FragColor = vec4(color, finalAlpha);
}