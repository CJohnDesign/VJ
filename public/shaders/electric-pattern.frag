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

const float scale = 0.05;

const vec3 backColor = vec3(0.0, 0.1, 0.1);

const float lineWidth = 0.1;
const float halfLineWidth = lineWidth / 2.;
const vec3 lineColor = vec3(0.2, 0.12, 0.0);
const vec3 impulseColor = vec3(1.0, 0.85, 0.4);
const float impulseSpeed = 4.;
const float impulseLength = 3.;
const float impulsePeriod = 3.5;  //time between generation of two sequential impulses
const float impulsePeriodLen = impulsePeriod * impulseSpeed;

// return the node level - works with negative coordinates for symmetry
int getLevel(ivec2 n, int level) {
    if (n.x == 0 && n.y == 0)  return 2147483647;
    // Use absolute values to ensure symmetry in all quadrants
    ivec2 absN = ivec2(int(abs(float(n.x))), int(abs(float(n.y))));
    for (int i = 0; i < 32; i++) {
        ivec2 r = absN - (absN / 2) * 2;
        if (r.x == 1 || r.y == 1)  return level;
        absN /= 2;
        level *= 2;
    }
    return level;
}

int getLevel(ivec2 n) {
    return getLevel(n, 1);
}

// return true if we have such node and false if no - symmetric version
bool checkNode(ivec2 n, int level) {
    // Use absolute values for symmetry
    return mod(float(int(abs(float(n.x))) - int(abs(float(n.y)))), float(2*level)) != 0.0;
}

bool checkNode(ivec2 n) {
    int level = getLevel(n);
    return checkNode(n, level);
}

// return the next node with higher level
ivec2 getNextNode(ivec2 n, inout int level) {
    if (mod(float(n.x / level), 2.0) == 1.0)  {
        ivec2 a = ivec2(n.x+level, n.y);
        ivec2 b = ivec2(n.x-level, n.y);
        int al = getLevel(a, 1);
        int bl = getLevel(b, 1);
        if (!checkNode(a, al))  {  level = bl;  return b;  }
        if (!checkNode(b, bl))  {  level = al;  return a;  }
        if (al < bl)  {  level = bl;  return b;  }
        else  {  level = al;  return a;  }
    }
    if (mod(float(n.y / level), 2.0) == 1.0)  {
        ivec2 a = ivec2(n.x, n.y+level);
        ivec2 b = ivec2(n.x, n.y-level);
        int al = getLevel(a, 1);
        int bl = getLevel(b, 1);
        if (!checkNode(a, al))  {  level = bl;  return b;  }
        if (!checkNode(b, bl))  {  level = al;  return a;  }
        if (al < bl)  {  level = bl;  return b;  }
        else  {  level = al;  return a;  }
    }
    level = 2147483647;
    return ivec2(0,0);
}

// return the shortest path from n to (0,0) - simplified for symmetry
int getPath(ivec2 n, int level) {
    // Simple Manhattan distance for perfect symmetry
    return int(abs(float(n.x))) + int(abs(float(n.y)));
}

ivec2 getHomeNodeDir(ivec2 n, int level) {
    ivec2 accDir = ivec2(0, 0);
    if (n.x == 0 || n.y == 0)  accDir = -n;
    else  {
        for (int i = 0; i < 100; i++) {
            ivec2 prev = n;
            n = getNextNode(n, level);
            ivec2 dir = n - prev;
            if ((dir.x == 0 && accDir.x == 0) || (dir.y == 0 && accDir.y == 0))  accDir += dir;
            else  break;
        }
    }
    if (accDir.x == 0)  return accDir.y < 0 ? ivec2(0, -1) : ivec2(0, 1);
    else  return accDir.x < 0 ? ivec2(-1, 0) : ivec2(1, 0);
}

vec3 getLineColor(ivec2 n, vec2 f, int level, float time, float audioBoost) {
    float fx = abs(f.x - 0.5);
    float fy = abs(f.y - 0.5);

    if (fx < halfLineWidth || fy < halfLineWidth)  {
        float p = float(getPath(n, level)) - time * impulseSpeed * (1.0 + audioBoost);
        if (mod(p, impulsePeriodLen) > impulseLength && mod(p + 1., impulsePeriodLen) > impulseLength)  return lineColor;

        ivec2 dir = getHomeNodeDir(n, level);
        float subPath = 1.;
        if (fx < halfLineWidth)  {
            float path;
            if (dir.y==-1)  path = f.y;
            else if (dir.y==1)  path = 1. - f.y;
            else  path = 0.5 + fy;
            subPath = path;
        }
        if (fy < halfLineWidth)  {
            float path;
            if (dir.x==-1)  path = f.x;
            else if (dir.x==1)  path = 1. - f.x;
            else  path = 0.5 + fx;
            if (path < subPath)  subPath = path;
        }

        p += subPath;
        float t = mod(p, impulsePeriodLen) / impulseLength;
        float v = (t > 1. ? 0. : sin(t*3.1415926535897932384626433832795));

        // Audio-reactive color modification
        vec3 modifiedImpulseColor = impulseColor;
        modifiedImpulseColor.r += u_bass * u_intensity * 0.3;
        modifiedImpulseColor.g += u_mid * u_intensity * 0.2;
        modifiedImpulseColor.b += u_treble * u_intensity * 0.4;

        return mix(lineColor, modifiedImpulseColor, v);
    }

    return backColor;
}

void main() {
    float time = u_time * u_speed;

    // Audio reactivity
    float bassReact = u_bass * u_intensity;
    float midReact = u_mid * u_intensity;
    float trebleReact = u_treble * u_intensity;
    float audioBoost = (bassReact + midReact * 0.5 + trebleReact * 0.3) * 0.5;

    // Dynamic scale based on audio
    float dynamicScale = scale * (1.0 - audioBoost * 0.3);

    // Center the coordinates and rotate 90 degrees counter-clockwise
    vec2 centered = gl_FragCoord.xy - u_resolution.xy * 0.5;
    vec2 rotated = vec2(centered.y, -centered.x);
    vec2 p = rotated * dynamicScale;
    vec2 f = fract(p);
    ivec2 n = ivec2(floor(p));
    vec3 col = backColor;

    if (f.x > 0.5-halfLineWidth  && f.x < 0.5+halfLineWidth  || f.y > 0.5-halfLineWidth  && f.y < 0.5+halfLineWidth) {
        if (n.x == n.y)  col = backColor;
        else {
            int level = getLevel(n);
            if (checkNode(n, level))  col = getLineColor(n, f, level, time, audioBoost);
            else  col = backColor;
        }
    }

    // Apply color shift
    if (u_colorShift > 0.0) {
        float hueShift = u_colorShift * 6.28318;
        vec3 k = vec3(0.57735, 0.57735, 0.57735);
        float cosAngle = cos(hueShift);
        col = col * cosAngle + cross(k, col) * sin(hueShift) + k * dot(k, col) * (1.0 - cosAngle);
    }

    // Audio-reactive background color
    vec3 audioBackColor = backColor;
    audioBackColor.r += bassReact * 0.05;
    audioBackColor.g += midReact * 0.03;
    audioBackColor.b += trebleReact * 0.08;

    if (col == backColor) {
        col = audioBackColor;
    }

    // Output to screen with opacity
    gl_FragColor = vec4(col * u_opacity, u_opacity);
}