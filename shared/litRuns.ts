export function litRuns(text: string, phrases: readonly string[]): { text: string; lit: boolean }[] {
  const spans = phrases.flatMap(phrase => { const at = phrase ? text.indexOf(phrase) : -1; return at < 0 ? [] : [[at, at + phrase.length] as const]; })
    .sort((a, b) => a[0] - b[0]);
  const runs: { text: string; lit: boolean }[] = [];
  let from = 0;
  for (const [start, end] of spans) {
    if (start < from) continue;
    if (start > from) runs.push({ text: text.slice(from, start), lit: false });
    runs.push({ text: text.slice(start, end), lit: true });
    from = end;
  }
  if (from < text.length || !runs.length) runs.push({ text: text.slice(from), lit: false });
  return runs;
}
