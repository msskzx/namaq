const manhwa = (() => {
  let X;
  let S = 5;
  const seed = (n) => {
    S = n;
  };
  const R = () => {
    S = (S * 16807) % 2147483647;
    return S / 2147483647;
  };
  const rr = (a, b) => a + R() * (b - a);
  const L = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => {
    const t = cl((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const lattice = (x, y, s) => {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const cloud = (x, y, s) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j,
      a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v);
    return L(L(lattice(i, j, s), lattice(i + 1, j, s), a), L(lattice(i, j + 1, s), lattice(i + 1, j + 1, s), a), b);
  };
  const fbm = (x, y, s, octaves = 5) => {
    let sum = 0,
      share = 0.5,
      whole = 0;
    for (let i = 0; i < octaves; i++) {
      sum += share * cloud(x, y, s + i);
      whole += share;
      share *= 0.5;
      x = x * 2.03 + 7;
      y = y * 2.03 + 3;
    }
    return sum / whole;
  };
  const mixed = (a, b, t) => a.map((v, i) => L(v, b[i], t));
  const ramp = (stops) => {
    const p = stops.map(([at, colour]) => [at, hex(colour)]);
    return (t) => {
      for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return mixed(p[i - 1][1], p[i][1], cl((t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
      return p.at(-1)[1];
    };
  };
  const field = (y0, y1, f, x0 = 0, x1 = W) => {
    const k = document.createElement('canvas');
    k.width = (x1 - x0) / 2;
    k.height = ((y1 - y0) / 2) | 0;
    const x = k.getContext('2d'),
      d = x.createImageData(k.width, k.height);
    for (let j = 0, n = 0; j < k.height; j++)
      for (let i = 0; i < k.width; i++, n += 4) {
        const c = f(x0 + i * 2, y0 + j * 2);
        d.data[n] = c[0];
        d.data[n + 1] = c[1];
        d.data[n + 2] = c[2];
        d.data[n + 3] = (c[3] ?? 1) * 255;
      }
    x.putImageData(d, 0, 0);
    X.imageSmoothingQuality = 'high';
    X.drawImage(k, x0, y0, x1 - x0, y1 - y0);
  };
  const stepped = (v, n, k = 0.8) => L(v, Math.round(v * n) / n, k);
  const pen = (x0, y0, x1, y1, w, c, bend = 0) => {
    const dx = x1 - x0,
      dy = y1 - y0,
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l,
      mx = (x0 + x1) / 2 + nx * bend,
      my = (y0 + y1) / 2 + ny * bend;
    X.fillStyle = c;
    X.beginPath();
    X.moveTo(x0, y0);
    X.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1);
    X.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0);
    X.fill();
  };
  const path = (p) => {
    X.beginPath();
    p.forEach((q) => X.lineTo(...q));
    X.closePath();
  };
  const poly = (p, c) => {
    path(p);
    X.fillStyle = c;
    X.fill();
  };
  const oval = (x, y, rx, ry, c, turn = 0) => {
    X.fillStyle = c;
    X.beginPath();
    X.ellipse(x, y, rx, ry, turn, 0, TAU);
    X.fill();
  };
  const ink = (p, w, c = '#17131a', a = 0.95) => {
    X.globalAlpha = a;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1],
        [x1, y1] = p[i],
        n = Math.max(1, (Math.hypot(x1 - x0, y1 - y0) / 90) | 0);
      for (let k = 0; k < n; k++) {
        if (n > 2 && R() < 0.07) continue;
        const from = k / n - 0.05,
          to = (k + 1) / n + 0.07;
        pen(L(x0, x1, from) + rr(-1, 1), L(y0, y1, from) + rr(-1, 1), L(x0, x1, to) + rr(-1, 1), L(y0, y1, to) + rr(-1, 1), w * rr(0.6, 1.25), c, rr(-1.5, 1.5));
      }
    }
    X.globalAlpha = 1;
  };
  const inside = (p, f) => {
    X.save();
    path(p);
    X.clip();
    f();
    X.restore();
  };
  const bounds = (p) => {
    const xs = p.map((q) => q[0]),
      ys = p.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const hatch = (p, angle, gap, len, w, c, a = 0.7, dense = 0.8) =>
    inside(p, () => {
      const [x0, y0, x1, y1] = bounds(p);
      X.globalAlpha = a;
      for (let y = y0 - len; y < y1 + len; y += gap)
        for (let x = x0 - len; x < x1; x += len * rr(0.7, 1.1)) {
          if (R() > dense) continue;
          const l = len * rr(0.5, 1.1);
          pen(x, y, x + Math.cos(angle) * l, y + Math.sin(angle) * l, w * rr(0.5, 1.2), c, rr(-2, 2));
        }
      X.globalAlpha = 1;
    });
  const dabs = (p, n, colours, size, a = 0.35, angle = 0) =>
    inside(p, () => {
      const [x0, y0, x1, y1] = bounds(p);
      for (let i = 0; i < n; i++) {
        X.globalAlpha = a * rr(0.4, 1);
        const x = rr(x0, x1),
          y = rr(y0, y1),
          l = size * rr(0.5, 1.6),
          t = angle + rr(-0.35, 0.35);
        pen(x, y, x + Math.cos(t) * l, y + Math.sin(t) * l, size * rr(0.08, 0.24), colours[(R() * colours.length) | 0]);
      }
      X.globalAlpha = 1;
    });
  const glow = (x, y, r, c, a) => {
    X.save();
    X.globalCompositeOperation = 'screen';
    const g = X.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${c},${a})`);
    g.addColorStop(0.45, `rgba(${c},${a * 0.35})`);
    g.addColorStop(1, `rgba(${c},0)`);
    X.fillStyle = g;
    X.fillRect(x - r, y - r, 2 * r, 2 * r);
    X.restore();
  };
  const grain = (h) => {
    const k = document.createElement('canvas');
    k.width = k.height = 360;
    const x = k.getContext('2d'),
      d = x.createImageData(360, 360);
    seed(99);
    for (let i = 0; i < d.data.length; i += 4) {
      d.data[i] = d.data[i + 1] = d.data[i + 2] = R() * 255;
      d.data[i + 3] = 20;
    }
    x.putImageData(d, 0, 0);
    X.save();
    X.globalCompositeOperation = 'overlay';
    X.fillStyle = X.createPattern(k, 'repeat');
    X.fillRect(0, 0, W, h);
    X.restore();
  };
  const VOID = '#06070a';
  const torn = (y0, y1, side, h) => {
    const slope = (y1 - y0) / W;
    for (let i = 0; i < 60; i++) {
      const x = rr(-80, W),
        l = rr(140, 480),
        y = y0 + x * slope + Math.pow(R(), 2) * 60 * side;
      pen(x, y, x + l, y + l * slope + rr(-4, 4), rr(4, 16), VOID);
    }
    if (side > 0) poly([[-9, -9], [W + 9, -9], [W + 9, y1 + 6], [-9, y0 + 6]], VOID);
    else poly([[-9, h + 9], [W + 9, h + 9], [W + 9, y1 - 6], [-9, y0 - 6]], VOID);
  };
  const ridge = (y, h, s, c, line, bottom, wide = 170) => {
    const top = (x) => y - h * fbm(x / wide, 1, s, 5);
    const p = [[-9, bottom]];
    for (let x = -9; x <= W + 9; x += 7) p.push([x, top(x)]);
    p.push([W + 9, bottom]);
    poly(p, c);
    seed(s);
    inside(p, () => {
      for (let i = 0; i < 130; i++) {
        const x = rr(0, W);
        pen(x, top(x), x + rr(-40, -8), top(x) + rr(24, 90), rr(1.5, 6), line);
      }
    });
    return p;
  };
  const wall = ({ x0, x1, y, h, n, dark, mid, lit, line, shine, side, slim = 0.95 }, s) => {
    seed(s);
    const w = (x1 - x0) / n;
    const part = (i, tower) => {
      const x = x0 + i * w,
        ww = tower ? w * slim : w * 1.5,
        a = tower ? x + w * 0.02 : x - w * 0.25,
        high = h * (tower ? rr(1.2, 1.42) : rr(0.95, 1.02)),
        top = y - high,
        merlon = h * 0.085,
        count = Math.max(3, Math.round(ww / (merlon * 2.1))),
        gap = (ww * 0.94) / count,
        p = [[a, y], [a + ww * 0.04, top], [a + ww * 0.96, top], [a + ww, y]];
      poly(p, mid);
      for (let k = 0; k < count; k++) {
        const at = a + ww * 0.03 + k * gap;
        poly([[at, top - merlon * 1.5], [at + gap * 0.58, top - merlon * 1.5], [at + gap * 0.58, top + merlon * 0.2], [at, top + merlon * 0.2]], mid);
      }
      const across = (f) => (side < 0 ? a + ww * f : a + ww * (1 - f));
      if (tower) {
        poly([[across(0), y], [across(0.04), top], [across(0.36), top], [across(0.33), y]], lit);
        poly([[across(0.62), top], [across(0.96), top], [across(1), y], [across(0.7), y]], dark);
      } else poly([[a, y], [a, y - high * 0.55], [a + ww, y - high * 0.4], [a + ww, y]], dark);
      for (let k = 0; k < 24; k++) {
        const b = a + R() * ww * 0.85,
          c = y - R() * high * 0.95;
        pen(b, c, b + rr(0.05, 0.16) * ww, c + rr(-2, 2), rr(0.8, 2.2), line);
      }
      ink(p, Math.max(1.8, h * 0.018), line);
      if (!tower) return;
      for (const q of [0.45, 0.62]) poly([[a + ww * q, y - high * 0.72], [a + ww * (q + 0.06), y - high * 0.72], [a + ww * (q + 0.06), y - high * 0.55], [a + ww * q, y - high * 0.55]], line);
      pen(across(0.05), top + 4, across(0.4), top + 4, 3, shine);
    };
    for (let i = 1; i < n; i += 2) part(i, false);
    for (let i = 0; i < n; i += 2) part(i, true);
  };
  const trunk = (x, y, h, lean) => (t) => {
    const u = 1 - t,
      cx = (2 * x + lean) / 2 - lean * 0.35,
      cy = y - h / 2;
    return [u * u * x + 2 * u * t * cx + t * t * (x + lean), u * u * y + 2 * u * t * cy + t * t * (y - h)];
  };
  const palm = (x, y, h, lean, s, { dark, mid, lit, line }, sunward = -1) => {
    seed(s);
    const big = h > 500,
      near = h > 160,
      tx = x + lean,
      ty = y - h,
      at = trunk(x, y, h, lean),
      rings = big ? 56 : near ? 20 : 9,
      width = Math.max(0.9, h * 0.0042);
    const frond = (a, r, c, tip) => {
      const ex = tx + Math.cos(a) * r + h * 0.02,
        ey = ty + Math.sin(a) * r * 0.7 + Math.abs(Math.cos(a)) ** 1.5 * r * 0.5,
        mx = tx + Math.cos(a) * r * 0.5,
        my = ty + Math.sin(a) * r * 0.85 - r * 0.12,
        n = big ? 54 : near ? 20 : 10;
      let last = [tx, ty];
      for (let k = 1; k <= n; k++) {
        const t = k / n,
          u = 1 - t,
          bx = u * u * tx + 2 * u * t * mx + t * t * ex,
          by = u * u * ty + 2 * u * t * my + t * t * ey,
          leaf = h * 0.15 * Math.sin(Math.PI * (0.12 + t * 0.8)) * rr(0.75, 1.1),
          along = Math.atan2(by - last[1], bx - last[0]);
        for (const side of [-1, 1]) {
          const turn = along + side * rr(0.55, 0.8);
          pen(bx, by, bx + Math.cos(turn) * leaf, by + Math.sin(turn) * leaf * 0.8 + leaf * 0.38, width * (1 - t * 0.4), R() < 0.22 ? tip : c, side * leaf * 0.07);
        }
        pen(last[0], last[1], bx, by, width * 1.1, c);
        last = [bx, by];
      }
    };
    const reach = () => h * (big ? rr(0.36, 0.46) : rr(0.3, 0.42));
    for (let i = 0; i < 11; i++) frond((-Math.PI * (i + 0.5)) / 11 + rr(-0.1, 0.1), reach() * 0.92, mid, mid);
    for (let i = 0; i < rings; i++) {
      const a = at(i / rings),
        b = at((i + 1.25) / rings),
        k = h * 0.026 * (1.5 - (i / rings) * 0.55),
        g = X.createLinearGradient(a[0] + sunward * k, 0, a[0] - sunward * k, 0);
      g.addColorStop(0, lit);
      g.addColorStop(0.3, mid);
      g.addColorStop(1, dark);
      poly([[a[0] - k * 0.82, a[1]], [b[0] - k * 1.02, b[1]], [b[0] - k * 0.2, b[1] + k * 0.35], [b[0] + k * 1.02, b[1]], [a[0] + k * 0.82, a[1]]], g);
      if (near) ink([[b[0] - k * 1.02, b[1]], [b[0] - k * 0.2, b[1] + k * 0.4], [b[0] + k * 1.02, b[1]]], h * 0.0022, line);
      if (big)
        for (let m = 0; m < 5; m++) {
          const q = rr(-0.1, 1.05);
          pen(b[0] + k * q, b[1] + k * 0.2, a[0] + k * q * 0.8, a[1] - k * 0.1, 1.6, line);
        }
    }
    for (let i = 0; i < 13; i++) {
      const a = (-Math.PI * (i + 0.5)) / 13;
      frond(a + rr(-0.12, 0.12), reach(), dark, Math.cos(a) * sunward > 0.05 ? lit : mid);
    }
    for (let i = 0; i < 5; i++) frond(0.35 + i * 0.6 + rr(-0.1, 0.1), reach() * 0.5, dark, mid);
  };
  const air = (y1, ramped, { s = 3, from = 0.1, to = 0.9, cloud = 0.4, sun = [540, 0], n = 7, across = 260, tall = 64 } = {}) =>
    field(0, y1, (a, y) => {
      const w = fbm(a / 300, y / 140, s, 3),
        c = fbm(a / across + w * 2, y / tall + w, s + 9, 5);
      return ramped(stepped(cl(from + (y / y1) * (to - from) + (smooth(0.48, 0.56, c) - 0.4) * cloud - Math.pow((a - sun[0]) / 540, 2) * sun[1] + (w - 0.5) * sun[1]), n));
    });
  const curve = (points, steps = 14) =>
    points.slice(1).flatMap((b, i) => {
      const a = points[i],
        z = points[i - 1] ?? a,
        c = points[i + 2] ?? b;
      return Array.from({ length: steps }, (_, k) => {
        const t = k / steps;
        return [0, 1].map((n) => 0.5 * (2 * a[n] + (b[n] - z[n]) * t + (2 * z[n] - 5 * a[n] + 4 * b[n] - c[n]) * t * t + (3 * a[n] - z[n] - 3 * b[n] + c[n]) * t * t * t));
      });
    });
  const courses = (x0, x1, y0, y1, high, wide, colour, gaps = 0.3) => {
    for (let y = y0, row = 0; y < y1; y += high, row++)
      for (let a = x0 - (row % 2) * wide * 0.5; a < x1; a += wide) {
        if (R() < gaps) continue;
        const c = colour(a + wide / 2, y);
        pen(a + rr(-5, 5), y + rr(-3, 3), a + wide + rr(-6, 6), y + rr(-4, 4), rr(1.4, 3.4), c, rr(-3, 3));
        if (R() < 0.7) pen(a, y, a + rr(-4, 4), y + high, rr(1.2, 3), c);
      }
  };
  const house = ([a, y, w, h, d], { front, top, side, line, rim, court, lean = 0, holes = true, door = false }, s) => {
    seed(s);
    const face = [[a, y], [a, y - h], [a + w, y - h], [a + w, y]],
      roof = [[a, y - h], [a - lean, y - h - d], [a + w - lean, y - h - d], [a + w, y - h]],
      inward = lean < 0 ? a + w : a;
    poly(face, front);
    poly(roof, top);
    if (Math.abs(lean) > 14) poly([[inward, y], [inward, y - h], [inward - lean, y - h - d], [inward - lean, y - d]], side);
    poly([[a + w * 0.08, y - h - d * 0.12], [a + w * 0.08 - lean * 0.8, y - h - d * 0.86], [a + w * 0.92 - lean * 0.8, y - h - d * 0.86], [a + w * 0.92, y - h - d * 0.12]], court);
    hatch(roof, 0.05, 11, 60, 2, line, 0.55, 0.4);
    hatch(face, 1.5, 12, 36, 2.2, line, 0.6, 0.45);
    if (door) {
      const p = a + w * rr(0.2, 0.7);
      poly([[p, y], [p, y - h * 0.62], [p + w * 0.17, y - h * 0.62], [p + w * 0.17, y]], line);
    }
    if (holes)
      for (let i = 0; i < 2; i++) {
        const p = a + w * rr(0.12, 0.8);
        poly([[p, y - h * 0.8], [p + w * 0.09, y - h * 0.8], [p + w * 0.09, y - h * 0.62], [p, y - h * 0.62]], line);
      }
    ink([...face, face[0]], Math.min(4.5, w * 0.05), line);
    ink([...roof, roof[0]], Math.min(4, w * 0.045), line);
    pen(a - lean, y - h - d, a + w - lean, y - h - d, 2.4, rim);
  };
  const alley = ({ at: [vx, vy], far, up, down, sky, wall, ground, lit, line, high = 0.3, dark = 0.24, bright = 0.8, s = 6 }) => {
    const deep = (a) => Math.abs(a - vx),
      floor = (k) => vy + k * down,
      top = (k) => vy - k * up,
      facing = (a, y) => lit(a < vx ? -1 : 1, (y - vy) / Math.max(far, deep(a)), far / Math.max(far, deep(a)));
    field(0, TALL, (a, y) => {
      const k = Math.max(far, deep(a)),
        h = (y - vy) / k,
        z = 260 / k;
      if (y < top(k) + (fbm(a / 24, 1, s, 3) - 0.5) * 16) return sky(a, y);
      if (y > floor(k)) {
        const q = (y - vy) / down,
          u = (a - vx) / q;
        return ground(stepped(cl((lit(0, u, far / q) ? 0.74 : 0.3) + (fbm(u * 3, 900 / q, s + 20, 4) - 0.5) * 0.5), 6));
      }
      const n = fbm(z * 5 + (a < vx ? 0 : 30), h * 4, s, 5) - 0.5;
      return wall(stepped(cl((facing(a, y) ? bright : dark) + n * 0.36 + (fbm(a / 13, y / 13, 9, 3) - 0.5) * 0.09), 6));
    });
    seed(s + 40);
    const wide = Math.max(vx, W - vx) + 40;
    for (const side of [-1, 1])
      for (let h = -up; h < down; h += high)
        for (let k = far; k < wide; ) {
          const next = k * rr(1.14, 1.3);
          const c = facing(vx + side * k, vy + h * k) ? line[1] : line[0];
          if (R() > 0.24) pen(vx + side * k, vy + h * k, vx + side * next, vy + h * next, (1 + k / 170) * rr(0.6, 1.2), c, rr(-2, 2));
          if (R() > 0.3) pen(vx + side * k, vy + h * k, vx + side * k, vy + Math.min(down, h + high) * k, (1 + k / 170) * rr(0.6, 1.2), c);
          k = next;
        }
    for (const side of [-1, 1]) {
      ink([[vx + side * far, floor(far)], [vx + side * wide, floor(wide)]], 6, line[0]);
      ink([[vx + side * far, top(far)], [vx + side * wide, top(wide)]], 6, line[0]);
      ink([[vx + side * far, floor(far)], [vx + side * far, top(far)]], 5, line[0]);
    }
    return (side, k, h) => [vx + side * k, vy + h * k];
  };
  const land = ({ from, to = TALL, mid, half, left, right, bed, crease = 0.7, dim = 0.3, s = 51 }) => {
    const deep = to - from;
    field(from, to, (a, y) => {
      const k = (y - from) / deep,
        m = mid(k),
        h = half(k),
        up = Math.abs(a - m) - h,
        n = fbm(a / (60 + k * 260) + 4, (y - up * 0.35) / (16 + k * 60), s, 5) - 0.5;
      if (up < 0) return bed(stepped(cl(0.75 - k * 0.35 + (fbm(a / 60, y / 9, 7, 4) - 0.5) * 0.9), 5));
      const fold = fbm((up + y * 0.4) / 120, (y - up * 0.6) / 200, s + 36, 4) - 0.5,
        t = stepped(cl(0.7 - k * dim + n * 0.6 + fold * crease - (up < 14 + k * 26 ? 0.3 : 0)), 6);
      return a < m ? left(t) : right(t);
    });
    return (k) => from + k * deep;
  };
  const stones = (n, place, big, [dark, light, line]) => {
    for (let i = 0; i < n; i++) {
      const [a, y, k] = place((i + R()) / n),
        r = big(k) * rr(0.5, 1.2);
      const p = [[a - r, y], [a - r * 0.7, y - r * 0.6], [a - r * 0.1, y - r * 0.95], [a + r * 0.7, y - r * 0.5], [a + r, y]];
      poly(p, dark);
      poly([[a - r * 0.1, y - r * 0.95], [a + r * 0.7, y - r * 0.5], [a + r, y], [a + r * 0.2, y - r * 0.2]], light);
      ink([...p, p[0]], 1.4 + k * 3, line);
    }
  };
  const acacia = (a, y, h, s, [deep, mid, dark, lit, pale, line]) => {
    seed(s);
    for (const [dx, dy, w] of [[-0.42, -0.86, 0.022], [0.1, -0.98, 0.026], [0.44, -0.82, 0.02]]) pen(a + h * dx, y + h * dy, a + h * 0.01, y - h * 0.3, h * w, line, h * dx * 0.12);
    poly([[a - h * 0.022, y - h * 0.42], [a + h * 0.03, y - h * 0.42], [a + h * 0.035, y], [a + h * 0.07, y + h * 0.03], [a - h * 0.07, y + h * 0.03], [a - h * 0.03, y]], line);
    pen(a - h * 0.008, y - h * 0.4, a - h * 0.012, y, h * 0.008, lit);
    for (const [dx, dy, rw, rh] of [[0.42, 0.86, 0.4, 0.13], [-0.42, 0.9, 0.38, 0.13], [0.04, 1.03, 0.5, 0.17]]) {
      const cx = a + h * dx,
        cy = y - h * dy,
        rx = h * rw,
        ry = h * rh,
        p = [];
      for (let i = 0; i < 30; i++) {
        const t = (i / 30) * TAU,
          r = rr(0.86, 1.1);
        p.push([cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r * (Math.sin(t) > 0 ? 0.6 : 1)]);
      }
      poly(p, deep);
      dabs(p, h * 0.7, [mid, dark, mid], h * 0.13, 0.9, 0.2);
      dabs(p.map(([q, v]) => [q - rx * 0.06, cy + (v - cy) * 0.6 - ry * 0.3]), h * 0.5, [lit, lit, pale], h * 0.1, 0.9, 0.1);
      ink([...p, p[0]], Math.max(1.5, h * 0.012), line);
    }
  };
  const spear = (x0, y0, x1, y1, w, [dark, lit, blade]) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      ux = (x1 - x0) / l,
      uy = (y1 - y0) / l,
      q = (t, off) => [x0 + ux * t - uy * off, y0 + uy * t + ux * off];
    poly([q(0, -w), q(l, -w * 0.7), q(l, w * 0.7), q(0, w)], dark);
    poly([q(0, -w), q(l, -w * 0.7), q(l, -w * 0.1), q(0, -w * 0.2)], lit);
    poly([q(l - 6, -w * 1.1), q(l + w * 5, -w * 2.6), q(l + w * 17, 0), q(l + w * 5, w * 2.6), q(l - 6, w * 1.1)], dark);
    poly([q(l, -w * 0.6), q(l + w * 5, -w * 1.9), q(l + w * 15, 0), q(l, 0)], blade);
    for (let i = 0; i < 4; i++) pen(...q(l - 14 - i * 9, -w * 1.4), ...q(l - 10 - i * 9, w * 1.4), 5, dark);
  };
  const lamp = (a, y, k, [dark, mid]) => {
    poly([[a - 56 * k, y - 34 * k], [a + 58 * k, y - 38 * k], [a + 34 * k, y], [a - 34 * k, y]], dark);
    poly([[a - 42 * k, y - 28 * k], [a + 40 * k, y - 30 * k], [a + 24 * k, y - 8 * k], [a - 28 * k, y - 8 * k]], mid);
  };
  const flame = (a, y, k, coats) => {
    coats.forEach((c, i) => {
      const q = k * [1.12, 1, 0.72, 0.42][i];
      X.fillStyle = c;
      X.beginPath();
      X.moveTo(a, y);
      X.bezierCurveTo(a - 34 * q, y - 6 - 30 * q, a - 8 * k, y - 64 * q, a - 4 * k, y - 122 * q);
      X.bezierCurveTo(a + 12 * k, y - 74 * q, a + 36 * q, y - 8 - 36 * q, a, y);
      X.fill();
    });
  };
  const jar = (a, y, r, clay, light, line) => {
    const side = curve([[0.4, -1.75], [0.62, -1.55], [1, -0.95], [0.86, -0.35], [0.5, 0], [0.4, 0]], 6),
      p = [...side.map(([u, v]) => [a + u * r, y + v * r]), ...side.map(([u, v]) => [a - u * r, y + v * r]).reverse()];
    poly(p, clay);
    inside(p, () => {
      poly([[a - r, y - r * 1.8], [a - r * 0.2, y - r * 1.8], [a - r * 0.45, y], [a - r, y]], light);
      hatch(p, 1.3, 11, 40, 3, line, 0.7, 0.5);
    });
    ink(p.filter((_, i) => i % 5 === 0), 6, line);
    oval(a, y - r * 1.75, r * 0.42, r * 0.13, line);
  };
  const tent = (a, y, w, h, s, { cloth, lit, dark, line, inner, rim }) => {
    seed(s);
    const top = [[0, 0.1], [0.12, 0.62], [0.24, 0.9], [0.37, 0.72], [0.5, 1], [0.63, 0.72], [0.76, 0.92], [0.88, 0.6], [1, 0.1]].map(([u, v]) => [a + u * w, y - v * h]),
      p = [...top, [a + w, y], [a, y]];
    for (const [u, v, o] of [[0.12, 0.62, -0.16], [0.24, 0.9, -0.1], [0.76, 0.92, 0.1], [0.88, 0.6, 0.16]]) pen(a + u * w, y - v * h, a + (u + o * 1.7) * w, y + h * 0.1, Math.max(1.4, w * 0.004), line);
    poly(p, cloth);
    inside(p, () => {
      for (let i = 1; i < top.length - 1; i++) poly([top[i], [top[i][0] + w * 0.075, y - h * 0.3], [top[i][0] + w * 0.05, y], [top[i][0] - w * 0.02, y]], i % 2 ? dark : lit);
      for (let i = 0; i < w / 5; i++) {
        const q = a + rr(0, w);
        pen(q, y - rr(0.3, 1) * h, q + rr(-0.03, 0.03) * w, y - rr(0, 0.3) * h, rr(1, 1 + w * 0.006), line);
      }
      poly([[a + w * 0.36, y], [a + w * 0.4, y - h * 0.5], [a + w * 0.6, y - h * 0.5], [a + w * 0.64, y]], inner);
    });
    ink(top, Math.max(1.6, w * 0.008), line);
    ink([...top.slice(4, 8)], Math.max(1.2, w * 0.006), rim);
    ink([[a, y], [a + w, y]], Math.max(1.6, w * 0.008), line);
    ink([[a + w * 0.36, y], [a + w * 0.4, y - h * 0.5], [a + w * 0.6, y - h * 0.5], [a + w * 0.64, y]], Math.max(1.4, w * 0.006), line);
  };
  const upon = (x, y, w, h, paint) => {
    const own = cv(w, h);
    X = own;
    own.translate(-x, -y);
    paint(own);
    return placed(own.c, x, y);
  };
  const TOP = 620,
    TALL = H - TOP;
  const panel = (paint, { top = [70, 150], bottom = [1262, 1180], dust = 60 } = {}) => ({
    ...upon(0, 0, W, TALL, (x) => {
      paint(x);
      seed(dust);
      torn(...top, 1);
      torn(...bottom, -1, TALL);
      grain(TALL);
    }),
    y: TOP,
  });
  const piece = (paint, scale = 0.85) => ({ ...upon(0, 0, W, TALL, paint), y: TOP, scale });
  const tornEdges = ({ top = [70, 150], bottom = [1262, 1180], dust = 60 } = {}) => {
    seed(dust);
    torn(...top, 1);
    torn(...bottom, -1, TALL);
  };
  return { seed, R, rr, L, smooth, fbm, mixed, ramp, field, stepped, pen, path, poly, oval, ink, inside, hatch, dabs, glow, grain, torn, ridge, wall, palm, air, curve, courses, house, alley, land, stones, acacia, spear, lamp, flame, jar, tent, upon, panel, piece, tornEdges, VOID, TOP, TALL };
})();
