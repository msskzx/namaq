const placed = (c, x = 0, y = 0) => ({ c, x, y });
const canvasPen = (x, L) => {
  const paint = (c, a, fn) => {
    if (a <= 0) return;
    x.save();
    x.globalAlpha *= a;
    fn(c);
    x.restore();
  };
  const css = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
  return {
    layer(name, a = 1, dx = 0, dy = 0, tint = 'none') {
      const l = L[name];
      paint(l.c, a, (c) => {
        if (tint !== 'none') x.filter = LIVE.TINTS[tint].filter;
        x.drawImage(c, l.x + dx, l.y + dy);
      });
    },
    within(cx, cy, sx, sy, skew, fn) {
      x.save();
      x.translate(cx, cy);
      x.transform(sx, 0, skew, sy, 0, 0);
      x.translate(-cx, -cy);
      fn();
      x.restore();
    },
    glow(cx, cy, r, colours, alphas, stops) {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      stops.forEach((p, i) => g.addColorStop(p, css(colours[i], alphas[i])));
      x.save();
      x.globalCompositeOperation = 'screen';
      x.fillStyle = g;
      x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.restore();
    },
    shade(top, height, from, to, a, b) {
      const g = x.createLinearGradient(0, top, 0, top + height);
      g.addColorStop(0, css(from, a));
      g.addColorStop(1, css(to, b));
      x.fillStyle = g;
      x.fillRect(0, top, W, height);
    },
    dot(cx, cy, r, colour, a) {
      x.fillStyle = css(colour, a);
      x.beginPath();
      x.arc(cx, cy, r, 0, TAU);
      x.fill();
    },
    streaks(ends, width, colour, a) {
      x.lineCap = 'round';
      x.lineWidth = width;
      x.strokeStyle = css(colour, a);
      for (let i = 0; i < ends.length; i += 4) {
        x.beginPath();
        x.moveTo(ends[i], ends[i + 1]);
        x.lineTo(ends[i + 2], ends[i + 3]);
        x.stroke();
      }
    },
  };
};
const live = (layers, frames) =>
  Object.fromEntries(
    Object.entries(layers).map(([name, make]) => [
      name,
      () => {
        const L = make();
        return (x, t, d, clock) => fin(x, () => frames[name](canvasPen(x, L), { grown: t, length: d, clock, wind: 0 }));
      },
    ]),
  );
