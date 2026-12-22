import type { WordBox } from './hooks/useWordViews';

export type LineBoxes = Readonly<Record<number, WordBox>>;
export type WordBoxes = ReturnType<typeof wordBoxes>;

const NONE: LineBoxes = {};

export function wordBoxes() {
  const lines = new Map<string, LineBoxes>();
  const listeners = new Set<() => void>();
  return {
    ofLine: (line: string): LineBoxes => lines.get(line) ?? NONE,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    place: (line: string, at: number, box: WordBox) => {
      const was = lines.get(line)?.[at];
      if (was && was.x === box.x && was.y === box.y && was.w === box.w && was.h === box.h) return;
      lines.set(line, { ...lines.get(line), [at]: box });
      listeners.forEach(listener => listener());
    },
  };
}
