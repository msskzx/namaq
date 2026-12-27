const wash = (() => {
  const LEAN = -0.17;
  const state = { pull: 0, burnt: false };
  const sm = (a, b, v) => {
    const t = cl((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const L = lerp;
  let S = 7;
  const seed = (n) => {
      S = n;
    },
    R = () => (S = (S * 16807) % 2147483647) / 2147483647,
    rr = (a, b) => a + R() * (b - a),
    pick = (a) => a[(R() * a.length) | 0];
  const lat = (x, y, s) => {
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
    return L(L(lat(i, j, s), lat(i + 1, j, s), a), L(lat(i, j + 1, s), lat(i + 1, j + 1, s), a), b);
  };
  const fbm = (x, y, s, o = 4) => {
    let q = 0,
      h = 0.5,
      w = 0;
    for (let i = 0; i < o; i++) {
      q += h * cloud(x, y, s + i);
      w += h;
      h *= 0.5;
      x = x * 2.03 + 7;
      y = y * 2.03 + 3;
    }
    return q / w;
  };
  const mix = (a, b, t) => a.map((v, i) => L(v, b[i], t));
  const css = (c, a = 1) => `rgba(${c.map((v) => v | 0).join()},${a})`;
  const ramp = (st) => {
    const p = st.map(([t, c]) => [t, hex(c)]);
    return (t) => {
      for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return mix(p[i - 1][1], p[i][1], cl((t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
      return p.at(-1)[1];
    };
  };
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  };
  let X;
  const on = (x, f) => {
    const o = X;
    X = x;
    f();
    X = o;
  };
  const INK = '#1f1e20';
  function field(x0, y0, x1, y1, f, op = 'source-over', q = 2) {
    const k = canvas(((x1 - x0) / q) | 0, ((y1 - y0) / q) | 0),
      d = k.createImageData(k.canvas.width, k.canvas.height);
    let n = 0;
    for (let j = 0; j < k.canvas.height; j++)
      for (let i = 0; i < k.canvas.width; i++, n += 4) {
        const c = f(x0 + i * q, y0 + j * q);
        if (!c) continue;
        d.data[n] = c[0];
        d.data[n + 1] = c[1];
        d.data[n + 2] = c[2];
        d.data[n + 3] = (c[3] ?? 1) * 255;
      }
    k.putImageData(d, 0, 0);
    X.save();
    X.globalCompositeOperation = op;
    X.imageSmoothingQuality = 'high';
    X.drawImage(k.canvas, x0, y0, x1 - x0, y1 - y0);
    X.restore();
  }
  const curve = (p, n = 12, closed) => {
    const g = (i) => (closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))]),
      o = [];
    for (let i = 0; i < p.length - (closed ? 0 : 1); i++)
      for (let k = 0; k < n; k++) {
        const t = k / n,
          z = g(i - 1),
          a = g(i),
          b = g(i + 1),
          c = g(i + 2);
        o.push(
          [0, 1].map(
            (m) => 0.5 * (2 * a[m] + (b[m] - z[m]) * t + (2 * z[m] - 5 * a[m] + 4 * b[m] - c[m]) * t * t + (3 * a[m] - z[m] - 3 * b[m] + c[m]) * t * t * t),
          ),
        );
      }
    if (!closed) o.push(p.at(-1));
    return o;
  };
  const path = (p) => {
    X.beginPath();
    p.forEach((q) => X.lineTo(...q));
    X.closePath();
  };
  const inside = (p, f) => {
    X.save();
    path(p);
    X.clip();
    f();
    X.restore();
  };
  function ln(p, w = 2.6, c = INK, a = 0.9, taper = 1) {
    if (p.length < 2) return;
    let len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const T = len.at(-1) || 1,
      s = (R() * 99) | 0,
      l = [],
      r = [];
    for (let i = 0; i < p.length; i++) {
      const a0 = p[Math.max(0, i - 1)],
        b = p[Math.min(p.length - 1, i + 1)],
        dx = b[0] - a0[0],
        dy = b[1] - a0[1],
        q = Math.hypot(dx, dy) || 1,
        t = len[i] / T,
        e = taper ? Math.min(1, Math.min(t, 1 - t) * Math.max(4, T / 50) + 0.18) : 1,
        h = w * 0.5 * e * (0.55 + 0.95 * cloud(len[i] / 38, 1, s)),
        j = (cloud(len[i] / 26, 3, s) - 0.5) * 1.8;
      l.push([p[i][0] - (dy / q) * (h + j), p[i][1] + (dx / q) * (h + j)]);
      r.unshift([p[i][0] + (dy / q) * (h - j), p[i][1] - (dx / q) * (h - j)]);
    }
    X.globalAlpha = a;
    X.fillStyle = c;
    path([...l, ...r]);
    X.fill();
    X.globalAlpha = 1;
  }
  const st = (x0, y0, x1, y1, w, c, a = 0.9, b = 0) => {
    const mx = (x0 + x1) / 2 - (y1 - y0) * b,
      my = (y0 + y1) / 2 + (x1 - x0) * b,
      p = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]);
    }
    ln(p, w, c, a);
  };
  const poly = (p, c, a = 1) => {
    X.globalAlpha = a;
    X.fillStyle = c;
    path(p);
    X.fill();
    X.globalAlpha = 1;
  };
  const tex = (() => {
    const k = canvas(540, 960),
      d = k.createImageData(540, 960);
    let n = 0;
    for (let y = 0; y < 960; y++)
      for (let x = 0; x < 540; x++, n += 4) {
        const v = fbm(x / 60, y / 60, 5, 5) * 0.65 + fbm(x / 5, y / 5, 9, 2) * 0.35,
          g = (v - 0.5) * 2.1;
        d.data[n] = d.data[n + 1] = d.data[n + 2] = cl(0.5 + g) * 255;
        d.data[n + 3] = 255;
      }
    k.putImageData(d, 0, 0);
    return k.canvas;
  })();
  function leaf(x, y, l, t, c, w = 0.42, ink = INK, lw = 1.7) {
    const p = (u, v) => [x + Math.cos(t) * u * l - Math.sin(t) * v * l, y + Math.sin(t) * u * l + Math.cos(t) * v * l],
      q = curve([p(0, 0), p(0.25, -w * 0.42), p(0.6, -w * 0.4), p(1, 0.04), p(0.62, w * 0.42), p(0.26, w * 0.36)], 5, true);
    poly(q, c);
    inside(q, () => poly([p(0, 0), p(0.6, w * 0.1), p(1, 0.04), p(0.6, w), p(0.2, w)], '#23414a', 0.22));
    ln([...q, q[0]], lw, ink, 0.85, 0);
    st(...p(0.02, 0), ...p(0.86, 0.02), lw * 0.7, ink, 0.6, 0.04);
  }
  const G = (a, b, t) => mix(hex(a), hex(b), cl(t));
  const gauss = () => (R() + R() + R() - 1.5) / 1.5;
  const at = (pts, x) => {
    for (let i = 1; i < pts.length; i++)
      if (x <= pts[i][0]) {
        const a = pts[i - 1],
          b = pts[i],
          t = cl((x - a[0]) / (b[0] - a[0]));
        return L(a[1], b[1], t * t * (3 - 2 * t) * 0.6 + t * 0.4);
      }
    return pts.at(-1)[1];
  };
  const hair = (x, y, a, l, w, c, al, b = 0) => {
    const x2 = x + Math.cos(a) * l,
      y2 = y + Math.sin(a) * l,
      mx = (x + x2) / 2 - Math.sin(a) * l * b,
      my = (y + y2) / 2 + Math.cos(a) * l * b;
    X.globalAlpha = al;
    X.strokeStyle = c;
    X.lineWidth = w;
    X.lineCap = 'round';
    X.beginPath();
    X.moveTo(x, y);
    X.quadraticCurveTo(mx, my, x2, y2);
    X.stroke();
    X.globalAlpha = 1;
  };
  const blob = (x, y, a, b, s, k = 0.22, n = 34) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * TAU,
        r = 1 + (fbm(Math.cos(t) * 1.7 + 9, Math.sin(t) * 1.7 + 9, s, 3) - 0.5) * 2 * k * 1.6;
      return [x + Math.cos(t) * a * r, y + Math.sin(t) * b * r];
    });
  function sky(st, streaks = 1, tint = [128, 143, 152]) {
    const r = ramp(
      st || [
        [0, '#17212c'],
        [0.2, '#1d2d3c'],
        [0.4, '#30485d'],
        [0.55, '#587085'],
        [0.68, '#9aa8ae'],
        [0.77, '#cfd2cc'],
        [1, '#d6d5cb'],
      ],
    );
    field(
      0,
      0,
      W,
      1480,
      (x, y) => {
        const wx = fbm(x / 420, y / 300, 3, 4) - 0.5,
          wy = fbm(x / 380 + 4, y / 260, 5, 4) - 0.5,
          u = x - y * LEAN,
          n = fbm((x + wx * 420) / 330, (y + wy * 300) / 190, 11, 5) - 0.5,
          s = streaks ? fbm(u / 16, y / 420, 17, 3) - 0.5 : 0,
          open = Math.exp(-(((x - 300) / 420) ** 2)) * 0.1;
        let c = r(cl(y / 1480 + n * 0.34 + open * sm(500, 1000, y) + s * 0.1 * sm(350, 900, y)));
        const e = fbm((x + wx * 420) / 330, (y + wy * 300) / 190, 11, 5),
          lip = sm(0.5, 0.72, e) * (1 - sm(0.66, 0.9, e)) * sm(120, 520, y) * (1 - sm(850, 1050, y));
        const g = mix(c, tint, lip * 0.55);
        return mix(g, Array(3).fill(g[0] * 0.3 + g[1] * 0.5 + g[2] * 0.2), 0.16);
      },
      'source-over',
      2,
    );
    seed(41);
    if (!streaks) {
      for (let i = 0; i < 4200; i++) {
        const y = R() * 1300,
          x = rr(-60, W),
          l = R() < 0.5,
          c = r(cl(y / 1480 + (l ? 0.09 : -0.09)));
        hair(x, y, rr(-0.12, 0.05), rr(40, 170), rr(0.8, 2.4), css(c), rr(0.1, 0.32), rr(-0.05, 0.05));
      }
      return;
    }
    for (let i = 0; i < 9000; i++) {
      const y = R() ** 0.8 * 1150 - 60,
        x = rr(-60, W + 160),
        d = fbm(x / 260, y / 220, 23, 3),
        t = y / 1150;
      if (d < 0.42 && R() < 0.7) continue;
      const lit = R() < 0.36;
      hair(
        x,
        y,
        Math.PI / 2 - LEAN + gauss() * 0.05,
        rr(30, 130) * (0.6 + t * 0.7),
        rr(0.7, 2),
        lit ? css(G('#5c7f9f', '#dfe3df', t * t + rr(-0.1, 0.1))) : css(G('#101922', '#4d6172', t)),
        (lit ? 0.2 : 0.24) * (0.5 + R() * 0.7) * (1 - 0.6 * sm(0.75, 1, t)),
      );
    }
  }
  function curtain(x0, x1, y0, y1, a) {
    seed(x0 | 0);
    const n = ((x1 - x0) * 1.5) | 0;
    for (let i = 0; i < n; i++) {
      const u = R(),
        x = L(x0, x1, u),
        e = Math.sin(u * Math.PI);
      hair(x + rr(-10, 10), y0 + rr(-60, 180), Math.PI / 2 - LEAN, rr(0.4, 1) * (y1 - y0), rr(1, 3.4), css(G('#3a5064', '#6b7f8c', R())), a * e * R());
    }
  }
  function stone(x, y, a, b, base) {
    const m = 6 + ((R() * 3) | 0),
      t0 = R() * 6,
      c0 = Array.from({ length: m }, (_, i) => {
        const t = t0 + ((i + rr(-0.28, 0.28)) / m) * TAU,
          k = rr(0.82, 1.14) / Math.max(Math.abs(Math.cos(t)) ** 0.7, Math.abs(Math.sin(t)) ** 0.7, 0.8);
        return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k];
      }),
      p = [];
    c0.forEach((q, i) => {
      const n = c0[(i + 1) % m];
      for (let k = 0; k < 4; k++)
        p.push([L(q[0], n[0], k / 4) + rr(-0.5, 0.5) * Math.min(2, b * 0.12), L(q[1], n[1], k / 4) + rr(-0.5, 0.5) * Math.min(2, b * 0.12)]);
    });
    const c = base || pick(['#6e6a61', '#7f7a70', '#5c5a55', '#8a8577']);
    poly(
      p.map(([u, v]) => [u + rr(-1, 1), v + 1]),
      c,
    );
    inside(p, () => {
      poly(blob(x + a * 0.4, y + b * 0.65, a, b * 0.8, 3, 0.3, 12), '#232326', 0.46);
      for (let i = 0; i < a / 2; i++) hair(x + rr(-a, a), y + rr(-0.4, 1) * b, 1.9 + rr(-0.3, 0.3), b * rr(0.3, 0.9), 1.1, '#1f1e20', 0.55);
    });
    hair(x - a * 0.6, y - b * 0.5, -0.2, a * 0.7, Math.max(1, b * 0.12), '#cdc9bb', 0.45, -0.1);
    const k = (R() * p.length) | 0,
      q = [...p.slice(k), ...p.slice(0, k)];
    ln(q.slice(0, (p.length * rr(0.7, 1)) | 0), Math.max(1.4, Math.min(3, b * 0.2)), INK, 0.9);
  }
  const wallY = (w, x) => at(w.p, x);
  function wall(w, i) {
    seed(100 + i * 7);
    const x0 = w.p[0][0],
      x1 = w.p.at(-1)[0];
    field(
      (x0 - 10) | 0,
      (wallY(w, (x0 + x1) / 2) - 60) | 0,
      (x1 + 10) | 0,
      (wallY(w, (x0 + x1) / 2) + 190) | 0,
      (x, y) => {
        const d = y - wallY(w, x) - w.h;
        return d > -4 && d < 34 ? [30, 30, 32, 0.5 * (1 - d / 34) * sm(x0, x0 + 30, x) * (1 - sm(x1 - 30, x1, x))] : null;
      },
      'multiply',
      2,
    );
    const rows = Math.round(w.h / 13);
    for (let r = rows - 1; r >= 0; r--) {
      let x = x0 + rr(-6, 12);
      while (x < x1) {
        const s = rr(13, 34) * (R() < 0.15 ? 1.4 : 1),
          e = Math.min(1, Math.min(x - x0, x1 - x) / 46 + 0.25);
        if (1 - (r + 0.4) / rows > e + 0.12) {
          x += s;
          continue;
        }
        const y = wallY(w, x + s / 2) + (w.h * (r + 0.5)) / rows + rr(-2.6, 2.6);
        if (R() > 0.035)
          stone(
            x + s / 2,
            y,
            s * 0.56,
            (w.h / rows) * rr(0.56, 0.72),
            css(G('#57544d', '#a8a393', 0.72 - ((x - 540) / 540) * 0.2 - r * 0.12 + rr(-0.28, 0.22))),
          );
        x += s * rr(0.92, 1.06);
      }
    }
    for (let x = x0; x < x1; x += rr(8, 26)) {
      const y = wallY(w, x);
      tuft(x, y + 2, rr(9, 22), R() < 0.5);
    }
  }
  function tuft(x, y, h, light, n = 7) {
    if (state.burnt) {
      for (let i = 0; i < 3; i++) hair(x + rr(-5, 5), y, -Math.PI / 2 + rr(-0.8, 0.8), h * rr(0.3, 0.7), 1.3, '#1f1c1c', 0.8);
      return;
    }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rr(-0.75, 0.45);
      hair(
        x + rr(-5, 5),
        y,
        a,
        h * rr(0.5, 1.1),
        rr(1, 2),
        pick(light ? ['#8f9478', '#a7aa8c', '#6d7560', '#23241f'] : ['#4b5344', '#6d7560', '#2c312a', '#1f1e20']),
        rr(0.6, 0.95),
        -0.18,
      );
    }
  }
  function crown(x, y, a, b, pal, seedN, dens = 1) {
    if (state.burnt) {
      for (let i = 0; i < 5; i++) {
        const q = rr(-1, 1) * a,
          v = rr(-1, 1) * b;
        hair(x + q, y + v, rr(-2.6, -0.5), rr(8, 26), rr(1, 2.2), '#1c1a1b', 0.85, rr(-0.2, 0.2));
      }
      return;
    }
    const p = blob(x, y, a * 0.86, b * 0.82, seedN, 0.55, 40);
    poly(
      p.map(([u, v]) => [u + 2, v + 2]),
      pal[0],
      0.9,
    );
    const n = ((a * b) / 7.5) * dens;
    for (let i = 0; i < n; i++) {
      const t = R() * TAU,
        r = R() ** 0.45 * 1.22,
        u = Math.cos(t) * r,
        v = Math.sin(t) * r,
        e = fbm((x + u * a) / 18, (y + v * b) / 13, seedN + 4, 3);
      if (r > 0.8 && e < 0.5) continue;
      const li = 0.4 - u * 0.28 - v * 0.5 + gauss() * 0.28 + (e - 0.5) * 1.5;
      const c = li < 0.2 ? '#1b1e1c' : li < 0.46 ? pal[1] : li < 0.78 ? pal[2] : pal[3];
      hair(x + u * a, y + v * b, Math.PI / 2 + 0.5 + gauss() * 0.95, rr(4, 11), rr(1.3, 3.1), c, rr(0.55, 0.95), rr(-0.2, 0.2));
    }
    const m = (a + b) * 0.8;
    for (let i = 0; i < m; i++) {
      const t = R() * TAU,
        r = rr(0.3, 1.15),
        u = Math.cos(t) * r,
        v = Math.sin(t) * r;
      if (fbm((x + u * a) / 18, (y + v * b) / 13, seedN + 4, 3) < 0.44) continue;
      if (R() < 0.55 && u + v * 1.6 < -0.2) continue;
      const q = rr(2.5, 6),
        a0 = rr(0, TAU),
        px = x + u * a,
        py = y + v * b;
      X.globalAlpha = rr(0.55, 0.95);
      X.strokeStyle = INK;
      X.lineWidth = rr(0.8, 1.6);
      X.beginPath();
      X.moveTo(px, py);
      X.quadraticCurveTo(px + q * 1.4, py - q, px + q * 1.7, py + q * 0.7);
      X.quadraticCurveTo(px + q, py + q * 0.2, px + q * 0.5, py + q * 1.5);
      X.stroke();
    }
    X.globalAlpha = 1;
  }
  const OLIVE = ['#474c46', '#596059', '#858b7f', '#b9baa8'],
    GREEN = ['#363d36', '#4b5549', '#70785f', '#9d9f82'],
    DEEP = ['#2c332f', '#3d4640', '#5b6458', '#83897a'],
    FIG = ['#44463a', '#5b5e48', '#828066', '#aea98a'];
  function limb(x, y, x2, y2, w0, w1, bend = 0.12, c = state.burnt ? '#322e2d' : '#6b6256') {
    const p = [],
      l = [],
      r = [],
      a = Math.atan2(y2 - y, x2 - x),
      d = Math.hypot(x2 - x, y2 - y),
      s = (R() * 99) | 0;
    for (let i = 0; i <= 16; i++) {
      const t = i / 16,
        b = Math.sin(t * Math.PI) * bend * d + (fbm(t * 4, 1, s, 3) - 0.5) * d * 0.14,
        q = [L(x, x2, t) - Math.sin(a) * b, L(y, y2, t) + Math.cos(a) * b],
        w = (L(w0, w1, t) * (0.8 + 0.45 * cloud(t * 7, 2, s))) / 2;
      p.push(q);
      l.push([q[0] - Math.sin(a) * w, q[1] + Math.cos(a) * w]);
      r.unshift([q[0] + Math.sin(a) * w, q[1] - Math.cos(a) * w]);
    }
    const o = [...l, ...r];
    poly(o, c);
    inside(o, () => {
      for (let i = 0; i < d * 0.6; i++) {
        const q = pick(p);
        hair(
          q[0] + rr(-w0, w0) * 0.5,
          q[1] + rr(-6, 6),
          a + rr(-0.25, 0.25),
          rr(5, 18),
          rr(0.8, 1.8),
          pick(['#1f1e20', '#1f1e20', '#a59c8a', '#3c3833']),
          rr(0.4, 0.8),
        );
      }
    });
    ln(l, 1.9, INK, 0.9);
    ln([...r].reverse(), 2.5, INK, 0.95);
    return p;
  }
  function broad(x, y, h, w, pal, s, fruit) {
    seed(s * 37 + 5);
    const lean = rr(-0.16, 0.06) * h,
      fork = y - h * rr(0.2, 0.36),
      fx = x + lean * 0.4;
    limb(x, y + 6, fx, fork, h * 0.09, h * 0.06, rr(-0.2, 0.2));
    if (R() < 0.5) limb(x + 4, y + 6, fx + h * 0.12, fork + h * 0.02, h * 0.06, h * 0.035, rr(-0.3, 0.1));
    const ends = [];
    const n = 4 + ((R() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        e = [x + lean + L(-0.5, 0.5, t) * w * rr(0.75, 1.05), y - h * (rr(0.5, 0.72) + 0.24 * Math.sin(t * Math.PI))];
      ends.push(e);
      limb(fx, fork + 4, ...e, h * 0.045, h * 0.012, rr(-0.22, 0.22));
    }
    const cs = [];
    ends.forEach(([u, v], i) => {
      for (let k = 0; k < 5; k++) cs.push([u + gauss() * w * 0.2, v + gauss() * h * 0.17 + h * 0.04, rr(0.09, 0.18)]);
    });
    for (let k = 0; k < 11; k++) cs.push([x + lean * 0.8 + gauss() * w * 0.42, y - h * rr(0.4, 0.88), rr(0.11, 0.19)]);
    cs.sort((a, b) => a[1] - b[1]);
    cs.forEach(([u, v, z], i) => {
      crown(u, v, w * z, h * z * 0.86, pal, s * 50 + i);
    });
    const hung = [];
    if (fruit && !state.burnt)
      for (let i = 0; i < fruit * 1.5; i++) {
        const [u, v, z] = pick(cs);
        hung.push([u + gauss() * w * z, v + gauss() * h * z * 0.6, rr(4.5, 6.8)]);
      }
    return hung;
  }
  function pom(x, y, r) {
    const p = blob(x, y, r, r, (R() * 99) | 0, 0.08, 14);
    poly(
      p.map(([u, v]) => [u + 1, v]),
      pick(['#7a4c3e', '#875a49', '#694238']),
    );
    hair(x - r * 0.3, y - r * 0.3, 0.6, r * 0.5, r * 0.3, '#c9a794', 0.75);
    poly(
      [
        [x - r * 0.3, y + r * 0.8],
        [x, y + r * 1.7],
        [x + r * 0.35, y + r * 0.8],
      ],
      '#4f322c',
    );
    ln([...p, p[0]], 1.4, INK, 0.9, 0);
  }
  function palm(x, y, h, s, n, lean = 0, z = 1) {
    seed(n * 91 + 3);
    const tx = x + lean * h,
      ty = y - h,
      w = s * 0.115,
      T = [],
      l = [],
      r = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        u = x + lean * h * (t * t * 0.7 + t * 0.3) + Math.sin(t * 3 + n) * h * 0.012,
        v = y - h * t,
        k = (w * (1.12 - 0.35 * t + (t < 0.08 ? 0.35 * (1 - t / 0.08) : 0)) * (0.9 + 0.2 * (i % 2))) / 2;
      T.push([u, v]);
      l.push([u - k, v]);
      r.unshift([u + k, v]);
    }
    const o = [...l, ...r];
    poly(o, state.burnt ? '#383332' : '#6f665a');
    inside(o, () => {
      for (let i = 0; i < h * 1.2; i++) {
        const q = pick(T),
          e = R();
        hair(
          q[0] + (e - 0.45) * w,
          q[1] + rr(-4, 4),
          (R() < 0.5 ? 0.45 : -0.45) + rr(-0.2, 0.2),
          rr(3, w * 0.55),
          rr(1, 2),
          e > 0.4 ? INK : pick(['#a89f8d', '#3b3733']),
          rr(0.35, 0.85),
        );
      }
    });
    ln(l, 1.8, INK, 0.9);
    ln([...r].reverse(), 2.6, INK, 0.95);
    for (let i = 2; i < 30; i += 1) {
      const [u, v] = T[i];
      if (R() < 0.6) st(u - w * 0.45, v + rr(-2, 2), u + w * 0.45, v + rr(-2, 4), 1.5, INK, 0.75, 0.14);
    }
    const [cx, cy] = T.at(-1);

    const dates = () => {
      for (let k = 0; k < 4; k++) {
        const a = rr(-1, 1),
          dx = a * s * 0.2,
          dy = s * rr(0.2, 0.3);
        st(cx, cy, cx + dx, cy + dy * 0.6, 1.8, '#7f6b45', 0.9, -a * 0.2);
        for (let i = 0; i < 34; i++) {
          const t = R();
          X.globalAlpha = 0.95;
          X.fillStyle = pick(['#5c473d', '#75604f', '#463830', '#8c7a62']);
          X.beginPath();
          X.ellipse(cx + dx + gauss() * s * 0.05 * (1 - t * 0.4), cy + dy * (0.5 + t * 0.62), s * 0.011 + 1, s * 0.016 + 1.2, 0, 0, TAU);
          X.fill();
        }
        X.globalAlpha = 1;
        for (let i = 0; i < 9; i++) hair(cx + dx + gauss() * s * 0.05, cy + dy * rr(0.5, 1.1), 1.2, 5, 1, INK, 0.7);
      }
    };
    const fr = [];
    const N = state.burnt ? 6 : 25;
    if (state.burnt) s *= 0.62;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1),
        a = L(-Math.PI * 1.2, Math.PI * 0.2, t) + rr(-0.1, 0.1);
      fr.push([a, s * rr(0.78, 1.05), R()]);
    }
    fr.sort((p, q) => Math.sin(q[0]) * 0.6 + q[2] - (Math.sin(p[0]) * 0.6 + p[2]));
    fr.forEach(([a, len], j) => {
      if (j === ((N * 0.45) | 0) && !state.burnt) dates();
      const k = j / N,
        dir = Math.cos(a),
        up = -Math.sin(a),
        rib = [];
      let px = cx,
        py = cy,
        ang = a;
      const M = 20,
        drop = (0.055 + 0.05 * Math.abs(dir)) * (1 + (up > 0.5 ? 0.1 : 0.2) * R());
      for (let i = 0; i <= M; i++) {
        rib.push([px, py, ang]);
        px += ((Math.cos(ang) + state.pull * (tx < 560 ? 1 : -1) * (i / M) * 1.1) * len) / M;
        py += (Math.sin(ang) * len) / M;
        const hang = dir < -0.12 ? Math.PI / 2 + 0.3 : Math.PI / 2 - 0.3;
        let tgt = dir < -0.12 ? -Math.PI * 1.5 + 0.42 : Math.PI / 2 - 0.3;
        ang += (tgt - ang) * (0.028 + 0.075 * (i / M) * (i / M)) * (1 + (1 - up) * 0.35);
      }
      const shade = state.burnt
        ? ['#1c1a1b', '#2c2827', '#403a37']
        : k < 0.4
          ? ['#232823', '#333b34', '#414a3f']
          : k < 0.75
            ? ['#2b322b', '#4c5748', '#66705a']
            : ['#3c463a', '#717b61', '#a0a586'];
      rib.forEach(([u, v, an], i) => {
        if (i < 2 || (state.burnt && R() < 0.72)) return;
        const t = i / M,
          ll = len * 0.27 * Math.sin(Math.PI * (0.16 + t * 0.8)) + 3;
        for (const sd of [-1, 1])
          for (let q = 0; q < 3; q++) {
            const f = q / 3,
              uu = u - ((Math.cos(an) * len) / M) * f,
              vv = v - ((Math.sin(an) * len) / M) * f;
            let b = an + sd * rr(0.45, 0.8);
            const gx = Math.cos(b) - 0.12,
              gy = Math.sin(b) + 0.5;
            b = Math.atan2(gy, gx);
            hair(uu, vv, b, ll * rr(0.7, 1.1), rr(1.1, 2.2) * (s / 190), R() < 0.16 ? INK : pick(shade), rr(0.75, 1), rr(-0.05, 0.12));
          }
      });
      ln(
        rib.map((q) => [q[0], q[1]]),
        (2.6 * s) / 190,
        k > 0.7 && !state.burnt ? '#8d8b6c' : '#1f1e20',
        0.9,
      );
    });
    for (let i = 0; i < 16; i++) hair(cx + rr(-0.05, 0.05) * s, cy + rr(0, 0.1) * s, -Math.PI / 2 + rr(-1, 1), s * 0.09, 2.2, pick([INK, '#7d7258']), 0.8);
  }
  function bush(x, y, w, h, pal, s) {
    seed(s * 13 + 1);
    const n = 5 + ((R() * 4) | 0);
    for (let i = 0; i < n; i++) crown(x + rr(-0.5, 0.5) * w, y - h * rr(0.12, 0.75), w * rr(0.12, 0.26), h * rr(0.2, 0.4), pal, s + i);
    tuft(x + rr(-w, w) * 0.5, y, h * 0.6, true, 8);
  }
  function vine(x, y, l, s) {
    seed(s * 7 + 3);
    for (let k = 0; k < 3; k++) {
      const p = [[x + k * rr(8, 20), y]];
      let a = Math.PI / 2 + rr(-0.5, 0.5);
      for (let i = 0; i < l / 9; i++) {
        a += rr(-0.4, 0.4);
        a = L(a, Math.PI / 2 + 0.2, 0.15);
        const q = p.at(-1);
        p.push([q[0] + Math.cos(a) * 9, q[1] + Math.sin(a) * 9]);
      }
      ln(p, 1.8, INK, 0.9);
      p.forEach(([u, v]) => {
        for (let i = 0; i < 3; i++)
          leaf(u + rr(-5, 5), v + rr(-5, 5), rr(8, 15), rr(0.2, 2.9), pick(['#5b5e48', '#828066', '#4b5549', '#aea98a']), 0.7, INK, 1.1);
      });
    }
  }
  function reed(x, y, h, s, b) {
    const p = [],
      tip = [x - h * b, y - h * 0.98];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40,
        u = 1 - t;
      p.push([
        u * u * u * x + 3 * u * u * t * (x + h * 0.03) + 3 * u * t * t * (x - h * 0.02) + t * t * t * tip[0],
        u * u * u * y + 3 * u * u * t * (y - h * 0.42) + 3 * u * t * t * (y - h * 0.86) + t * t * t * tip[1],
      ]);
    }
    ln(p, 2.8 * s, '#141517', 0.95);
    if (R() < 0.7) hair(x, y, -Math.PI / 2 + rr(-0.35, 0.25), h * rr(0.4, 0.7), 2.6 * s, '#1a1c1e', 0.9, -0.12);

    for (let k = 0; k < rr(26, 34); k++) {
      const t = rr(0.66, 0.99),
        i = Math.min(39, (t * 40) | 0),
        [u, v] = p[i],
        q = p[i + 1],
        an = Math.atan2(q[1] - v, q[0] - u),
        l = h * rr(0.1, 0.2) * (1.25 - t * 0.55),
        o = rr(0.02, 0.5),
        d = [];
      let a = an - o * 0.55 + (R() < 0.25 ? 0.35 : 0),
        px = u,
        py = v;
      for (let j = 0; j <= 9; j++) {
        d.push([px, py]);
        px += (Math.cos(a) * l) / 9;
        py += (Math.sin(a) * l) / 9;
        a -= rr(0.03, 0.13);
      }
      const c = pick(['#cfcabc', '#b0ab9f', '#8b8981', '#dedacd', '#6b6b69']);
      ln(d, rr(1.6, 2.6) * s, c, rr(0.7, 0.95));
      for (let j = 2; j < 9; j++) if (R() < 0.75) hair(d[j][0], d[j][1], a + rr(-0.7, 0.5), rr(4, 10) * s, rr(0.9, 1.5), c, 0.8);
    }
  }
  function mist(y0, y1, a, c = [200, 205, 200]) {
    field(
      0,
      y0 - 160,
      W,
      y1 + 60,
      (x, y) => [...c, a * sm(y0 - 160, y1, y) * (1 - sm(y1, y1 + 60, y)) * (0.4 + fbm(x / 170, y / 70, 83, 3))],
      'source-over',
      4,
    );
  }
  function paper() {
    field(
      0,
      0,
      W,
      H,
      (x, y) => {
        const v = 0.5 + (fbm((x * 0.8 + y * 0.6) / 2.3, (y * 0.8 - x * 0.6) / 2.3, 71, 2) - 0.5) * 0.62 + (fbm(x / 90, y / 90, 73, 3) - 0.5) * 0.3;
        return [v * 255, v * 252, v * 244, 0.5];
      },
      'soft-light',
      1,
    );
    field(0, 0, W, H, (x, y) => [18, 24, 32, 0.3 * sm(0.62, 1.1, Math.hypot((x - 540) / 760, (y - 1080) / 1150))], 'multiply', 4);
  }
  function bunch(x, y, s) {
    for (let i = 0; i < 26; i++) {
      const t = Math.sqrt(R()),
        w = (1 - t * 0.85) * s * 0.42;
      const u = x + rr(-w, w),
        v = y + t * s;
      X.fillStyle = pick(['#4b3f4c', '#5d4d5a', '#3b333f', '#756371']);
      X.beginPath();
      X.arc(u, v, s * 0.105, 0, TAU);
      X.fill();
      X.strokeStyle = INK;
      X.lineWidth = 1;
      X.globalAlpha = 0.7;
      X.stroke();
      X.globalAlpha = 1;
      hair(u - s * 0.03, v - s * 0.04, 0.5, 1.5, 1.5, '#b9adb4', 0.6);
    }
  }
  function trellis(x0, y0, w, h, n, s) {
    seed(s);
    const top = (i) => [x0 + (w * i) / n + rr(-5, 5), y0 - h + rr(-7, 7)];
    const P = [];
    for (let i = 0; i <= n; i++) P.push(top(i));
    if (state.burnt) {
      for (let k = 0; k < 26; k++) hair(x0 + R() * w, y0 + rr(-30, 10), rr(-0.5, 0.5), rr(14, 60), rr(2, 5), '#1f1c1c', 0.85, rr(-0.1, 0.1));
      return;
    }
    P.forEach(([x, y]) => limb(x + 34, y0 - 16, x + 34, y + 4, h * 0.055, h * 0.05, 0.02));
    P.forEach(([x, y]) => limb(x, y0, x + rr(-5, 5), y, h * 0.075, h * 0.06, 0.03));
    limb(P[0][0] - 18, P[0][1], P[n][0] + 22, P[n][1] + 3, h * 0.06, h * 0.05, 0.015);
    limb(P[0][0] + 18, P[0][1] - 12, P[n][0] + 52, P[n][1] - 10, h * 0.05, h * 0.04, 0.015);
    const m = w / 1.5;
    for (let i = 0; i < m; i++) {
      const t = R(),
        x = x0 + t * w + rr(-20, 40),
        y = y0 - h + gauss() * h * 0.2 + 6;
      leaf(x, y, rr(0.11, 0.2) * h, rr(0.1, 3), pick(['#4b5549', '#5b5e48', '#70785f', '#828066', '#3d4640', '#aea98a']), 0.8, INK, 1.3);
    }
    for (let i = 0; i < w / 38; i++) {
      const x = x0 + rr(0.03, 1) * w,
        y = y0 - h + rr(4, 16);
      bunch(x, y, h * rr(0.2, 0.29));
      for (let k = 0; k < 3; k++) leaf(x + rr(-12, 12), y + rr(-8, 3), h * 0.14, rr(0.1, 3), pick(['#5b5e48', '#70785f', '#4b5549']), 0.8, INK, 1.3);
    }
  }
  function slash(p, w, c, a = 0.95) {
    const n = p.length,
      off = (q, o) =>
        q.map(([x, y], j, s) => {
          const b = s[Math.min(s.length - 1, j + 1)],
            e = s[Math.max(0, j - 1)],
            d = Math.hypot(b[0] - e[0], b[1] - e[1]) || 1,
            v = typeof o === 'function' ? o(j / (s.length - 1)) : o;
          return [x - ((b[1] - e[1]) / d) * v, y + ((b[0] - e[0]) / d) * v];
        });
    const sd = R() * 99,
      pr = (t) => Math.pow(cl(t * 7 + 0.15), 0.6) * (1 - Math.pow(t, 1.7) * 0.85),
      l = [],
      r = [];
    off(p, (t) => (-w / 2) * pr(t) * (0.55 + 0.9 * cloud(t * 9, 1, sd | 0))).forEach((q) => l.push(q));
    off(p, (t) => (w / 2) * pr(t) * (0.55 + 0.9 * cloud(t * 13, 5, sd | 0))).forEach((q) => r.unshift(q));
    poly([...l, ...r], c, a);
    for (let k = 0; k < Math.min(34, 6 + w * 1.1); k++) {
      const o = (R() + R() - 1) * w * 0.95,
        i = (R() ** 0.6 * n * 0.8) | 0;
      ln(off(p.slice(i, (i + 3 + n * rr(0.12, 0.5)) | 0), o), rr(1, Math.max(1.8, w * 0.11)), c, a * rr(0.45, 1));
    }
  }

  const painted = (f, { tint, grain = true, scale, w = W, left = 0 } = {}) => {
    const own = canvas(w, H);
    own.translate(-left, 0);
    on(own, f);
    own.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) {
      own.globalCompositeOperation = 'source-atop';
      own.fillStyle = tint;
      own.fillRect(0, 0, w, H);
      own.globalCompositeOperation = 'source-over';
    }
    if (!grain) return { c: own.canvas, x: left, y: 0, scale };
    const out = canvas(w, H);
    out.drawImage(own.canvas, 0, 0);
    on(out, paper);
    out.globalCompositeOperation = 'destination-in';
    out.drawImage(own.canvas, 0, 0);
    return { c: out.canvas, x: left, y: 0, scale };
  };
  const tinted = (f, tint) => {
    const { c } = painted(f, { tint, grain: false });
    X.drawImage(c, 0, 0, W, H);
  };
  return {
    state,
    brush: () => X,
    L,
    sm,
    seed,
    R,
    rr,
    pick,
    cloud,
    fbm,
    mix,
    css,
    ramp,
    INK,
    field,
    curve,
    inside,
    ln,
    poly,
    gauss,
    hair,
    sky,
    curtain,
    stone,
    wall,
    tuft,
    OLIVE,
    GREEN,
    DEEP,
    FIG,
    broad,
    pom,
    palm,
    bush,
    vine,
    reed,
    slash,
    mist,
    trellis,
    painted,
    tinted,
    tex,
  };
})();
