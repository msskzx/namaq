import { describe, expect, it } from 'vitest';
import { mukhtarDirectory } from '../lexicon/directory';
import { seededRandom } from './feedQuiz';
import { markless } from '../quran/normalize';
import { bareWord, sideOf, spelledIn } from './lexiconScan';
import { lexiconOppositeQuiz, lexiconThingQuiz, oppositePairs, thingPairs } from './lexiconPairs';
import { mukhtarFold } from '../lexicon/mukhtar';

const ALL = { range: null, filters: {} };
const seeds = [1, 2, 3, 4, 5];
const opposite = seeds.flatMap(seed => lexiconOppositeQuiz.questions(ALL, 'medium', seededRandom(seed)));
const thing = seeds.flatMap(seed => lexiconThingQuiz.questions(ALL, 'medium', seededRandom(seed)));

describe('language questions from Mukhtar al-Sihah (owner, 2026-12-07)', () => {
  it("quotes al-Razi's line as one unbroken piece of his entry, word and gloss as printed, never words joined across a gap, and never one half of «(الْأَيْمَنُ) وَ(الْمَيْمَنَةُ) ضِدُّ الْأَيْسَرِ وَالْمَيْسَرَةِ», whose words pair in order", () => {
    for (const pair of [...oppositePairs(), ...thingPairs()]) {
      const text = mukhtarDirectory().entry(pair.at).raw;
      expect(text.includes(pair.quote), pair.quote).toBe(true);
      expect(pair.quote.startsWith(`(${pair.word})`), pair.quote).toBe(true);
      expect(pair.quote.endsWith(pair.other) || pair.quote.endsWith(pair.said), pair.quote).toBe(true);
      const at = text.indexOf(pair.quote);
      const [before, after] = [markless(text.slice(0, at)).bare, markless(text.slice(at + pair.quote.length)).bare];
      expect(/\)\s+و$/u.test(before) && /^\s+وال/u.test(after), `${pair.quote}: one of «(X) و(Y) ضد A وB», paired in order`).toBe(false);
    }
    for (const question of [...opposite, ...thing]) {
      expect(question.sources[0].quote, question.key).toBeTruthy();
      expect(question.sources[0].quote!.includes(question.correctAnswer), question.key).toBe(true);
    }
  });

  it('«ما ضدّها؟» offers no wrong choice that also means the opposite: none on the answer\'s side or the asked word\'s, none the book sets against the asked word («الفرح» is never offered against «الحزن»)', () => {
    expect(opposite.length).toBeGreaterThan(0);
    for (const question of opposite) {
      const asked = question.promptArabic.match(/«(.+)»/u)![1];
      const sides = new Set([sideOf(asked), sideOf(question.correctAnswer)]);
      const against = new Set(oppositePairs().flatMap(pair => (sides.has(sideOf(pair.word)) ? [sideOf(pair.other)] : sides.has(sideOf(pair.other)) ? [sideOf(pair.word)] : [])));
      const wrong = question.choices.map(choice => choice.value).filter(value => value !== question.correctAnswer);
      expect(question.choices).toHaveLength(4);
      for (const value of wrong) {
        expect(sideOf(value), `${question.key} ${value}`).not.toBe(sideOf(question.correctAnswer));
        expect(sideOf(value), `${question.key} ${value}`).not.toBe(sideOf(asked));
        expect(against.has(sideOf(value)), `${question.key} ${value}`).toBe(false);
      }
      expect(new Set(question.choices.map(choice => sideOf(choice.value))).size, question.key).toBe(4);
    }
  });

  it('asks no «ضِدُّ» line whose answer lacks the genitive after «ضِدُّ» («(السُّوقَةُ) ضِدُّ الْمَلِكَ» in our copy), a copy slip to check against the print first', () => {
    for (const question of opposite) expect(/[\u0650][\u0651]?$|[\u0651][\u0650]$|[ىي][\u064B-\u0652]*$/u.test(question.correctAnswer), question.key).toBe(true);
  });

  it('«ما اسمه؟» never offers a second right answer (al-Razi calls both «العجل» and «الفرقد» «ولد البقرة»), nor asks a word whose root the gloss spells («المخرج: موضع الخروج»)', () => {
    expect(thing.length).toBeGreaterThan(0);
    for (const question of thing) {
      const said = question.promptArabic.match(/«(.+)»/u)![1];
      const named = thingPairs().filter(pair => pair.said.split(' ').slice(0, 2).map(bareWord).join(' ') === said.split(' ').slice(0, 2).map(bareWord).join(' ')).map(pair => pair.word);
      expect(question.choices.length).toBeGreaterThanOrEqual(3);
      for (const choice of question.choices.filter(each => each.value !== question.correctAnswer)) expect(named, `${question.key} ${choice.value}`).not.toContain(choice.value);
    }
    for (const question of thing) {
      const root = mukhtarFold(mukhtarDirectory().entry(Number(question.key.split(':')[1])).heading);
      for (const word of question.promptArabic.match(/«(.+)»/u)![1].split(' ')) expect(spelledIn(root, bareWord(word)), `${question.key} ${word}`).toBe(false);
    }
  });

  it('asks each pair once in a quiz and no more questions than it counts', () => {
    for (const kind of [lexiconOppositeQuiz, lexiconThingQuiz]) {
      const quiz = kind.questions(ALL, 'medium', seededRandom(7));
      expect(new Set(quiz.map(question => question.key)).size).toBe(quiz.length);
      expect(quiz.length).toBe(kind.count(ALL));
    }
  });
});
