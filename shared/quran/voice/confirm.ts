const NEIGHBOUR_SHARE = 0.5;
const SHORT = 3;

const plainLetters = (text: string) => text.replace(/ؤ/g, 'و').replace(/[ئى]/g, 'ي').replace(/ة/g, 'ه').replace(/[^ب-هوي]|ـ/g, '');

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, at) => at);
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) now[j] = Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = now;
  }
  return row[b.length];
}

// see docs/quality/voice-following.md
export function saysWord(heard: string, before: string, word: string, after: string): boolean {
  const [text, first, middle, last] = [heard, before, word, after].map(plainLetters);
  if (!middle) return false;
  const beside = (neighbour: string, letters: string) => !!neighbour && distance(neighbour, letters) <= neighbour.length * NEIGHBOUR_SHARE;
  for (let at = text.indexOf(middle); at >= 0; at = text.indexOf(middle, at + 1)) {
    const end = at + middle.length;
    const follows = beside(first, text.slice(Math.max(0, at - first.length), at));
    const leads = beside(last, text.slice(end, end + last.length));
    if (middle.length < SHORT ? follows && leads : follows || leads) return true;
  }
  return false;
}
