precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_bass;
uniform float u_volume;
uniform float u_opacity;
uniform float u_speed;
uniform float u_intensity;
uniform float u_colorShift;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  float time = u_time * u_speed;
  float bassReact = u_bass * u_intensity;

  // Digital noise blocks
  vec2 blockUV = floor(uv * vec2(20.0, 15.0) * (1.0 + bassReact)) / vec2(20.0, 15.0);
  float blockNoise = random(blockUV + floor(time * 10.0));

  // Horizontal glitch lines
  float lineNoise = random(vec2(0.0, floor(uv.y * 100.0 + time * 20.0)));
  float horizontalGlitch = step(0.95, lineNoise) * (0.5 + bassReact);

  // RGB channel separation
  vec2 redOffset = vec2(sin(time * 15.0 + bassReact * 10.0) * 0.01, 0.0);
  vec2 greenOffset = vec2(0.0);
  vec2 blueOffset = vec2(cos(time * 12.0 + bassReact * 8.0) * -0.01, 0.0);

  // Sample colors with offsets
  float red = step(0.3, blockNoise + horizontalGlitch);
  float green = step(0.4, random(blockUV + vec2(1.0, 0.0) + floor(time * 8.0)));
  float blue = step(0.2, random(blockUV + vec2(0.0, 1.0) + floor(time * 6.0)));

  vec3 color = vec3(red, green, blue);

  // Add color shifting
  float hue = time * 0.5 + u_colorShift;
  vec3 glitchColor = vec3(
    sin(hue) * 0.5 + 0.5,
    sin(hue + 2.094) * 0.5 + 0.5,
    sin(hue + 4.188) * 0.5 + 0.5
  );

  color = mix(color, glitchColor, 0.6);

  // Vertical bars
  float barPattern = step(0.8, random(vec2(floor(uv.x * 8.0), floor(time * 5.0))));
  color += vec3(barPattern * 0.3);

  // Scan lines
  float scanLine = sin(uv.y * 800.0 + time * 10.0) * 0.04;
  color += vec3(scanLine);

  // Audio-reactive intensity
  color *= (0.3 + u_volume * 2.0 + bassReact);

  // Random flicker
  if (random(vec2(time)) > 0.98) {
    color = vec3(1.0);
  }

  // Digital corruption effect
  if (random(blockUV + time) > 0.9 + bassReact * 0.1) {
    color = mix(color, vec3(random(blockUV), random(blockUV + 1.0), random(blockUV + 2.0)), 0.8);
  }

  gl_FragColor = vec4(color * u_opacity, u_opacity);
}