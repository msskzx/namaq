const placed = (c, x = 0, y = 0) => ({ c, x, y });
const seenIn = ({ c, x, y }, top, bottom, left = 0, right = W) => {
  const own = cv(right - left, bottom - top);
  own.drawImage(c, x - left, y - top);
  return placed(own.c, left, top);
};
const canvasPen = (x, L) => {
  const paint = (c, a, fn) => {
    if (a <= 0) return;
    x.save();
    x.globalAlpha *= a;
    fn(c);
    x.restore();
  };
  const outlined = (points) => {
    x.beginPath();
    for (let i = 0; i < points.length; i += 2) x.lineTo(points[i], points[i + 1]);
    x.closePath();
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
    turned(cx, cy, angle, size, fn) {
      x.save();
      x.translate(cx, cy);
      x.rotate(angle);
      x.scale(size, size);
      x.translate(-cx, -cy);
      fn();
      x.restore();
    },
    clipped(points, fn) {
      x.save();
      outlined(points);
      x.clip();
      fn();
      x.restore();
    },
    shape(points, colour, a) {
      x.fillStyle = css(colour, a);
      outlined(points);
      x.fill();
    },
    ring(cx, cy, rx, ry, width, colour, a) {
      x.lineWidth = width;
      x.strokeStyle = css(colour, a);
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0, 0, TAU);
      x.stroke();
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
const liveOver = (layers, shots) =>
  Object.fromEntries(
    Object.entries(layers).map(([name, make], picture) => [
      name,
      () => {
        const L = make(),
          pages = shots.flatMap((shot, page) => (shot.picture === picture ? [{ ...shot, page }] : []));
        return (x, t, d, clock) => {
          const from = (i) => (i ? STORY.P[pages[i].page].a : clock - t),
            here = Math.max(0, pages.findLastIndex((_, i) => from(i) <= clock)),
            to = here + 1 < pages.length ? from(here + 1) : clock - t + d,
            { frame, begin, length } = pages[here];
          frame(canvasPen(x, L), { grown: begin + ((clock - from(here)) / (to - from(here))) * length, length, clock, wind: 0 });
        };
      },
    ]),
  );
