precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_bass;
uniform float u_mid;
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

  vec3 finalColor = vec3(0.0);

  // Create horizon line effect
  float horizon = 0.0;
  float distortedY = uv.y + sin(uv.x * 3.0 + time * 2.0) * (0.1 + bassReact * 0.1);

  // Multiple horizon layers
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float layerY = -0.8 + fi * 0.3;

    float line = 1.0 - smoothstep(0.0, 0.02, abs(distortedY - layerY));

    // Perspective scaling
    float perspective = 1.0 - abs(layerY + 0.5) * 0.3;
    line *= perspective;

    // Color per layer
    float hue = fi * 0.3 + time * 0.2 + u_colorShift;
    vec3 lineColor = vec3(
      sin(hue) * 0.5 + 0.5,
      sin(hue + 2.094) * 0.5 + 0.5,
      sin(hue + 4.188) * 0.5 + 0.5
    );

    // Synthwave colors
    lineColor = mix(lineColor, vec3(1.0, 0.0, 0.8), 0.4); // Pink
    lineColor = mix(lineColor, vec3(0.0, 1.0, 1.0), sin(time + fi) * 0.3 + 0.3); // Cyan

    finalColor += line * lineColor * (1.0 + bassReact);
  }

  // Add glow effect
  float glow = exp(-abs(distortedY + 0.3) * (3.0 - bassReact)) * (0.3 + u_volume);
  finalColor += glow * vec3(0.8, 0.4, 1.0);

  // Scan lines for retro effect
  float scanlines = sin(gl_FragCoord.y * 2.0) * 0.05;
  finalColor += scanlines;

  gl_FragColor = vec4(finalColor * u_opacity, u_opacity);
}