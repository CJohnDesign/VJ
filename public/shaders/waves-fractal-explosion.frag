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

// FRACTAL ITERATION - INFINITE RECURSION!
vec2 fractalIterate(vec2 z, vec2 c, float power) {
    // z = z^power + c (generalized Mandelbrot)
    float r = length(z);
    float theta = atan(z.y, z.x) * power;
    return vec2(cos(theta), sin(theta)) * pow(r, power) + c;
}

// EXPLOSION DISTORTION - REALITY FRAGMENTS!
vec2 explosionField(vec2 uv, float intensity, float time) {
    float angle = atan(uv.y, uv.x);
    float radius = length(uv);

    // EXPLOSIVE EXPANSION!
    float explosion = sin(radius * 10.0 - time * 15.0) * intensity * 0.3;
    radius += explosion;

    // SPIRAL SHOCKWAVE!
    angle += sin(radius * 8.0 - time * 8.0) * intensity * 0.5;

    return vec2(cos(angle), sin(angle)) * radius;
}

// FRACTAL XOR - DIMENSIONAL BLEEDING!
float FractalXor(float a, float b, float complexity) {
    float fractal = fract(a * complexity) + fract(b * complexity);
    return mod(a + b + fractal, 1.0);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;

    float bassLevel = u_bass * u_intensity;
    float midLevel = u_mid * u_intensity;
    float trebleLevel = u_treble * u_intensity;
    float volumeLevel = u_volume * u_intensity;

    // FRACTAL EXPLOSION PARAMETERS!
    float explosionIntensity = bassLevel + volumeLevel;
    float fractalComplexity = 3.0 + midLevel * 7.0;
    float dimensionalShift = trebleLevel * 5.0;

    vec3 col = vec3(0.);

    // MULTIPLE FRACTAL DIMENSIONS!
    for(int dimension = 0; dimension < 5; dimension++) {
        float dimFloat = float(dimension);
        float dimScale = 1.0 + dimFloat * 0.3;
        vec2 dimUV = uv * dimScale;

        // FRACTAL EXPLOSION FIELD!
        dimUV = explosionField(dimUV, explosionIntensity, u_time * u_speed * (1.0 + dimFloat * 0.5));

        // FRACTAL ITERATION LOOP!
        vec2 z = dimUV;
        vec2 c = vec2(-0.7, 0.27015) + vec2(bassLevel * 0.3, trebleLevel * 0.3);
        float fractalPower = 2.0 + midLevel * 2.0;

        float fractalValue = 0.0;
        for(int i = 0; i < 8; i++) {
            if(length(z) > 4.0) break;

            z = fractalIterate(z, c, fractalPower);

            // ACCUMULATE FRACTAL ENERGY!
            float iFloat = float(i);
            fractalValue += exp(-length(z)) * (1.0 - iFloat * 0.1);
        }

        // APPLY FRACTAL TO GRID!
        float r1 = 0.02 + fractalValue * 0.1;
        float r2 = 0.2 + fractalValue * 0.4 + explosionIntensity * 0.3;

        float c1 = 20. + fractalComplexity * 10. + fractalValue * 20.;
        float c2 = 15. + sin(u_time * u_speed * (2.0 + dimFloat)) * 10.;

        float t0 = u_time * u_speed * (2.0 + dimFloat * 0.8);

        // FRACTAL HARMONICS!
        float ta = t0 * .8 + fractalValue * 8.0 + explosionIntensity * 3.0;
        float tr = t0 * .06 + dimensionalShift * 0.02;
        float tn = t0 * .04 + fractalComplexity * 0.01;

        // DIMENSIONAL HARMONICS!
        float h1 = sin(t0 * .15 + fractalValue * 10.0) * explosionIntensity;
        float h2 = cos(t0 * .22 + dimensionalShift) * fractalComplexity * 0.2;
        float h3 = sin(t0 * .11 + dimFloat) * 2.0;

        float tVarD = h1 + h2 * cos(h3 + fractalValue * 5.0);

        // FRACTAL ROTATION - DIMENSIONAL SPIRAL!
        float a = tr + fractalValue * 2.0 + sin(t0 * 0.1) * explosionIntensity;
        dimUV *= rot(a);

        dimUV *= c1 + (sin(tn + fractalValue * 3.0) * c2);

        vec2 gv = fract(dimUV) - .5;
        vec2 id = floor(dimUV) + .5;

        float m = 0.;

        // FRACTAL CIRCLE GENERATION!
        for(float y = -1.; y <= 1.; y++) {
            for(float x = -1.; x <= 1.; x++) {
                vec2 offs = vec2(x, y);
                float d = length(gv - offs);

                // FRACTAL DISTANCE MODULATION!
                d += sin(d * fractalComplexity + fractalValue * 10.0) * explosionIntensity * 0.1;

                float dist = length(id + offs) * (.15 + (tVarD * .4));
                float r = mix(r1, r2, sin(dist - ta + fractalValue * 8.0) * .5 + .5);

                // FRACTAL XOR BLENDING!
                float circle = smoothstep(r + fractalValue * 0.05, r - 25. / u_resolution.y, d);
                m = FractalXor(m, circle, fractalComplexity);
            }
        }

        // DIMENSIONAL COLORS!
        vec3 dimColor = vec3(0.);
        float colorPhase = dimFloat * 1.25664; // 2π/5

        dimColor.r = sin(colorPhase + fractalValue * 3.0) * 0.5 + 0.5;
        dimColor.g = sin(colorPhase + 2.094 + fractalValue * 3.0) * 0.5 + 0.5; // +2π/3
        dimColor.b = sin(colorPhase + 4.188 + fractalValue * 3.0) * 0.5 + 0.5; // +4π/3

        col += dimColor * m * (0.3 + explosionIntensity * 0.7);
    }

    // FRACTAL EXPLOSION SHOCKWAVE!
    float shockwave = sin(length(uv) * 20.0 - u_time * u_speed * 10.0) * explosionIntensity * 0.4;
    col += vec3(shockwave);

    // DIMENSIONAL BLEEDING!
    col = mix(col, col.brg, sin(u_time * u_speed * 0.3 + dimensionalShift) * 0.5);

    gl_FragColor = vec4(col, u_opacity);
}