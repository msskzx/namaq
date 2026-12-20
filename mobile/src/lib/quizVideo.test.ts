import { describe, expect, it } from 'vitest';
import type { ChoiceQuestion } from '@shared/quiz/choiceKinds';
import { PICKS } from '@shared/quiz/choiceKinds';
import { filmable, QUIZ_TIMELINE, quizLayout, quizVideoPage, SAFE } from './quizVideo';

const shot = (width: number, height: number) => ({ uri: 'data:image/png;base64,AAAA', width, height });

describe('the quiz video keeps clear of the platforms\' buttons and captions (owner, 2026-12-16)', () => {
  it('puts the mark, the question, its thinking line and the answer inside the safe band, whatever the card\'s shape', () => {
    for (const [question, answer] of [[shot(1080, 600), shot(1080, 1500)], [shot(1080, 4000), shot(1080, 900)], [shot(1080, 200), shot(1080, 220)]]) {
      const place = quizLayout(question, answer);
      const width = question.width * place.scale;
      const tallest = Math.max(question.height, answer.height) * place.scale;
      expect(place.x).toBeGreaterThanOrEqual(SAFE.left - 0.5);
      expect(place.x + width).toBeLessThanOrEqual(SAFE.right + 0.5);
      expect(place.brandY).toBeGreaterThanOrEqual(SAFE.top - 0.5);
      expect(place.shotY + question.height * place.scale).toBeLessThanOrEqual(place.lineY);
      expect(place.shotY + tallest).toBeLessThanOrEqual(SAFE.bottom + 0.5);
      expect(place.lineY).toBeLessThan(SAFE.bottom);
    }
  });

  it('shows the question, then the answer, then the closing frame, in that order', () => {
    const t = QUIZ_TIMELINE;
    expect(t.fadeIn).toBeLessThanOrEqual(t.think);
    expect(t.think).toBeLessThan(t.thinkEnd);
    expect(t.thinkEnd).toBeLessThanOrEqual(t.reveal);
    expect(t.revealEnd).toBeLessThan(t.outro);
    expect(t.outroEnd).toBeLessThan(t.end);
  });
});

describe('which questions become a video', () => {
  const base = { key: 'k', family: 'f', promptArabic: 'في أي سورة؟', choices: [{ value: 'a', labelArabic: 'أ' }, { value: 'b', labelArabic: 'ب' }], correctAnswer: 'a', look: { view: 'none' }, sources: [], evidence: { claimKeys: [] } } as unknown as ChoiceQuestion;

  it('takes a question with one right choice among its choices', () => {
    expect(filmable(base)).toBe(true);
  });

  it('leaves out questions whose answer is not one tap: ordering, several ticks, reciting', () => {
    expect(filmable({ ...base, order: ['a', 'b'] })).toBe(false);
    expect(filmable({ ...base, correctAnswers: ['a', 'b'], correctAnswer: ['a', 'b'].join(PICKS) })).toBe(false);
    expect(filmable({ ...base, reveal: ['a'] })).toBe(false);
    expect(filmable({ ...base, page: { recite: true } })).toBe(false);
    expect(filmable({ ...base, page: { shows: 3 } })).toBe(true);
  });
});

describe('the recorder page', () => {
  it('keeps the pictures\' data inside its script, so no text in them can end the script early', () => {
    const html = quizVideoPage({ question: { ...shot(10, 10), uri: 'data:x</script><b>' }, answer: shot(10, 10), look: { paper: '#000', ink: '#fff', muted: '#ccc', rule: '#888', ui: 'serif', logo: '' } })('');
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });
});
