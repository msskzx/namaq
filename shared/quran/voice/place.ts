import { expectedSounds, heardSounds } from './spoken';

export type AyahWords = { key: string; words: readonly string[] };
export type Place = { key: string; word: number };
export type Found = { place: Place; from: number };
export type Search = { found: Found | null; letters: number };
export type SoundBook = { letters: string; at: Int32Array; ayah: Int32Array; word: Int32Array; ayat: readonly AyahWords[]; starts: ReadonlyMap<string, number> };

const PATTERN = 31;
const FEWEST_LETTERS = 8;
const MISHEARD_SHARE = 0.3;
const CLEARER_BY = 2;
const MID_AYAH = 1.5;
const LEAD_SHARE = 0.35;
const SAME_PLACE = 3;
const RIVALS = 60;
const SLACK = 6;
const BASMALA = '1:1';

export const soundLetters = (words: readonly string[]) => expectedSounds(words).filter(sound => !sound.soft).map(({ letter }) => letter).join('');

// see docs/quality/voice-following.md
export function soundBook(ayat: readonly AyahWords[]): SoundBook {
  const known = new Map<string, string>();
  const lettersOf = (word: string) => {
    const letters = known.get(word) ?? soundLetters([word]);
    known.set(word, letters);
    return letters;
  };
  const words = ayat.flatMap(({ words }, ayah) => words.map((text, word) => ({ letters: lettersOf(text), ayah, word })));
  const at = new Int32Array(words.length);
  words.forEach(({ letters }, index) => { if (index + 1 < words.length) at[index + 1] = at[index] + letters.length; });
  const starts = new Map<string, number>();
  words.forEach(({ ayah, word }, index) => { if (word === 0) starts.set(ayat[ayah].key, index); });
  return { letters: words.map(({ letters }) => letters).join(''), at, ayah: Int32Array.from(words, ({ ayah }) => ayah), word: Int32Array.from(words, ({ word }) => word), ayat, starts };
}

function startDistances({ letters, at }: SoundBook, heard: string): Uint8Array {
  const size = heard.length;
  const masks = new Map<string, number>();
  for (let bit = 0; bit < size; bit++) masks.set(heard[size - 1 - bit], (masks.get(heard[size - 1 - bit]) ?? 0) | (1 << bit));
  const high = 1 << (size - 1);
  const distances = new Uint8Array(at.length);
  let up = -1;
  let down = 0;
  let score = size;
  let word = at.length - 1;
  for (let i = letters.length - 1; i >= 0; i--) {
    const match = masks.get(letters[i]) ?? 0;
    const zero = (((match & up) + up) ^ up) | match | down;
    let plus = down | ~(zero | up);
    let minus = up & zero;
    if (plus & high) score++;
    else if (minus & high) score--;
    plus <<= 1;
    minus <<= 1;
    up = minus | ~(zero | plus);
    down = plus & zero;
    while (word >= 0 && at[word] === i) distances[word--] = score;
  }
  return distances;
}

function prefixDistance(heard: string, text: string): { cost: number; until: number } {
  let row = Array.from({ length: text.length + 1 }, (_, at) => at);
  for (let i = 1; i <= heard.length; i++) {
    const now = [i];
    for (let j = 1; j <= text.length; j++) now[j] = Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (heard[i - 1] === text[j - 1] ? 0 : 1));
    row = now;
  }
  const cost = Math.min(...row);
  return { cost, until: row.indexOf(cost) };
}

export function findPlace(book: SoundBook, text: string, leads: readonly (readonly string[])[], here: string): Search {
  const sounds = heardSounds(text);
  const all = sounds.map(({ letter }) => letter).join('');
  let after = 0;
  for (const lead of leads.map(soundLetters)) {
    const { cost, until } = prefixDistance(lead, all);
    if (cost <= lead.length * LEAD_SHARE) after = Math.max(after, until);
  }
  const heard = all.slice(after);
  const nowhere: Search = { found: null, letters: heard.length };
  if (heard.length < FEWEST_LETTERS) return nowhere;
  const distances = startDistances(book, heard.slice(0, PATTERN));
  const lean = (index: number) => (book.word[index] ? MID_AYAH : 0);
  let nearest = Infinity;
  distances.forEach((cost, index) => { nearest = Math.min(nearest, cost + lean(index)); });
  const rivals: { index: number; cost: number }[] = [];
  distances.forEach((cost, index) => { if (cost + lean(index) <= nearest + 2 * CLEARER_BY) rivals.push({ index, cost: cost + lean(index) }); });
  if (rivals.length > RIVALS) return nowhere;
  if (heard.length > PATTERN) {
    for (const rival of rivals) {
      const from = book.at[rival.index];
      rival.cost = prefixDistance(heard, book.letters.slice(from, from + heard.length + SLACK)).cost + lean(rival.index);
    }
  }
  const best = rivals.reduce((least, one) => (one.cost < least.cost ? one : least));
  const clear = rivals.every(({ index, cost }) => Math.abs(index - best.index) <= SAME_PLACE || cost - best.cost >= CLEARER_BY);
  if (best.cost > heard.length * MISHEARD_SHARE || !clear) return nowhere;
  const { key } = book.ayat[book.ayah[best.index]];
  const afterBasmala = after > 0 && best.index === (book.starts.get(BASMALA) ?? -Infinity) + book.ayat[0].words.length;
  const place = afterBasmala ? { key: BASMALA, word: 0 } : { key, word: book.word[best.index] };
  return { found: { place: Math.abs(best.index - (book.starts.get(here) ?? -Infinity)) <= SAME_PLACE && !afterBasmala && key === here ? { key: here, word: 0 } : place, from: afterBasmala ? 0 : sounds[after]?.at ?? 0 }, letters: heard.length };
}
