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

    // Volume-reactive bubble count (2-10 bubbles - huge range)
    float bubbleCount = 2.0 + u_volume * 8.0;

    for (float i=0.; i<8.; i++) {
        if (i >= bubbleCount) break;

        float a0 = hash(i+5.6789);
        // Volume-reactive bubble movement
        float moveSpeed = 0.5 + u_volume * 2.0 + bassReact * 1.5; // 0.5-4.0 range
        float a = moveSpeed * a0 * timeVal + 2.*PI*a0;
        vec2 dp = vec2(cos(a), sin(a)) * (0.5 + u_volume * 1.0 + midReact * 0.5); // Volume drives movement

        vec2 ip = hash12(i+5.6789) + dp;

        // Volume-reactive bubble size
        float bubbleSize = 0.2 + u_volume * 0.6 + trebleReact * 0.3 - midReact * 0.1; // 0.2-1.1 range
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
    float time = u_time * u_speed;

    // Audio reactivity
    float bassReact = u_bass * u_intensity;
    float midReact = u_mid * u_intensity;
    float trebleReact = u_treble * u_intensity;

    // Volume-reactive gradient intensity
    float gradBase = 0.02 + u_volume * 0.08; // 0.02-0.1 base
    grad = gradBase + (3.0 + u_volume * 5.0) * (1.0 + cos(time + bassReact * PI)) * 0.5; // More dramatic with volume

    // Volume-reactive scale and centering
    float scaleModifier = 2.0 + u_volume * 3.0; // 2.0-5.0 scale range
    vec2 p = scaleModifier * (gl_FragCoord.xy / u_resolution.y - vec2(u_resolution.x / u_resolution.y * 0.5, 0.5));

    // Volume-reactive position distortion
    float distortionAmount = u_volume * 0.15; // Driven by volume
    p.x += sin(time * 2.0 + p.y * 3.0) * (distortionAmount + midReact * 0.1);
    p.y += cos(time * 1.5 + p.x * 2.5) * (distortionAmount + trebleReact * 0.1);

    float c0 = tweaknoise(p, time, bassReact, midReact, trebleReact);
    float c = sin(c0 * 5.0 * (1.0 + trebleReact));

    // Color generation with audio influence
    vec3 col;

    // Base colors that shift with audio
    float colorPhase = c0 * 5.0 + u_colorShift;
    col = 0.5 + 0.5 * cos(colorPhase + vec3(0., 2.*PI/3., -2.*PI/3.));

    // Add sparkle/detail influenced by treble
    col *= vec3(sin(12. * c0 * (1.0 + trebleReact * 0.5)));

    // Mix with monochrome based on mid frequencies
    col = mix(col, vec3(c), 0.5 + 0.5 * cos(0.13 * (time - 6.0) + midReact * PI));

    // Audio-reactive color enhancement
    if (bassReact > 0.3) {
        col.r += bassReact * 0.3;
    }
    if (midReact > 0.3) {
        col.g += midReact * 0.2;
    }
    if (trebleReact > 0.3) {
        col.b += trebleReact * 0.25;
    }

    // Strong volume-reactive brightness and transparency
    float volumeBrightness = 0.3 + u_volume * 0.9; // 0.3-1.2 range
    col *= volumeBrightness;

    // Volume-reactive contrast boost
    col = mix(vec3(0.4), col, 0.3 + u_volume * 0.9); // Low contrast when quiet, high when loud

    // Ensure bubbles are visible
    col = max(col, vec3(0.05, 0.03, 0.04));

    // High transparency with volume reactivity
    float finalOpacity = u_opacity * (0.3 + u_volume * 0.4); // Very transparent base, builds with volume

    // Volume and audio-reactive color saturation
    float avgColor = (col.r + col.g + col.b) / 3.0;
    col = mix(vec3(avgColor), col, 0.2 + u_volume * 0.8); // Desaturated when quiet, vibrant when loud

    gl_FragColor = vec4(col * finalOpacity, finalOpacity);
}