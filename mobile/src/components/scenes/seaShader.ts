export const SEA_SKSL = `
uniform float2 res;
uniform float time;
uniform float water;
uniform float depth;
uniform float swell;
uniform float rows2;
uniform float cloud;
uniform float night;
uniform float topdown;
uniform float zoom;
uniform float internal;
uniform float light;
uniform float span;
uniform float wind;
uniform float deck;
uniform float drift;
uniform float detail;
uniform float3 horizon;
uniform float3 zenith;
uniform float3 sunHalo;
uniform float3 disc;
uniform float3 cloudCrown;
uniform float3 cloudBelly;
uniform float3 stormCrown;
uniform float3 stormBelly;
uniform float3 seaLit;
uniform float3 ray;
uniform float3 film;
uniform float3 foam;
uniform float3 seaDeep;
uniform float3 lift;
uniform float3 layerTint;
uniform float3 layerBand;
uniform float3 waveNear;

const float G = 9.81;
const float TAU = 6.2831853;

float sech2(float x) { float e = exp(-abs(x)); float s = 2.0 * e / (1.0 + e * e); return s * s; }
float hash(float2 p) { float3 q = fract(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(float2 p) {
  float2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), u.x), mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), u.x), u.y);
}
float fbm3(float2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + float2(1.7, 9.2); a *= 0.5; }
  return v;
}
float fbm(float2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + float2(1.7, 9.2); a *= 0.5; }
  return v;
}

float wave1(float x, float t, float phase, float size) {
  float a = x;
  float y = 0.0;
  for (int it = 0; it < 3; it++) {
    float shift = 0.0;
    for (int i = 0; i < 5; i++) {
      float L = size * 36.0 * pow(0.6, float(i));
      float k = TAU / L, w = sqrt(G * k);
      float A = swell * L * 0.055 * (1.0 - 0.12 * float(i));
      shift += 0.85 * A * sin(k * a - w * t + phase * float(i + 1));
    }
    a = x + shift;
  }
  for (int i = 0; i < 5; i++) {
    float L = size * 36.0 * pow(0.6, float(i));
    float k = TAU / L, w = sqrt(G * k);
    float A = swell * L * 0.055 * (1.0 - 0.12 * float(i));
    y += A * cos(k * a - w * t + phase * float(i + 1));
  }
  return y;
}

float3 sky(float2 p, float yw, float pxm) {
  float h = clamp((yw - p.y) / max(yw, 1.0), 0.0, 1.0);
  float3 c = mix(horizon, zenith, pow(h, 0.55));
  float2 sun = float2(res.x * 0.7, yw - res.y * 0.1);
  float d = length(p - sun) / res.y;
  float veil = 1.0 - 0.85 * cloud;
  float hidden = smoothstep(0.35, 0.75, cloud);
  c += sunHalo * (exp(-d * 6.0) * 0.5 + exp(-d * 30.0) * 0.45 * (1.0 - hidden)) * veil;
  c += disc * smoothstep(0.03, 0.004, d) * 0.4 * (1.0 - hidden);
  float thin = fbm(float2(p.x / res.x * 0.8 + drift * 0.67, p.y / res.y * 14.0));
  c = mix(c, mix(cloudCrown, sunHalo, exp(-d * 4.0) * (1.0 - hidden)) * (1.0 - 0.5 * cloud), 0.25 + 0.3 * smoothstep(0.35, 0.75, thin));
  float top = clamp(1.0 - p.y / max(yw, 1.0) * (1.0 - 0.9 * deck), 0.0, 1.0);
  float2 q = float2(p.x / res.x * 1.5 + drift, p.y / res.y * 7.5);
  float n = fbm(q) * 0.75 + fbm(q * 2.7 + 5.0) * 0.25;
  float amount = 0.18 + 0.82 * cloud;
  float cover = smoothstep(0.62 - amount * 0.32, 0.72 - amount * 0.2, n * (0.55 + 0.65 * top));
  float low = fbm3(q);
  float up = fbm3(q + float2(-0.04, -0.12));
  float lit = clamp((low - up) * 5.0 + 0.5, 0.0, 1.0);
  float3 belly = mix(cloudBelly, stormBelly, cloud);
  float3 crown = mix(mix(cloudCrown, sunHalo, exp(-d * 2.5)), stormCrown, cloud);
  float3 cc = mix(belly, crown, lit) * (1.0 - 0.3 * cloud);
  c += sunHalo * exp(-d * 3.5) * 0.12 * (1.0 - cloud);
  c = mix(c * (1.0 - 0.6 * cloud), cc, cover);
  return c * (1.0 - night);
}

float3 under(float2 p, float surf, float yw, float pxm) {
  float dm = max(0.0, (p.y - surf) / pxm) + depth * 220.0;
  float3 K = float3(0.32, 0.065, 0.028);
  float3 base = seaLit * exp(-K * dm) * 0.62;
  float sunlit = light * (1.0 - 0.7 * cloud) * (1.0 - night);
  float3 c = base * (0.25 * (1.0 - night) + 0.75 * sunlit);
  float2 apex = float2(res.x * 0.38, yw - res.y * 1.6);
  float2 v = p - apex;
  float ang = atan(v.x, v.y);
  float rays = noise(float2(ang * 70.0, time * 0.25)) * noise(float2(ang * 23.0 + 4.0, time * 0.17));
  c += ray * pow(rays, 2.2) * exp(-dm * 0.045) * sunlit * 0.55;
  float near = (p.y - surf) / pxm;
  float2 cq = float2(p.x / pxm * 0.9, near * 1.6) + time * float2(0.3, 0.1);
  float caus = pow(1.0 - abs(noise(cq) * 2.0 - 1.0), 7.0) + pow(1.0 - abs(noise(cq * 1.7 + 3.1) * 2.0 - 1.0), 7.0);
  c += ray * caus * exp(-near * 0.5) * sunlit * 0.3;
  float skin = exp(-(p.y - surf) * 0.35);
  c = mix(c, film * (0.3 * (1.0 - night) + 0.7 * sunlit), skin * 0.75);
  if (internal > 0.0) {
    float c0 = 0.9;
    float ib = yw + (14.0 - depth * 40.0) * pxm;
    float xs = p.x / pxm - time * c0;
    float pk = 0.0;
    for (int i = 0; i < 3; i++) {
      float xr = xs + float(i) * 11.0;
      xr = xr - floor(xr / 90.0) * 90.0 - 30.0;
      pk += (1.0 - 0.3 * float(i)) * sech2(xr / (3.2 - float(i) * 0.6));
    }
    float bnd = ib + pk * 4.5 * pxm * internal;
    float below = smoothstep(bnd - 2.0, bnd + 6.0, p.y);
    c = mix(c, c * layerTint, below * internal);
    float band = exp(-abs(p.y - bnd) / (0.9 * pxm));
    c += layerBand * band * (0.25 + 0.5 * noise(float2(p.x * 0.08, p.y * 0.5 + time))) * internal * sunlit * 0.5;
  }
  float2 cell = floor(p / 26.0);
  float2 off = float2(hash(cell), hash(cell + 7.3));
  float2 dotp = (cell + off) * 26.0 + float2(sin(time * 0.3 + off.x * 6.0) * 3.0, -time * 3.0 * (0.4 + off.y));
  dotp.y = mod(dotp.y, 26.0) + cell.y * 26.0;
  float sz = 0.6 + 1.6 * hash(cell + 3.1);
  c += ray * smoothstep(sz, sz * 0.3, length(p - dotp)) * (0.05 * (1.0 - night) + 0.25 * sunlit) * step(0.55, hash(cell + 1.9));
  return c;
}

float3 above(float2 p) {
  float sc = res.x / (36.0 / zoom);
  float2 q = (p - res * 0.5) / sc;
  float t = time;
  float2 grad = float2(0.0);
  float hgt = 0.0;
  float slick = internal * smoothstep(0.2, 0.9, sin((q.x + q.y * 0.3) * 0.18 - t * 0.6) * 0.5 + 0.5);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float L = 26.0 * pow(0.62, fi);
    float k = TAU / L, w = sqrt(G * k);
    float an = i < 5 ? 0.5 + (fi - 2.0) * 0.22 : fi * 2.399 + 0.4;
    float2 dir = float2(cos(an), sin(an));
    float A = (0.25 + swell * 0.6) * L * (i < 5 ? 0.03 : 0.018) * (i > 4 ? (1.0 - 0.8 * slick) : 1.0);
    A *= smoothstep(6.0, 24.0, L * sc);
    float ph = k * dot(dir, q) - w * t + fi * 1.7;
    float sp = sin(ph);
    float sharp = sp - 0.35 * sp * sp;
    hgt += A * sharp;
    grad += A * k * cos(ph) * (1.0 - 0.7 * sp) * dir;
  }
  float3 n = normalize(float3(-grad.x, 1.0, -grad.y));
  float3 v = float3(0.0, -1.0, 0.0);
  float3 r = reflect(v, n);
  float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(n, -v), 0.0, 1.0), 5.0);
  float3 skyc = mix(horizon, zenith, clamp(r.y, 0.0, 1.0));
  float3 sunDir = normalize(float3(0.75, 0.5, 0.3));
  float diffuse = clamp(dot(n, sunDir), 0.0, 1.0);
  float3 body = seaDeep * (0.35 + 1.3 * diffuse) + lift * clamp(hgt * 1.4 + 0.45, 0.0, 1.0);
  float spec = pow(max(dot(r, normalize(float3(0.2, 0.95, 0.1))), 0.0), 160.0) * 0.3;
  float3 c = mix(body, skyc, fres * 3.0) + disc * spec * light;
  c += foam * smoothstep(0.55, 0.95, hgt * swell) * 0.25;
  float2 wd = float2(cos(0.5), sin(0.5));
  float along = dot(q, wd) - t * 0.6, across = dot(q, float2(-wd.y, wd.x));
  float patch = smoothstep(0.4, 0.8, noise(float2(along * 0.05, across * 0.12)));
  float streak = smoothstep(0.62, 0.85, noise(float2(along * 0.07, across * 0.75)));
  c += foam * streak * patch * wind * 0.2;
  float fall = clamp((zoom - 1.0) / 3.0, 0.0, 1.0);
  return mix(c, seaDeep * 0.5, fall * fall);
}

float spray(float wx, float lift) {
  if (wind <= 0.0 || lift < 0.0 || lift > 3.0) return 0.0;
  float xs = wx - lift * 2.0;
  float hs = wave1(xs, time, 0.0, 1.0);
  float slope = (wave1(xs + 0.4, time, 0.0, 1.0) - wave1(xs - 0.4, time, 0.0, 1.0)) / 0.8;
  float steep = smoothstep(0.3, 0.75, abs(slope)) * smoothstep(0.0, 0.9, hs);
  float n = noise(float2((wx - time * 4.0) * 3.0, lift * 7.0 - time * 0.8));
  float grain = smoothstep(0.7, 0.92, n) * (0.6 + 0.4 * hash(floor(float2(wx * 12.0, lift * 12.0))));
  return steep * grain * exp(-lift * 1.4) * wind;
}

half4 main(float2 q) {
  float2 p = q / detail;
  float pxm = res.x / span;
  float yw = water * res.y;
  float3 col;
  float3 side;
  float wx = p.x / pxm;
  float surf = yw - wave1(wx, time, 0.0, 1.0) * pxm;
  float back = yw - wave1(wx * 0.8 + 13.0, time * 0.9, 2.1, 1.35) * (1.0 + 0.5 * rows2) * pxm;
  if (p.y < surf) {
    side = sky(p, yw, pxm);
    if (rows2 > 0.0 && p.y > back) {
      float tone = clamp((p.y - back) / (2.5 * pxm), 0.0, 1.0);
      float dim = (0.7 + 0.3 * light) * (1.0 - 0.35 * cloud) * (1.0 - night);
      float3 haze = mix(waveNear, horizon, 0.2) * dim;
      float3 bw = haze * (1.0 - 0.2 * tone) + foam * exp(-(p.y - back) * 0.4) * 0.25 * swell * light * (1.0 - night);
      side = mix(side, bw, rows2);
    }
    float edge = exp(-(surf - p.y) * 0.5);
    side += foam * edge * 0.25 * light * swell * (1.0 - night);
    side += foam * spray(wx, (surf - p.y) / pxm) * 0.5 * (0.4 + 0.6 * light) * (1.0 - night);
  } else {
    side = under(p, surf, yw, pxm);
  }
  col = side;
  if (topdown > 0.0) col = mix(side, above(p), topdown) * (1.0 - 0.6 * sin(topdown * 3.14159) * step(topdown, 0.999));
  float2 uv = p / res - 0.5;
  col *= 1.0 - dot(uv, uv) * 0.9;
  col += (hash(p) - 0.5) * 0.035;
  return half4(half3(max(col, float3(0.0))), 1.0);
}
`;
