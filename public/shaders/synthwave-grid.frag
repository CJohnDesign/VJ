precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_bass;
uniform float u_volume;
uniform float u_opacity;
uniform float u_speed;
uniform float u_intensity;
uniform float u_colorShift;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = u_time * u_speed;
  float bassReact = u_bass * u_intensity;

  // Grid lines
  float gridSize = 0.1 + bassReact * 0.05;
  vec2 grid = abs(fract(uv / gridSize - 0.5) - 0.5);

  // Manual derivative approximation instead of fwidth
  vec2 fw = vec2(1.0 / u_resolution.x, 1.0 / u_resolution.y) / gridSize;
  grid = grid / fw;

  float line = min(grid.x, grid.y);
  float gridPattern = 1.0 - min(line, 1.0);

  // Perspective effect
  float perspective = 1.0 - abs(uv.y) * 0.5;
  gridPattern *= perspective;

  // Neon glow effect
  float glow = 1.0 / (1.0 + pow(line * 20.0, 2.0));
  gridPattern += glow * 0.5 * (1.0 + bassReact);

  // Color cycling
  vec3 color1 = vec3(1.0, 0.0, 0.5); // Hot pink
  vec3 color2 = vec3(0.0, 1.0, 1.0); // Cyan
  vec3 color3 = vec3(1.0, 0.5, 0.0); // Orange

  float colorCycle = sin(time * 0.5 + u_colorShift) * 0.5 + 0.5;
  vec3 color = mix(color1, color2, colorCycle);
  color = mix(color, color3, sin(time * 0.3 + u_colorShift * 0.7) * 0.5 + 0.5);

  // Audio reactivity
  color += vec3(0.2, 0.1, 0.3) * u_volume * 2.0;

  // Scanline effect
  float scanline = sin(uv.y * 800.0 + time * 10.0) * 0.04;
  gridPattern += scanline * (1.0 + bassReact);

  gl_FragColor = vec4(color * gridPattern * u_opacity, u_opacity);
}