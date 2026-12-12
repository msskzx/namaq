// docs/adr/0021-a-span-selects-text-by-quote.md
const LEADING_IBN = /^[اٱ][\u064B-\u0651]?(ب)\u0652?(ن)(?=[\u064B-\u0652]*(?:\s|$))/u;
const BREAK = /[،,.؛:]$/u;

export function joinName(parts: string[]) {
  return parts
    .map((part, index) =>
      index === 0 || BREAK.test(parts[index - 1].trimEnd())
        ? part
        : part.replace(LEADING_IBN, '$1$2'),
    )
    .join(' ');
}

const MARKS = /[ً-ْٰـ]/gu;

// see docs/person-identity.md
export function nameFromMention(exact: string, slug: string) {
  const bare = exact.replace(MARKS, '').trim();
  const listed = /^و(?=و|ال)/u.test(bare) || (!/^w/u.test(slug) && /^و\S/u.test(bare));
  const own = listed ? bare.slice(1) : bare;
  const words = own.split(/\s+/u);
  words[0] = words[0].replace(/^(?:أبي|أبا|ابي|ابا)$/u, 'أبو').replace(/^(?:ذي|ذا)$/u, 'ذو');
  if ((words.length === 1 || /^(?:بن|ابن|بنت)$/u.test(words[1])) && /^\S{2,}[^\sيءى]ا$/u.test(words[0])) {
    const stem = words[0].slice(0, -1);
    words[0] = stem === 'عمر' ? 'عمرو' : stem;
  }
  return words.join(' ');
}
