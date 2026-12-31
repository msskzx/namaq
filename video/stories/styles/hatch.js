const hatch = (() => {
  const { L, smooth, fbm, TALL } = manhwa;
  const [STONE, WOOD, IRON, EARTH, CLOTH, WATER] = [1, 2, 3, 4, 5, 6];
  const SIDE = 6;
  const CAP = 7;
  const FINE = 1.5;
  const UP = [0, 0, 1];

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const cloud = (x, y, s) => fbm(x, y, s, 1);
  const random = (row, column, s) => cloud(Math.floor(row), Math.floor(column), s);

  const slab = (centre, axes, half, material, tone = 1, casts = true) => ({ centre, axes, half, material, tone, casts, radius: 0 });
  const block = (x0, x1, y0, y1, z0, z1, material, tone, casts) =>
    slab([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [[1, 0, 0], [0, 1, 0], UP], [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], material, tone, casts);
  const rod = (from, to, radius, material, tone = 1) => {
    const along = unit(plus(to, from, -1)),
      across = unit(cross(along, Math.abs(along[2]) < 0.9 ? UP : [1, 0, 0]));
    return { centre: plus(from, plus(to, from, -1), 0.5), axes: [across, cross(along, across), along], half: [radius, radius, Math.hypot(...plus(to, from, -1)) / 2], material, tone, casts: true, radius };
  };

  const field = ([x0, x1], [y0, y1], [low, top], height, material, cell = 0.05) => {
    const across = Math.round((x1 - x0) / cell) + 1,
      along = Math.round((y1 - y0) / cell) + 1,
      grid = Float32Array.from({ length: across * along }, (_, i) => height(x0 + (i % across) * cell, y0 + Math.floor(i / across) * cell));
    const at = (x, y) => {
      const a = cl((x - x0) / cell, 0, across - 1.001),
        b = cl((y - y0) / cell, 0, along - 1.001),
        i = Math.floor(b) * across + Math.floor(a);
      return L(L(grid[i], grid[i + 1], a % 1), L(grid[i + across], grid[i + across + 1], a % 1), b % 1);
    };
    return { ...block(x0, x1, y0, y1, low, top, material), at };
  };

  function landing({ at, centre, half }, from, ray) {
    let [t, end] = [0.03, Infinity];
    for (let i = 0; i < 3; i++) {
      const turn = 1 / (ray[i] || 1e-9),
        middle = (centre[i] - from[i]) * turn,
        reach = Math.abs(half[i] * turn);
      t = Math.max(t, middle - reach);
      end = Math.min(end, middle + reach);
    }
    const under = (d) => from[2] + ray[2] * d < at(from[0] + ray[0] * d, from[1] + ray[1] * d);
    if (t > end || under(t)) return Infinity;
    for (let last = t; t < end; last = t) {
      t += 0.03 + t * 0.004;
      if (!under(t)) continue;
      for (let i = 0; i < 7; i++) {
        const middle = (last + t) / 2;
        if (under(middle)) t = middle;
        else last = middle;
      }
      return t;
    }
    return Infinity;
  }

  function distance(part, from, ray) {
    if (part.at) return landing(part, from, ray);
    const { centre, axes, half, radius, bound } = part;
    const o = plus(from, centre, -1),
      ahead = dot(o, ray),
      apart = dot(o, o) - bound * bound;
    if (apart > 0 && (ahead > 0 || apart > ahead * ahead)) return Infinity;
    if (!radius) {
      let near = -Infinity,
        far = Infinity;
      for (let i = 0; i < 3; i++) {
        const at = dot(o, axes[i]),
          turn = 1 / (dot(ray, axes[i]) || 1e-9),
          a = (-half[i] - at) * turn,
          b = (half[i] - at) * turn;
        near = Math.max(near, Math.min(a, b));
        far = Math.min(far, Math.max(a, b));
      }
      return near > far || near < 1e-4 ? Infinity : near;
    }
    const [x, y, z] = [dot(o, axes[0]), dot(o, axes[1]), dot(o, axes[2])],
      [u, v, w] = [dot(ray, axes[0]), dot(ray, axes[1]), dot(ray, axes[2])],
      a = u * u + v * v || 1e-9,
      b = x * u + y * v,
      under = b * b - a * (x * x + y * y - radius * radius);
    if (under < 0) return Infinity;
    const round = (-b - Math.sqrt(under)) / a;
    if (Math.abs(z + w * round) <= half[2]) return round < 1e-4 ? Infinity : round;
    const flat = ((w > 0 ? -half[2] : half[2]) - z) / (w || 1e-9);
    return flat < 1e-4 || Math.hypot(x + u * flat, y + v * flat) > radius ? Infinity : flat;
  }

  function surface({ centre, axes, half, radius, at: height }, point) {
    if (height) {
      const [x, y, z] = point,
        normal = unit([height(x - 0.04, y) - height(x + 0.04, y), height(x, y - 0.04) - height(x, y + 0.04), 0.08]),
        steep = normal[2] < 0.5,
        along = steep ? unit([-normal[1], normal[0], 0]) : axes[0];
      return { normal, along, u: steep ? dot(point, along) : x, v: steep ? z : y, edge: 1, face: 5 };
    }
    const o = plus(point, centre, -1),
      at = axes.map((axis) => dot(o, axis));
    if (radius) {
      const [x, y, z] = at;
      if (Math.abs(z) < half[2] * 0.9999) return { normal: unit(plus([0, 0, 0].map((_, i) => axes[0][i] * x), axes[1], y)), along: axes[2], u: z, v: Math.atan2(y, x) * radius, edge: 1, face: SIDE };
      return { normal: axes[2].map((n) => n * Math.sign(z)), along: axes[0], u: x, v: y, edge: radius - Math.hypot(x, y), face: CAP };
    }
    const outer = at.map((v, i) => Math.abs(Math.abs(v) - half[i])),
      n = outer.indexOf(Math.min(...outer)),
      [i, j] = [n === 0 ? 1 : 0, n === 2 ? 1 : 2];
    return {
      normal: axes[n].map((v) => v * Math.sign(at[n])),
      along: axes[i],
      u: at[i] + dot(centre, axes[i]),
      v: at[j] + dot(centre, axes[j]),
      edge: Math.min(half[i] - Math.abs(at[i]), half[j] - Math.abs(at[j])),
      face: n * 2 + (at[n] > 0 ? 1 : 0),
    };
  }

  function masonry(u, v, [wide, high, joint], pixel, s) {
    const wave = (fbm((u / wide) * 3, (v / high) * 3, s + 5, 2) - 0.5) * 0.16 * high,
      row = Math.floor((v + wave) / high),
      long = wide * (0.75 + 0.6 * random(row, 3, s)),
      at = u + wave + row * 0.43 * wide,
      column = Math.floor(at / long),
      down = (v + wave) / high - row,
      across = at / long - column,
      gap = Math.min(Math.min(down, 1 - down) * high, Math.min(across, 1 - across) * long),
      worn = fbm((u * 5) / wide, (v * 5) / wide, s + 9, 3),
      width = Math.max(joint * (0.35 + 1.6 * cl((worn - 0.3) * 2)), pixel * 0.7),
      pit = fbm((u * 14) / wide, (v * 14) / wide, s + 21, 3) > 0.8;
    return { line: (gap < width && worn > 0.34) || pit, own: random(row, column, s + 11) };
  }

  function blurred(source, w, h, r) {
    const pass = (from, count, size, step, jump) => {
      const to = new Float32Array(from.length);
      for (let n = 0; n < count; n++) {
        const base = n * jump,
          at = (i) => from[base + cl(i, 0, size - 1) * step];
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += at(i);
        for (let i = 0; i < size; i++) {
          to[base + i * step] = sum / (2 * r + 1);
          sum += at(i + r + 1) - at(i - r);
        }
      }
      return to;
    };
    const twice = (from) => pass(pass(from, h, w, 1, w), w, h, w, 1);
    return twice(twice(source));
  }

  function camera({ eye, at, fov, roll = 0 }, w, h) {
    const ahead = unit(plus(at, eye, -1)),
      side = unit(cross(ahead, UP)),
      over = cross(side, ahead),
      [c, s] = [Math.cos(roll), Math.sin(roll)],
      right = side.map((v, i) => v * c + over[i] * s),
      up = over.map((v, i) => v * c - side[i] * s),
      k = (Math.tan((fov * Math.PI) / 360) * 2) / h;
    return {
      k,
      ray: (x, y) => unit(plus(plus(ahead, right, (x - w / 2) * k), up, -(y - h / 2) * k)),
      onPage: (point) => {
        const q = plus(point, eye, -1),
          z = Math.max(1e-4, dot(q, ahead));
        return [dot(q, right) / z / k + w / 2, h / 2 - dot(q, up) / z / k];
      },
    };
  }

  const PLAIN = { seed: 1, reach: 5, sun: false, stone: [0.6, 0.32, 0.012], line: 1, dense: 1, feather: 26, rim: 0, scratches: 0.03, spots: 0.74, black: 0, shade: () => 0.35, through: () => 1 };

  function draw(pieces, view) {
    const parts = pieces.map((each) => ({ ...each, bound: Math.hypot(...each.half) * 1.3 }));
    const { eye, light, palette, sky, seed, reach, sun, stone, line, dense, feather, rim, scratches, spots, black, shade, through } = { ...PLAIN, sky: () => hex(view.palette[0]), ...view };
    const w = W * FINE,
      h = TALL * FINE,
      size = w * h,
      colours = palette.map(hex),
      [ink, , , bright] = colours,
      { k, ray, onPage } = camera(view, w, h);
    const x = cv(w, h),
      page = x.createImageData(w, h),
      { data } = page;
    const part = new Int32Array(size).fill(-1),
      lit = new Float32Array(size),
      tone = new Float32Array(size),
      deep = new Float32Array(size).fill(1e6),
      normals = new Float32Array(size * 3),
      alongs = new Float32Array(size * 3),
      marks = new Uint8Array(size),
      worn = new Uint8Array(size),
      edges = new Uint8Array(size);
    const put = (i, colour, share = 1) => {
      for (let c = 0; c < 3; c++) data[i * 4 + c] = L(data[i * 4 + c], colour[c], share);
    };
    const three = (from, i) => [from[i * 3], from[i * 3 + 1], from[i * 3 + 2]];

    function traced(i, px, py) {
      const X = px / FINE,
        Y = py / FINE,
        dx = (fbm(X / 46, Y / 46, seed + 50, 3) - 0.5) * 7 + (cloud(X / 9, Y / 9, seed + 60) - 0.5) * 1.5,
        dy = (fbm(X / 46, Y / 46, seed + 70, 3) - 0.5) * 7 + (cloud(X / 9, Y / 9, seed + 80) - 0.5) * 1.5,
        look = ray(px + dx * FINE, py + dy * FINE);
      data[i * 4 + 3] = 255;
      let far = Infinity,
        n = -1;
      parts.forEach((each, j) => {
        const t = distance(each, eye, look);
        if (t < far) [far, n] = [t, j];
      });
      if (n < 0) {
        const above = sky(X, Y);
        if (!above) data[i * 4 + 3] = 0;
        return above && put(i, above);
      }
      const { material, tone: own, half } = parts[n],
        point = plus(eye, look, far),
        { normal, along, u, v, edge, face } = surface(parts[n], point),
        toLight = sun ? light : plus(light, point, -1),
        away = sun ? 1e6 : Math.hypot(...toLight),
        beam = unit(toLight),
        facing = dot(normal, beam),
        start = plus(point, normal, 1e-3),
        shaded = facing <= 0 || parts.some((each) => each.casts && distance(each, start, beam) < away);
      let shine = shaded ? 0 : cl((0.35 + 0.65 * facing) * (sun ? 1 : 1 / (1 + (away * away) / (reach * reach))) * 1.5) * through(point) * own,
        own2 = 0,
        mark = false;
      const pixel = far * k * FINE;
      if (material === STONE && face < SIDE) {
        const block = masonry(u, v, stone, pixel, seed);
        mark = block.line;
        shine *= 0.74 + 0.42 * block.own;
        own2 = (block.own - 0.5) * 0.35;
      } else if (material === WOOD && face !== CAP) {
        const upright = face < SIDE && half[2] > Math.max(half[0], half[1]),
          grain = upright ? fbm(v * 2.2 + 3, u * 46, seed + 31, 3) : fbm(u * 2.2, v * 46, seed + 33, 3);
        mark = grain > 0.6 && grain < 0.65;
        shine *= 0.86 + 0.3 * grain;
      } else if (material === EARTH) {
        shine *= 0.7 + 0.55 * fbm(u * 3, v * 6, seed + 41, 4);
        mark = fbm(u * 9, v * 16, seed + 44, 3) > spots;
      } else if (material === WATER) {
        const wave = fbm(u * 0.5, v * 1.7, seed + 51, 4);
        mark = wave > 0.56 && wave < 0.6;
        shine *= wave > 0.52 ? 1.15 : 0.32;
        own2 = (wave - 0.5) * 0.9;
      } else if (material === CLOTH) {
        const strip = v / 0.34 + (fbm(u * 1.6, v * 2, seed + 47, 2) - 0.5) * 0.5,
          down = strip - Math.floor(strip);
        mark = Math.min(down, 1 - down) * 0.34 < Math.max(0.012, pixel * 0.7);
        shine *= 0.42 + 0.5 * random(strip, 2, seed + 48);
      }
      const chip = fbm(u * 18, v * 18, seed + 15, 3),
        ragged = fbm(X / 7 + Y / 13, Y / 60 - X / 90, seed + 90, 3) - 0.5,
        dim = cl(shade(point, normal) - black + own2 + ragged * 0.35),
        level = shine + ragged * 0.34;
      worn[i] = material !== EARTH && face < SIDE && chip > 0.38 && edge < (material === IRON ? pixel * 1.1 : Math.max(pixel * 2.2, stone[2] * 0.8)) * (0.3 + 1.7 * chip);
      part[i] = n * 8 + face;
      deep[i] = far;
      lit[i] = shine;
      marks[i] = mark;
      normals.set(normal, i * 3);
      alongs.set(along, i * 3);
      const inLight = shine > 0.02;
      tone[i] = inLight ? 0.5 + shine * 0.5 : dim * 0.5;
      return put(i, colours[inLight ? (level > 0.8 ? 4 : level > 0.42 ? 3 : level > 0.2 ? 2 : 1) : dim > 0.62 ? 2 : dim > 0.3 ? 1 : 0]);
    }

    const level = (i, j) => (parts[part[i] >> 3].at || parts[part[j] >> 3].at) && normals[i * 3 + 2] > 0.9999 && normals[j * 3 + 2] > 0.9999;
    const OUTLINE = 1;
    const RIM = 2;
    function edgeAt(i, px, py) {
      const wide = FINE * line * (1 + 3.4 * cl((fbm(px / FINE / 40, py / FINE / 40, seed + 99, 2) - 0.32) * 2)),
        r = Math.ceil(wide);
      for (let b = -r; b <= r; b++)
        for (let a = -r; a <= r; a++) {
          const [ax, ay] = [px + a, py + b];
          if (a * a + b * b > wide * wide || ax < 0 || ay < 0 || ax >= w || ay >= h) continue;
          const j = ay * w + ax;
          if (part[i] === part[j]) continue;
          if (part[i] < 0 !== part[j] < 0) return part[i] >= 0 && fbm(px / FINE / 26, py / FINE / 26, seed + 140, 3) < rim ? RIM : OUTLINE;
          if (level(i, j)) continue;
          if (Math.abs(deep[i] - deep[j]) > 0.012 * deep[i]) return OUTLINE;
          if (dot(three(normals, i), three(normals, j)) < 0.8) return OUTLINE;
        }
      return 0;
    }

    function stroke(cx, cy, [dx, dy], length, wide, colour, bend, own) {
      const steps = Math.max(2, Math.floor(length * 1.3));
      for (let n = 0; n <= steps; n++) {
        const t = n / steps,
          r = wide * 0.5 * Math.sin(Math.PI * Math.pow(t, 0.6)),
          off = bend * 4 * t * (1 - t),
          along = (t - 0.5) * length;
        for (let s = -Math.ceil(r) - 1; s <= Math.ceil(r) + 1; s++) {
          const X = Math.round(cx + dx * along - dy * (off + s)),
            Y = Math.round(cy + dy * along + dx * (off + s)),
            share = cl(r - Math.abs(s) + 0.5);
          if (share > 0 && X >= 0 && Y >= 0 && X < w && Y < h && part[Y * w + X] === own) put(Y * w + X, colour, share);
        }
      }
    }

    function penStrokes() {
      const near = blurred(Float32Array.from(part, (each, i) => (each < 0 ? 0.7 : lit[i] > 0.02 ? 1 : 0)), w, h, Math.round((feather * FINE) / 2)),
        random = rng(seed * 77 + 5),
        between = (a, b) => a + random() * (b - a);
      for (let n = ((W * TALL) / 9) * dense; n > 0; n--) {
        const px = Math.floor(random() * w),
          py = Math.floor(random() * h),
          i = py * w + px;
        if (part[i] < 0 || edges[i]) continue;
        const { material, axes, half, radius } = parts[part[i] >> 3],
          side = (part[i] & 7) === SIDE,
          inLight = lit[i] > 0.02,
          [X, Y] = [px / FINE, py / FINE],
          patch = fbm(X / 210 + Y / 400, Y / 210, seed + 120, 2),
          grain = material === WOOD && !radius,
          along = grain ? axes[half.indexOf(Math.max(...half))] : three(alongs, i),
          turn = side ? Math.PI / 2 + between(-0.1, 0.1) : material === IRON ? 0.8 : material === WOOD ? between(-0.06, 0.06) : material === EARTH || material === WATER ? between(-0.12, 0.12) : (patch > 0.5 ? 0.95 : inLight ? 0.8 : 2.2) + between(-0.13, 0.13),
          way = plus(along.map((v) => v * Math.cos(turn)), cross(three(normals, i), along), Math.sin(turn)),
          point = plus(eye, ray(px, py), deep[i]),
          from = onPage(point),
          to = onPage(plus(point, way, deep[i] * 0.01)),
          moved = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (moved < 1e-3 || (material === IRON && random() < 0.45)) continue;
        const slant = [(to[0] - from[0]) / moved, (to[1] - from[1]) / moved],
          short = cl((moved * k) / 0.01, 0.25, 1) * FINE;
        if (inLight) {
          const chance = cl((0.6 - near[i]) * 1.9) + scratches * smooth(0.52, 0.62, patch) + 0.012;
          if (random() > chance) continue;
          stroke(px, py, slant, between(14, 52) * short * (material === EARTH ? 1.6 : 1), between(1.2, 4.2) * FINE * (0.6 + chance * 0.6), ink, between(-3, 3) * FINE, part[i]);
        } else {
          const dim = tone[i] * 2;
          if (random() > 0.04 + 0.62 * cl(dim - 0.1) + cl(near[i] * 1.6) * 0.35) continue;
          const dark = dim > 0.45 && random() < 0.72;
          stroke(px, py, slant, between(12, 44) * short, between(0.8, dark ? 3.4 : 1.9) * FINE, dark ? ink : colours[dim > 0.35 || near[i] > 0.12 ? 2 : 1], between(-3, 3) * FINE, part[i]);
        }
      }
    }

    const everyPixel = (f) => {
      for (let py = 0, i = 0; py < h; py++) for (let px = 0; px < w; px++, i++) f(i, px, py);
    };
    const reached = FINE * 4;
    const besideEdge = (px, py) => {
      for (let b = -reached; b <= reached; b += 2) for (let a = -reached; a <= reached; a += 2) if (edges[cl(py + b, 0, h - 1) * w + cl(px + a, 0, w - 1)]) return true;
      return false;
    };
    everyPixel(traced);
    everyPixel((i, px, py) => {
      edges[i] = edgeAt(i, px, py);
      if (marks[i]) put(i, lit[i] > 0.02 || tone[i] >= 0.2 ? ink : colours[1]);
      if (edges[i]) {
        put(i, edges[i] === RIM ? bright : ink);
        data[i * 4 + 3] = 255;
      }
    });
    penStrokes();
    everyPixel((i, px, py) => {
      if (edges[i]) return;
      const inLight = lit[i] > 0.02;
      if (marks[i] && !inLight && tone[i] >= 0.12 && parts[part[i] >> 3].material === STONE) put(i, ink);
      if (worn[i] && besideEdge(px, py)) put(i, colours[inLight ? 4 : tone[i] > 0.12 ? 2 : 1]);
    });
    x.putImageData(page, 0, 0);
    return x.c;
  }

  const ground = (bottom = -1) => block(-90, 90, -90, 90, bottom, 0, EARTH);
  const land = (sky, ridges) => (x, y) => {
    for (const { at, high, wide, colour, scratch, s } of ridges) {
      const top = at - high * fbm(x / wide, 1, s, 5);
      if (y > top) return hex(fbm((x + y * 0.8) / 9, (y - x * 0.8) / 90, s + 4, 3) > 0.6 - smooth(90, 0, y - top) * 0.14 ? scratch : colour);
    }
    return sky(x, y);
  };

  const boulder = ([x, y], r, s) =>
    [0, 1, 2, 3].map((i) => {
      const pick = (n) => random(s * 3 + i, n, 3) - 0.5,
        u = unit([1, pick(1) * 2.4, pick(2) * 1.1]),
        v = unit(cross([pick(3) * 0.9, pick(4) * 0.9, 1], u));
      return slab([x + pick(5) * r * 0.7, y + pick(6) * r * 0.5, r * (0.28 + 0.1 * i)], [u, v, cross(u, v)], [r * (0.95 - 0.13 * i), r * (0.7 - 0.08 * i), r * 0.42], EARTH, 0.85 + 0.1 * i);
    });

  const dwelling = (x0, x1, y0, y1, high, s, side, entered) => {
    const wall = side < 0 ? x0 : x1,
      own = (k) => random(s, k, 91),
      onWall = (a, b, z0, z1, thick, material, tone) => block(wall - thick, wall + thick, a, b, z0, z1, material, tone),
      onFront = (a, b, z0, z1, thick, material, tone) => block(a, b, y0 - thick, y0 + thick, z0, z1, material, tone),
      door = (put, at) => [
        put(at - 0.5, at + 0.5, 0, 1.95, 0.03, WOOD, 0.2),
        put(at - 0.62, at - 0.5, 0, 1.95, 0.09, WOOD, 0.8),
        put(at + 0.5, at + 0.62, 0, 1.95, 0.09, WOOD, 0.8),
        put(at - 0.8, at + 0.8, 1.95, 2.17, 0.14, WOOD),
      ],
      window = (put, at, z) => [put(at - 0.24, at + 0.24, z, z + 0.55, 0.03, WOOD, 0.2), put(at - 0.38, at + 0.38, z + 0.55, z + 0.68, 0.1, WOOD), put(at - 0.32, at + 0.32, z - 0.08, z, 0.08, STONE)],
      rim = (from, to, put, k) =>
        Array.from({ length: 4 }, (_, i) => {
          const long = (to - from) / 4;
          return put(from + i * long, from + (i + 1) * long, high, high + 0.18 + 0.32 * own(k + i), 0.12, STONE);
        }),
      beams = (from, to, rodAt) => Array.from({ length: Math.floor((to - from) / 0.8) }, (_, i) => rodAt(from + 0.5 + i * 0.8, high - 0.32 - 0.05 * own(i + 30))),
      upper = own(1) > 0.5 ? [block(x0 + (side < 0 ? 1.5 : 0.2), x1 - (side < 0 ? 0.2 : 1.5), y0 + 1, y1 - 0.3, high, high + 1.9, STONE), block(x0 + (side < 0 ? 1.4 : 0.1), x1 - (side < 0 ? 0.1 : 1.4), y0 + 0.9, y1 - 0.2, high + 1.9, high + 2.05, WOOD)] : [];
    return [
      block(x0, x1, y0, y1, 0, high, STONE, 0.88 + 0.2 * own(2)),
      ...rim(y0, y1, onWall, 10),
      ...rim(x0, x1, onFront, 20),
      ...beams(y0, y1, (at, z) => rod([wall - side * 0.1, at, z], [wall + side * 0.38, at, z], 0.075, WOOD)),
      ...door(onWall, y0 + (y1 - y0) * 0.36),
      ...window(onWall, y0 + (y1 - y0) * 0.8, 1.7),
      ...window(onFront, wall - side * (x1 - x0) * (entered ? 0.13 : 0.3), entered ? 1.5 : high - 1.5),
      ...(entered ? door(onFront, wall - side * (x1 - x0) * 0.47) : []),
      ...upper,
    ];
  };
  const scaled = (parts, k, by) => parts.map((each) => ({ ...each, centre: plus(by, each.centre, k), half: each.half.map((v) => v * k), radius: each.radius * k }));

  const tent = ([x, y], turn, { long = 3, deep = 1.7, high = 2, open = true, s = 1, ropes = true }) => {
    const u = [Math.cos(turn), Math.sin(turn), 0],
      v = [-u[1], u[0], 0],
      at = (a, b, z) => plus(plus([x, y, z * high], u, a * long), v, b * deep);
    const side = [[1, 0], [0.86, 0.52], [0.44, 0.8], [0, 1]],
      wide = (z) => {
        const i = side.findIndex(([, top]) => top >= z);
        const [b, a] = [side[i], side[Math.max(0, i - 1)]];
        return a[0] + ((z - a[1]) / (b[1] - a[1] || 1)) * (b[0] - a[0]);
      };
    const sheet = (from, to, row) =>
      [-0.75, -0.25, 0.25, 0.75].map((a, i) => {
        const [p, q] = [at(a, ...from), at(a, ...to)],
          down = unit(plus(q, p, -1));
        return slab(plus(p, plus(q, p, -1), 0.5), [u, down, cross(u, down)], [long / 4, Math.hypot(...plus(q, p, -1)) / 2 + 0.01, 0.02], CLOTH, 0.72 + 0.5 * random(row, i, s));
      });
    const roof = [-1, 1].flatMap((way) => side.slice(0, -1).flatMap(([b, z], i) => (way < 0 && open && !i ? [] : sheet([b * way, z], [side[i + 1][0] * way, side[i + 1][1]], i * way + 5))));
    const ends = [-1, 1].flatMap((way) => [0.06, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9].map((z) => slab(at(way * 0.985, 0, z), [u, v, UP], [0.02, deep * wide(z + 0.05) * 0.985, high * 0.06], CLOTH, 0.8 + 0.3 * random(way, z * 9, s))));
    const poles = [-0.95, -0.32, 0.32, 0.95].flatMap((a) => [rod(at(a, -0.86, 0), at(a, -0.86, 0.56), 0.035, WOOD), rod(at(a, 0, 0), at(a, 0, 1.09), 0.04, WOOD)]);
    const tied = [-1, -0.35, 0.35, 1].flatMap((a) => [-1, 1].flatMap((way) => [rod(at(a, 0.86 * way, 0.52), at(a * 1.12, 1.95 * way, 0.02), 0.012, IRON), rod(at(a * 1.12, 1.93 * way, -0.05), at(a * 1.13, 2.02 * way, 0.13), 0.03, WOOD)]));
    return [...roof, ...ends, ...poles, ...(ropes ? tied : [])];
  };
  const flames = (x, { at: [a, b], wide, high, lean = 0, s = 1, colours, centred = false }) => {
    const shown = colours.map(hex),
      [w, h, left] = [Math.ceil(wide * 3 + Math.abs(lean) * 1.4), Math.ceil(high * 1.25), a - wide * 1.5 - Math.max(0, -lean) * 1.4],
      own = cv(w, h),
      page = own.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++)
      for (let q = 0; q < w; q++, i += 4) {
        const up = (h - y) / high,
          off = q + left - a - lean * Math.pow(up, 1.4),
          curl = fbm(off / (wide * 0.22) + up * 1.2, up * 2.6 - 9, s, 3) - 0.5,
          sway = off + (fbm(up * 3, 4, s + 7, 3) - 0.5) * wide * 0.7 * up,
          heat = 1.12 - Math.abs(sway) / (wide * (0.34 + 0.72 * Math.sqrt(cl(up * 3)) * (1 - up * 0.75))) - up * 0.62 + curl * (0.7 + up * 1.9),
          n = heat > 0.86 ? 3 : heat > 0.56 ? 2 : heat > 0.27 ? 1 : heat > 0.12 ? 0 : -1;
        if (n >= 0) page.data.set([...shown[n].slice(0, 3), 255], i);
      }
    own.putImageData(page, 0, 0);
    const foot = Array.from({ length: w }, (_, q) => q).filter((q) => page.data[((h - Math.ceil(high * 0.06)) * w + q) * 4 + 3]);
    x.drawImage(own.c, centred ? a - (foot[0] + foot.at(-1)) / 2 : left, b - h);
  };
  const RIM_INK = 3;
  const burning = (x, view, [a, b, c], r, flame) => {
    const { onPage } = camera(view, W, TALL),
      towards = Math.atan2(view.eye[1] - b, view.eye[0] - a),
      rim = Array.from({ length: 25 }, (_, i) => towards + (i / 24 - 0.5) * Math.PI).map((turn) => onPage([a + Math.cos(turn) * r, b + Math.sin(turn) * r, c])).map(([p, q]) => [p, q - RIM_INK]),
      [first, last] = [rim[0], rim.at(-1)];
    x.save();
    x.beginPath();
    [[first[0] * 2 - last[0], first[1] * 2 - last[1]], ...rim, [last[0] * 2 - first[0], last[1] * 2 - first[1]], [last[0] * 2 - first[0], 0], [first[0] * 2 - last[0], 0]].forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q)));
    x.clip();
    flames(x, { ...flame, at: [(first[0] + last[0]) / 2, Math.max(...rim.map(([, q]) => q))], centred: true });
    x.restore();
  };
  const blaze = (x, walls, { lean = 0.25, curls = 0.6, s = 1, colours, wide: [w, h] = [1080, 1300] }) => {
    const shown = colours.map(hex),
      own = cv(w, h),
      page = own.createImageData(w, h);
    walls.forEach(({ from = 0, to = w, base, high }, r) => {
      const spots = new Float32Array(w + 400);
      for (let i = 1; i < spots.length; i++) spots[i] = spots[i - 1] + (i - 200 < from ? 0 : (1 + Math.abs(base(i - 200) - base(i - 201)) * 0.5) / high(i - 200));
      const tongues = Float32Array.from({ length: Math.ceil(spots[spots.length - 1] * 240) + 800 }, (_, i) => 0.5 + 0.85 * Math.pow(1 - Math.abs(fbm(i / 104, r * 7.1, s, 3) * 2 - 1), 3));
      for (let a = from; a < to; a++) {
        const [foot, tall] = [base(a), high(a)];
        for (let y = Math.max(0, Math.floor(foot - tall * 1.5)); y < Math.min(h, foot); y++) {
          const up = (foot - y) / tall,
            along = spots[a + 200],
            curl = fbm(along * 3.4, up * 2.8 + r * 5, s + 9, 3) - 0.5,
            heat = 1 - up / tongues[Math.max(0, Math.round((along - lean * up * up + curl * curls * Math.min(1, up * 3)) * 240) + 240)];
          if (heat <= 0) continue;
          const lick = fbm(along * 4.5 - up * 1.2, up * 1.3 + r * 3, s + 40, 4) - 0.5,
            n = Math.max(heat > 0.14 ? 1 : 0, Math.min(3, Math.floor(heat * 3.6 + lick * 6)));
          page.data.set([...shown[n].slice(0, 3), 255], (y * w + a) * 4);
        }
      }
    });
    own.putImageData(page, 0, 0);
    x.drawImage(own.c, 0, 0);
  };
  const gusts = (n, seed, [x0, y0, x1, y1], long, slope, colours) => {
    const random = rng(seed),
      between = (a, b) => a + random() * (b - a);
    for (let i = 0; i < n; i++) {
      const [x, y, l] = [between(x0, x1), between(y0, y1), between(0.2, 1) * long];
      manhwa.pen(x, y, x + l, y + l * slope, between(0.8, 3.4), colours[Math.floor(random() * colours.length)], between(-0.05, 0.05) * l);
    }
  };

  const rock = ({ top, seed: s, sun = 1 }) => {
    const rough = (a, b) => 1 - Math.abs(fbm(a / 260 + b / 700, b / 420, s, 5) * 2 - 1),
      edge = (x) => top(x) + (fbm(x / 34, 2, s + 3, 4) - 0.5) * 60;
    const level = (x, y) => {
      const slope = (rough(x + 9 * sun, y - 5) - rough(x - 9 * sun, y + 5)) * 5 + (top(x + 40) - top(x - 40)) * 0.004 * sun,
        pen = fbm((x + y * 0.55 * sun) / 7, (y - x * 0.55 * sun) / 90, s + 6, 3) - 0.5,
        tone = slope + pen * 0.62 - (y - edge(x)) / 2600;
      return y - edge(x) < 5 ? 0 : tone > 0.3 ? 4 : tone > 0.12 ? 3 : tone > -0.02 ? 2 : tone > -0.16 ? 1 : 0;
    };
    return { edge, level };
  };

  const onto = (x, canvas) => {
    x.imageSmoothingQuality = 'high';
    x.drawImage(canvas, 0, 0, W, TALL);
  };
  const painted = (x, colour) => {
    const [w, h] = [W * FINE, TALL * FINE],
      own = cv(w, h),
      page = own.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++)
      for (let a = 0; a < w; a++, i += 4) {
        const c = colour(a / FINE, y / FINE);
        if (c) page.data.set([c[0], c[1], c[2], 255], i);
      }
    own.putImageData(page, 0, 0);
    onto(x, own.c);
  };
  const massif = (x, sky, ranges) => {
    if (sky) painted(x, sky);
    for (const range of ranges) {
      const { colours, seed, sun = 1, strokes = 5200 } = range,
        { edge, level } = rock(range),
        random = rng(seed * 31 + 7),
        between = (a, b) => a + random() * (b - a),
        ridge = Array.from({ length: Math.ceil(W / 12) + 2 }, (_, i) => [i * 12 - 6, edge(i * 12 - 6)]);
      painted(x, (a, y) => (y < edge(a) ? null : hex(colours[level(a, y)])));
      x.save();
      x.beginPath();
      ridge.forEach(([a, y], i) => (i ? x.lineTo(a, y) : x.moveTo(a, y)));
      x.lineTo(W + 20, TALL);
      x.lineTo(-20, TALL);
      x.clip();
      for (let i = 0; i < strokes; i++) {
        const a = between(0, W),
          y = L(edge(a), TALL, random()),
          at = level(a, y),
          long = between(14, 74),
          lean = -0.55 * sun + between(-0.14, 0.14),
          colour = at > 2 ? (random() < 0.55 ? colours[0] : colours[at === 4 ? 3 : 4]) : at === 2 ? colours[random() < 0.6 ? 0 : 3] : random() < 0.3 ? colours[2] : colours[0];
        if (at < 2 && random() < 0.35) continue;
        manhwa.pen(a - lean * long * 0.5, y - long * 0.5, a + lean * long * 0.5, y + long * 0.5, between(0.7, at > 2 ? 2.6 : 2), colour, between(-3, 3));
      }
      x.restore();
      ridge.slice(1).forEach(([a, y], i) => manhwa.pen(ridge[i][0] - 2, ridge[i][1], a + 2, y, between(1.6, 4.6), colours[0], between(-2, 2)));
    }
  };
  const sparks = (n, seed, [x0, y0, x1, y1], tall, colours) => {
    const random = rng(seed),
      between = (a, b) => a + random() * (b - a);
    for (let i = 0; i < n; i++) {
      const [x, y, l] = [between(x0, x1), between(y0, y1), between(0.25, 1) * tall];
      manhwa.pen(x, y, x + l * 0.7, y - l, between(0.8, 2.6), colours[random() < 0.6 ? 0 : 1]);
    }
  };
  const bands = (colours, at) => {
    const steps = colours.map(hex);
    return (value) => {
      const i = at.findIndex((limit) => value < limit);
      return steps[i < 0 ? steps.length - 1 : i];
    };
  };

  const strata = (colours, s, { wide = 440, tall = 46, tilt = 0.05, deep = 760 } = {}) => {
    const steps = bands(colours, colours.slice(1).map((_, i) => 0.16 + (i * 0.7) / (colours.length - 2)));
    return (x, y) => {
      const w = fbm(x / wide, y / (tall * 2.4), s, 3),
        c = fbm(x / (wide * 0.8) + w * 2.2, y / tall + w * 1.5, s + 4, 5);
      return steps((y + x * tilt) / deep + (c - 0.5) * 0.7);
    };
  };
  const stones = (n, s, [x0, x1, y0, y1], size) => Array.from({ length: n }, (_, i) => boulder([x0 + (x1 - x0) * random(i, 1, s), y0 + (y1 - y0) * random(i, 2, s)], size * (0.5 + random(i, 3, s)), s * 7 + i)).flat();
  const worn = (scale, much = 0.8) => ([x, y, z = 0]) => (z > 0.02 ? 0.95 : 1 - much * smooth(0.42, 0.62, fbm(x / scale, y / scale, 33, 3)));
  const folded = ([x, y], turn, s) => {
    const u = [Math.cos(turn), Math.sin(turn), 0],
      v = [-u[1], u[0], 0];
    return [0, 1, 2].map((i) => slab([x + (random(s, i, 3) - 0.5) * 0.08, y, 0.04 + i * 0.07], [u, v, [0, 0, 1]], [0.44 - i * 0.05, 0.3 - i * 0.03, 0.035], CLOTH, 0.85 + 0.15 * i));
  };
  const view = (objects, o) => (x) => {
    o.behind?.(x);
    onto(x, draw(objects(), { fov: 50, sun: true, seed: 5, rim: 0.5, line: 1.1, through: worn(5), shade: (p, n) => (n[2] > 0.8 ? 0.36 : 0.32), ...(o.behind && { sky: () => null }), ...o }));
    o.after?.(x);
  };

  return { STONE, WOOD, IRON, EARTH, CLOTH, WATER, plus, cross, unit, dot, cloud, random, slab, block, rod, field, ground, land, massif, painted, boulder, dwelling, scaled, tent, draw, onto, flames, burning, blaze, gusts, sparks, bands, strata, stones, worn, folded, view, TALL };
})();
