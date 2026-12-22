import { beforeEach, describe, expect, it, vi } from 'vitest';

const heard = vi.hoisted(() => ({ played: [] as number[], on: true, os: 'ios', reciting: false, modes: 0 }));
vi.mock('react-native', () => ({ Platform: { get OS() { return heard.os; } } }));
vi.mock('./settings', () => ({ quizSounds: { get: () => heard.on } }));
vi.mock('./listen', () => ({ reciting: () => heard.reciting, setAmbientAudioMode: () => { heard.modes += 1; } }));
vi.mock('./quizSoundFiles', () => ({ QUIZ_SOUND_FILES: { right: 1, wrong: 2, hurry: 3 } }));
vi.mock('expo-audio', () => ({
  createAudioPlayer: (source: number) => ({ volume: 0, loop: false, seekTo: () => Promise.resolve(), play: () => { heard.played.push(source); } }),
}));

const { hearAnswer, hurryPlayer } = await import('./quizSounds');
const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('quiz sounds', () => {
  beforeEach(() => { heard.played = []; heard.on = true; heard.os = 'ios'; heard.reciting = false; heard.modes = 0; });

  it('plays a different sound for a right answer and a wrong one', async () => {
    hearAnswer(true);
    hearAnswer(false);
    await flush();
    expect(heard.played).toHaveLength(2);
    expect(heard.played[0]).not.toBe(heard.played[1]);
  });

  it('stays silent when the reader turned quiz sounds off in settings', async () => {
    heard.on = false;
    hearAnswer(true);
    await flush();
    expect(heard.played).toEqual([]);
    expect(hurryPlayer()).toBeNull();
  });

  it('stays silent on the web build', async () => {
    heard.os = 'web';
    hearAnswer(false);
    await flush();
    expect(heard.played).toEqual([]);
  });

  it('leaves a playing recitation alone: no sound and no change of audio mode', async () => {
    heard.reciting = true;
    hearAnswer(true);
    await flush();
    expect(heard.played).toEqual([]);
    expect(heard.modes).toBe(0);
    expect(hurryPlayer()).toBeNull();
  });

  it('loops the hurry sound', () => {
    expect(hurryPlayer()?.loop).toBe(true);
  });
});
