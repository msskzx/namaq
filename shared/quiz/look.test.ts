import { describe, expect, it } from 'vitest';
import { CHOICE_KINDS } from './kinds';
import { seededRandom } from './feedQuiz';
import { ADHKAR } from '../adhkar';
import { plainText } from '../sahih';
import { PROPHET_NAMES, TARAJIM_KUNYA, TARAJIM_LAQAB } from './tarajim';
import { orderInJuz, orderSurahs } from '../quran/surahOrder';
import { kunyaName, type AppPerson } from '../tarajim';
import { bareName } from '../tarajimLine';
import { dataOf } from '../appData';
import peopleJson from '../data/tarajim/people.json';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { orders, type ChoiceQuestion } from './choiceKinds';

const ALL = { range: null, filters: {} };
const SAMPLE = 40;
const asked = CHOICE_KINDS.map(kind => ({ kind, questions: kind.questions(ALL, 'medium', seededRandom(7), SAMPLE) }));
const ayahWords = new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah.words]));
const ayahPages = new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah.page]));
const people = new Map((dataOf(peopleJson) as AppPerson[]).map(person => [person.slug, person]));
const looks = <V extends ChoiceQuestion['look']['view']>(view: V) =>
  asked.flatMap(({ questions }) => questions).flatMap(question => (question.look.view === view ? [{ question, look: question.look as Extract<ChoiceQuestion['look'], { view: V }> }] : []));
const NAME_KINDS = new Set([TARAJIM_KUNYA, TARAJIM_LAQAB, PROPHET_NAMES]);
const answers = (question: ChoiceQuestion) => question.correctAnswers ?? question.order ?? [question.correctAnswer];

describe('every question offers «تلميح», and it opens what the app already shows for that topic (owner, 2026-11-28/29)', () => {
  it('every registered kind is walked, so a new kind cannot slip past these rules', () => {
    for (const { kind, questions } of asked) expect(questions.length, kind.id).toBeGreaterThan(0);
  });

  it('only a question whose own view draws its hint (compare blanks, the ordering tray) leaves the look-up to it', () => {
    for (const { question } of looks('own')) expect(!!question.compare || orders(question), question.key).toBe(true);
  });

  it('a mushaf hint opens the page of the asked ayah, and marks the ayah only once answered', () => {
    const pages = looks('page');
    expect(pages.length).toBeGreaterThan(0);
    for (const { question, look } of pages) {
      expect(look.page, question.key).toBe(ayahPages.get(question.ayahKey!));
      expect(look.mark, question.key).toBe(question.ayahKey);
    }
  });

  it('a surah-order hint opens the order page on cards that hold every asked surah', () => {
    const orders = looks('order');
    expect(orders.length).toBeGreaterThan(0);
    const all = orderSurahs(key => ayahWords.get(key), String);
    for (const { question, look } of orders) {
      const listed = new Set(orderInJuz(all, look.juz).map(s => String(s.surah)));
      for (const surah of answers(question)) expect(listed.has(surah), `${question.key} ${surah}`).toBe(true);
    }
  });

  it('a person question opens that person\'s page, and a name question the page of whom the name belongs to', () => {
    const named = looks('person');
    expect(named.length).toBeGreaterThan(0);
    for (const { question, look } of named) {
      const person = people.get(look.slug)!;
      expect(person, question.key).toBeDefined();
      if (!NAME_KINDS.has(question.family)) continue;
      const shown = [...person.kunya.map(fact => kunyaName(fact.text)), ...person.laqab.map(fact => kunyaName(fact.text)), ...person.titles.flatMap(title => [title.name, kunyaName(title.text)])].map(bareName);
      for (const answer of answers(question)) expect(shown, question.key).toContain(bareName(answer));
    }
  });

  it('a dhikr hint opens the page of the dhikr whose text holds the right ending', () => {
    const hinted = looks('dhikr');
    expect(hinted.length).toBeGreaterThan(0);
    for (const { question, look } of hinted) {
      const item = ADHKAR.find(each => each.id === look.id)!;
      const ending = question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic;
      expect(plainText(item.content.kind === 'text' ? item.content.text : ''), question.key).toContain(plainText(ending));
    }
  });
});
