const BETWEEN_WORDS = /[\s\p{P}]/u;

function phraseAt(text: string, phrase: string): number {
  const first = phrase ? text.indexOf(phrase) : -1;
  let ends = -1;
  for (let at = first; at >= 0; at = text.indexOf(phrase, at + 1)) {
    if (!BETWEEN_WORDS.test(text[at + phrase.length] ?? ' ')) continue;
    if (BETWEEN_WORDS.test(text[at - 1] ?? ' ')) return at;
    if (ends < 0) ends = at;
  }
  return ends < 0 ? first : ends;
}

export function litRuns(text: string, phrases: readonly string[]): { text: string; lit: boolean }[] {
  const spans = phrases
    .flatMap(phrase => { const at = phraseAt(text, phrase); return at < 0 ? [] : [[at, at + phrase.length]]; })
    .sort((a, b) => a[0] - b[0]);
  const joined: number[][] = [];
  for (const [start, end] of spans) {
    const last = joined.at(-1);
    if (last && (start <= last[1] || /^[ \u00a0]+$/.test(text.slice(last[1], start)))) last[1] = Math.max(last[1], end);
    else joined.push([start, end]);
  }
  const runs: { text: string; lit: boolean }[] = [];
  let from = 0;
  for (const [start, end] of joined) {
    if (start > from) runs.push({ text: text.slice(from, start), lit: false });
    runs.push({ text: text.slice(start, end), lit: true });
    from = end;
  }
  if (from < text.length || !runs.length) runs.push({ text: text.slice(from), lit: false });
  return runs;
}
