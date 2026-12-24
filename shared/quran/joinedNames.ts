const FIRST_PART = /^(عبد|[اأإٱ](?:بو|بي|با|بن|م)|بنت|بني|بنو|ذو|ذي)(?!(?:ها|هم|هما|هن|كم|نا)$)(?=..)/;
const LINK = /^(?!البن)(..+?)([اأإٱ]بن|بنت|بن)(?=..|$)/;
const ARTICLE = /^(..+?)(?=[اٱ]ل..)/;
const JOINED_LETTERS = ['', 'و', 'ف', 'ب', 'ل', 'ك'];

const WRITTEN_ALSO = [['ابو', 'ابي', 'ابا'], ['ذو', 'ذي', 'ذا'], ['ابن', 'بن']];

export const nameForms = (word: string) => WRITTEN_ALSO.find(forms => forms.includes(word)) ?? [word];

const COMPOUND = new Set([...WRITTEN_ALSO.flat(), 'عبد', 'عبيد', 'ام', 'بنت', 'بني', 'بنو']);

export const beginsCompound = (word: string) => COMPOUND.has(word);

// see docs/adr/0041-one-search-finds-whole-words.md
export function declinedNames(typed: string): string[] {
  const words = typed.split(' ');
  const [head, ...rest] = words;
  if (!rest.length) return [];
  const afterHead = (son: string) => rest.map((word, at) => (at === rest.length - 1 ? word : nameForms(word).includes('بن') ? son : nameForms(word)[1] ?? word));
  const ways = nameForms(head).flatMap(form => [rest, afterHead('بن'), afterHead('ابن')].map(tail => [form, ...tail].join(' ')));
  return [...new Set(ways)].filter(way => way !== typed);
}

function partsOf(word: string): string[] {
  const found = word.match(FIRST_PART) ?? word.match(LINK) ?? word.match(ARTICLE);
  if (!found) return [word];
  const rest = word.slice(found[0].length);
  return [...found.slice(1), ...(rest ? partsOf(rest) : [])];
}

export function namesApart(typed: string): string | null {
  const words = typed.split(/\s+/).filter(Boolean);
  const parts = words.flatMap(partsOf);
  return parts.length > words.length ? parts.join(' ') : null;
}

export function waysWritten(typed: string): string[] {
  const apart = namesApart(typed);
  return apart ? [typed, ...JOINED_LETTERS.map(letter => ` ${letter}${apart}`)] : [typed];
}

export function holdsTyped(hay: string, typed: string): boolean {
  if (hay.includes(typed)) return true;
  const [, ...apart] = waysWritten(typed);
  return apart.length > 0 && apart.some(way => ` ${hay}`.includes(way));
}

export function typedOrApart<T>(typed: string, find: (typed: string) => T[]): T[] {
  const found = find(typed);
  if (found.length) return found;
  const apart = namesApart(typed);
  return apart ? find(apart) : found;
}
