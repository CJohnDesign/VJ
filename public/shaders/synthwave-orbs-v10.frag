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

// Sigmoid activation function
float sigmoid(float x) {
  return 1.0 / (1.0 + exp(-x));
}

// ReLU activation function
float relu(float x) {
  return x > 0.0 ? x : 0.0;
}

// Tanh activation function
float tanhActivation(float x) {
  // GLSL approximation of tanh function
  float ex = exp(2.0 * x);
  return (ex - 1.0) / (ex + 1.0);
}

// Neural network node
float neuron(vec2 p, vec2 center, float activation, float size) {
  float dist = length(p - center);
  float node = 1.0 - smoothstep(0.0, size, dist);
  return node * activation;
}

// Synaptic connection
float synapse(vec2 p, vec2 start, vec2 end, float strength, float time) {
  vec2 dir = normalize(end - start);
  vec2 toPoint = p - start;
  float projection = dot(toPoint, dir);
  projection = clamp(projection, 0.0, length(end - start));

  vec2 closestPoint = start + dir * projection;
  float dist = length(p - closestPoint);

  // Signal propagation along synapse
  float signalPos = mod(time * 3.0, length(end - start));
  float signalDist = abs(projection - signalPos);
  float signal = exp(-signalDist * 8.0) * strength;

  float connection = exp(-dist * 20.0) * strength * 0.3;
  return connection + signal;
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

  // NEURAL NETWORK VISUALIZATION
  // Multi-layer perceptron with 4 layers
  float layerSpacing = 0.6;
  float nodeSpacing = 0.25;

  // Layer configurations
  float layer1Nodes = 5.0; // Input layer
  float layer2Nodes = 8.0 + u_volume * 4.0; // Hidden layer 1
  float layer3Nodes = 6.0 + u_volume * 3.0; // Hidden layer 2
  float layer4Nodes = 3.0; // Output layer

  // Layer positions
  float layer1X = -1.0;
  float layer2X = -0.33;
  float layer3X = 0.33;
  float layer4X = 1.0;

  // Input layer (audio features)
  vec2 inputNodes[5];
  inputNodes[0] = vec2(layer1X, -0.5); // Bass
  inputNodes[1] = vec2(layer1X, -0.25); // Mid
  inputNodes[2] = vec2(layer1X, 0.0); // Treble
  inputNodes[3] = vec2(layer1X, 0.25); // Volume
  inputNodes[4] = vec2(layer1X, 0.5); // Spectral centroid

  float inputActivations[5];
  inputActivations[0] = bassReact;
  inputActivations[1] = midReact;
  inputActivations[2] = trebleReact;
  inputActivations[3] = u_volume;
  inputActivations[4] = spectralCentroid;

  // Draw input layer
  for (int i = 0; i < 5; i++) {
    float activation = inputActivations[i];
    float nodeSize = 0.03 + activation * 0.02;
    float nodeIntensity = neuron(uv, inputNodes[i], activation, nodeSize);

    vec3 nodeColor = vec3(0.2, 0.8, 0.4); // Input green
    nodeColor *= (0.5 + activation * 0.8);
    color += nodeIntensity * nodeColor;
  }

  // Hidden layer 1
  for (float h1 = 0.0; h1 < 12.0; h1 += 1.0) {
    float activeNodes = 8.0 + u_volume * 4.0; // Same as layer2Nodes but local
    if (h1 >= activeNodes) continue; // Skip inactive nodes

    float y = (h1 - activeNodes * 0.5 + 0.5) * nodeSpacing;
    vec2 nodePos = vec2(layer2X, y);

    // Calculate activation from weighted inputs
    float netInput = 0.0;
    for (int i = 0; i < 5; i++) {
      float weight = hash(vec2(float(i), h1)) * 2.0 - 1.0; // Random weight -1 to 1
      // Audio modulation of weights
      weight += sin(time * 2.0 + h1 + float(i)) * bassReact * 0.3;
      netInput += inputActivations[i] * weight;
    }

    float activation = sigmoid(netInput + sin(time + h1) * midReact * 0.5);
    float nodeSize = 0.025 + activation * 0.015;
    float nodeIntensity = neuron(uv, nodePos, activation, nodeSize);

    vec3 nodeColor = vec3(0.8, 0.4, 0.2); // Hidden orange
    nodeColor *= (0.3 + activation * 0.9);
    color += nodeIntensity * nodeColor;

    // Draw connections from input layer
    for (int i = 0; i < 5; i++) {
      float weight = hash(vec2(float(i), h1)) * 2.0 - 1.0;
      float connectionStrength = abs(weight) * activation * inputActivations[i];
      float synapseIntensity = synapse(uv, inputNodes[i], nodePos, connectionStrength, time + h1);

      vec3 synapseColor = weight > 0.0 ? vec3(0.0, 0.7, 1.0) : vec3(1.0, 0.3, 0.0);
      color += synapseIntensity * synapseColor * 0.4;
    }
  }

  // Hidden layer 2
  for (float h2 = 0.0; h2 < 9.0; h2 += 1.0) {
    float nodeActive = step(h2, layer3Nodes - 1.0);

    float y = (h2 - layer3Nodes * 0.5 + 0.5) * nodeSpacing;
    vec2 nodePos = vec2(layer3X, y);

    // Calculate activation from hidden layer 1
    float netInput = 0.0;
    for (float h1 = 0.0; h1 < layer2Nodes; h1 += 1.0) {
      float weight = hash(vec2(h1, h2 + 10.0)) * 2.0 - 1.0;
      weight += cos(time * 3.0 + h2 + h1) * trebleReact * 0.4;

      // Simplified activation from layer 1
      float h1Activation = sigmoid(bassReact + midReact * sin(h1));
      netInput += h1Activation * weight;
    }

    float activation = tanhActivation(netInput + cos(time * 1.5 + h2) * trebleReact);
    activation = (activation + 1.0) * 0.5; // Normalize to 0-1

    float nodeSize = 0.02 + activation * 0.02;
    float nodeIntensity = neuron(uv, nodePos, activation, nodeSize) * nodeActive;

    vec3 nodeColor = vec3(0.6, 0.2, 0.8); // Hidden purple
    nodeColor *= (0.4 + activation * 0.8);
    color += nodeIntensity * nodeColor;
  }

  // Output layer
  for (float outputNode = 0.0; outputNode < 3.0; outputNode += 1.0) {
    float y = (outputNode - 1.0) * nodeSpacing * 1.2;
    vec2 nodePos = vec2(layer4X, y);

    // Calculate final output activation
    float netInput = 0.0;
    for (float h2 = 0.0; h2 < layer3Nodes; h2 += 1.0) {
      float weight = hash(vec2(h2, outputNode + 20.0)) * 2.0 - 1.0;
      weight += sin(time * 4.0 + outputNode + h2) * energyLevel * 0.3;

      float h2Activation = sigmoid(energyLevel + sin(h2 + time));
      netInput += h2Activation * weight;
    }

    float activation = relu(netInput + sin(time * 2.0 + outputNode) * u_volume);
    activation = min(activation, 1.0); // Clamp to max 1

    float nodeSize = 0.035 + activation * 0.025;
    float nodeIntensity = neuron(uv, nodePos, activation, nodeSize);

    // Output colors represent different classifications
    vec3 nodeColor;
    if (outputNode == 0.0) nodeColor = vec3(1.0, 0.2, 0.2); // Red output
    else if (outputNode == 1.0) nodeColor = vec3(0.2, 1.0, 0.2); // Green output
    else nodeColor = vec3(0.2, 0.2, 1.0); // Blue output

    nodeColor *= (0.5 + activation * 0.7);
    color += nodeIntensity * nodeColor;

    // Draw connections from hidden layer 2
    for (float h2 = 0.0; h2 < layer3Nodes; h2 += 1.0) {
      float h2Y = (h2 - layer3Nodes * 0.5 + 0.5) * nodeSpacing;
      vec2 h2Pos = vec2(layer3X, h2Y);

      float weight = hash(vec2(h2, outputNode + 20.0)) * 2.0 - 1.0;
      float connectionStrength = abs(weight) * activation * 0.7;
      float synapseIntensity = synapse(uv, h2Pos, nodePos, connectionStrength, time + outputNode);

      vec3 synapseColor = weight > 0.0 ? vec3(0.0, 0.9, 0.6) : vec3(0.9, 0.4, 0.0);
      color += synapseIntensity * synapseColor * 0.3;
    }
  }

  // Neural plasticity - synaptic strengthening during peaks
  if (bassPeak > 0.5 || midPeak > 0.5 || treblePeak > 0.5) {
    float maxPeak = bassPeak > midPeak ? bassPeak : midPeak;
    maxPeak = maxPeak > treblePeak ? maxPeak : treblePeak;
    float plasticity = noise(uv * 10.0 + time * 5.0) * maxPeak;
    plasticity = smoothstep(0.6, 1.0, plasticity) * 0.3;
    color += vec3(plasticity * 1.2, plasticity * 0.8, plasticity * 1.5);
  }

  // Neural firing during drop events
  if (dropEvent > 0.6) {
    float firing = exp(-length(uv) * 1.5) * (dropEvent - 0.6) * 2.5;
    // Action potential spike
    color += vec3(firing * 1.5, firing * 1.8, firing * 0.8);
  }

  // Background neural activity
  float brainWaves = noise(uv * 5.0 + time * 1.0) * energyLevel * 0.08;
  color += vec3(brainWaves * 0.3, brainWaves * 0.4, brainWaves * 0.6);

  // Memory consolidation during silence
  if (silenceEvent > 0.3) {
    float memory = noise(uv * 3.0 + time * 0.2) * silenceEvent * 0.15;
    color += vec3(memory * 0.2, memory * 0.3, memory * 0.5);
  }

  // Attention mechanism highlight
  float attention = sin(time * 6.0) * 0.5 + 0.5;
  attention *= u_volume;
  if (attention > 0.7) {
    float focusGlow = exp(-length(uv) * 0.8) * (attention - 0.7) * 3.33 * 0.2;
    color += vec3(focusGlow * 0.9, focusGlow * 1.1, focusGlow * 0.7);
  }

  float finalAlpha = u_opacity * (0.15 + energyLevel * 0.35 + u_volume * 0.5);
  finalAlpha = clamp(finalAlpha, 0.0, 0.95);

  gl_FragColor = vec4(color, finalAlpha);
}