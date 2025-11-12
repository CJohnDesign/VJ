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

// KALEIDOSCOPE FOLD - REALITY MIRRORS ITSELF!
vec2 kaleidoscope(vec2 uv, float segments) {
    float angle = atan(uv.y, uv.x);
    float radius = length(uv);

    // Fold the angle to create kaleidoscope effect
    float segmentAngle = 6.28318 / segments;
    angle = mod(angle, segmentAngle);
    if (mod(floor(angle / segmentAngle * segments), 2.0) == 1.0) {
        angle = segmentAngle - angle;
    }

    return vec2(cos(angle), sin(angle)) * radius;
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;

    float bassLevel = u_bass * u_intensity;
    float midLevel = u_mid * u_intensity;
    float trebleLevel = u_treble * u_intensity;
    float volumeLevel = u_volume * u_intensity;

    // KALEIDOSCOPE SEGMENTS DRIVEN BY AUDIO!
    float segments = 6.0 + bassLevel * 12.0 + sin(u_time * u_speed * 0.1) * 4.0;

    // TRIPLE KALEIDOSCOPE LAYERS!
    vec2 uv1 = kaleidoscope(uv * (1.0 + midLevel), segments);
    vec2 uv2 = kaleidoscope(uv * (1.5 + trebleLevel), segments * 1.5);
    vec2 uv3 = kaleidoscope(uv * (0.7 + volumeLevel), segments * 0.8);

    vec3 col = vec3(0.);

    // PROCESS EACH KALEIDOSCOPE LAYER!
    for(int layer = 0; layer < 3; layer++) {
        vec2 currentUV = (layer == 0) ? uv1 : (layer == 1) ? uv2 : uv3;
        float layerIntensity = (layer == 0) ? bassLevel : (layer == 1) ? trebleLevel : midLevel;

        float r1 = 0. + layerIntensity * 0.1;
        float r2 = 0.3 + layerIntensity * 0.4;

        float c1 = 20. + layerIntensity * 30.;
        float c2 = 15. + sin(u_time * u_speed * (1.0 + layer * 0.5)) * 10.;

        float t0 = u_time * u_speed * (2.0 + layer);

        // LAYER-SPECIFIC HARMONICS!
        float ta = t0 * .3 + layerIntensity * 3.0;
        float tr = t0 * .02 * (1.0 + layer) + layerIntensity * 0.05;
        float tn = t0 * .015 * (1.0 + layer * 0.7);

        // CHAOTIC HARMONICS PER LAYER!
        float h1 = sin(t0 * .1 * (1.0 + layer)) * layerIntensity;
        float h2 = cos(t0 * .15 * (1.0 + layer * 2.0)) * layerIntensity * 2.0;
        float h3 = sin(t0 * .08 * (1.0 + layer * 1.5)) * layerIntensity * 1.5;

        float tVarD = h1 + h2 * cos(h3);

        // KALEIDOSCOPE ROTATION!
        float a = tr + sin(u_time * u_speed * 0.1 * (1.0 + layer)) * layerIntensity;
        currentUV *= rot(a);
        currentUV *= c1 + (sin(tn) * c2);

        vec2 gv = fract(currentUV) - .5;
        vec2 id = floor(currentUV) + .5;

        float m = 0.;

        // SMALLER LOOP FOR PERFORMANCE WITH 3 LAYERS!
        for(float y = -1.; y <= 1.; y++) {
            for(float x = -1.; x <= 1.; x++) {
                vec2 offs = vec2(x, y);
                float d = length(gv - offs);
                float dist = length(id + offs) * (.25 + (tVarD * .25));
                float r = mix(r1, r2, sin(dist - ta) * .5 + .5);

                m = Xor(m, smoothstep(r, r - 15. / u_resolution.y, d));
            }
        }

        // LAYER-SPECIFIC COLORS!
        vec3 layerColor = vec3(0.);
        if(layer == 0) layerColor = vec3(m, 0., m * 0.5); // MAGENTA
        if(layer == 1) layerColor = vec3(0., m, m * 0.8); // CYAN
        if(layer == 2) layerColor = vec3(m * 0.9, m * 0.7, 0.); // YELLOW

        col += layerColor * (0.5 + layerIntensity * 0.5);
    }

    // FINAL KALEIDOSCOPE COLOR CHAOS!
    col = mix(col, col.brg, sin(u_time * u_speed * 0.2) * 0.5 + 0.5);

    gl_FragColor = vec4(col, u_opacity);
}