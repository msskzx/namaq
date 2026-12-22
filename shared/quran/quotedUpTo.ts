const consonants = (text: string) => text.replace(/[^ء-غف-ي]/g, '').replace(/ة/g, 'ه').replace(/[اويىءئؤأإآ]/g, '');

export function quotedUpTo(text: string, words: readonly string[], spans: readonly (readonly [number, number])[]): string | null {
  const wanted = spans.map(([from, to]) => consonants(words.slice(from, to + 1).join('')));
  for (const quote of text.matchAll(/﴿([^﴾]*)﴾/g)) {
    const said = consonants(quote[1]);
    if (said && wanted.some(run => run && (run.includes(said) || said.includes(run)))) return text.slice(0, quote.index + quote[0].length);
  }
  return null;
}
