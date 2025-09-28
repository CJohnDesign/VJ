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

float noise(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float fbm(vec2 st) {
  float value = 0.0;
  float amplitude = 0.5;

  for (int i = 0; i < 4; i++) {
    value += amplitude * (noise(st) * 2.0 - 1.0);
    st *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  float time = u_time * u_speed * 0.4;
  float trebleReact = u_treble * u_intensity;
  float midReact = u_mid * u_intensity;

  vec3 finalColor = vec3(0.0);

  // Create aurora-like flowing patterns
  vec2 flowPos = uv + vec2(
    fbm(uv * 2.0 + time * 0.5) * 0.1,
    fbm(uv * 3.0 + time * 0.3) * 0.15
  );

  // Multiple aurora layers
  for (int i = 0; i < 3; i++) {
    float fi = float(i);

    vec2 auroraPos = flowPos + vec2(sin(time + fi), cos(time * 0.7 + fi)) * 0.1;
    float aurora = fbm(auroraPos * (3.0 + fi * 2.0) + time * 0.2);

    // Create vertical aurora bands
    float band = sin(auroraPos.x * 8.0 + aurora * 2.0 + time);
    band = smoothstep(-0.3, 0.3, band);

    // Modify with audio
    aurora += (trebleReact + midReact) * 0.3;
    band *= (0.5 + trebleReact * 0.7);

    // Aurora colors (green, blue, purple)
    vec3 auroraColor;
    if (i == 0) {
      auroraColor = vec3(0.2, 0.8, 0.3); // Green
    } else if (i == 1) {
      auroraColor = vec3(0.3, 0.5, 0.9); // Blue
    } else {
      auroraColor = vec3(0.7, 0.3, 0.9); // Purple
    }

    // Apply color shift
    float hue = time * 0.1 + u_colorShift + fi * 0.5;
    auroraColor = mix(auroraColor, vec3(
      sin(hue) * 0.5 + 0.5,
      sin(hue + 2.094) * 0.5 + 0.5,
      sin(hue + 4.188) * 0.5 + 0.5
    ), 0.3);

    finalColor += aurora * band * auroraColor * (0.4 + fi * 0.2);
  }

  // Add shimmer effect
  float shimmer = fbm(uv * 15.0 + time * 2.0) * trebleReact;
  shimmer = smoothstep(0.6, 1.0, shimmer) * 0.3;

  finalColor += shimmer * vec3(0.9, 1.0, 0.8);

  // Add gentle glow at bottom (like horizon)
  float horizon = 1.0 - smoothstep(0.0, 0.3, uv.y);
  finalColor += horizon * vec3(0.1, 0.3, 0.2) * (0.5 + midReact);

  // Breathing intensity
  float breathe = sin(time * 0.8) * 0.2 + 0.8;
  breathe *= (1.0 + u_volume * 0.5);

  finalColor *= breathe;

  // Make transparent - only show aurora where there's actually color
  float intensity = length(finalColor);
  float alpha = smoothstep(0.05, 0.3, intensity) * u_opacity * 0.6; // Much more selective

  gl_FragColor = vec4(finalColor, alpha);
}