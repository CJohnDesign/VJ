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

// QUANTUM NOISE - REALITY GLITCHES!
float quantumNoise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// QUANTUM SUPERPOSITION - MULTIPLE REALITIES!
float Superposition(float a, float b, float c, float d) {
    return (a + b + c + d) * 0.25;
}

// QUANTUM TUNNEL - CIRCLES EXIST IN MULTIPLE DIMENSIONS!
float quantumTunnel(vec2 uv, float energy) {
    float tunnel = 0.0;

    // MULTIPLE REALITY LAYERS!
    for(int dimension = 0; dimension < 4; dimension++) {
        float dimShift = float(dimension) * 0.5;
        vec2 dimUV = uv + vec2(sin(u_time * u_speed * (1.0 + dimShift)) * energy * 0.3,
                               cos(u_time * u_speed * (1.2 + dimShift)) * energy * 0.2);

        // QUANTUM PROBABILITY FIELD!
        float probability = quantumNoise(dimUV * 10.0 + u_time * u_speed * (1.0 + dimShift));
        tunnel += probability * (1.0 - float(dimension) * 0.2);
    }

    return tunnel * 0.25;
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;
    vec3 col = vec3(0.);

    float bassLevel = u_bass * u_intensity;
    float midLevel = u_mid * u_intensity;
    float trebleLevel = u_treble * u_intensity;
    float volumeLevel = u_volume * u_intensity;

    // QUANTUM ENERGY LEVELS!
    float quantumEnergy = bassLevel + midLevel + trebleLevel + volumeLevel;

    // UNCERTAINTY PRINCIPLE - EVERYTHING IS PROBABILISTIC!
    float uncertainty = quantumNoise(uv + u_time * u_speed * 0.1) * quantumEnergy;

    float r1 = 0. + uncertainty * 0.1;
    float r2 = 0.2 + quantumEnergy * 0.3 + uncertainty * 0.2;

    float c1 = 30. + quantumEnergy * 40. + sin(u_time * u_speed * 0.3) * 20.;
    float c2 = 25. + uncertainty * 30.;

    float t0 = u_time * u_speed * 2.;

    // QUANTUM HARMONICS - WAVE-PARTICLE DUALITY!
    float ta = t0 * .4 + quantumEnergy * 4.0 + uncertainty * 2.0;
    float tr = t0 * .03 + bassLevel * 0.1 + uncertainty * 0.05;
    float tn = t0 * .02 + midLevel * 0.08;

    // SCHRÖDINGER'S HARMONICS - EXIST IN SUPERPOSITION!
    float h1 = sin(t0 * .05 + quantumEnergy * 5.0);
    float h2 = cos(t0 * .08 + uncertainty * 8.0);
    float h3 = sin(t0 * .03 + trebleLevel * 6.0);
    float h4 = cos(t0 * .07 + bassLevel * 4.0);

    // QUANTUM SUPERPOSITION OF HARMONICS!
    float tVarD = Superposition(h1, h2, h3, h4) + uncertainty;

    // QUANTUM ROTATION - SPIN UP AND DOWN SIMULTANEOUSLY!
    float a1 = tr + quantumNoise(uv) * quantumEnergy;
    float a2 = -tr * 1.3 + uncertainty * 2.0;

    // SPLIT REALITY!
    vec2 uv1 = uv * rot(a1);
    vec2 uv2 = uv * rot(a2);
    uv = mix(uv1, uv2, quantumNoise(uv + u_time * u_speed * 0.1));

    uv *= c1 + (sin(tn + uncertainty * 3.0) * c2);

    vec2 gv = fract(uv) - .5;
    vec2 id = floor(uv) + .5;

    float m = 0.;

    // QUANTUM CIRCLES - EXIST IN PROBABILITY CLOUD!
    for(float y = -1.; y <= 1.; y++) {
        for(float x = -1.; x <= 1.; x++) {
            vec2 offs = vec2(x, y);
            float d = length(gv - offs);

            // QUANTUM DISTANCE - AFFECTED BY ENERGY FIELDS!
            d += quantumTunnel(gv + offs, quantumEnergy) * 0.1;

            float dist = length(id + offs) * (.2 + (tVarD * .3));
            float r = mix(r1, r2, sin(dist - ta + uncertainty * 5.0) * .5 + .5);

            // QUANTUM PROBABILITY - CIRCLE EXISTS BASED ON WAVE FUNCTION!
            float probability = quantumNoise(id + offs + u_time * u_speed * 0.1) * quantumEnergy;

            if(probability > 0.3) { // QUANTUM THRESHOLD!
                m += smoothstep(r + uncertainty * 0.1, r - 15. / u_resolution.y, d) * probability;
            }
        }
    }

    // QUANTUM DECOHERENCE - COLORS COLLAPSE INTO REALITY!
    col += vec3(m);

    // QUANTUM COLOR FIELD!
    col.r += quantumNoise(uv * 5.0 + u_time * u_speed * 0.2) * bassLevel * 0.5;
    col.g += quantumNoise(uv * 7.0 + u_time * u_speed * 0.3) * midLevel * 0.5;
    col.b += quantumNoise(uv * 9.0 + u_time * u_speed * 0.4) * trebleLevel * 0.5;

    // HEISENBERG UNCERTAINTY - CAN'T MEASURE POSITION AND MOMENTUM!
    col *= 1.0 + uncertainty * 0.8;

    gl_FragColor = vec4(col, u_opacity);
}