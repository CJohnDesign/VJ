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

void main() {
    float time = u_time * u_speed;

    // Audio reactivity
    float bassReact = u_bass * u_intensity;
    float midReact = u_mid * u_intensity;
    float trebleReact = u_treble * u_intensity;

    // Create a grid pattern
    float gridSize = 40.0 - bassReact * 10.0; // Grid responds to bass
    vec2 gridPos = gl_FragCoord.xy / gridSize;
    vec2 grid = fract(gridPos) - 0.5;

    // Create circuit lines (horizontal and vertical)
    float lineWidth = 0.02 + midReact * 0.01;
    float horizontalLine = smoothstep(lineWidth, 0.0, abs(grid.y));
    float verticalLine = smoothstep(lineWidth, 0.0, abs(grid.x));
    float lines = max(horizontalLine, verticalLine);

    // Create nodes at grid intersections
    vec2 nodePos = floor(gridPos);
    float nodePattern = sin(nodePos.x * 2.1 + nodePos.y * 3.7); // Pseudo-random pattern
    float showNode = step(0.3, nodePattern); // Only show some nodes

    float nodeDist = length(grid);
    float nodeSize = 0.15 + trebleReact * 0.05;
    float node = smoothstep(nodeSize, nodeSize - 0.05, nodeDist) * showNode;

    // Create animated pulses along the lines
    float pulseSpeed = 2.0 + bassReact * 2.0;
    float pulse = sin(gridPos.x * 10.0 - time * pulseSpeed) * 0.5 + 0.5;
    pulse += sin(gridPos.y * 10.0 - time * pulseSpeed * 0.7) * 0.5 + 0.5;
    pulse = smoothstep(0.8, 1.0, pulse);

    // Combine everything
    float circuit = lines + node * 2.0; // Nodes are brighter
    circuit *= (1.0 + pulse * 0.5); // Add pulse animation

    // Colors
    vec3 lineColor = vec3(0.2, 0.12, 0.0); // Dark orange for lines
    vec3 pulseColor = vec3(1.0, 0.85, 0.4); // Bright yellow for pulses
    vec3 nodeColor = vec3(0.4, 0.8, 1.0); // Cyan for nodes

    // Mix colors based on what's visible
    vec3 col = vec3(0.0, 0.05, 0.05); // Dark background
    col = mix(col, lineColor, lines * 0.5);
    col = mix(col, nodeColor, node);
    col = mix(col, pulseColor, pulse * circuit * 0.7);

    // Audio reactive color enhancement
    col.r += bassReact * 0.2;
    col.g += midReact * 0.15;
    col.b += trebleReact * 0.25;

    // Apply color shift if needed
    if (u_colorShift > 0.0) {
        float shift = u_colorShift * 6.28318;
        vec3 shifted = vec3(
            col.r * cos(shift) - col.g * sin(shift),
            col.r * sin(shift) + col.g * cos(shift),
            col.b
        );
        col = shifted;
    }

    gl_FragColor = vec4(col * u_opacity, u_opacity);
}