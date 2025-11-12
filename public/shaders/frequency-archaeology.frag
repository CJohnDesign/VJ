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

// Original frequency archaeology pattern functions
vec2 f1(vec2 a) {
    return fract(a);
}

vec2 triangle_wave(vec2 a) {
    vec2 a2 = vec2(1.0, 0.5);
    vec2 a1 = a + a2;
    return abs(f1(a1 * (a2.x + a2.y)) - 0.5);
}

void main() {
    gl_FragColor = vec4(0.0);
    vec3 col = vec3(0.0);

    float t1 = 1.0; // Zoomed out to see larger pattern structures
    vec2 uv = gl_FragCoord.xy / u_resolution.x / t1 / 2.0;

    // Much slower time evolution with easing
    float easedTime = sin(u_time * u_speed * 0.1) * 0.5 + 0.5; // Smooth easing
    uv.y += (easedTime / 20.0 + easedTime / 30.0) / t1 / 8.0;

    vec2 t2 = vec2(0.0);
    bool b = true;

    // Original modulation
    uv.y = mod(uv.y, 0.25) + 0.5 - 0.125;
    uv.x = mod(uv.x, 0.25) + 0.5 - 0.125;

    // Original iterative algorithm with audio-reactive scaling
    for (int k = 0; k < 6; k++) {
        float bassReact = 0.0; // Disabled bass effect
        float smoothBass = 0.0;
        float iterScale = 1.5;
        uv = abs(0.5 - uv - t2) / iterScale;

        b = uv.y < uv.x;

        if (b) {
            uv = uv.yx;
        }

        float trebleReact = u_treble * u_intensity;
        float smoothTreble = trebleReact * trebleReact * (3.0 - 2.0 * trebleReact); // Smoothstep-like easing
        vec2 waveInput = uv - 0.5 + vec2(smoothTreble * 0.05, smoothTreble * 0.025);
        t2 = triangle_wave(waveInput).yx;

        uv = t2 - triangle_wave(uv.yx).yx * sign(0.5 - uv.y);

        vec2 uv1 = uv;

        col.x = max((t2.y + uv.x), col.x);

        col = abs(col - (1.0 + col.x * sign(uv1.x - uv1.y)));
    }

    // Audio-reactive color shifting instead of inversion
    float energyLevel = (u_bass + u_mid + u_treble) / 3.0 * u_intensity;
    float smoothEnergy = energyLevel * energyLevel * (3.0 - 2.0 * energyLevel); // Smoothstep easing

    if (!b) {
        col = abs(1.0 - col);
    }

    // Apply selective color shift based on energy
    col += vec3(smoothEnergy * 0.125, smoothEnergy * 0.05, smoothEnergy * 0.025);

    // Ensure color values are within valid range
    col = min(col, vec3(1.0));

    // Simple opacity
    float finalAlpha = u_opacity;

    gl_FragColor = vec4(col, finalAlpha);
}