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

// Adapted from Shadertoy reference for VJ performance
vec3 skytop = vec3(0.05, 0.2, 0.5);
vec3 light = normalize(vec3(0.1, 0.25, 0.9));
vec2 cloudrange = vec2(0.0, 10000.0);

mat3 m = mat3(0.00, 1.60, 1.20, -1.60, 0.72, -0.96, -1.20, -0.96, 1.28);

// Hash function
float hash(float n) {
  return fract(cos(n) * 114514.1919);
}

// Improved 3D noise function with better interpolation
float noise(in vec3 x) {
  vec3 p = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f); // Hermite interpolation for smoother gradients

  float n = p.x + p.y * 157.0 + p.z * 113.0;

  return mix(
    mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
        mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y),
    mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
        mix(hash(n + 270.0), hash(n + 271.0), f.x), f.y), f.z);
}

// Enhanced Fractional Brownian motion for smoother clouds
float fbm(vec3 p) {
  float f = 0.0;
  float amplitude = 0.5;

  // More octaves for smoother detail
  for(int i = 0; i < 6; i++) {
    f += amplitude * noise(p);
    p = m * p * 2.02; // Slightly different scaling to avoid repetition
    amplitude *= 0.47; // Smoother falloff
  }

  return f;
}

vec3 camera(float time) {
  return vec3(5000.0 * sin(1.0 * time), 5000. + 1500. * sin(0.5 * time), 6000.0 * time);
}

void main() {
  vec2 uv = 2.0 * gl_FragCoord.xy / u_resolution.xy - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  float time = (u_time + 13.5 + 44.0) * u_speed * 0.5;
  float bassReact = u_bass * u_intensity;
  float midReact = u_mid * u_intensity;

  // Audio-reactive camera movement
  vec3 campos = camera(time + bassReact * 0.2);
  vec3 camtar = camera(time + 0.4 + midReact * 0.1);

  vec3 front = normalize(camtar - campos);
  vec3 right = normalize(cross(front, vec3(0.0, 1.0, 0.0)));
  vec3 up = normalize(cross(right, front));
  vec3 fragAt = normalize(uv.x * right + uv.y * up + front);

  // Gaseous clouds with smooth falloff
  vec4 sum = vec4(0, 0, 0, 0);
  const float stepSize = 300.0; // Compile-time constant for GLSL compliance

  for (float depth = 0.0; depth < 18000.0; depth += stepSize) {
    vec3 ray = campos + fragAt * depth;
    if (cloudrange.x < ray.y && ray.y < cloudrange.y) {
      // Smoother cloud density calculation
      float cloudScale = 0.0003 * (1.0 + bassReact * 0.3);
      float density = fbm(ray * cloudScale);

      // Multiple density thresholds for gaseous effect
      float alpha1 = smoothstep(0.3, 0.7, density);
      float alpha2 = smoothstep(0.45, 0.85, density);
      float alpha3 = smoothstep(0.6, 1.0, density);

      // Combine densities for layered gaseous effect
      float alpha = alpha1 * 0.15 + alpha2 * 0.25 + alpha3 * 0.4;
      alpha *= (1.0 + u_volume * 0.5); // Audio reactivity

      // Smooth color gradients for gaseous appearance
      vec3 lightColor = vec3(1.2, 1.1, 1.0);
      vec3 darkColor = vec3(0.4, 0.45, 0.5);
      vec3 localcolor = mix(lightColor, darkColor, density * density);

      // Apply color shift with smoother transitions
      float hue = time * 0.03 + u_colorShift + bassReact * 0.2;
      vec3 tintColor = vec3(
        sin(hue) * 0.3 + 0.7,
        sin(hue + 2.094) * 0.3 + 0.7,
        sin(hue + 4.188) * 0.3 + 0.7
      );
      localcolor = mix(localcolor, tintColor, 0.2);

      // Smoother alpha blending
      alpha = (1.0 - sum.a) * alpha * 0.03; // Much softer accumulation
      sum += vec4(localcolor * alpha, alpha);

      // Early exit if we've accumulated enough
      if(sum.a > 0.95) break;
    }
  }

  // Normalize and smooth the accumulated colors
  if(sum.a > 0.001) {
    sum.rgb /= sum.a;
  }

  // Softer lighting for gaseous effect
  float sundot = clamp(dot(fragAt, light), 0.0, 1.0);
  vec3 atmosphereColor = vec3(0.3, 0.4, 0.6); // Softer sky

  // Subtle lighting effects
  sum.rgb += 0.1 * vec3(1.2, 1.1, 1.0) * pow(sundot, 8.0) * sum.a;
  sum.rgb += 0.05 * vec3(0.9, 1.0, 1.1) * pow(sundot, 2.0) * (1.0 - sum.a);

  // Mix with atmosphere for better blending
  vec3 finalColor = mix(atmosphereColor, sum.rgb, sum.a);

  // Much more transparent and gaseous
  float finalAlpha = sum.a * u_opacity * 0.4; // Very transparent for overlay
  finalAlpha = smoothstep(0.0, 0.3, finalAlpha); // Soft falloff

  gl_FragColor = vec4(finalColor, finalAlpha);
}