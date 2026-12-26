import { beforeEach, expect, test, vi } from 'vitest';
import { playClips } from './playClips';

type Status = { didJustFinish: boolean };
const made: { source: number; playing: boolean; removed: boolean; tell: (status: Status) => void }[] = [];
vi.mock('expo-audio', () => ({
  createAudioPlayer: (source: number) => {
    const one = { source, playing: false, removed: false, tell: (_: Status) => {} };
    made.push(one);
    return { addListener: (_: string, tell: (status: Status) => void) => { one.tell = tell; }, play: () => { one.playing = true; }, remove: () => { one.removed = true; } };
  },
}));

beforeEach(() => { made.length = 0; });

test('the clips of one phrase play one after another, and the game goes on once, after the last', () => {
  const done = vi.fn();
  playClips([11, 12], done);
  made[0].tell({ didJustFinish: false });
  expect(made).toHaveLength(1);
  made[0].tell({ didJustFinish: true });
  made[0].tell({ didJustFinish: true });
  expect(made.map(one => one.source)).toEqual([11, 12]);
  expect(made[0].removed).toBe(true);
  expect(done).not.toHaveBeenCalled();
  made[1].tell({ didJustFinish: true });
  expect(done).toHaveBeenCalledTimes(1);
  expect(made[1].removed).toBe(true);
});

test('a phrase that is stopped says nothing more and never moves the game on', () => {
  const done = vi.fn();
  const stop = playClips([11, 12], done);
  stop();
  made[0].tell({ didJustFinish: true });
  expect(made).toHaveLength(1);
  expect(made[0].removed).toBe(true);
  expect(done).not.toHaveBeenCalled();
});
