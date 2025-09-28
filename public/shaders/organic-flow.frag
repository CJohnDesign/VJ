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

float fbm(vec2 st) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 0.0;

  for (int i = 0; i < 5; i++) {
    value += amplitude * sin(st.x * frequency + u_time * u_speed * 0.5) *
             cos(st.y * frequency + u_time * u_speed * 0.3);
    st *= 2.0;
    amplitude *= 0.5;
    frequency += 1.0;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 pos = uv * 3.0;

  float time = u_time * u_speed * 0.6;

  // Create flowing organic patterns
  vec2 flow = vec2(
    fbm(pos + time * 0.2),
    fbm(pos + time * 0.3 + 100.0)
  );

  // Audio reactivity
  float trebleReact = u_treble * u_intensity;
  float midReact = u_mid * u_intensity;

  // Distort the flow based on audio
  flow += vec2(sin(time + trebleReact * 2.0), cos(time + midReact * 1.5)) * 0.3;

  float pattern = fbm(pos + flow * (0.5 + trebleReact * 0.5));

  // Create multiple layers of organic movement
  vec2 flow2 = vec2(
    sin(pos.x * 0.5 + time * 0.4) * cos(pos.y * 0.7 + time * 0.6),
    cos(pos.x * 0.6 + time * 0.5) * sin(pos.y * 0.4 + time * 0.3)
  ) * (0.4 + midReact * 0.3);

  float pattern2 = sin(pos.x + flow2.x + time) * cos(pos.y + flow2.y + time * 0.7);

  // Combine patterns - make more selective
  float rawPattern = (pattern + pattern2 * 0.6) * 0.5;

  // Create threshold for transparency - only show flowing parts
  float threshold = 0.3 + u_volume * 0.2;
  float finalPattern = smoothstep(threshold - 0.2, threshold + 0.2, rawPattern);

  // Smooth, organic color transitions
  float hueShift = time * 0.1 + u_colorShift + finalPattern * 0.5;
  vec3 color1 = vec3(0.3, 0.7, 1.0); // Soft blue
  vec3 color2 = vec3(0.7, 1.0, 0.3); // Soft green
  vec3 color3 = vec3(1.0, 0.7, 0.8); // Soft pink

  vec3 color = mix(color1, color2, sin(hueShift) * 0.5 + 0.5);
  color = mix(color, color3, sin(hueShift * 0.7 + 2.0) * 0.5 + 0.5);

  // Gentle brightness variation based on audio
  float brightness = 0.8 + u_volume * 0.3 + trebleReact * 0.2;
  color *= brightness;

  // Add subtle glow effect only where pattern exists
  float glow = smoothstep(0.2, 0.6, finalPattern);
  color += glow * vec3(0.1, 0.2, 0.3) * (1.0 + midReact);

  // Make alpha more transparent - only show the flowing organic parts
  float alpha = finalPattern * finalPattern * u_opacity * 0.3; // Much more transparent

  gl_FragColor = vec4(color * finalPattern, alpha);
}