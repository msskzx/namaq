const FIRST_PART = /^(عبد|[اأإٱ](?:بو|بي|با|بن|م)|بنت|بني|بنو|ذو|ذي)(?!(?:ها|هم|هما|هن|كم|نا)$)(?=..)/;
const LINK = /^(?!البن)(..+?)([اأإٱ]بن|بنت|بن)(?=..|$)/;
const ARTICLE = /^(..+?)(?=[اٱ]ل..)/;
const JOINED_LETTERS = ['', 'و', 'ف', 'ب', 'ل', 'ك'];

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
