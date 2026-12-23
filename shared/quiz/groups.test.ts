import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allPeople } from '../peopleDirectory';
import { TITLE_COUNTS } from '../peopleCards';
import { bareName } from '../tarajimLine';
import type { AppPerson } from '../tarajim';
import { seededRandom } from './feedQuiz';
import { allGroupQuestions, ASKED_GROUPS, CALIPHS, CALIPHS_ORDER, caliphsQuestion, GROUP_CHOICES, groupMembers, groupOthers, TENTH_IN_SOME } from './groups';

const people = allPeople();
const bySlug = new Map(people.map(person => [person.slug, person]));
const questions = allGroupQuestions(people, seededRandom(4));
const picking = questions.filter(question => question.correctAnswers);

describe('«مجموعات الصحابة»: who belongs to a group (owner, 2026-12-23)', () => {
  it('asks every group, each with some names right and some wrong', () => {
    for (const { title } of ASKED_GROUPS) {
      const asked = picking.filter(question => question.look.view === 'group' && question.look.title === title);
      expect(asked.length, title).toBeGreaterThan(0);
      for (const question of asked) {
        expect(question.choices, question.key).toHaveLength(GROUP_CHOICES);
        expect(new Set(question.choices.map(choice => bareName(choice.labelArabic))).size, question.key).toBe(GROUP_CHOICES);
        expect(question.correctAnswers!.length, question.key).toBeGreaterThan(1);
        expect(question.correctAnswers!.length, question.key).toBeLessThan(GROUP_CHOICES);
        expect(question.sources.length, question.key).toBeGreaterThan(0);
      }
    }
  });

  it('marks right exactly the people whom a book puts in the group, and offers only men beside men and women beside women', () => {
    for (const question of picking) {
      const { title } = question.look as { title: string };
      for (const { value } of question.choices) {
        expect(bySlug.get(value)!.titles.some(each => each.title === title), `${question.key} ${value}`).toBe(question.correctAnswers!.includes(value));
      }
      expect(new Set(question.choices.map(({ value }) => bySlug.get(value)!.sex)).size, question.key).toBe(1);
    }
  });

  it('asks about a group only while the app holds all of it, so no member is offered as wrong', () => {
    for (const group of ASKED_GROUPS) {
      expect(groupMembers(group.title, people)).toHaveLength(TITLE_COUNTS[group.title]);
      const [missing] = groupMembers(group.title, people);
      const short: AppPerson[] = people.map(person => (person === missing ? { ...person, titles: [] } : person));
      expect(groupMembers(group.title, short), group.title).toEqual([]);
      expect(allGroupQuestions(short, seededRandom(4)).some(question => question.look.view === 'group' && question.look.title === group.title), group.title).toBe(false);
    }
  });

  it('never offers as none of the Ten Ibn Mas\'ud, whom one report of Sa\'id ibn Zayd counts as the tenth', () => {
    const [ten] = ASKED_GROUPS;
    expect(bySlug.has(TENTH_IN_SOME.slug)).toBe(true);
    expect(groupOthers(ten, people).map(person => person.slug)).not.toContain(TENTH_IN_SOME.slug);
  });

  it('never offers as no Mother of the Believers a woman whom al-Dhahabi lists among those the Prophet ﷺ is said to have married and parted from', () => {
    const [, mothers] = ASKED_GROUPS;
    const listed = people.filter(({ entry }) => entry.volume === 5 && Number(entry.from) >= 254 && Number(entry.from) <= 260).map(person => person.slug);
    expect(listed).toContain('qutaylah-bint-qais-al-kindiyyah');
    for (const person of groupOthers(mothers, people)) {
      expect(listed, person.slug).not.toContain(person.slug);
      expect(person.spouses.map(link => link.slug), person.slug).not.toContain('prophet-muhammad');
    }
  });

  it('never offers a daughter\'s name as another woman\'s, nor one whose father\'s name gives the answer', () => {
    const daughters = ASKED_GROUPS[2];
    const names = groupMembers(daughters.title, people).map(person => bareName(daughters.label(person)));
    for (const person of groupOthers(daughters, people)) expect(names, person.slug).not.toContain(bareName(daughters.label(person)));
    for (const question of picking.filter(each => each.look.view === 'group' && each.look.title === daughters.title)) {
      for (const choice of question.choices) expect(choice.labelArabic, question.key).not.toMatch(/\s(?:بنت|ابنة)\s/u);
    }
  });
});

describe('the order of the four caliphs', () => {
  it('follows the names in the report of Safinah, quoted as the Siyar prints it', () => {
    const question = caliphsQuestion(people, seededRandom(1));
    const { volume, page, text } = CALIPHS_ORDER;
    expect(fs.readFileSync(`data/history/sources/siyar-alam-al-nubala-risalah/v${volume}/${page}.md`, 'utf8')).toContain(text);
    const words = bareName(text).split(' ');
    const said = CALIPHS.map(slug => bareName(bySlug.get(slug)!.name).split(' ')).map(([first, second]) => words.findIndex((word, at) => (first === 'ابو' ? word === 'ابو' && words[at + 1] === second : word.replace(/^و/u, '') === first)));
    expect(said.every(at => at >= 0)).toBe(true);
    expect(said).toEqual([...said].sort((a, b) => a - b));
    const names = question.order!.map(value => question.choices.find(choice => choice.value === value)!.labelArabic);
    expect(names.map(bareName)).toEqual(CALIPHS.map(slug => bareName(bySlug.get(slug)!.name)));
  });
});
