import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bookText } from './bookText';
import { allPeople } from './peopleDirectory';
import { bareName } from './tarajimLine';
import { cardNames } from './tarajimNames';
import { titleEntries } from './titlePage';

const SOURCES = 'data/history/sources';
const people = allPeople();
const person = (slug: string) => people.find(each => each.slug === slug)!;
const names = (slug: string) => titleEntries(person(slug)).map(entry => entry.names.map(({ name }) => name));

describe('the titles page of a person', () => {
  it('leaves out no title', () => {
    for (const each of people) {
      const shown = new Set(titleEntries(each).flatMap(entry => entry.names.map(({ key }) => key)));
      expect([...shown].sort(), each.slug).toEqual(cardNames(each).map(({ key }) => key).sort());
    }
  });

  it('prints a passage once, under all the titles it gives', () => {
    expect(names('az-zubayr-ibn-al-awwam')).toEqual([['حواري الأمة', 'العشرة المبشرون بالجنة', 'الستة أهل الشورى'], ['العشرة المبشرون بالجنة'], ['السابقون']]);
  });

  it('names the book and page each passage is printed on', () => {
    const plain = (text: string) => ` ${text.split(/[^\p{L}\p{M}]+/u).filter(Boolean).map(bareName).join(' ')} `;
    const passages = people.flatMap(each => titleEntries(each).flatMap(entry => entry.passages)).filter(({ refs }) => refs.length === 1 && !refs[0].work);
    expect(passages.length).toBeGreaterThan(0);
    const astray = passages.filter(({ said, refs: [ref] }) => !plain(readFileSync(path.join(SOURCES, 'siyar-alam-al-nubala-risalah', `v${ref.volume}`, `${ref.page}.md`), 'utf8')).includes(plain(bookText(said[0].text)).trimStart()));
    expect(astray.map(({ said, refs: [ref] }) => `${ref.volume}/${ref.page} ${bookText(said[0].text)}`)).toEqual([]);
  });
});
