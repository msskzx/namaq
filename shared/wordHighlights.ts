import { keyStore } from './storage';
import { reportError } from './errors';

export type WordHighlights = ReadonlySet<string>;

const NONE: WordHighlights = new Set();
const WORD_KEY = /^[1-9]\d*:[1-9]\d*:(?:0|[1-9]\d*)$/;

function parse(raw: string | null): WordHighlights {
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      const keys = parsed.filter((key): key is string => typeof key === 'string' && WORD_KEY.test(key));
      if (keys.length) return new Set(keys);
    }
  } catch (error) { reportError('word highlights: read', error); }
  return NONE;
}

const store = keyStore('word-highlights', parse);

export const readWordHighlights = store.read;
export const subscribeWordHighlights = store.subscribe;
export const serverWordHighlights = () => NONE;

export const isHighlighted = (keys: readonly string[], lit: WordHighlights) => keys.length > 0 && keys.every(key => lit.has(key));

export function toggleWordHighlights(keys: readonly string[]) {
  const lit = readWordHighlights();
  const clear = isHighlighted(keys, lit);
  const next = new Set(lit);
  for (const key of keys) {
    if (clear) next.delete(key);
    else next.add(key);
  }
  store.write(JSON.stringify([...next]));
  return !clear;
}
