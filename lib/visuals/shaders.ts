export const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fragmentShader = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uLevel;
uniform float uBeat;
uniform float uSpeed;
uniform vec2  uRes;
uniform vec3  uColorA;
uniform vec3  uColorB;
uniform vec3  uAccent;
uniform int   uPattern;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// Tokyo neon: vertical rain streaks, magenta/cyan
vec3 patternTokyo(vec2 uv, float t) {
  float streak = step(0.92, hash(vec2(floor(uv.x * 80.0), 0.0)));
  float fall = fract(uv.y * 2.5 - t * (0.8 + uLevel * 1.5) - hash(vec2(floor(uv.x * 80.0), 1.0)));
  float strip = smoothstep(0.0, 0.05, fall) * (1.0 - smoothstep(0.05, 0.6, fall));
  float horizon = smoothstep(0.55, 0.4, uv.y);
  vec3 sky = mix(vec3(0.02, 0.0, 0.06), uColorA * 0.35, horizon);
  vec3 rain = uColorB * streak * strip * (0.6 + uLevel * 1.2);
  float city = smoothstep(0.0, 0.18, hash(vec2(floor(uv.x * 24.0), 0.0))) *
               smoothstep(0.42, 0.4, uv.y) * smoothstep(0.18, 0.42, uv.y);
  vec3 windows = uAccent * city * (0.3 + uBeat * 0.7);
  return sky + rain + windows;
}

// Berghain: dark concrete with strobe pulse
vec3 patternBerghain(vec2 uv, float t) {
  float grain = fbm(uv * 6.0 + t * 0.03);
  vec3 base = mix(uColorA, uColorB, grain * 0.55);
  float strobe = uBeat * step(0.5, fract(t * 4.0));
  float pillar = smoothstep(0.495, 0.5, abs(fract(uv.x * 6.0) - 0.5));
  base += uAccent * strobe * 0.18;
  base -= pillar * 0.25;
  base *= 0.6 + uLevel * 0.9;
  return base;
}

// Vaporwave: grid horizon + sun
vec3 patternVapor(vec2 uv, float t) {
  vec2 p = uv * 2.0 - 1.0;
  float horizon = 0.0;
  vec3 sky = mix(uColorA, vec3(0.05, 0.02, 0.12), smoothstep(-0.1, 1.0, p.y));
  float sunR = length(p - vec2(0.0, 0.15));
  float sunBand = step(0.4, fract(uv.y * 22.0 - t * 0.2));
  vec3 sun = mix(uAccent, uColorA, smoothstep(0.0, 0.6, sunR));
  sun *= step(sunR, 0.45) * sunBand;
  float gridY = step(0.94, fract((p.y + 1.0) * (4.0 + uLevel * 3.0)));
  float gridX = step(0.97, fract(p.x / max(abs(p.y + 0.2), 0.05) * 0.9));
  vec3 grid = uColorB * max(gridY, gridX) * step(p.y, 0.0) * (0.6 + uBeat * 0.5);
  vec3 col = sky;
  col = mix(col, sun, step(sunR, 0.45));
  col = max(col, grid);
  return col;
}

// Ocean: deep blue gradient w/ soft caustics
vec3 patternOcean(vec2 uv, float t) {
  vec3 base = mix(uColorA, uColorB, smoothstep(0.0, 1.0, uv.y));
  float caustic = fbm(uv * 4.0 + vec2(t * 0.15, t * 0.1));
  caustic = pow(caustic, 3.0) * (1.4 + uLevel * 0.8);
  vec3 col = base + uAccent * caustic * 0.18;
  float glow = smoothstep(0.4, 0.0, abs(uv.x - 0.5)) * uBeat * 0.25;
  col += uAccent * glow;
  return col;
}

// Y2K rave: chrome bubbles + fast colour cycling
vec3 patternY2K(vec2 uv, float t) {
  vec2 p = uv * 2.0 - 1.0;
  float a = atan(p.y, p.x);
  float r = length(p);
  float rings = sin(r * (14.0 + uLevel * 8.0) - t * 4.0);
  vec3 base = mix(uColorA, uColorB, 0.5 + 0.5 * sin(t * 0.7 + a * 3.0));
  base += uAccent * smoothstep(0.0, 1.0, rings) * 0.4;
  base *= 0.6 + uBeat * 0.6 + uLevel * 0.5;
  return base;
}

void main() {
  float t = uTime * uSpeed;
  vec2 uv = vUv;
  vec3 col;
  if (uPattern == 0)      col = patternTokyo(uv, t);
  else if (uPattern == 1) col = patternBerghain(uv, t);
  else if (uPattern == 2) col = patternVapor(uv, t);
  else if (uPattern == 3) col = patternOcean(uv, t);
  else                    col = patternY2K(uv, t);

  // Subtle vignette
  vec2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.8;

  // Beat punch
  col += uAccent * uBeat * 0.04;

  gl_FragColor = vec4(col, 1.0);
}
`;
