import { expect, it, vi } from 'vitest';
import { lazyScreen, warmScreens } from './lazyScreen';
import { noteTouch } from './touches';

vi.mock('./appData', () => ({ loadAppData: async () => {} }));
vi.mock('../components/WhenRead', () => ({ default: () => null }));

it('leaves a quiet interval after each touch before loading another unused screen', async () => {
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
    noteTouch();
    await vi.advanceTimersByTimeAsync(400);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.runAllTimersAsync();
    expect(load).toHaveBeenCalledTimes(2);
  } finally {
    stop();
    vi.useRealTimers();
  }
});
