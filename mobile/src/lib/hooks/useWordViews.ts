import { useState } from 'react';
import { heldLines, wordAtPoint, type HeldLines } from '@shared/quran/selection';

export type WordBox = { x: number; y: number; w: number; h: number };
export type WordAddress = { key: string; word: number };
type Measurable = { measure: (done: (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void) => void };

const MEASURE_WAIT_MS = 400;
const inside = (box: WordBox, x: number, y: number) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

const idOf = ({ key, word }: WordAddress) => `${key}:${word}`;
const placeOf = (id: string): WordAddress => {
  const at = id.lastIndexOf(':');
  return { key: id.slice(0, at), word: Number(id.slice(at + 1)) };
};

export function useWordViews() {
  const [found] = useState(wordViews);
  return found;
}

function wordViews() {
  const views = { current: new Map<string, Measurable>() };
  const hold = (key: string, word: number) => (view: Measurable | null) => {
    const id = idOf({ key, word });
    if (view) views.current.set(id, view);
    else views.current.delete(id);
  };
  const measureAll = (keep: (place: WordAddress) => boolean, each: (place: WordAddress, box: WordBox) => void, done?: () => void) => {
    const kept = [...views.current].filter(([id]) => keep(placeOf(id)));
    let left = kept.length;
    if (!left) done?.();
    for (const [id, view] of kept) {
      view.measure((_x, _y, w, h, x, y) => {
        each(placeOf(id), { x, y, w, h });
        left -= 1;
        if (!left) done?.();
      });
    }
  };
  const boxesOf = (key: string, into: (WordBox | null)[]) => measureAll(place => place.key === key, (place, box) => { into[place.word] = box; });
  const wordAt = (x: number, y: number, keys: readonly string[]) => new Promise<WordAddress | undefined>(resolve => {
    const places: WordAddress[] = [];
    const boxes: WordBox[] = [];
    const late = setTimeout(() => resolve(undefined), MEASURE_WAIT_MS);
    measureAll(place => keys.includes(place.key), (place, box) => { places.push(place); boxes.push(box); }, () => {
      clearTimeout(late);
      const at = wordAtPoint(boxes, x, y);
      resolve(at === null || !inside(boxes[at], x, y) ? undefined : places[at]);
    });
  });
  const linesOf = (key: string, from: number, to: number) => new Promise<HeldLines | undefined>(resolve => {
    const boxes: (WordBox | null)[] = [];
    const late = setTimeout(() => resolve(heldLines(boxes, from, to)), MEASURE_WAIT_MS);
    measureAll(place => place.key === key && place.word >= from && place.word <= to, (place, box) => { boxes[place.word] = box; }, () => {
      clearTimeout(late);
      resolve(heldLines(boxes, from, to));
    });
  });
  return { hold, boxesOf, wordAt, linesOf };
}
