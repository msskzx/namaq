import { keyStore } from './storage';
import { reportError } from './errors';

export type AyahMark = { forgot: number; at: number };
export type AyahMarks = Record<string, AyahMark>;

const NONE: AyahMarks = {};

function parse(raw: string | null): AyahMarks {
  const marks: AyahMarks = {};
  try {
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(parsed)) {
        const mark = value as Partial<AyahMark> | null;
        if (/^[1-9]\d*:[1-9]\d*(?::(?:0|[1-9]\d*))?$/.test(key) && mark && Number(mark.forgot) > 0) {
          marks[key] = { forgot: Number(mark.forgot), at: Number(mark.at) || 0 };
        }
      }
    }
  } catch (error) { reportError('ayah marks: read', error); }
  return Object.keys(marks).length ? marks : NONE;
}

const store = keyStore('ayah-forgot', parse);

export const readAyahMarks = store.read;
const write = (marks: AyahMarks) => store.write(JSON.stringify(marks));

export const markAyah = (key: string) => key.split(':').slice(0, 2).join(':');
export const markWord = (key: string) => key.split(':').length === 3 ? Number(key.split(':')[2]) : undefined;
export const wordMarkKey = (ayah: string, word: number) => `${ayah}:${word}`;
export const forgotWord = (due: Readonly<Record<string, unknown>>, ayah: string, word?: number) => !!due[ayah] || (word !== undefined && !!due[wordMarkKey(ayah, word)]);

export function rememberAyah(key: string) {
  const marks = { ...readAyahMarks() };
  delete marks[key];
  write(marks);
}

export function markForgotten(key: string, now = Date.now()) {
  const marks = readAyahMarks();
  write({ ...marks, [key]: { forgot: (marks[key]?.forgot ?? 0) + 1, at: now } });
}

export function restoreMark(key: string, mark: AyahMark | undefined) {
  const marks = { ...readAyahMarks() };
  if (mark) marks[key] = mark;
  else delete marks[key];
  write(marks);
}

export function toggleForgotten(keys: string | string[], now = Date.now()) {
  const list = typeof keys === 'string' ? [keys] : keys;
  const due = readAyahMarks();
  const remembered = list.every(key => due[key]);
  if (remembered) list.forEach(rememberAyah);
  else list.filter(key => !due[key]).forEach(key => markForgotten(key, now));
  return !remembered;
}

export const mostForgotten = (marks: AyahMarks) =>
  Object.keys(marks).sort((a, b) => marks[b].forgot - marks[a].forgot || marks[b].at - marks[a].at);

export const subscribeAyahMarks = store.subscribe;
export const serverAyahMarks = () => NONE;

export const ayahBookmarkId = (key: string) => `ayah:${key}`;
export const ayahHref = (key: string) => `/quran/read/ayah/${markAyah(key).replace(':', '/')}`;
