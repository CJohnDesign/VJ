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

float v(in vec2 uv, float d, float o) {
    return 1.0 - smoothstep(0.0, d, distance(uv.x, 0.5 + sin(o + uv.y * 3.0) * 0.3));
}

vec4 b(vec2 uv, float o) {
    float d = 0.05 + abs(sin(o * 0.2)) * 0.25 * distance(uv.y + 0.5, 0.0);
    return vec4(v(uv + vec2(d * 0.25, 0.0), d, o), 0.0, 0.0, 1.0) +
           vec4(0.0, v(uv - vec2(0.015, 0.005), d, o), 0.0, 1.0) +
           vec4(0.0, 0.0, v(uv - vec2(d * 0.5, 0.015), d, o), 1.0);
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.y;
    uv *= 2.0; // Zoom out to see more waves

    // Audio-reactive time modulation
    float time = u_time * u_speed;
    float bassTime = time + u_bass * u_intensity * 2.0;
    float midTime = time * 2.0 + u_mid * u_intensity * 1.5;
    float trebleTime = time * 3.3 + u_treble * u_intensity * 1.0;

    vec4 fragColor = b(uv, bassTime) * 0.5 +
                     b(uv, midTime) * 0.5 +
                     b(uv + vec2(0.3, 0.0), trebleTime) * 0.5;

    gl_FragColor = vec4(fragColor.rgb, u_opacity);
}