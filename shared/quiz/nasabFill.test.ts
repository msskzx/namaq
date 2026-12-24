import { describe, expect, it } from 'vitest';
import { allPeople } from '../peopleDirectory';
const peopleJson = allPeople();
import type { AppPerson } from '../tarajim';
import { afterBin, bareName, boxName, lineOf, lineWords, sameName } from '../tarajimLine';
import { BOX_ASKED } from './choiceKinds';
import { seededRandom } from './feedQuiz';
import { nasabFillQuestions } from './nasabFill';

const people = peopleJson as AppPerson[];
const questions = nasabFillQuestions(people, seededRandom(7));
const personOf = (key: string) => people.find(p => p.slug === key.split(':')[1])!;
const bare = (name: string) => bareName(boxName(name));
const shape = (name: string) => `${/^(?:أبو|ذو|عبد|امرؤ) /u.exec(name)?.[0] ?? ''}${name.split(' ').length}`;

describe('«أكمل النسب»', () => {
  it('asks the name the nasab prints at the box, in the nominative', () => {
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      const k = Number(question.key.split(':')[2]);
      const line = lineOf(personOf(question.key), people);
      expect(question.boxes!.filter(box => box === BOX_ASKED)).toHaveLength(1);
      expect(question.boxes![k]).toBe(BOX_ASKED);
      expect(question.correctAnswer).toBe(boxName(line[k].name));
    }
    const father = questions.find(q => q.key === 'TARAJIM_NASAB_FILL:abu-bakr-as-siddiq:1');
    expect(father?.correctAnswer).toMatch(/^أبو قحافة/u);
  });

  it('names the person in his own box without his fathers: they are the boxes after it', () => {
    for (const question of questions) {
      expect(question.boxes![0], question.key).not.toMatch(/\s(?:بن|بنت)\s/u);
    }
    const hafsah = questions.find(q => q.key.startsWith('TARAJIM_NASAB_FILL:hafsah-bint-umar:'));
    if (hafsah) expect(hafsah.boxes![0]).toBe('حفصة');
  });

  it('shows every father but the asked one, and its line reads them in order with the answer put back (owner, 2026-12-04)', () => {
    for (const question of questions) {
      const boxes = question.boxes!;
      expect(boxes.filter(box => box === BOX_ASKED), question.key).toHaveLength(1);
      const { before, after } = question.nasabLine!;
      const whole = [before, afterBin(question.correctAnswer), after].join(' ').trim();
      const said = boxes.map(box => (box === BOX_ASKED ? question.correctAnswer : box)).map((name, i) => (i === 0 ? name : afterBin(name)));
      expect(whole.split(/\s+(?:بن|بنت)\s+/u), question.key).toEqual(said);
    }
    const daughter = questions.find(q => personOf(q.key).sex === 'FEMALE');
    expect(daughter?.nasabLine?.before.split(' ').slice(0, 3).join(' ')).toMatch(/ بنت/u);
  });

  it('lights the line name by name: every word drawn once in order, and each link is one whole name (owner, 2026-12-22)', () => {
    for (const question of questions) {
      const { before, blank, after } = lineWords(question.nasabLine!);
      const words = [...before, ...after];
      expect(words.map(each => each.word).join(' '), question.key).toBe([question.nasabLine!.before, question.nasabLine!.after].join(' ').trim());
      const names = question.boxes!.map((_, link) => words.filter(each => each.link === link));
      expect(blank, question.key).toBe(question.boxes!.indexOf(BOX_ASKED));
      expect(names.map(name => name.map(each => each.word).join(' ') || BOX_ASKED), question.key)
        .toEqual(question.boxes!.map((box, i) => (box === BOX_ASKED || i === 0 ? box : afterBin(box))));
      for (const name of names.filter(each => each.length)) expect(name.map(each => [each.nth, each.of]), question.key).toEqual(name.map((_, i) => [i, name.length]));
    }
  });

  it('never gives the answer away: not in the person\'s name, its nisba or another box, nor told by the choices\' look', () => {
    for (const question of questions) {
      const answer = bare(question.correctAnswer);
      const shown = ` ${bare(personOf(question.key).name)} `;
      expect(shown.includes(` ${answer} `), question.key).toBe(false);
      expect(shown.includes(` ال${answer.replace(/^ال/u, '').replace(/[هي]$/u, '')}ي `), question.key).toBe(false);
      expect(question.boxes!.some(box => sameName(bare(box), answer)), question.key).toBe(false);
      for (const choice of question.choices) expect(shape(choice.labelArabic), question.key).toBe(shape(question.correctAnswer));
    }
    expect(questions.filter(q => /الأموي/u.test(personOf(q.key).name) && q.correctAnswer === 'أمية')).toEqual([]);
  });

  it('asks no father the entries disagree on', () => {
    const khalid = lineOf(personOf('x:khalid-ibn-al-walid'), people).map(n => bare(n.name));
    const at = khalid.indexOf(bare('كعب'));
    expect(at).toBeGreaterThan(0);
    expect(questions.some(q => q.key === `TARAJIM_NASAB_FILL:khalid-ibn-al-walid:${at}`)).toBe(false);
  });

  it('never asks a father only another book gives, and cites that book where he is shown (owner, 2026-12-24)', () => {
    const shown = questions.filter(q => lineOf(personOf(q.key), people).slice(0, q.boxes!.length).some(name => name.added));
    expect(shown.length).toBeGreaterThan(0);
    for (const question of shown) {
      expect(lineOf(personOf(question.key), people)[Number(question.key.split(':')[2])].added, question.key).toBeUndefined();
      expect(question.sources.map(source => source.book), question.key).toContain('الطبقات الكبرى');
    }
  });

  it('offers four different fathers, none of them in the person\'s own line nor the Prophet\'s ﷺ name', () => {
    for (const question of questions) {
      const line = lineOf(personOf(question.key), people).map(n => bare(n.name));
      const wrong = question.choices.filter(choice => choice.value !== question.correctAnswer).map(choice => bare(choice.labelArabic));
      expect(new Set(question.choices.map(choice => bare(choice.value))).size).toBe(question.choices.length);
      expect(wrong).toHaveLength(question.choices.length - 1);
      for (const name of wrong) {
        expect(line.some(own => sameName(own, name)), `${question.key}: ${name}`).toBe(false);
        expect(['محمد', 'احمد']).not.toContain(name);
      }
    }
  });
});
