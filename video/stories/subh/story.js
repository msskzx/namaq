const LIGHTS = {
  dawn: { sky: ['#101b3c', '#1a2a54', '#2f3f70', '#655a86', '#b27c80', '#eab07c'], glow: '#ffe2a6', shine: 1, air: '#8c6f86', lit: '#f0b27c', cool: '#3c4a78', deep: '#0e1630', cloud: '#c77f78', clouds: 0.85 },
  dusk: { sky: ['#0d1734', '#142247', '#1d315c', '#2b426e', '#3e567e', '#58708f'], glow: '#7f93a8', shine: 0.35, air: '#42587e', lit: '#6f86a4', cool: '#2c4068', deep: '#0b132a', cloud: '#2a3c64', clouds: 0.7 },
  night: { sky: ['#080e22', '#0a132b', '#0d1935', '#11203e', '#152747', '#1a2e50'], glow: '#22385c', shine: 0.12, air: '#16274a', lit: '#253c62', cool: '#13223f', deep: '#060a18', cloud: '#0c1730', clouds: 0.55 },
  moonlit: { sky: ['#091228', '#0c1833', '#11213f', '#172b4e', '#1f375d', '#28436a'], glow: '#4a6488', shine: 0.2, air: '#24406a', lit: '#6d86a8', cool: '#1c3054', deep: '#070d1e', cloud: '#2b426a', clouds: 0.6, road: 0.12 },
  deep: { sky: ['#060a1a', '#080e20', '#0a1227', '#0c162e', '#0e1a34', '#101d38'], glow: '#101d38', shine: 0, air: '#0e1a34', lit: '#182a49', cool: '#0d182f', deep: '#050813', cloud: '#121f3c', clouds: 0.6, low: true },
  starlit: { sky: ['#091128', '#0b1631', '#0f1e3d', '#13274a', '#1a3056', '#223a61'], glow: '#2c4568', shine: 0.12, air: '#1b315a', lit: '#38537c', cool: '#172947', deep: '#070c1c', cloud: '#132442', clouds: 0.3 },
  day: { sky: ['#142c58', '#1b3868', '#274878', '#3f5b88', '#8a7f98', '#f3c795'], glow: '#fff0c4', shine: 1.25, air: '#a992a0', lit: '#f8cd98', cool: '#5c6c94', deep: '#1c2a4c', cloud: '#e8b09a', clouds: 0.8 },
};
const HORIZON = 1442;
const OPENING = 600;
const crest = (points, seed, amp, size) => {
  const top = along(points);
  return (x) => top(x) + (grains(x / size, seed) - 0.5) * amp + (grain(x / (size * 0.16), seed + 4) - 0.5) * amp * 0.22;
};
const MASSES = [
  { top: crest([[-30, 1378], [80, 1356], [240, 1326], [400, 1374], [530, 1432], [640, 1444], [740, 1406], [860, 1346], [1000, 1362], [1110, 1330]], 2, 60, 90), fall: 0.35, near: 0.1, foot: 1506, count: 2800, size: 26 },
  { top: crest([[-30, 1236], [80, 1284], [190, 1256], [310, 1324], [430, 1424], [540, 1496], [600, 1536], [1110, 1546]], 11, 74, 110), fall: 0.85, near: 0.36, foot: 1646, count: 3600, size: 32, side: -1 },
  { top: crest([[-30, 1566], [570, 1536], [660, 1488], [750, 1402], [860, 1302], [950, 1246], [1020, 1262], [1110, 1214]], 19, 78, 110), fall: -0.85, near: 0.44, foot: 1676, count: 3600, size: 32, side: 1 },
  { top: crest([[-30, 1496], [80, 1544], [160, 1536], [220, 1598], [315, 1626], [390, 1726], [485, 1766], [570, 1886], [690, 1936], [1110, 2080]], 27, 96, 120), fall: 0.8, near: 0.72, foot: 2166, count: 6200, size: 40, side: -1 },
  { top: crest([[-30, 2306], [430, 2196], [570, 2056], [660, 2006], [740, 1866], [830, 1816], [890, 1696], [1000, 1636], [1110, 1580]], 35, 100, 120), fall: -0.75, near: 0.92, foot: 2186, count: 6200, size: 42, side: 1 },
];
const middle = along([[1496, 606], [1531, 570], [1571, 645], [1626, 685], [1686, 605], [1766, 570], [1866, 680], [2136, 740]]);
const halfway = (y) => (5 + Math.pow(Math.max(0, y - 1496) / 620, 1.25) * 120) * (0.75 + 0.5 * grain(y / 34, 3));
const CLOUDS = [[350, 1246, 330, 20], [740, 1216, 300, 17], [570, 1306, 360, 15], [210, 1166, 240, 16], [890, 1136, 230, 18], [520, 1106, 260, 12]];

function sky(x, light) {
  const at = (a, b) => {
    const dx = (a - OPENING) / 520;
    let colour = toned(ramp(light.sky, Math.pow(cl(b / HORIZON), 1.35)), light.glow, light.shine * Math.exp(-dx * dx) * Math.exp(-Math.max(0, HORIZON - b) / 150) * 0.95);
    for (const [cx, cy, w, h] of CLOUDS) {
      const off = ((a - cx) / w) ** 2 + ((b - cy + (light.low ? 330 : 0) - 14 * Math.sin(a / 90)) / (h * (light.low ? 4 : 1))) ** 2;
      if (off < 1) colour = toned(colour, light.cloud, light.clouds * (1 - off));
    }
    return colour;
  };
  const r = rng(1),
    count = 6400;
  x.fillStyle = `rgb(${light.sky[2]})`;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < count; i++) {
    const a = r() * W,
      b = r() * (HORIZON + 90),
      long = lerp(330, 120, i / count) * (0.6 + r() * 0.8),
      turn = -0.06 + Math.sin(a / 260 + b / 180) * 0.07 + (r() - 0.5) * 0.1;
    dab(x, [a, b], long, lerp(46, 13, i / count), turn, toned(at(a, b), r() > 0.5 ? [255, 255, 255] : [0, 0, 0], r() * 0.022), r);
  }
}

function floor(x, light) {
  const r = rng(60),
    count = 5200;
  for (let i = 0; i < count; i++) {
    const k = Math.pow(i / count, 0.8),
      b = 1502 + k * 640 + (r() - 0.5) * 30,
      a = r() * W,
      bed = smooth(1.15, 0.8, Math.abs(a - middle(b)) / halfway(b)),
      far = Math.exp(-(b - 1496) / 260);
    let colour = toned(light.deep, light.cool, 0.34 + 0.4 * grains(a / 80, b / 22) - k * 0.2);
    colour = toned(colour, light.air, far * 0.6);
    colour = toned(colour, light.lit, bed * (0.24 + 0.5 * light.shine * far + 0.16 * grain(a / 24, b / 9) + (light.road ?? 0)));
    dab(x, [a, b], 26 + k * 74, 5 + k * 17, (r() - 0.5) * 0.12, colour, r);
  }
}

function mass(x, light, { top, fall, near, foot, count, size, side }, order) {
  const r = rng(100 + order);
  x.fillStyle = `rgb(${toned(toned(light.deep, light.cool, 0.4), light.air, (1 - near) * 0.7).map(Math.round)})`;
  x.beginPath();
  x.moveTo(-20, H + 20);
  for (let a = -20; a <= W + 20; a += 5) x.lineTo(a, top(a) + 2);
  x.lineTo(W + 20, H + 20);
  x.fill();
  for (let i = 0; i < count; i++) {
    const a = r() * (W + 40) - 20,
      edge = top(a),
      b = edge + Math.pow(i / count, 0.9) * (foot - edge) + (r() - 0.5) * 12,
      under = b - edge;
    if (under < -2 || b > foot) continue;
    const slope = (top(a + 9) - top(a - 9)) / 18,
      gully = grains((a - under * fall * 0.55) / (46 + 40 * near), b / 260 + order * 9),
      rim = Math.exp(-under / (16 + 26 * near)),
      facing = side ? cl(side * -slope * 0.9 + 0.35) : 0.55,
      reach = Math.exp(-Math.abs(a - OPENING) / (300 - 90 * near));
    let colour = ramp([light.deep, toned(light.deep, light.cool, 0.6), light.cool], smooth(0.26, 0.74, gully) * (1 - near * 0.35));
    colour = toned(colour, light.air, (1 - near) * (0.62 + (under / (foot - edge)) * 0.3));
    colour = toned(colour, light.lit, smooth(0.5, 0.72, gully) * reach * (0.25 + light.shine * 0.6) * facing + rim * (0.12 + light.shine * 0.42) * facing * (0.4 + reach));
    const turn = Math.atan2(1, fall * 0.9) + (r() - 0.5) * 0.35,
      long = size * (0.7 + r() * 0.8) * cl(0.45 + under / 40, 0.45, 1);
    if (under < size * 0.6) dab(x, [a, b + 5], long * 0.7, 9, Math.atan(slope), colour, r);
    else dab(x, [a, b + long * 0.3], long, size * 0.32, turn, colour, r);
  }
}

function pass(name) {
  const light = Object.fromEntries(Object.entries(LIGHTS[name]).map(([key, value]) => [key, typeof value === 'string' ? hex(value) : Array.isArray(value) ? value.map(hex) : value]));
  const x = cv(W, H, { alpha: false });
  sky(x, light);
  MASSES.forEach((each, order) => {
    if (order === 3) floor(x, light);
    mass(x, light, each, order);
  });
  return { ...placed(x.c), scale: 0.6 };
}

function moon() {
  const size = 46,
    x = cv(size * 2, size * 2),
    r = rng(9);
  x.beginPath();
  x.arc(size, size, size - 1, 0, TAU);
  x.clip();
  x.fillStyle = '#e7e3d2';
  x.fillRect(0, 0, size * 2, size * 2);
  for (let i = 0; i < 60; i++) {
    const a = 384 + r() * size * 2,
      b = 1230 + r() * size * 2;
    dab(x, [a - 384, b - 1230], 26, 9, 0.5, toned([238, 234, 218], [188, 192, 194], smooth(0.45, 0.7, grains(a / 26, b / 26))), r, 0.8);
  }
  return { ...placed(x.c, -size, -size), scale: 1 };
}

const LAYERS = {
  pass: () => ({ ...Object.fromEntries(Object.keys(LIGHTS).map((name) => [name, pass(name)])), moon: moon() }),
};
