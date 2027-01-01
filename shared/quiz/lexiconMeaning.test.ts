import { describe, expect, it } from 'vitest';
import { mukhtarDirectory } from '../lexicon/directory';
import { seededRandom } from './feedQuiz';
import { markless } from '../quran/normalize';
import { bareWord, meaningOf, sideOf, spelledIn } from './lexiconScan';
import { mukhtarFold } from '../lexicon/mukhtar';
import { isHeld } from './held';
import { LEXICON_MEANING, glossPairs, kin, lexiconMeaningQuiz, lexiconSameQuiz, sameGroups } from './lexiconMeaning';
import { lexiconNoSingularQuiz, noSingular, pluralsOfSingular } from './lexiconSingular';

const ALL = { range: null, filters: {} };
const seeds = [1, 2, 3, 4, 5];
const asked = (kind: typeof lexiconMeaningQuiz) => seeds.flatMap(seed => kind.questions(ALL, 'medium', seededRandom(seed)));
const meaning = asked(lexiconMeaningQuiz);
const same = asked(lexiconSameQuiz);
const single = asked(lexiconNoSingularQuiz);

describe('meaning questions from Mukhtar al-Sihah (owner, 2026-12-07)', () => {
  it("quotes one unbroken piece of al-Razi's entry that starts with the word as printed, and reads no genitive word («وَأَصْلُ (النُّضُوبِ) الْبُعْدُ») or verb («وَقَدِ (الْتَحَى) الْغُلَامُ») as a glossed word", () => {
    for (const pair of [...glossPairs(), ...noSingular(), ...pluralsOfSingular()]) {
      const text = mukhtarDirectory().entry(pair.at).raw;
      expect(text.includes(pair.quote), pair.quote).toBe(true);
      expect(pair.quote.startsWith(`(${pair.word})`), pair.quote).toBe(true);
    }
    for (const pair of glossPairs()) {
      expect(pair.quote.endsWith(pair.other), pair.quote).toBe(true);
      expect(/[ِ]ّ?$|ِّ$/u.test(pair.word), pair.quote).toBe(false);
      const text = mukhtarDirectory().entry(pair.at).raw;
      expect(/قد\s*$/u.test(markless(text.slice(0, text.indexOf(pair.quote))).bare), pair.quote).toBe(false);
      expect(spelledIn(mukhtarFold(mukhtarDirectory().entry(pair.at).heading), bareWord(pair.other)), pair.quote).toBe(false);
      expect(bareWord(pair.other), `${pair.quote}: «(الْخُرْجُ) الْمَعْرُوفُ» names the thing as well known, it is no meaning`).not.toBe('معروف');
    }
  });

  it('«من معانيها» says «من معاني», since al-Razi often glosses a common word with a second sense («(الْيَدُ) الْقُوَّةُ»), and offers no wrong meaning tied to the answer or the asked word («الرعب» against «الخوف»)', () => {
    expect(meaning.length).toBeGreaterThan(0);
    for (const question of meaning) {
      expect(question.promptArabic.startsWith('من معاني «'), question.key).toBe(true);
      const word = question.promptArabic.match(/«(.+)»/u)![1];
      const own = glossPairs().filter(pair => bareWord(pair.word) === bareWord(word)).map(pair => pair.other);
      const near = kin(word, ...own);
      expect(question.choices).toHaveLength(4);
      for (const choice of question.choices.filter(each => each.value !== question.correctAnswer)) {
        expect(near.has(sideOf(choice.value)), `${question.key} ${choice.value}`).toBe(false);
        expect(own.map(bareWord), `${question.key} ${choice.value}`).not.toContain(bareWord(choice.value));
      }
    }
  });

  it('offers no misprinted meaning («الْعِيرُ») and no meaning a reader found to fit the asked word as well («المزاح» for «الخزعبيل»)', () => {
    const offered = new Set(glossPairs().filter(pair => !isHeld(LEXICON_MEANING, `${LEXICON_MEANING}:${pair.at}:${bareWord(pair.word)}:${bareWord(pair.other)}`)).map(pair => pair.other));
    for (const question of meaning) for (const choice of question.choices.filter(each => each.value !== question.correctAnswer)) expect(offered.has(choice.value), `${question.key} ${choice.value}`).toBe(true);
    const fits = { 'خزعبيل:اباطيل': 'مزاح', 'خلق:تقدير': 'ابتداا', 'مشاكله:موافقه': 'تمثيل' };
    for (const [pair, also] of Object.entries(fits)) expect(meaning.find(question => question.key.endsWith(`:${pair}`))!.choices.map(choice => bareWord(choice.value)), pair).not.toContain(also);
  });

  it('«بمعنى واحد» marks right exactly the words al-Razi glosses with the asked meaning, as vowelled («الْخَلْقُ» is not «الْخُلُقُ»), and shows each choice its own line', () => {
    expect(same.length).toBeGreaterThan(0);
    for (const question of same) {
      const group = sameGroups().find(each => question.key.startsWith(`LEXICON_SAME:${each.meaning}:`))!;
      const right = new Set(group.pairs.map(pair => pair.word));
      expect(question.choices).toHaveLength(4);
      expect(question.correctAnswers!.length).toBeGreaterThanOrEqual(2);
      expect(question.promptArabic, `${question.key}: «(الْبَرْدُ) النَّوْمُ» is a second sense, so the prompt says «يأتي بمعنى», not «معناها»`).toContain('يأتي بمعنى «');
      for (const choice of question.choices) {
        expect(right.has(choice.value), `${question.key} ${choice.value}`).toBe(question.correctAnswers!.includes(choice.value));
        const glosses = glossPairs().filter(pair => bareWord(pair.word) === bareWord(choice.value)).map(meaningOf);
        expect(glosses.includes(group.meaning), `${question.key} ${choice.value}`).toBe(right.has(choice.value));
        expect(question.whereOf![choice.value], `${question.key} ${choice.value}`).toBeTruthy();
      }
    }
  });

  it('«لا واحد له من لفظه» marks right only words al-Razi says it of himself, never a «وقيل» view, and offers as wrong only plurals of a singular that spells the same root', () => {
    expect(single.length).toBeGreaterThan(0);
    for (const pair of noSingular()) {
      expect(/لا واحد (?:لها|له) من (?:لفظها|لفظه)$/u.test(markless(pair.quote).bare), pair.quote).toBe(true);
      expect(/قيل|التي/u.test(markless(pair.quote).bare), pair.quote).toBe(false);
    }
    for (const pair of pluralsOfSingular()) {
      const singular = markless(pair.said).bare.split(/\s+/u)[1];
      expect(spelledIn(mukhtarFold(mukhtarDirectory().entry(pair.at).heading), bareWord(singular)), pair.quote).toBe(true);
      expect(bareWord(singular), `${pair.quote}: «(الْوُلْدُ) جَمْعُ وَلَدٍ» is spelled as its singular, so it reads as one`).not.toBe(bareWord(pair.word));
    }
    const right = new Set(noSingular().map(pair => pair.word));
    for (const question of single) for (const choice of question.choices) expect(right.has(choice.value), `${question.key} ${choice.value}`).toBe(question.correctAnswers!.includes(choice.value));
  });

  it('asks each word or group once in a quiz and no more questions than it counts', () => {
    for (const kind of [lexiconMeaningQuiz, lexiconSameQuiz, lexiconNoSingularQuiz]) {
      const quiz = kind.questions(ALL, 'medium', seededRandom(7));
      expect(new Set(quiz.map(question => (kind === lexiconSameQuiz ? question.key.split(':').slice(0, 2).join(':') : question.key))).size, kind.id).toBe(quiz.length);
      expect(quiz.length, kind.id).toBe(kind.count(ALL));
    }
  });
});
