const pieces = (text: string) => text.split(/(\s+)/).filter(Boolean);

export const wordCount = (texts: readonly string[]) => texts.reduce((sum, text) => sum + pieces(text).filter(piece => piece.trim()).length, 0);

export function keepWords(texts: readonly string[], keep: number): string[] {
  let left = keep;
  const kept: string[] = [];
  for (const text of texts) {
    if (left <= 0) break;
    let out = '';
    for (const piece of pieces(text)) {
      if (!piece.trim()) { out += piece; continue; }
      if (left <= 0) break;
      out += piece;
      left -= 1;
    }
    kept.push(left > 0 ? out : out.trimEnd());
  }
  return kept;
}
