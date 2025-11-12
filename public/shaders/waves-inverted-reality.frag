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

#define saturate(x) clamp(x, 0., 1.)
#define rot(a) mat2(cos(a), -sin(a), sin(a), cos(a))

float Xor(float a, float b) {
    return a * (1. - b) + b * (1. - a);
}

// INVERTED XOR - REALITY IS FLIPPED!
float InvertedXor(float a, float b) {
    return 1.0 - Xor(a, b);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;
    vec3 col = vec3(1., 1., 1.); // WHITE SCREEN - INVERTED REALITY!

    float bassLevel = u_bass * u_intensity;
    float midLevel = u_mid * u_intensity;
    float trebleLevel = u_treble * u_intensity;
    float volumeLevel = u_volume * u_intensity;

    // INVERTED PARAMETERS - EVERYTHING IS BACKWARDS!
    float r1 = 0.5 + bassLevel * 0.3; // START BIG!
    float r2 = 0.1 - trebleLevel * 0.05; // GET SMALLER!

    float c1 = 20. - midLevel * 10.; // FEWER CELLS WITH MORE MID!
    float c2 = 30. + volumeLevel * 20.; // MORE CHAOS WITH VOLUME!

    float t0 = -u_time * u_speed * 3.; // BACKWARDS TIME!

    // INVERTED HARMONICS - CHAOS MATH!
    float ta = t0 * .5 - volumeLevel * 3.0;
    float tr = -t0 * .02 + bassLevel * 0.05;
    float tn = -t0 * .03 + trebleLevel * 0.02;

    // HARMONIC INSANITY - MULTIPLY BY CHAOS!
    float th1 = t0 * .01 * bassLevel * 10.0;
    float h1 = cos(th1) * sin(th1 * 2.0); // CHAOS TRIG!
    float h2 = sin(t0 * .3 + trebleLevel * 5.0) * 3.0;
    float h3 = cos(t0 * .17 + midLevel * 7.0) * 2.0;
    float h4 = sin(t0 * .23 + volumeLevel * 4.0) * 1.5;

    float tVarD = h1 * h2 + h3 / (h4 + 0.1); // DIVIDE BY CHAOS!

    // INVERTED ROTATION - MULTIPLE DIRECTIONS!
    float a1 = tr;
    float a2 = -tr * 1.5 + bassLevel * 2.0;
    uv *= rot(a1);
    uv.x *= cos(a2);
    uv.y *= sin(a2);

    uv *= abs(c1 + (cos(tn) * c2)); // ABS FOR EXTRA CHAOS!

    vec2 gv = fract(uv) - .5;
    vec2 id = floor(uv) + .5;

    float m = 1.0; // START WITH WHITE!

    // INVERTED LOOP - CHAOS CIRCLES!
    for(float y = -2.; y <= 2.; y++) { // BIGGER LOOP!
        for(float x = -2.; x <= 2.; x++) {
            vec2 offs = vec2(x, y);
            float d = length(gv - offs);
            float dist = length(id + offs) * (.1 + abs(tVarD * .5));
            float r = mix(r2, r1, cos(dist + ta) * .5 + .5); // COSINE INSTEAD OF SINE!

            // INVERTED XOR WITH CHAOS!
            m = InvertedXor(m, smoothstep(r + 0.1, r - 20. / u_resolution.y, d));
        }
    }

    // SUBTRACT FROM WHITE INSTEAD OF ADD TO BLACK!
    col -= vec3(m);

    // CHAOS COLOR SHIFT!
    col = mix(col, col.brg, bassLevel);
    col = mix(col, col.gbr, trebleLevel);

    gl_FragColor = vec4(col, u_opacity);
}