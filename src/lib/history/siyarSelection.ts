import { createHash } from 'node:crypto';
import { cutsWord } from '../model/span';
import { loadStorePage } from './sourceStore';

export const siyarSource = 'siyar-alam-al-nubala-risalah';

const space = (s: string) => s.replace(/\s+/gu, ' ');

export function locateWords(body: string, excerpt: string, selection: string) {
  const words = space(selection.trim());
  if (!words) return;
  const candidates = [words];
  if (words.endsWith('.')) candidates.push(words.slice(0, -1) + '".');
  const text = space(body);
  for (const candidate of candidates) {
    if (!space(excerpt).includes(candidate)) continue;
    const offset = text.indexOf(candidate);
    if (offset < 0) continue;
    if (offset !== text.lastIndexOf(candidate)) throw Error('ambiguous Siyar selection');
    const positions = Array.from(body.matchAll(/\s+|\S/g), match => match.index);
    positions.push(body.length);
    const start = positions[offset];
    const end = positions[offset + words.length - Number(candidate !== words)];
    if (cutsWord(body, start, end)) continue;
    return { start, end, text: body.slice(start, end) };
  }
}

export type Selection = { volume: number; range: string; hash: string; start: number; end: number };

export function readSelection(part: Selection, id: string) {
  const [first, last = first] = part.range.split('-').map(Number);
  if (!/^[1-9]\d*(?:-[1-9]\d*)?$/.test(part.range) || !Number.isSafeInteger(part.volume) || part.volume < 1 ||
      !Number.isSafeInteger(first) || !Number.isSafeInteger(last) || last < first || last - first > 10) {
    throw Error('invalid Siyar pages');
  }
  const pages = [];
  for (let n = first; n <= last; n++) {
    const page = loadStorePage('.', siyarSource, part.volume, String(n));
    if (!page) throw Error('missing Siyar page ' + n);
    pages.push(page.body);
  }
  const body = pages.join('\n');
  const text = body.slice(part.start, part.end);
  const span = locateWords(body, text, text);
  if (createHash('sha256').update(body).digest('hex') !== part.hash || !span || span.start !== part.start || span.end !== part.end) {
    throw Error('changed Siyar evidence ' + id);
  }
  return { body, text };
}
