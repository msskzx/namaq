import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bookText } from './bookText';
import { litRuns } from './litRuns';
import { allPeople } from './peopleDirectory';
import { bareName } from './tarajimLine';
import { cardNames } from './tarajimNames';
import { inPrintOrder, titleEntries } from './titlePage';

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

  it('marks the title itself, not the sentence that gives it', () => {
    const passage = titleEntries(person('prophet-muhammad')).flatMap(entry => entry.passages).find(({ sought }) => sought.includes('الماحي'))!;
    expect(litRuns(bookText(passage.said[0].text), passage.lit).filter(run => run.lit).map(run => run.text)).toEqual(['أحمد', 'الماحي', 'الحاشر', 'العاقب']);
  });

  it('marks whole words only, after at most one joined letter', () => {
    const cut = people.flatMap(each => titleEntries(each).flatMap(entry => entry.passages).flatMap(({ said, lit }) => said.flatMap(one => {
      const runs = litRuns(bookText(one.text), lit);
      return runs.filter(({ lit: marked }, at) => marked && (!/(^|[^\p{L}\p{M}])([وفبلك]\p{M}*)?$/u.test(runs[at - 1]?.text ?? '') || /^[\p{L}\p{M}]/u.test(runs[at + 1]?.text ?? '')))
        .map(({ text }) => `${each.slug} ${text}`);
    })));
    expect(cut).toEqual([]);
    const ali = titleEntries(person('ali-ibn-abi-talib')).flatMap(entry => entry.passages).find(({ lit }) => lit.includes('وعلي'))!;
    expect(litRuns(bookText(ali.said[0].text), ali.lit).map(run => run.text)).toEqual(['وعليه أبو بكر، وعمر، وعثمان، ', 'وعلي', '. وذكر بقية العشرة']);
  });

  const plain = (text: string) => ` ${text.split(/[^\p{L}\p{M}]+/u).filter(Boolean).map(bareName).join(' ')} `;
  const pageOf = (volume: number, page: number) => {
    const file = path.join(SOURCES, 'siyar-alam-al-nubala-risalah', `v${volume}`, `${page}.md`);
    return existsSync(file) ? readFileSync(file, 'utf8') : '';
  };
  const passages = people.flatMap(each => titleEntries(each).flatMap(entry => entry.passages)).filter(({ fact }) => !fact.refs[0].work);

  it('names the book and pages each passage is printed on', () => {
    expect(passages.length).toBeGreaterThan(0);
    const astray = passages.flatMap(({ said, fact: { refs } }) => {
      const pages = plain(inPrintOrder(refs).map(ref => pageOf(ref.volume, Number(ref.page))).join(' '));
      return said.map(one => bookText(one.text)).filter(text => !pages.includes(plain(text).trimStart()));
    });
    expect(astray).toEqual([]);
  });

  it('opens the book on a page that holds the words it looks for, or where they begin', () => {
    const astray = passages.filter(passage => {
      const { volume, page } = inPrintOrder(passage.fact.refs)[0];
      const [here, next] = [0, 1].map(on => pageOf(volume, Number(page) + on));
      const sought = plain(passage.sought).trimStart();
      return !plain(here).includes(sought) && (plain(next).includes(sought) || !plain(`${here} ${next}`).includes(sought));
    });
    expect(astray.map(passage => `${passage.fact.refs[0].volume}/${passage.fact.refs[0].page} ${passage.sought}`)).toEqual([]);
  });
});
