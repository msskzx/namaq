/** The ayah stays white, the word being recited turns gold, and each explained word has its meaning under it on the same page. */
const titleOnly = text;
/** Seconds into the recitation at which each meaning comes in, page by page. */
const MEANING_AT = { 0: [0.9], 3: [28.7, 30.6] };

const wrapped = (words, font, first, least = LEFT) => {
  X.font = font;
  const space = X.measureText(' ').width,
    lines = [[]];
  let x = first;
  for (const k of words) {
    const wide = X.measureText(k).width;
    if (x - wide < least) {
      lines.push([]);
      x = RIGHT;
    }
    lines.at(-1).push(k);
    x -= wide + space;
  }
  return lines.map((line) => line.join(' '));
};

/** Lines of about the same length, so no word is left alone; the first one starts beside the explained words. */
const balanced = (words, font, first) => {
  let lines = wrapped(words, font, first);
  for (let least = LEFT + 10; least < RIGHT - 200; least += 10) {
    const next = wrapped(words, font, first, least);
    if (next.length > lines.length) break;
    lines = next;
  }
  return lines;
};

function layPage(page, i) {
  const last = i === TEXT.length - 1;
  let y = page.w.at(-1).y + 24;
  if (last) page.name = y += 76;
  page.line = y += 60;
  page.explained = (MEANINGS[i] || []).map(([phrase, meaning], n) => {
    X.font = '50px Am';
    const marks = X.measureText('﴿').width + X.measureText('﴾').width;
    X.font = '54px Hf';
    const from = RIGHT - marks - X.measureText(phrase).width - 16,
      lines = balanced(meaning.split(' '), '50px Am', from),
      item = { phrase, lines, from, y: y + 84, at: VOICE_AT + MEANING_AT[i][n] };
    y = item.y + (lines.length - 1) * 80 + 14;
    return item;
  });
  page.under = page.explained.length ? y + 30 : page.w.at(-1).y + 60;
}

text = function (t) {
  if (t < COVER) return titleOnly(0);
  const x = X;
  x.textAlign = 'right';
  x.textBaseline = 'alphabetic';
  x.direction = 'rtl';
  const i = STORY.P.findLastIndex((page) => t >= page.A),
    page = STORY.P[i];
  if (!page.explained) layPage(page, i);
  const shown = Math.min(cl((page.B - t) / 0.12), ease((t - page.A) / 0.15));
  x.globalAlpha = shown;
  layVeil(x, { veil: STORY.P[0].veil, bottom: page.under });
  const come = page.explained.map(({ at }) => ease((t - at) / 0.4));
  const voice = t - VOICE_AT;
  x.globalAlpha = shown;
  x.font = `${page.s}px Hf`;
  page.w.forEach((word, n) => {
    const spoken = Math.max(0, ...SPOKEN[i].filter(([at]) => at === n).map(([, from, to]) => Math.min(cl((voice - from) / 0.12), cl((to - voice) / 0.12))));
    x.fillStyle = mix(CO.ink, CO.gold, spoken);
    write(x, word.k, word.x, word.y);
  });
  if (page.explained.length) {
    x.globalAlpha = 0.6 * shown * come[0];
    x.fillStyle = '#d9d5cb';
    x.fillRect(RIGHT - 110, page.line, 110, 2);
  }
  page.explained.forEach(({ phrase, lines, from, y }, n) => {
    x.globalAlpha = shown * come[n];
    x.fillStyle = CO.gold;
    let at = RIGHT;
    for (const [k, font] of [['﴿', '50px Am'], [phrase, '54px Hf'], ['﴾', '50px Am']]) {
      x.font = font;
      write(x, k, at, y);
      at -= x.measureText(k).width;
    }
    x.fillStyle = CO.ink;
    x.font = '50px Am';
    lines.forEach((line, row) => write(x, line, row ? RIGHT : from, y + row * 80));
  });
  if (page.name) {
    x.globalAlpha = shown;
    x.font = '40px Am';
    x.fillStyle = '#d9d5cb';
    write(x, STORY.ref, RIGHT, page.name);
    x.globalAlpha = shown * come[0];
    backing(x, x.measureText(STORY.book).width, 1462, 24, page);
    x.fillStyle = CO.ink;
    write(x, STORY.book, RIGHT, 1462);
  }
  x.globalAlpha = 1;
};
