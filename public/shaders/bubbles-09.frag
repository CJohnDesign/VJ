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

    // Psychedelic bubble count - varies wildly
    float bubbleCount = 5.0 + u_volume * 15.0 + sin(timeVal * 3.0) * 8.0; // 5-28 bubbles, constantly changing

    for (float i=0.; i<8.; i++) {
        if (i >= bubbleCount) break;

        float a0 = hash(i+5.6789);
        // Psychedelic bubble movement - crazy motion
        float moveSpeed = 2.0 + bassReact * 5.0 + sin(timeVal * 7.0 + i) * 3.0;
        float a = moveSpeed * a0 * timeVal + 2.*PI*a0 + sin(timeVal * 5.0) * 4.0;
        vec2 dp = vec2(cos(a), sin(a)) * (2.0 + midReact * 2.0 + cos(timeVal * 4.0) * 1.5);

        vec2 ip = hash12(i+5.6789) + dp;

        // Psychedelic bubble size - wild variations
        float bubbleSize = 0.3 + trebleReact * 0.8 + sin(timeVal * 6.0 + i * 2.0) * 0.4;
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

    // Audio-reactive gradient
    grad = 0.05 + 4.0 * (1.0 + cos(time + bassReact * PI)) * 0.5;

    // Center the coordinates
    vec2 p = 2.0 * (gl_FragCoord.xy / u_resolution.y - vec2(0.9, 0.5));

    // Extreme psychedelic distortion
    p.x += sin(time * 8.0 + p.y * 5.0) * (midReact * 0.3 + 0.2);
    p.y += cos(time * 6.0 + p.x * 4.0) * (trebleReact * 0.3 + 0.15);
    p.x += sin(time * 12.0 + p.y * 7.0) * bassReact * 0.2;
    p.y += cos(time * 10.0 + p.x * 6.0) * bassReact * 0.25;

    float c0 = tweaknoise(p, time, bassReact, midReact, trebleReact);
    float c = sin(c0 * 5.0 * (1.0 + trebleReact));

    // Psychedelic color generation
    vec3 col;

    // Rapidly shifting colors
    float colorPhase = c0 * 10.0 + u_colorShift + time * 2.0;
    float colorPhase2 = c0 * 7.0 - time * 1.5 + bassReact * 5.0;

    col.r = 0.5 + 0.5 * sin(colorPhase + midReact * 3.0);
    col.g = 0.5 + 0.5 * cos(colorPhase2 + trebleReact * 4.0);
    col.b = 0.5 + 0.5 * sin(colorPhase * 0.7 + time * 3.0);

    // Add wild secondary colors
    vec3 psychColor;
    psychColor.r = 0.3 + 0.7 * cos(time * 5.0 + c0 * 8.0);
    psychColor.g = 0.3 + 0.7 * sin(time * 7.0 + c0 * 6.0);
    psychColor.b = 0.3 + 0.7 * cos(time * 9.0 + c0 * 4.0);

    col = mix(col, psychColor, 0.6 + sin(time * 4.0) * 0.4);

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

    // Volume-based brightness
    col *= (0.8 + u_volume * 0.4);

    // Ensure bubbles are visible
    col = max(col, vec3(0.05, 0.03, 0.04));

    gl_FragColor = vec4(col * u_opacity, u_opacity);
}