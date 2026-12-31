import { expect, it, vi } from 'vitest';
import { lazyScreen, warmScreens } from './lazyScreen';
import { noteActivity, noteTouch } from './touches';

vi.mock('./appData', () => ({ loadAppData: async () => {} }));
vi.mock('../components/WhenRead', () => ({ default: () => null }));

it('leaves a quiet interval after touches and momentum scrolling before loading another unused screen', async () => {
  vi.useFakeTimers();
  const load = vi.fn(() => ({ default: () => null }));
  lazyScreen(load);
  lazyScreen(load);
  const stop = warmScreens(500, 100);
  try {
    await vi.advanceTimersByTimeAsync(500);
    expect(load).toHaveBeenCalledTimes(1);
    noteTouch();
    await vi.advanceTimersByTimeAsync(400);
    noteActivity();
    await vi.advanceTimersByTimeAsync(499);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(load).toHaveBeenCalledTimes(2);
  } finally {
    stop();
    vi.useRealTimers();
  }
});
