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

// Fork of "Fractal_FBM" by celns. https://shadertoy.com/view/3tSBDV
// Simplified for slow, gorgeous fog motion

float random (in vec2 _st) {
    return fract(sin(dot(_st.xy, vec2(67.,113.))) * 3141.59);
}

// Based on Morgan McGuire @morgan3d
// https://www.shadertoy.com/view/4dS3Wd
float noise (in vec2 _st) {
    vec2 i = floor(_st);
    vec2 f = fract(_st);

    // Four corners in 2D of a tile
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));

    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(a, b, u.x) +
            (c - a)* u.y * (1.0 - u.x) +
            (d - b) * u.x * u.y;
}

#define NUM_OCTAVES 8
#define saturate(x) clamp(x, 0., 1.)
#define rot(a) mat2(cos(a), -sin(a), sin(a), cos(a))

// Beautiful, slow FBM function
float fbm ( in vec2 _st) {
    float v = 0.0;
    float a = abs(sin(u_time * u_speed * 0.05)) + 0.4; // Very slow amplitude variation

    vec2 shift = vec2(100.0);

    // Very gentle rotation - slow and graceful
    float rotationSpeed = 0.15 + u_time * u_speed * 0.02;
    mat2 rot = mat2(cos(rotationSpeed), sin(rotationSpeed),
                    -sin(rotationSpeed), cos(rotationSpeed));

    for (int i = 0; i < NUM_OCTAVES; ++i) {
        v += a * noise(_st);
        _st = rot * _st * 5.0 + shift;
        a *= 0.5;
    }
    return v;
}


void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy * 3.0;
    st.x *= u_resolution.x / u_resolution.y;

    // Slow time progression
    float time = u_time * u_speed;

    vec3 color = vec3(0.0);

    // Beautiful slow-moving fog patterns
    vec2 q = vec2(0.);
    q.x = fbm( st + 0.05 * sin(time * 0.1)); // Very slow sine motion
    q.y = fbm( st + 0.05 * cos(time * 0.08)); // Different slow rate

    // Nested FBM for complexity
    vec2 r = vec2(0.);
    r.x = fbm( st + 0.8*q + vec2(1.7,9.2) + 0.08*time );
    r.y = fbm( st + 0.8*q + vec2(8.3,2.8) + 0.06*time);

    float f = fbm(r);
    f = fbm(st * r);

    // Gorgeous, stable colors
    vec3 color1 = vec3(0.0745, 0.6667, 0.7216);
    vec3 color2 = vec3(0.2078, 0.9333, 0.898);

    // Gentle color shift
    float hue = time * 0.008 + u_colorShift; // Very slow color evolution
    color1 = vec3(
        sin(hue) * 0.2 + color1.r,
        sin(hue + 2.094) * 0.2 + color1.g,
        sin(hue + 4.188) * 0.2 + color1.b
    );

    color = mix(color1, color2, clamp((f*f)*4.0,0.0,1.0));

    // Mix with dark blue for depth
    color = mix(color,
                vec3(0,0,0.164706),
                clamp(length(q),0.0,1.0));

    // Very gentle time-based color variations
    vec3 timeColor = vec3(
        abs(cos(time * 0.006)),
        abs(sin(time * 0.004)),
        sin(time * 0.003) * sin(time * 0.003)
    ) + 0.1;

    color = mix(color, timeColor, clamp(length(r.x),0.0,1.0) * 0.3);

    // Beautiful final processing
    vec3 finalColor = (f*f*f + 0.6*f*f + 0.5*f) * color;
    finalColor = finalColor * finalColor;

    // Very gentle brightness modulation
    finalColor *= (0.85 + 0.15 * sin(time * 0.2));

    gl_FragColor = vec4(finalColor, u_opacity);
}