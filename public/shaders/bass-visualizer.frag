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
  float bassReact = u_bass * u_intensity * 3.0;

  vec3 finalColor = vec3(0.0);

  // Bass-reactive vertical bars
  float numBars = 32.0;
  float barWidth = 2.0 / numBars;
  float barIndex = floor((uv.x + 1.0) / barWidth);

  // Each bar reacts differently to bass
  float barPhase = barIndex * 0.2;
  float barHeight = bassReact * (0.5 + sin(time * 2.0 + barPhase) * 0.3);
  barHeight += u_volume * 0.5;

  // Create the bar
  float bar = smoothstep(-barHeight, -barHeight + 0.1, uv.y) *
              smoothstep(barHeight + 0.1, barHeight, uv.y);

  // Bar color based on height and position
  float hue = barIndex / numBars + time * 0.5 + u_colorShift;
  vec3 barColor = vec3(
    sin(hue * 6.28) * 0.5 + 0.5,
    sin((hue + 0.33) * 6.28) * 0.5 + 0.5,
    sin((hue + 0.66) * 6.28) * 0.5 + 0.5
  );

  // Enhance bass frequencies with red/orange
  barColor = mix(barColor, vec3(1.0, 0.3, 0.0), bassReact * 0.7);

  finalColor += bar * barColor * (1.0 + bassReact);

  // Add frequency spectrum visualization
  float freqLine = abs(uv.y);
  freqLine = 1.0 - smoothstep(0.0, 0.02, freqLine - bassReact * 0.3);

  vec3 freqColor = vec3(1.0, 0.8, 0.2) * bassReact;
  finalColor += freqLine * freqColor * 0.5;

  // Central bass impact
  float impact = exp(-length(uv) * (3.0 - bassReact * 2.0)) * bassReact;
  finalColor += impact * vec3(1.0, 0.2, 0.4);

  // Bass kick flash
  if (bassReact > 1.5) {
    finalColor += vec3(1.0) * (bassReact - 1.5) * 0.3;
  }

  gl_FragColor = vec4(finalColor * u_opacity, u_opacity);
}