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

#define PI 3.14159
#define NOISE 2 // Using Worley noise

// --- noise functions from https://www.shadertoy.com/view/XslGRr
// Created by inigo quilez - iq/2013
// License Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License.

const mat3 m = mat3( 0.00,  0.80,  0.60,
                    -0.80,  0.36, -0.48,
                    -0.60, -0.48,  0.64 );

float hash( float n ) {
    return fract(sin(n)*43758.5453);
}

float noise( in vec3 x ) { // in [0,1]
    vec3 p = floor(x);
    vec3 f = fract(x);

    f = f*f*(3.-2.*f);

    float n = p.x + p.y*57. + 113.*p.z;

    float res = mix(mix(mix( hash(n+  0.), hash(n+  1.),f.x),
                        mix( hash(n+ 57.), hash(n+ 58.),f.x),f.y),
                    mix(mix( hash(n+113.), hash(n+114.),f.x),
                        mix( hash(n+170.), hash(n+171.),f.x),f.y),f.z);
    return res;
}

float fbm( vec3 p ) { // in [0,1]
    float f;
    f  = 0.5000*noise( p ); p = m*p*2.02;
    f += 0.2500*noise( p ); p = m*p*2.03;
    f += 0.1250*noise( p ); p = m*p*2.01;
    f += 0.0625*noise( p );
    return f;
}
// --- End of: Created by inigo quilez --------------------

// more 2D noise
vec2 hash12( float n ) {
    return fract(sin(n+vec2(1.,12.345))*43758.5453);
}

float hash21( vec2 n ) {
    return hash(n.x+10.*n.y);
}

vec2 hash22( vec2 n ) {
    return hash12(n.x+10.*n.y);
}

float cell;   // id of closest cell
vec2  center; // center of closest cell

vec3 worley( vec2 p, float timeVal ) {
    vec3 d = vec3(1e15);
    vec2 ip = floor(p);
    for (float i=-2.; i<3.; i++)
        for (float j=-2.; j<3.; j++) {
            vec2 p0 = ip+vec2(i,j);
            float a0 = hash21(p0), a=5.*a0*timeVal+2.*PI*a0;
            vec2 dp=vec2(cos(a),sin(a));
            vec2  c = hash22(p0)*.5+.5*dp+p0-p;
            float d0 = dot(c,c);
            if      (d0<d.x) { d.yz=d.xy; d.x=d0; cell=hash21(p0); center=c;}
            else if (d0<d.y) { d.z =d.y ; d.y=d0; }
            else if (d0<d.z) {            d.z=d0; }
        }
    return sqrt(d);
}

// distance to Voronoi borders, as explained in https://www.shadertoy.com/view/ldl3W8
float worleyD( vec2 p, float timeVal) {
    float d = 1e15;
    vec2 ip = floor(p);
    for (float i=-2.; i<3.; i++)
        for (float j=-2.; j<3.; j++) {
            vec2 p0 = ip+vec2(i,j);
            float a0 = hash21(p0), a=5.*a0*timeVal+2.*PI*a0;
            vec2 dp=vec2(cos(a),sin(a));
            vec2  c = hash22(p0)*.5+.5*dp+p0-p;
            float d0 = dot(c,c);
            float c0 = dot(center+c,normalize(c-center));
            d=min(d, c0);
        }

    return .5*d;
}

float grad;
float scale = 5.;

// my noise
float tweaknoise( vec2 p, float timeVal, float bassReact, float midReact, float trebleReact ) {
    float d=0.;

    // Vocal opening - starts tiny, expands dramatically for vocals
    float vocalStrength = midReact * u_intensity; // Focus on vocal frequency range
    float bubbleCount = 1.0 + vocalStrength * 3.0; // 1-4 bubbles based on vocal presence

    for (float i=0.; i<4.; i++) {
        if (i >= bubbleCount) break;

        float a0 = hash(i+5.6789);
        // Very slow movement, gentle vocal response
        float moveSpeed = 0.05 + vocalStrength * 0.3;
        float a = moveSpeed * a0 * timeVal + 2.*PI*a0;

        // Keep bubbles at exact center when no vocals
        vec2 centerOffset = vec2(0.0, 0.0);
        // Expand radius gently when vocals come in
        float baseRadius = 0.05; // Very tiny when quiet
        float vocalRadius = vocalStrength * 0.8; // More gentle expansion for vocals
        vec2 dp = vec2(cos(a), sin(a)) * (baseRadius + vocalRadius);

        vec2 ip = centerOffset + dp;

        // Bubble size: tiny dot when quiet, gentle expansion for vocals
        float baseBubbleSize = 0.02; // Tiny dot
        float vocalBubbleSize = vocalStrength * 0.5; // Gentler expansion
        float bubbleSize = baseBubbleSize + vocalBubbleSize;

        float di = smoothstep(grad/2., -grad/2., length(p-ip) - bubbleSize);
        d += (1.-d)*di;
    }

    #if NOISE==1 // 3D Perlin noise
        float v = fbm(vec3(scale*p,.5));
    #elif NOISE==2 // Worley noise with audio modulation
        float audioScale = scale * (1.0 + bassReact * 0.5);
        float v = 1. - audioScale * worley(audioScale * p, timeVal).x;
    #elif NOISE>=3 // trabeculum 2D
        if (d<0.5) return 0.;
        grad=.8;
        float audioScale = scale * (1.0 + midReact * 0.3);
        vec3 w = audioScale * worley(audioScale * p, timeVal);
        float v = w.y - w.x;
    #endif

    return v*d;
}

void main() {
    float time = u_time * u_speed * 0.2; // Even slower for gentle vocal moments

    // Audio reactivity
    float bassReact = u_bass * u_intensity;
    float midReact = u_mid * u_intensity;
    float trebleReact = u_treble * u_intensity;

    // Soft gradient for vocal opening effect
    grad = 0.1 + 0.5 * (1.0 + cos(time + midReact * PI)) * 0.5; // Less harsh, mid-reactive

    // Larger scale for centered vocal opening
    vec2 p = 3.0 * (gl_FragCoord.xy / u_resolution.y - vec2(u_resolution.x / u_resolution.y * 0.5, 0.5));

    // Very gentle vocal-reactive distortion
    p.x += sin(time * 0.5 + p.y * 1.0) * midReact * 0.02; // Much slower, gentler
    p.y += cos(time * 0.4 + p.x * 0.8) * trebleReact * 0.02; // Subtle vocal response

    float c0 = tweaknoise(p, time, bassReact, midReact, trebleReact);
    float c = sin(c0 * 2.0 * (1.0 + midReact)); // Less harsh, mid-reactive

    // Vocal-focused color generation
    vec3 col;

    // Calculate vocal strength for consistent usage
    float vocalStrength = midReact * u_intensity;

    // Warm, vocal-friendly colors that intensify with vocals
    float colorPhase = c0 * 2.0 + u_colorShift + vocalStrength * 3.0;
    col = 0.3 + 0.7 * cos(colorPhase + vec3(0.1, 0.6, 1.2)); // Warmer, more responsive

    // Vocal opening glow effect - more gentle overall
    float centerDist = length(p);
    float openingGlow = 1.0 + (1.0 - smoothstep(0.0, 2.0, centerDist)) * vocalStrength * 2.5;
    col *= openingGlow;

    // Base visibility: more gentle range
    float baseIntensity = 0.2 + vocalStrength * 1.0; // Gentler range
    col *= baseIntensity;

    // Warm vocal tone that becomes more prominent with vocal presence
    vec3 warmTone = vec3(1.0, 0.85, 0.6); // Golden vocal tone
    col = mix(col, warmTone * c, 0.2 + 0.6 * vocalStrength);

    // Enhanced vocal-reactive color - more gentle
    float vocalStrengthFinal = midReact * u_intensity;
    if (vocalStrengthFinal > 0.1) {
        col.r += vocalStrengthFinal * 0.3; // Gentler warm red
        col.g += vocalStrengthFinal * 0.25; // Gentler golden tones
    }
    if (trebleReact > 0.15) {
        col.g += trebleReact * 0.2; // More subtle vocal clarity
        col.b += trebleReact * 0.1; // Even more subtle highlights
    }

    // Vocal opening brightness - gentler response
    float vocalBrightness = 0.3 + vocalStrengthFinal * 0.6; // Gentler vocal response
    col *= vocalBrightness;

    // Tiny baseline when no vocals, but still visible
    col = max(col, vec3(0.02, 0.015, 0.01)); // Very dim baseline - almost invisible

    gl_FragColor = vec4(col * u_opacity, u_opacity);
}