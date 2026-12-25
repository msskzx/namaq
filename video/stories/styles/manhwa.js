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
  return { seed, R, rr, L, smooth, fbm, mixed, ramp, field, stepped, pen, path, poly, oval, ink, inside, hatch, dabs, glow, grain, torn, ridge, wall, palm, upon, panel, VOID, TOP, TALL };
})();
