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

void main() {
    float t = u_time * u_speed * 3.14159;
    vec2 fragCoord = gl_FragCoord.xy - u_resolution.xy * 0.5;
    vec2 uv = fragCoord / u_resolution.y;
    uv *= 2.0;

    vec4 c = vec4(0.0);
    float f = 0.0;

    float a = atan(uv.y, uv.x);
    float d = length(uv);

    // Deep bass pulse effect
    float bassBoost = 1.0 + u_bass * u_intensity * 0.5;

    float s1 = -0.1;
    float s2 = s1 + (sin(t - d * 6.0) * 0.1 + 0.15) * bassBoost;

    for(float i = 0.0; i < 6.28; i += 6.28/128.0) {
        f += smoothstep(s1, s2, sin(a * 3.0 - t + sin(i - t) * 2.5) * 0.1 * d + (d - i * 0.4));
    }

    f += t;

    float spread = sin(t) * 0.1;
    c.rgb = sin((vec3(f - spread, f, f + spread)) * 6.0) * 0.5 + 0.5;

    gl_FragColor = vec4(c.rgb, u_opacity);
}