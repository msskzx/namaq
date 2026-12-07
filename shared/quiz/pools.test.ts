import { describe, expect, it } from 'vitest';
import poolsJson from './pools.json';
import { quizPools } from './pools';

describe('quiz pools', () => {
  it('are what the app reads from pools.json (rebuild with npm run model:quiz-pools)', () => {
    expect(poolsJson).toEqual(quizPools());
  });
});
