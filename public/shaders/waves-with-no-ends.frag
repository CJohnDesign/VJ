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

// Simple noise function to replace texture
float noise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// circle distance field
float circle(vec2 p, float r) {
    return length(p) - r;
}

// subtraction
float opS(float a, float b) {
    return max(a, -b);
}

// smooth minimum from iq
float opSU(float a, float b, float k) {
    float h = saturate(.5 + .5 * (b - a) / k);
    return mix(b, a, h) - k * h * (1. - h);
}

vec4 blend(vec4 c1, vec4 c2) {
    return vec4(mix(c1.rgb, c2.rgb, c2.a), max(c1.a, c2.a));
}

float Xor(float a, float b) {
    return a * (1. - b) + b * (1. - a);
}

vec4 wave(vec2 uv, float p, bool addwave) {
    float d;

    // Audio-reactive rotation
    float bassReact = u_bass * u_intensity * 0.5;
    uv *= rot(p + bassReact * 0.5);

    // Just simple circles
    d = circle(uv, p);

    // Simplified antialiasing without fwidth
    float pixelSize = 1.0 / min(u_resolution.x, u_resolution.y);
    float aa = pixelSize * 2.0;
    float lw = aa * u_resolution.y / 2000.;
    return vec4(vec3(smoothstep(-aa - lw, -lw, d)), 1. - smoothstep(lw, lw + aa, d));
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y; // set center to the middle of the screen
    vec3 col = vec3(0., 0., 0.); // black screen

    // Audio-reactive parameters
    float bassLevel = u_bass * u_intensity;
    float midLevel = u_mid * u_intensity;
    float trebleLevel = u_treble * u_intensity;
    float volumeLevel = u_volume * u_intensity;

    // ---- Play with the values - now audio reactive -----------------------------------------------------------------------------------------------

    float r1 = 0.; // 0 <> 1.5 for circles : smallest radius
    float r2 = 0.2 + bassLevel * 0.3; // bass affects max radius

    float c1 = 40. + midLevel * 20.; // mid frequencies affect base amount of cells
    float c2 = 18. + trebleLevel * 10.; // treble affects max amount of added cells ( c2 < c1 )

    float t0 = u_time * u_speed * 2.; // change global speed

    float ta = t0 * .2 + volumeLevel * 2.0; // volume affects animation amplitude
    float tr = t0 * .008 + bassLevel * 0.01; // bass affects starfield rotation
    float tn = t0 * .009 + midLevel * 0.005; // mid affects number of cells

    float th1 = t0 * .0002 + bassLevel * 0.001; // bass affects harmonic speed
    // calculate 4 harmonics
    float h1 = sin(th1);
    float th2 = t0 * .1 + trebleLevel * 0.05; // treble affects 2nd harmonic
    float h2 = 2. * h1 * (th2 / 1.1);
    float th3 = t0 * .11 + midLevel * 0.02;
    float h3 = 7. * h1 * (th3 / 7.);
    float th4 = t0 * .08 + bassLevel * 0.02;
    float h4 = 8. * h1 * (th4 / 8.3);
    float th5 = t0 * .12 + trebleLevel * 0.03;
    float h5 = 2. * h1 * (th2 / 9.4);
    float th6 = t0 * .13 + volumeLevel * 0.01;
    float h6 = 7. * h1 * (th3 / 13.5);
    float th7 = t0 * .05 + midLevel * 0.01;
    float h7 = 8. * h1 * (th4 / 14.6);

    // build a complex wave with all harmonics
    float tVarD = h1 + h2 + h3 + h4 + h5 + h6 + h7;

    // -----------------------------------------------------------------------------------------------

    // rotate the matrix
    float a = tr;
    float s = sin(a);
    float c = cos(a);
    uv *= mat2(c, -s, s, c);
    uv *= c1 + (sin(tn) * c2);

    vec2 gv = fract(uv) - .5; // set center of a single box
    vec2 id = floor(uv) + .5; // give each single box an id

    float m = 0.;

    // using the 8 cells surrounding main cell for drawing the circles
    for(float y = -1.; y <= 1.; y++) {
        for(float x = -1.; x <= 1.; x++) {
            vec2 offs = vec2(x, y);
            float d = length(gv - offs);
            float dist = length(id + offs) * (.25 + (tVarD * .25)); // make the diameters pulsate
            float r = mix(r1, r2, sin(dist - ta) * .5 + .5); // set min and max = animation amplitude

            m = Xor(m, smoothstep(r, r - 15. / u_resolution.y, d));
        }
    }

    col += m;

    gl_FragColor = vec4(col, u_opacity);
}