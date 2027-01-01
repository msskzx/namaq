import { afterEach, describe, expect, it, vi } from 'vitest';
import { INTERESTS } from '@shared/interests';
import { FEED_QUIZ_KINDS } from '@shared/quiz/feedQuiz';
import { REVIEWED_KINDS } from '@shared/quiz/reviewedKinds';
import profiles from '../../eas.json';
import { forPhone, nowQuiz } from './later';
import { DEFAULT_SOLO, foundQuestion, startSolo, type SoloSettings } from './quiz';
import { isRun } from './soloStore';

function shown(setting: string | undefined) {
  vi.stubEnv('EXPO_PUBLIC_ALL_QUESTIONS', setting);
  return { kinds: FEED_QUIZ_KINDS.filter(nowQuiz), home: INTERESTS.map(forPhone).flatMap(interest => interest.quizzes),
    saved: new Set(startSolo({ ...DEFAULT_SOLO, kinds: ['BALAGHA', 'SURAH'] }).questions.map(question => question.family)) };
}

afterEach(() => vi.unstubAllEnvs());

describe('the public release asks only reviewed kinds', () => {
  it.each([profiles.build.public.env.EXPO_PUBLIC_ALL_QUESTIONS, undefined, ''])('with the setting %s', setting => {
    const { kinds, home, saved } = shown(setting);
    expect([...kinds].sort()).toEqual([...REVIEWED_KINDS].sort());
    expect([...home].sort()).toEqual([...REVIEWED_KINDS].sort());
    expect(saved).toEqual(new Set(['SURAH']));
  });

  it('opens no unread question from a link, and drops an unfinished quiz that holds one', () => {
    vi.stubEnv('EXPO_PUBLIC_ALL_QUESTIONS', '1');
    const stored = (kinds: SoloSettings['kinds']): unknown => JSON.parse(JSON.stringify(startSolo({ ...DEFAULT_SOLO, kinds, length: 2 })));
    const [unread, trees, surahs] = [stored(['BALAGHA']), stored(['BRANCHES']), stored(['SURAH'])];
    expect([unread, trees, surahs].map(isRun)).toEqual([true, true, true]);
    expect(foundQuestion('BALAGHA', 0)).toBeDefined();
    vi.stubEnv('EXPO_PUBLIC_ALL_QUESTIONS', '0');
    expect([unread, trees, surahs].map(isRun)).toEqual([false, true, true]);
    expect(foundQuestion('BALAGHA', 0)).toBeUndefined();
    expect(foundQuestion('SURAH', 0)).toBeDefined();
  });

  it('testers see the unreviewed kinds too', () => {
    const { home, saved } = shown(profiles.build.production.env.EXPO_PUBLIC_ALL_QUESTIONS);
    expect(home).toContain('BALAGHA');
    expect(saved).toEqual(new Set(['BALAGHA', 'SURAH']));
  });

  it('never share an update channel with the testers', () => {
    expect(profiles.build.public.channel).not.toBe(profiles.build.production.channel);
  });
});
