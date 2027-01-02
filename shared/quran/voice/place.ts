import { expectedSounds, heardSounds } from './spoken';
import { surahNameLetters, WORD_SURAH } from './surahCue';

export type AyahWords = { key: string; words: readonly string[] };
export type Found = { key: string; from: number };
export type Search = { found: Found | null; letters: number; cued: boolean };
export type SoundBook = { ayat: readonly AyahWords[]; letters: string; codes: Uint16Array; starts: Int32Array };

const FIRST_CODE = 0x620;
const CODES = 0x60;
const PATTERN = 31;
const FEWEST_LETTERS = 3;
const FEW_LETTERS = 8;
const MISHEARD_SHARE = 0.3;
const CLEARER_BY = 2;
const LEAD_SHARE = 0.35;
const RIVALS = 60;
const SLACK = 6;
const BASMALA = '1:1';
const NAME_SHARE = 0.34;
const SOUNDS_ALIKE: Record<string, string> = { 'ص': 'س', 'ث': 'س', 'ش': 'س', 'ط': 'ت', 'د': 'ت', 'ق': 'ك', 'ح': 'ه', 'ع': 'ء', 'ظ': 'ز', 'ذ': 'ز' };

export const soundLetters = (words: readonly string[]) => expectedSounds(words).filter(sound => !sound.soft).map(({ letter }) => letter).join('');

// see docs/quality/voice-following.md
export function soundBook(ayat: readonly AyahWords[]): SoundBook {
  const known = new Map<string, string>();
  const lettersOf = (word: string) => {
    const letters = known.get(word) ?? soundLetters([word]);
    known.set(word, letters);
    return letters;
  };
  const said = ayat.map(({ words }) => words.map(lettersOf).join(''));
  const starts = new Int32Array(ayat.length);
  said.forEach((letters, ayah) => { if (ayah + 1 < ayat.length) starts[ayah + 1] = starts[ayah] + letters.length; });
  const letters = said.join('');
  return { ayat, letters, codes: Uint16Array.from(letters, letter => letter.charCodeAt(0) - FIRST_CODE), starts };
}

function startDistances({ codes, starts }: SoundBook, heard: string): Uint8Array {
  const size = heard.length;
  const masks = new Int32Array(CODES);
  for (let bit = 0; bit < size; bit++) masks[heard.charCodeAt(size - 1 - bit) - FIRST_CODE] |= 1 << bit;
  const high = 1 << (size - 1);
  const distances = new Uint8Array(starts.length);
  let up = -1;
  let down = 0;
  let score = size;
  let ayah = starts.length - 1;
  for (let i = codes.length - 1; i >= 0; i--) {
    const match = masks[codes[i]];
    const zero = (((match & up) + up) ^ up) | match | down;
    let plus = down | ~(zero | up);
    let minus = up & zero;
    if (plus & high) score++;
    else if (minus & high) score--;
    plus <<= 1;
    minus <<= 1;
    up = minus | ~(zero | plus);
    down = plus & zero;
    if (starts[ayah] === i) distances[ayah--] = score;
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

const alike = (letters: string) => [...letters].map(letter => SOUNDS_ALIKE[letter] ?? letter).join('');
const saysSurah = (letters: string) => prefixDistance(WORD_SURAH, alike(letters.slice(0, WORD_SURAH.length + 1)).replace('ل', 'ر')).cost <= 1;

function pastSurahName(letters: string): number {
  if (!saysSurah(letters)) return 0;
  const said = alike(letters);
  let best = { share: NAME_SHARE, until: 0 };
  for (const name of surahNameLetters()) {
    const { cost, until } = prefixDistance(alike(name), said);
    const share = cost / name.length;
    if (share < best.share || (share === best.share && until > best.until)) best = { share, until };
  }
  return best.until;
}

function pastLeads(text: string, leads: readonly (readonly string[])[], names = leads.length > 0) {
  const sounds = heardSounds(text);
  const all = sounds.map(({ letter }) => letter).join('');
  let after = 0;
  let led = false;
  let named = false;
  let cued = false;
  for (const lead of leads.map(soundLetters)) {
    const name = names ? pastSurahName(all.slice(after)) : 0;
    after += name;
    named ||= name > 0;
    const { cost, until } = prefixDistance(lead, all.slice(after));
    led = cost <= lead.length * LEAD_SHARE;
    if (led) after += until;
    cued ||= led || named;
  }
  return { sounds, after, led, named, cued, heard: all.slice(after) };
}

export function isSign(text: string, leads: readonly (readonly string[])[]): boolean {
  const { cued, heard } = pastLeads(text, leads);
  return cued && heard.length < FEW_LETTERS;
}

export function withoutLeads(text: string, leads: readonly (readonly string[])[]): string {
  const { sounds, after } = pastLeads(text, leads);
  return after < sounds.length ? text.slice(sounds[after].at) : '';
}

type Nearest = { ayah: number; cost: number };
function nearestAyah(book: SoundBook, heard: string): Nearest | null {
  if (heard.length < FEWEST_LETTERS) return null;
  const costs = [...startDistances(book, heard.slice(0, PATTERN))];
  const nearest = Math.min(...costs);
  const rivals = costs.flatMap((cost, ayah): Nearest[] => (cost <= nearest + 2 * CLEARER_BY ? [{ ayah, cost }] : []));
  if (heard.length > PATTERN && rivals.length <= RIVALS) {
    for (const rival of rivals) rival.cost = prefixDistance(heard, book.letters.slice(book.starts[rival.ayah], book.starts[rival.ayah] + heard.length + SLACK)).cost;
  }
  const best = rivals.reduce((least, one) => (one.cost < least.cost ? one : least));
  const clear = rivals.every(({ ayah, cost }) => ayah === best.ayah || cost - best.cost >= CLEARER_BY);
  return best.cost > (heard.length < FEW_LETTERS ? 0 : heard.length * MISHEARD_SHARE) || !clear ? null : best;
}

export function findPlace(book: SoundBook, text: string, leads: readonly (readonly string[])[]): Search {
  let start = pastLeads(text, leads);
  let best = nearestAyah(book, start.heard);
  if (start.named) {
    const plain = pastLeads(text, leads, false);
    const ayah = plain.heard.length < FEW_LETTERS ? null : nearestAyah(book, plain.heard);
    if (ayah && (!best || ayah.cost < best.cost)) [start, best] = [plain, ayah];
  }
  const { sounds, after, led, cued, heard } = start;
  const nowhere: Search = { found: null, letters: heard.length, cued };
  if (!best || (leads.length && heard.length < FEW_LETTERS && saysSurah(heard))) return nowhere;
  const opens = book.ayat[0].key === BASMALA;
  if (opens && best.ayah === 0 && heard.length < book.starts[1] + FEW_LETTERS) return nowhere;
  const afterBasmala = opens && led && best.ayah === 1;
  return { found: { key: book.ayat[afterBasmala ? 0 : best.ayah].key, from: afterBasmala ? 0 : sounds[after].at }, letters: heard.length, cued };
}
