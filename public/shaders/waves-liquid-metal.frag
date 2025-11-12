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

// LIQUID DISTORTION - REALITY MELTS!
vec2 liquidDistort(vec2 uv, float intensity) {
    float wave1 = sin(uv.x * 8.0 + u_time * u_speed * 3.0) * intensity * 0.1;
    float wave2 = cos(uv.y * 6.0 + u_time * u_speed * 2.5) * intensity * 0.08;
    float wave3 = sin((uv.x + uv.y) * 4.0 + u_time * u_speed * 4.0) * intensity * 0.05;

    return uv + vec2(wave1 + wave3, wave2 + wave3);
}

// METALLIC SURFACE TENSION!
float surfaceTension(vec2 p1, vec2 p2, float strength) {
    float dist = length(p1 - p2);
    return exp(-dist * dist * strength);
}

// LIQUID XOR - METAL BLENDING!
float LiquidXor(float a, float b, float viscosity) {
    float blend = mix(a * (1. - b) + b * (1. - a), (a + b) * 0.5, viscosity);
    return blend;
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;

    float bassLevel = u_bass * u_intensity;
    float midLevel = u_mid * u_intensity;
    float trebleLevel = u_treble * u_intensity;
    float volumeLevel = u_volume * u_intensity;

    // LIQUID METAL PROPERTIES!
    float viscosity = 0.3 + midLevel * 0.5;
    float surfaceIntensity = 1.0 + bassLevel * 2.0;
    float flowRate = 1.0 + trebleLevel * 3.0;

    // MULTI-LAYER LIQUID DISTORTION!
    vec2 liquidUV1 = liquidDistort(uv, bassLevel + 0.5);
    vec2 liquidUV2 = liquidDistort(uv * 1.3, trebleLevel + 0.3);
    vec2 liquidUV3 = liquidDistort(uv * 0.7, midLevel + 0.4);

    vec3 col = vec3(0.);

    // PROCESS EACH LIQUID LAYER!
    for(int layer = 0; layer < 3; layer++) {
        vec2 currentUV = (layer == 0) ? liquidUV1 : (layer == 1) ? liquidUV2 : liquidUV3;
        float layerFlow = (layer == 0) ? bassLevel : (layer == 1) ? trebleLevel : midLevel;

        // LIQUID PARAMETERS!
        float r1 = 0.05 + layerFlow * 0.15;
        float r2 = 0.25 + layerFlow * 0.4;

        float c1 = 25. + layerFlow * 35.;
        float c2 = 20. + sin(u_time * u_speed * flowRate * (1.0 + layer * 0.5)) * 15.;

        float t0 = u_time * u_speed * flowRate * (1.5 + layer * 0.3);

        // LIQUID HARMONICS - FLOWING WAVES!
        float ta = t0 * .6 + layerFlow * 5.0;
        float tr = t0 * .04 * flowRate + layerFlow * 0.08;
        float tn = t0 * .03 * flowRate;

        // METALLIC HARMONICS!
        float h1 = sin(t0 * .12) * layerFlow * 2.0;
        float h2 = cos(t0 * .18) * surfaceIntensity * 1.5;
        float h3 = sin(t0 * .09) * viscosity * 3.0;

        float tVarD = h1 + h2 * sin(h3);

        // LIQUID METAL ROTATION - FLOWING MOTION!
        float a = tr + sin(t0 * 0.1) * layerFlow * 0.5;
        currentUV *= rot(a);

        // SURFACE TENSION SCALING!
        currentUV *= c1 + (sin(tn + layerFlow * 2.0) * c2);

        vec2 gv = fract(currentUV) - .5;
        vec2 id = floor(currentUV) + .5;

        float m = 0.;

        // LIQUID METAL DROPLETS!
        for(float y = -1.; y <= 1.; y++) {
            for(float x = -1.; x <= 1.; x++) {
                vec2 offs = vec2(x, y);
                vec2 pos = gv - offs;

                // APPLY LIQUID DISTORTION TO POSITION!
                pos = liquidDistort(pos, layerFlow * 0.5);

                float d = length(pos);

                // SURFACE TENSION BETWEEN DROPLETS!
                float tension = 0.0;
                for(float yy = -1.; yy <= 1.; yy++) {
                    for(float xx = -1.; xx <= 1.; xx++) {
                        if(xx == x && yy == y) continue;
                        vec2 neighborPos = gv - vec2(xx, yy);
                        tension += surfaceTension(pos, neighborPos, surfaceIntensity * 5.0);
                    }
                }

                float dist = length(id + offs) * (.2 + (tVarD * .3));
                float r = mix(r1, r2, sin(dist - ta + tension * 2.0) * .5 + .5);

                // LIQUID METAL BLENDING!
                float droplet = smoothstep(r + tension * 0.05, r - 20. / u_resolution.y, d);
                m = LiquidXor(m, droplet, viscosity);
            }
        }

        // METALLIC COLORS!
        vec3 layerColor = vec3(0.);
        if(layer == 0) {
            // CHROME - SILVER/BLUE
            layerColor = vec3(m * 0.9, m * 0.95, m) * (1.0 + bassLevel);
        } else if(layer == 1) {
            // COPPER - ORANGE/RED
            layerColor = vec3(m, m * 0.7, m * 0.3) * (1.0 + trebleLevel);
        } else {
            // GOLD - YELLOW/ORANGE
            layerColor = vec3(m, m * 0.8, m * 0.2) * (1.0 + midLevel);
        }

        col += layerColor * (0.4 + layerFlow * 0.6);
    }

    // LIQUID METAL REFLECTION!
    float reflection = sin(uv.x * 20.0 + u_time * u_speed * 5.0) *
                      cos(uv.y * 15.0 + u_time * u_speed * 4.0) *
                      volumeLevel * 0.3;
    col += vec3(reflection);

    // METALLIC SHEEN!
    col *= 1.0 + sin(length(uv) * 10.0 + u_time * u_speed * 3.0) * volumeLevel * 0.2;

    gl_FragColor = vec4(col, u_opacity);
}