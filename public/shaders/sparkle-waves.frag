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

// Noise pixel size
#define SIZE 1.0
// Lower - more flowing
#define FLUENCY 0.85

float rand(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
    vec2 UVcoords = gl_FragCoord.xy;
    vec4 color = vec4(0.0);

    vec2 id = ceil(UVcoords / SIZE);
    vec2 rid = vec2(rand(id), rand(id + u_resolution.y));
    color = -vec4(0.1 / fract(rid.x + rid.y - u_time * u_speed * FLUENCY) - 0.1) * 15.0; // sparkle effect

    float d3 = u_resolution.y * 0.5; // number to move pic upwards
    float d4 = u_resolution.x * 0.5; // number to move pic sideways
    float d2 = 8.0 - 2.0 * sin(5.0 + u_time * u_speed * 0.07) + u_bass * u_intensity * 2.0; // much gentler bass-reactive wave separation
    float d1 = 0.5; // wave width

    UVcoords = 0.5 * (UVcoords - vec2(d4, d3)); // move pic around
    float zoom = 0.27;

    // Function to make color concentric sine waves like water drop waves radiating from a point
    #define S(X, Y) color += sin(length(UVcoords + vec2(X, Y) * d2) * zoom) - 0.2;

    // Make wave machines where the color is added together on coordinates of pentagon:

    // Central wave machine on origin
    S(0.0, 0.0)

    // 4 other wave machines on axes
    S(0.0, 1.0 * d2) S(0.0, -1.0 * d2) S(-1.0 * d2, 0.0) S(1.0 * d2, 0.0)

    S(2.0 * d2, 2.0 * d2) S(-2.0 * d2, -2.0 * d2) S(2.0 * d2, -2.0 * d2) S(-2.0 * d2, 2.0 * d2)

    gl_FragColor = vec4(color.rgb, u_opacity);
}