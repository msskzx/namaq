const FILM = new URLSearchParams(location.search).has('film') && STORY.film;
if (FILM && !Array.isArray(FILM)) {
  Object.assign(STORY, { silent: 1, leading: 2, meaningLeading: 96 }, FILM);
}
const RIGHT = 888,
  LEFT = 96,
  TOP = 236,
  COVER = STORY.cover ?? 2.5,
  OUTRO = 2;
const isIsnad = (i) => i < (STORY.isnad || 0);
const words = (s) => s.split(' ').length;
const letters = (s) => s.replace(/[^\u0621-\u064a\u0671]/g, '').length;
const meanings = (i) => (typeof MEANINGS === 'undefined' ? [] : MEANINGS[i] || []);
const READ = (s, o, i) =>
  meanings(i).reduce((sum, [, meaning]) => sum + 1.2 + words(meaning) * 0.3, 0) +
  (o.f === 'Hf' ? 1.4 + letters(s) * 0.27 : STORY.beat ?? 1 + words(s) * (isIsnad(i) ? 0.36 : 0.42));
/** Long enough for someone who has never read the story. */
const calmly = (s, i) => {
  const chain = STORY.pages?.[i]?.chain ?? 0;
  return Math.max(4.5, 1.2 + chain * 0.1 + (words(s) - chain) * 0.33 + meanings(i).reduce((sum, [word, meaning]) => sum + 0.6 + words(`${word} ${meaning}`) * 0.33, 0));
};
if (FILM) STORY.pages = TEXT.map((s, i) => ({ ...STORY.pages?.[i], d: Array.isArray(FILM) ? FILM[i] : calmly(s, i) }));
{
  let t = COVER,
    T = COVER;
  STORY.P = TEXT.map((s, i) => {
    const o = STORY.pages?.[i] || {},
      n = words(s),
      d0 = o.d ?? STORY.beat ?? Math.max(3.3, isIsnad(i) ? 1.2 + n * 0.17 : (STORY.pace || [1.7, 0.23])[0] + n * (STORY.pace || [1.7, 0.23])[1]);
    const need = STORY.silent ? 0 : READ(s, o, i),
      d = o.f === 'Hf' ? Math.max(d0, need) : d0,
      D = Math.max(d, need);
    const p = {
      t: s,
      a: t,
      b: t + d,
      A: T,
      B: T + D,
      s: o.s ?? (n > 18 ? 62 : n > 13 ? 68 : n > 9 ? 76 : n > 6 ? 84 : 96),
      gold: o.gold,
      ink: o.ink,
      f: o.f || 'Am',
      ref: o.ref,
      au: o.au,
      dy: o.dy || 0,
      chain: o.chain || 0,
      m: meanings(i),
    };
    t += d;
    T += D;
    return p;
  });
  STORY.END = t + (STORY.hold || 0);
  STORY.P.at(-1).b = STORY.END;
  STORY.TOTAL = STORY.END + OUTRO;
  STORY.END2 = T + (STORY.hold || 0);
  STORY.P.at(-1).B = STORY.END2;
  STORY.TOTAL2 = STORY.END2 + OUTRO;
  const N = [[0, 0], ...STORY.P.map((p) => [p.A, p.a]), [STORY.END2, STORY.END], [STORY.TOTAL2 + 1, STORY.TOTAL + 1]],
    h = [],
    m = [];
  for (let i = 0; i < N.length - 1; i++) {
    h.push(N[i + 1][0] - N[i][0]);
    m.push((N[i + 1][1] - N[i][1]) / h[i]);
  }
  const k = N.map((_, i) => (i === 0 ? m[0] : i === N.length - 1 ? m.at(-1) : 2 / (1 / m[i - 1] + 1 / m[i])));
  STORY.PIX = (u) => {
    let i = 0;
    while (i < N.length - 2 && u >= N[i + 1][0]) i++;
    const q = (u - N[i][0]) / h[i],
      q2 = q * q,
      q3 = q2 * q;
    return (
      N[i][1] * (2 * q3 - 3 * q2 + 1) + k[i] * h[i] * (q3 - 2 * q2 + q) + N[i + 1][1] * (3 * q2 - 2 * q3) + k[i + 1] * h[i] * (q3 - q2)
    );
  };
  const at = (f) => (f === void 0 ? 0 : typeof f === 'number' ? STORY.P[f].a : STORY.P[f[0]].a + f[1]);
  STORY.shots.forEach((s) => (s.a = at(s.from)));
  STORY.shots.forEach((s, i) => {
    const nx = STORY.shots[i + 1];
    s.b = nx ? nx.a + (nx.fade || 0) : STORY.TOTAL;
    s.d = (nx ? nx.a : STORY.END) - s.a;
  });
}
const X = document.getElementById('c').getContext('2d', { alpha: false });
const CO = Object.assign({ ink: '#fbf3e4', gold: '#f0cf8c' }, STORY.colors);
function lay() {
  X.direction = 'rtl';
  for (const p of STORY.P) {
    X.font = `${p.s}px ${p.f}`;
    const sp = X.measureText(' ').width,
      K = p.t
        .replace(/ (?=[:ﷺ…])/g, ' ')
        .replace(/(رَسُول[\u064b-\u0652]*) (?=الل)/g, '$1 ')
        .split(' ')
        .map((k) => [k, X.measureText(k).width]);
    const wrap = (mx) => {
      const L2 = [[]];
      let w = 0;
      for (const [k, m] of K) {
        if (w + m > mx && w) {
          L2.push([]);
          w = 0;
        }
        L2.at(-1).push([k, w, m]);
        w += m + sp;
      }
      return L2;
    };
    let L = wrap(RIGHT - LEFT);
    const n = L.length;
    for (let mx = RIGHT - LEFT; mx > 200; mx -= 8) {
      const q = wrap(mx);
      if (q.length > n || q.some((l) => l.at(-1)[1] + l.at(-1)[2] > RIGHT - LEFT)) break;
      L = q;
    }
    let y = TOP + p.dy;
    const lh = p.s * (p.f === 'Hf' ? 1.78 : (STORY.leading ?? 1.62));
    p.w = [];
    for (const l of L) {
      for (const [k, a] of l) p.w.push({ k, x: RIGHT - a, y: y + lh * 0.62 });
      y += lh;
    }
    p.g = [];
    if (p.m.length) {
      p.rule = y + 40;
      y = p.rule + 6;
    }
    for (const [word, meaning] of p.m) {
      let x = RIGHT;
      y += STORY.meaningLeading ?? 78;
      const put = (k, f, bright, gap = 12) => {
        X.font = f;
        const m = X.measureText(k).width;
        if (x - m < LEFT) {
          x = RIGHT;
          y += STORY.meaningLeading ?? 70;
        }
        p.g.push({ k, f, bright, x, y });
        x -= m + gap;
      };
      const [opening, closing] = p.f === 'Hf' ? '﴿﴾' : '«»';
      put(opening, '46px Am', false, 2);
      word.split(' ').forEach((k, i, all) => put(k, `50px ${p.f}`, true, i === all.length - 1 ? 2 : 12));
      put(closing, '46px Am');
      meaning.split(' ').forEach((k) => put(k, '46px Am'));
    }
    p.ry = y + (p.m.length ? 92 : 48);
    p.bottom = y + 40 + (p === STORY.P.at(-1) ? 52 + sourceLines().length * 58 : 0);
  }
}
const darkInk = (page) => {
  const [r, g, b] = (page.ink || CO.ink).match(/[\da-f]{2}/gi).map((part) => parseInt(part, 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
};
const CHAIN_BEAT = 0.02;
const chained = (page) => (darkInk(page) ? '#5f534d' : '#b5ac9c');
const quiet = (page) => (darkInk(page) ? '#4a3d38' : '#d9d5cb');
const sourceLines = () => [STORY.ref, ...(STORY.meaningsFrom || '').split('\n')].filter(Boolean);
const VEIL = 0.78,
  VEIL_FADE = 190;
function veilOf(page) {
  picture(page.b - 1 / 30);
  return veilUnder(PIC.c, darkInk(page));
}
function layVeil(x, page) {
  const colour = (a) => `rgba(${page.veil.join(',')},${a})`;
  const fall = x.createLinearGradient(0, page.bottom, 0, page.bottom + VEIL_FADE);
  fall.addColorStop(0, colour(VEIL));
  fall.addColorStop(1, colour(0));
  x.fillStyle = colour(VEIL);
  x.fillRect(0, 0, W, page.bottom);
  x.fillStyle = fall;
  x.fillRect(0, page.bottom, W, VEIL_FADE);
}
const groundOf = (page) => (darkInk(page) ? 'rgba(255,250,238,.62)' : `rgba(${STORY.shade || '6,10,18'},.62)`);
function backing(x, wide, base, below, page) {
  x.beginPath();
  x.roundRect(RIGHT - wide - 34, base - 50, wide + 68, 50 + below, 24);
  x.fillStyle = groundOf(page);
  x.fill();
}
const WORDS = cv(W, 480),
  WORDS_BASE = 300;
/** Joined Arabic letters overlap, so see-through ink shows twice at every join: the words are drawn solid, then faded as one picture. */
function write(x, words, right, base) {
  if (x.globalAlpha >= 1) return x.fillText(words, right, base);
  WORDS.clearRect(0, 0, W, 480);
  for (const key of ['font', 'fillStyle', 'textAlign', 'textBaseline', 'direction', 'shadowColor', 'shadowBlur']) WORDS[key] = x[key];
  WORDS.fillText(words, right, WORDS_BASE);
  x.save();
  x.shadowColor = 'transparent';
  x.drawImage(WORDS.c, 0, base - WORDS_BASE);
  x.restore();
}
function text(t) {
  const x = X;
  x.textAlign = 'right';
  x.textBaseline = 'alphabetic';
  x.direction = 'rtl';
  const sh = (b, a) => {
    if (STORY.flat) return;
    x.shadowColor = `rgba(0,0,0,${a})`;
    x.shadowBlur = b;
  };
  for (const p of STORY.P) {
    if (t < p.A || t >= p.B) continue;
    const ex = cl((p.B - t) / 0.28),
      u = t - p.A,
      d0 = 0.35,
      st = Math.min(0.24, ((p.B - p.A) * 0.5 - d0 - p.chain * CHAIN_BEAT) / (p.w.length - p.chain)),
      comes = (i) => d0 + Math.min(i, p.chain) * CHAIN_BEAT + Math.max(0, i - p.chain) * st;
    x.globalAlpha = ex * ease(u / 0.5);
    layVeil(x, p);
    p.w.forEach((k, i) => {
      const q = out((u - comes(i)) / 0.4);
      if (q <= 0) return;
      x.globalAlpha = ex * q;
      x.font = `${p.s}px ${p.f}`;
      x.fillStyle = p.gold?.test(k.k.replace(/[\u064b-\u0670]/g, '')) ? p.au || CO.gold : i < p.chain ? chained(p) : p.ink || CO.ink;
      for (const [b, a] of STORY.flat
        ? [[0, 0]]
        : [
            [26, 0.6],
            [6, 0.5],
          ]) {
        sh(b, a);
        write(x, k.k, k.x, k.y + (1 - q) * 16);
      }
    });
    const after = comes(p.w.length) + 0.2;
    if (p.rule) {
      x.globalAlpha = 0.6 * ex * ease((u - after + 0.3) / 0.6);
      x.fillStyle = quiet(p);
      x.fillRect(RIGHT - 110, p.rule, 110, 2);
    }
    p.g.forEach((k, i) => {
      const q = out((u - after - i * 0.09) / 0.5);
      if (q <= 0) return;
      x.globalAlpha = ex * q;
      x.font = k.f;
      x.fillStyle = k.bright ? p.ink || CO.ink : quiet(p);
      write(x, k.k, k.x, k.y);
    });
    sh(0, 0);
    if (p !== STORY.P.at(-1)) continue;
    x.globalAlpha = ex * ease((u - 0.5) / 0.5);
    x.font = '40px Am';
    x.fillStyle = quiet(p);
    sourceLines().forEach((line, i) => write(x, line, RIGHT, p.ry + i * 58));
    x.globalAlpha = 1;
  }
  if (t < COVER) {
    x.globalAlpha = cl((COVER - t) / 0.3);
    x.fillStyle = STORY.tink || CO.ink;
    const tt = STORY.title.join(' ');
    x.font = '700 100px Am';
    const s = Math.min(190, (100 * (RIGHT - LEFT)) / x.measureText(tt).width);
    x.font = `700 ${s}px Am`;
    sh(30, 0.6);
    write(x, tt, RIGHT, 470);
    x.font = '40px Am';
    sh(0, 0);
    const under = 470 + s * 0.42 + 82;
    backing(x, x.measureText(STORY.sub).width, under, 24, { ink: STORY.tink });
    x.fillStyle = STORY.tau || CO.gold;
    sh(12, 0.7);
    write(x, STORY.sub, RIGHT, under);
    sh(0, 0);
    x.globalAlpha = 1;
  }
}
const TMP = cv(W, H);
function shade(x, a) {
  if (STORY.flat) return;
  const c = STORY.shade || '6,10,18';
  let g = x.createLinearGradient(0, 0, 0, 1080);
  [
    [0, 0.72],
    [0.55, 0.56],
    [0.8, 0.24],
    [1, 0],
  ].forEach(([p, v]) => g.addColorStop(p, `rgba(${c},${v * a})`));
  x.fillStyle = g;
  x.fillRect(0, 0, W, 1080);
  g = x.createLinearGradient(0, 1450, 0, H);
  g.addColorStop(0, `rgba(${c},0)`);
  g.addColorStop(1, `rgba(${c},.5)`);
  x.fillStyle = g;
  x.fillRect(0, 1450, W, 470);
}
let S = {};
const PIC = cv(W, H, { alpha: false });
let last = -1;
function picture(t) {
  const x = PIC;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  for (const s of STORY.shots) {
    if (t < s.a || t >= s.b) continue;
    const k = s.fade ? ease((t - s.a) / s.fade) : 1,
      c = k < 1 ? TMP : x;
    c.save();
    c.globalAlpha = 1;
    if (STORY.push) {
      const size = 1 + STORY.push * ((t - s.a) / (s.b - s.a));
      c.translate(W / 2, 1260);
      c.scale(size, size);
      c.translate(-W / 2, -1260);
    }
    S[s.n]?.(c, t - s.a, s.d, t);
    STORY.over?.[s.n]?.(c, t - s.a);
    c.restore();
    c.globalAlpha = 1;
    shade(c, s.shade ?? 1);
    if (k < 1) {
      x.globalAlpha = k;
      x.drawImage(TMP.c, 0, 0);
      x.globalAlpha = 1;
    }
  }
}
const BARE = new URLSearchParams(location.search).has('bare');
function filmTime(picture) {
  let a = 0,
    b = STORY.TOTAL2;
  for (let i = 0; i < 40; i++) {
    const middle = (a + b) / 2;
    if (STORY.PIX(middle) < picture) a = middle;
    else b = middle;
  }
  return +b.toFixed(2);
}
function stops() {
  const turns = STORY.P.map((page, i) => (i ? STORY.shots.find((shot) => shot.a > page.a - 1.5 && shot.a <= page.a) : null));
  return STORY.P.map((page, i) => {
    const turn = turns[i],
      next = turns[i + 1];
    return {
      start: turn ? Math.max(page.A, filmTime(turn.a + (turn.fade || 0))) : +page.A.toFixed(2),
      stop: next ? filmTime(next.a) : +page.B.toFixed(2),
    };
  });
}
function render(t) {
  const x = X,
    ts = STORY.PIX(STORY.fps ? Math.floor(t * STORY.fps + 0.01) / STORY.fps : t);
  if (ts !== last) {
    picture(ts);
    last = ts;
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.drawImage(PIC.c, 0, 0);
  if (BARE) return;
  text(t);
}
let PAINTED = [];
const opened = async (src) => {
  const image = new Image();
  image.src = `/${src}`;
  await image.decode();
  const c = cv(W, H);
  c.drawImage(image, 0, 0, W, H);
  return c.c;
};
window.ready = (async () => {
  PAINTED = await Promise.all((STORY.painted ?? []).map(opened));
  await document.fonts.load('60px Am', 'ا');
  await document.fonts.load('700 60px Am', 'ا');
  if (STORY.pages[0]?.f) await document.fonts.load('60px Hf', 'ا');
  lay();
  const only = new URLSearchParams(location.search).get('only')?.split(',');
  for (const s of STORY.shots) if (!S[s.n] && (!only || only.includes(s.n))) S[s.n] = SCENES[s.n]();
  if (!only) for (const page of STORY.P) page.veil = STORY.veil ?? veilOf(page);
  else for (const page of STORY.P) page.veil = STORY.veil ?? (darkInk(page) ? [250, 242, 226] : [14, 22, 34]);
  last = -1;
  return {
    total: STORY.TOTAL2,
    old: STORY.TOTAL,
    stops: stops(),
    title: STORY.title.join(' '),
    isnad: STORY.P.map((p, i) => (isIsnad(i) ? p.chain || p.w.length : 0)),
    texts: TEXT,
    meanings: STORY.P.map((p) => p.m),
    darkInk: STORY.P.map(darkInk),
    veils: STORY.P.map((page) => page.veil),
    starts: STORY.P.map((p) => p.a),
    clock: Array.from({ length: Math.ceil(STORY.TOTAL2 * 10) + 1 }, (_, i) => +STORY.PIX(i / 10).toFixed(4)),
    pages: STORY.P.map((p, i) => [i, +p.A.toFixed(1), +(p.B - p.A).toFixed(1), Math.round(p.bottom)].join(':')).join(' '),
    shots: STORY.shots.map((s) => [s.n, +s.a.toFixed(2), +s.d.toFixed(2)].join(':')).join(' '),
  };
})();
