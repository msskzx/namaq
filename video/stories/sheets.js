const SHARP = 0.75;
const SOFT = 0.5;
const GAP = 2;
const SHEET_WIDTH = 2000;
const kept = new Map();
const base64 = (c, type, quality) => c.toDataURL(type, quality).split(',')[1];

function inkBox(c) {
  const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  let [x0, y0, x1, y1] = [c.width, c.height, 0, 0];
  let solid = true;
  for (let y = 0, i = 3; y < c.height; y++)
    for (let x = 0; x < c.width; x++, i += 4) {
      if (data[i] < 255) solid = false;
      if (data[i] < 3) continue;
      if (x < x0) x0 = x;
      if (x >= x1) x1 = x + 1;
      if (y < y0) y0 = y;
      if (y >= y1) y1 = y + 1;
    }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, scale: solid ? SOFT : SHARP };
}

function packedSheet(shot) {
  const drawn = LAYERS[shot]();
  const fresh = [];
  const layers = {};
  for (const [name, { c, x, y, scale }] of Object.entries(drawn)) {
    if (!kept.has(c)) {
      const box = inkBox(c);
      box.scale = scale ?? box.scale;
      const place = { sheet: shot, from: [0, 0, Math.ceil(box.w * box.scale), Math.ceil(box.h * box.scale)], box };
      kept.set(c, place);
      fresh.push([c, place]);
    }
    const { box } = kept.get(c);
    layers[name] = { place: kept.get(c), to: [x + box.x, y + box.y, box.w, box.h] };
  }
  let [x, y, shelf] = [0, 0, 0];
  for (const [, { from }] of [...fresh].sort((a, b) => b[1].from[3] - a[1].from[3])) {
    if (x + from[2] > SHEET_WIDTH) {
      x = 0;
      y += shelf + GAP;
      shelf = 0;
    }
    from[0] = x;
    from[1] = y;
    x += from[2] + GAP;
    shelf = Math.max(shelf, from[3]);
  }
  const out = cv(Math.max(1, ...fresh.map(([, { from }]) => from[0] + from[2])), y + shelf);
  out.imageSmoothingQuality = 'high';
  for (const [c, { from, box }] of fresh) out.drawImage(c, box.x, box.y, box.w, box.h, ...from);
  return {
    layers: Object.fromEntries(Object.entries(layers).map(([name, { place, to }]) => [name, [place.sheet, ...place.from, ...to]])),
    image: fresh.length ? base64(out.c, 'image/webp', 0.86) : null,
  };
}

const LIGHTEST = 40;
const DARKEST = 240;
const CREAM = [255, 249, 236];
const brightness = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;

function veilUnder(c, dark) {
  const small = cv(16, 16);
  small.drawImage(c, 0, 0, W, 1000, 0, 0, 16, 16);
  const { data } = small.getImageData(0, 0, 16, 16);
  const mean = [0, 1, 2].map((k) => data.reduce((sum, value, i) => (i % 4 === k ? sum + value : sum), 0) / 256);
  const level = brightness(mean);
  const veil = dark ? mean.map((value, k) => lerp(value, CREAM[k], cl((DARKEST - level) / (brightness(CREAM) - level)))) : mean.map((value) => value * Math.min(1, LIGHTEST / level));
  return veil.map((value) => Math.round(value));
}

function paperTile() {
  const tile = cv(256, 256);
  tile.drawImage(PAPER, 200, 200, 256, 256, 0, 0, 256, 256);
  return base64(tile.c, 'image/webp', 0.8);
}
