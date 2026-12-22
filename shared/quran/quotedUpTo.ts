import type { ItqanParagraph } from './itqanBalagha';

const consonants = (text: string) => text.replace(/[^ء-غف-ي]/g, '').replace(/ة/g, 'ه').replace(/[اويىءئؤأإآ]/g, '');

export function quotedUpTo<Quoting extends Pick<ItqanParagraph, 'text' | 'words'>>(paragraph: Quoting, words: readonly string[]): Quoting | null {
  const { text } = paragraph;
  const wanted = paragraph.words.map(([from, to]) => consonants(words.slice(from, to + 1).join('')));
  for (const quote of text.matchAll(/﴿([^﴾]*)﴾/g)) {
    const said = consonants(quote[1]);
    if (said && wanted.some(run => run && (run.includes(said) || said.includes(run)))) return { ...paragraph, text: text.slice(0, quote.index + quote[0].length) };
  }
  return null;
}
