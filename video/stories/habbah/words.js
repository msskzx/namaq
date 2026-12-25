/** The words follow the recitation, and each explained word has its meaning under it on the same page. */
const DIM = 0.32;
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

const spanOf = (words, phrase) => {
  const parts = phrase.split(' '),
    from = words.findIndex((_, i) => parts.every((part, j) => words[i + j] === part));
  if (from < 0) throw new Error(`not on the page: ${phrase}`);
  return [from, from + parts.length];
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
      item = { phrase, lines, from, y: y + 84, at: VOICE_AT + MEANING_AT[i][n], span: spanOf(page.w.map(({ k }) => k), phrase) };
    y = item.y + (lines.length - 1) * 80 + 14;
    return item;
  });
  page.under = page.explained.length ? y + 30 : page.w.at(-1).y + 60;
}

text = function (t) {
  if (t < COVER) return titleOnly(t);
  const x = X;
  x.textAlign = 'right';
  x.textBaseline = 'alphabetic';
  x.direction = 'rtl';
  const i = STORY.P.findLastIndex((page) => t >= page.A),
    page = STORY.P[i];
  if (!page.explained) layPage(page, i);
  const shown = Math.min(cl((page.B - t) / 0.22), ease((t - page.A) / 0.3));
  x.globalAlpha = shown;
  layVeil(x, { veil: STORY.P[0].veil, bottom: page.under });
  const come = page.explained.map(({ at }) => ease((t - at) / 0.4));
  page.w.forEach((word, n) => {
    const voice = t - VOICE_AT + 0.08,
      again = i === AGAIN.page && voice > AGAIN.from,
      once = ease((voice - SPOKEN[i][n]) / 0.3),
      said = again ? Math.max(1 - ease((voice - AGAIN.from) / 0.4), ease((voice - AGAIN.words[n]) / 0.3)) : once;
    x.globalAlpha = shown * (DIM + (1 - DIM) * said);
    x.font = `${page.s}px Hf`;
    x.fillStyle = page.explained.some(({ span }) => n >= span[0] && n < span[1]) ? CO.gold : CO.ink;
    x.fillText(word.k, word.x, word.y);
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
      x.fillText(k, at, y);
      at -= x.measureText(k).width;
    }
    x.fillStyle = CO.ink;
    x.font = '50px Am';
    lines.forEach((line, row) => x.fillText(line, row ? RIGHT : from, y + row * 80));
  });
  if (page.name) {
    x.globalAlpha = shown;
    x.font = '40px Am';
    x.fillStyle = '#d9d5cb';
    x.fillText(STORY.ref, RIGHT, page.name);
    x.globalAlpha = shown * come[0];
    backing(x, x.measureText(STORY.book).width, 1462, 24, page);
    x.fillStyle = CO.ink;
    x.fillText(STORY.book, RIGHT, 1462);
  }
  x.globalAlpha = 1;
};
