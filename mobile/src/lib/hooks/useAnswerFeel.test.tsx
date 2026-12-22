import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';

const felt = vi.hoisted(() => [] as boolean[]);
const heard = vi.hoisted(() => [] as boolean[]);
vi.mock('../haptics', () => ({ feelAnswer: (right: boolean) => { felt.push(right); } }));
vi.mock('../quizSounds', () => ({ hearAnswer: (right: boolean) => { heard.push(right); } }));

const { useAnswerFeel } = await import('./useAnswerFeel');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe({ answered, right }: { answered: boolean; right: boolean }) {
  useAnswerFeel(answered, right);
  return null;
}

describe('useAnswerFeel (UX audit M1, owner 2026-12-13)', () => {
  it('feels and hears the answer once, when it is given, and not when an answered question is opened again for review', () => {
    const root = createRoot(document.createElement('div'));
    act(() => root.render(<Probe answered={false} right={false} />));
    act(() => root.render(<Probe answered right={false} />));
    act(() => root.render(<Probe answered right={false} />));
    expect(felt).toEqual([false]);
    const review = createRoot(document.createElement('div'));
    act(() => review.render(<Probe answered right />));
    expect(felt).toEqual([false]);
    expect(heard).toEqual([false]);
    act(() => { root.unmount(); review.unmount(); });
  });
});
