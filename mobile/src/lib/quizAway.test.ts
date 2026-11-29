import { describe, expect, it } from 'vitest';
import { DEFAULT_SOLO, startSolo, submit } from './quiz';
import { quizToReturn } from './quizAway';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('the way back to a quiz left open', () => {
  const run = startSolo(DEFAULT_SOLO, seeded(7));

  it('leads back to an unfinished quiz from every page but the quiz pages, and not to a finished one', () => {
    expect(run.questions.length).toBeGreaterThan(0);
    expect(quizToReturn('(tabs)', run, null)).toBe('/quiz/play');
    expect(quizToReturn('ayah', run, null)).toBe('/quiz/play');
    expect(quizToReturn('quiz/play', run, null)).toBeNull();
    expect(quizToReturn('quiz/solo', run, null)).toBeNull();
    expect(quizToReturn('(tabs)', submit(run), null)).toBeNull();
    expect(quizToReturn('(tabs)', null, null)).toBeNull();
  });

  it('leads back to the group room first, since its clock runs while the player is away, from every page but the room', () => {
    expect(quizToReturn('(tabs)', run, '123456')).toBe('/quiz/party/123456');
    expect(quizToReturn('quiz/party/index', null, '123456')).toBe('/quiz/party/123456');
    expect(quizToReturn('quiz/party/[code]', run, '123456')).toBeNull();
  });
});
