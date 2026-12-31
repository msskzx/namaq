import { describe, expect, it, vi } from 'vitest';
import * as adhkar from '../adhkar';
import { ADHKAR } from '../adhkar';
import { SAHIH, sahihUrl } from '../adhkarCite';
import { adhkarCompleteQuiz, askedDhikr, completeDhikrQuestions, dhikrEnding, sharesWord } from './adhkar';
import { seededRandom } from './feedQuiz';
import { plainText } from '../sahih';

const bare = plainText;
const questions = completeDhikrQuestions(seededRandom(7));

describe('«أكمل الذكر»', () => {
  it('draws the same first question without preparing every set of choices', () => {
    const scope = { range: null, filters: {} };
    const opening = vi.spyOn(adhkar, 'dhikrOpening');
    try {
      expect(adhkarCompleteQuiz.count(scope)).toBe(questions.length);
      expect(opening).not.toHaveBeenCalled();
      expect(adhkarCompleteQuiz.questions(scope, 'medium', seededRandom(7), 1)).toEqual(questions.slice(0, 1));
      expect(opening).toHaveBeenCalledTimes(1);
    } finally {
      opening.mockRestore();
    }
  });

  it('reopens missed feed questions saved before the pool was introduced', () => {
    expect(completeDhikrQuestions(seededRandom(7), 3)[0].key).toBe('ADHKAR_COMPLETE:sick-ruqya');
    expect(completeDhikrQuestions(seededRandom(20261231000), 3)[0].key).toBe('ADHKAR_COMPLETE:death-loss');
  });

  it('asks the words its book prints: the shown start and the right ending make the whole dhikr', () => {
    for (const question of questions) {
      const item = askedDhikr(question.key)!;
      expect(item.content.kind).toBe('text');
      const right = question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic;
      const start = question.promptArabic.replace(/ …$/, '');
      expect(bare(`${start} ${right}`)).toBe(bare(item.content.kind === 'text' ? item.content.text : ''));
    }
  });

  it('never offers a wrong ending that is said anywhere in the asked dhikr, and each wrong one says whose it is', () => {
    for (const question of questions) {
      const item = askedDhikr(question.key)!;
      const text = item.content.kind === 'text' ? bare(item.content.text) : '';
      const wrong = question.choices.filter(choice => choice.value !== question.correctAnswer);
      for (const choice of wrong) {
        expect(text.includes(bare(choice.labelArabic))).toBe(false);
        expect(question.whereOf?.[choice.value]).toBeTruthy();
      }
      expect(new Set(question.choices.map(choice => bare(choice.labelArabic))).size).toBe(question.choices.length);
    }
  });

  it('never offers the ending of another dhikr that starts with the same shown words, since that ending is also right after them', () => {
    const shown = (question: { promptArabic: string }) => bare(question.promptArabic.replace(/ …$/u, ''));
    const all = Array.from({ length: 20 }, (_, seed) => completeDhikrQuestions(seededRandom(seed))).flat();
    for (const question of all) {
      for (const choice of question.choices.filter(each => each.value !== question.correctAnswer)) {
        const sharing = ADHKAR.filter(item => item.content.kind === 'text' && bare(item.content.text).startsWith(shown(question)) && bare(item.content.text).endsWith(bare(choice.labelArabic)));
        expect(sharing, `${question.key}: ${choice.labelArabic}`).toEqual([]);
      }
    }
  });

  it('cites the book the asked dhikr is read from and the scholar who grades it', () => {
    for (const question of questions) {
      const item = askedDhikr(question.key)!;
      const from = item.sahih ? { book: SAHIH[item.sahih.book].title.ar, url: sahihUrl(item.sahih) } : { book: 'الأذكار', url: item.citation.url };
      expect(question.sources.some(source => source.url === from.url && source.book === from.book)).toBe(true);
      for (const grade of item.grades) expect(question.sources.some(source => source.quote === grade.quote && source.by === grade.scholar)).toBe(true);
    }
  });

  it('asks every text dhikr long enough to hide an ending, and no Quran passage', () => {
    const asked = new Set(questions.map(question => askedDhikr(question.key)!.id));
    for (const item of ADHKAR) {
      const askable = item.content.kind === 'text' && item.instructionQuote !== item.content.text && dhikrEnding(item.content.text) !== null;
      expect(asked.has(item.id), item.id).toBe(askable);
    }
  });
});

describe('«أكمل الذكر» wrong endings', () => {
  it('share no content word with the right ending or with each other, so only one choice can be true and none is ruled out by its twin', () => {
    for (const question of questions) {
      const labels = question.choices.map(choice => choice.labelArabic);
      labels.forEach((label, i) => labels.slice(i + 1).forEach(other => expect(sharesWord(label, other), `${label} / ${other}`).toBe(false)));
    }
  });
  it('tells a near ending apart from the right one', () => {
    expect(sharesWord('وَالفَقْرِ وَعَذَابِ القَبْرِ', 'وَعَذَابٍ في القَبْرِ')).toBe(true);
    expect(sharesWord('وَالفَقْرِ وَعَذَابِ القَبْرِ', 'وأغْنِنا مِنَ الفَقْرِ')).toBe(true);
    expect(sharesWord('وبمحمد ﷺ نبيا', 'شر ما خلق')).toBe(false);
  });
});
