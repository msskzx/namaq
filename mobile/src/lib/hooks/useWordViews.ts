import { useState } from 'react';
import { wordAtPoint } from '@shared/quran/selection';

export type WordBox = { x: number; y: number; w: number; h: number };
export type WordPlace = { key: string; word: number };
type Measurable = { measure: (done: (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void) => void };

const idOf = ({ key, word }: WordPlace) => `${key}:${word}`;
const placeOf = (id: string): WordPlace => {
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
  const measureAll = (keep: (place: WordPlace) => boolean, each: (place: WordPlace, box: WordBox) => void, done?: () => void) => {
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
  const wordAt = (x: number, y: number) => new Promise<WordPlace | undefined>(resolve => {
    const places: WordPlace[] = [];
    const boxes: WordBox[] = [];
    measureAll(() => true, (place, box) => { places.push(place); boxes.push(box); }, () => {
      const at = wordAtPoint(boxes, x, y);
      resolve(at === null ? undefined : places[at]);
    });
  });
  return { hold, boxesOf, wordAt };
}
