export const GALAXY_SKSL = `
uniform float2 res;
uniform float time;
uniform float px;
uniform float radius;
uniform float cell;
uniform float tilt;
uniform float turn;
uniform float core;
uniform float pitch;
uniform float armFrom;
uniform float armTo;
uniform float pattern;
uniform float discScale;
uniform float bulge;
uniform float3 ink;
uniform float3 brown;

const float TAU = 6.2831853;
const float PI = 3.14159265;

float hash(float2 p) { float3 q = fract(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float omega(float r) { return r < 0.000001 ? 1.0 / core : (1.0 - exp(-r / core)) / r; }

float tracer(float r, float theta) {
  float phase = theta - pattern * time + log(r / armFrom) / tan(pitch);
  float d = phase - PI * floor(phase / PI + 0.5);
  float ahead = clamp((omega(r) - pattern) / (0.15 * pattern), -1.0, 1.0);
  float u = d * ahead;
  float lit = u < 0.0 ? exp(-(u * u) / 0.02) : exp(-u / 0.9);
  float span = smoothstep(armFrom - 0.05, armFrom + 0.07, r) * (1.0 - smoothstep(armTo - 0.14, armTo, r));
  return lit * span;
}

float4 stip(float2 p, float2 at, float size, float dark, float3 colour) {
  float cover = clamp((size - length(p - at)) / px + 0.5, 0.0, 1.0) * dark;
  return float4(colour, cover);
}

float4 over(float4 a, float4 b) { return b.a > a.a ? b : a; }

half4 main(float2 p) {
  float2 c = res * 0.5;
  float cs = cos(turn), sn = sin(turn);
  float2 q = p - c;
  float2 lev = float2(cs * q.x + sn * q.y, -sn * q.x + cs * q.y);
  float2 disc = float2(lev.x, lev.y / cos(tilt)) / radius;
  float r = length(disc);
  float4 best = float4(0.0);
  float dr = cell / radius;
  if (r < 1.08) {
    float theta = atan(disc.y, disc.x);
    float ring = floor(r / dr);
    for (int j = -1; j <= 1; j++) {
      float jj = ring + float(j);
      if (jj < 0.0) continue;
      float rc = (jj + 0.5) * dr;
      float n = max(3.0, floor(TAU * rc / dr));
      float arc = TAU / n;
      float spin = omega(rc) * time;
      float at = floor((theta - spin) / arc);
      for (int i = -1; i <= 1; i++) {
        float k = at + float(i);
        float2 id = float2(jj, k - n * floor(k / n));
        float h = hash(id);
        float most = min(0.97, 2.4 * exp(-(rc - dr) / discScale)) * 1.3;
        if (h > most) continue;
        float rs = rc + (hash(id + 3.7) - 0.5) * 0.5 * dr;
        float ts = (k + 0.2 + 0.6 * hash(id + 9.1)) * arc + spin;
        float arm = tracer(rs, ts);
        float edge = 1.0 - smoothstep(0.9, 1.04, rs);
        float chance = min(0.97, 2.4 * exp(-rs / discScale)) * (0.4 + 0.9 * arm) * edge;
        if (h > chance) continue;
        float2 d2 = float2(cos(ts), sin(ts)) * rs * radius;
        float2 fl = float2(d2.x, d2.y * cos(tilt));
        float2 sp = c + float2(cs * fl.x - sn * fl.y, sn * fl.x + cs * fl.y);
        float size = 0.32 + 0.22 * hash(id + 5.3) + 0.45 * arm;
        float young = step(hash(id + 1.9), 0.18 * arm);
        best = over(best, stip(p, sp, size, 0.5 + 0.45 * arm, mix(ink, brown, young)));
      }
    }
  }
  if (length(p - c) > radius * bulge * 4.5) return half4(half3(best.rgb * best.a), best.a);
  float b = cell * 0.7;
  float2 home = floor(p / b);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      float2 id = home + float2(float(x), float(y));
      float h = hash(id + 0.5);
      float2 sp = (id + 0.2 + 0.6 * float2(hash(id + 2.3), hash(id + 4.1))) * b;
      float2 off = sp - c;
      float rho = length(off) / radius;
      float chance = 1.0 * exp(-(rho * rho) / (2.0 * bulge * bulge));
      if (h > chance) continue;
      float wobble = hash(id + 6.6) * TAU;
      sp += 0.6 * float2(sin(time * 0.7 + wobble), cos(time * 0.9 + wobble * 1.3));
      best = over(best, stip(p, sp, 0.32 + 0.3 * hash(id + 8.2), 0.8, ink));
    }
  }
  return half4(half3(best.rgb * best.a), best.a);
}
`;
