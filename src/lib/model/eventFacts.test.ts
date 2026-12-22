// see docs/plans/data-pipeline/plan.md, row 6b
import { describe, expect, it } from 'vitest';
import { checkModel } from './check';
import { loadModel } from './load';
import type { Assertion, UnitFile } from './types';

const folders = loadModel('.');
const EDITION = 'siyar-risalah-1405-arnaut';

/** The chapter of the year 5, with Khandaq named in the words that count its armies. */
function issues(change: (file: UnitFile) => void) {
  const copy = structuredClone(folders);
  const file = copy.flatMap((folder) => folder.units).find((unit) => unit.unit.id === 'siyar-sira-sanah-5')!;
  const span = (id: string, page: string, exact: string) => file.spans.push({ id, edition: EDITION, volume: 1, page, layer: 'MAIN', exact });
  span('t_heading', '467', '[السنة الخامسة من الهجرة:]');
  span('t_year_six', '486', 'قال الواقدي: وهي غزوة الأحزاب');
  span('t_army', '487', 'فكان جميع الأحزاب عشرة آلاف');
  file.mentions.push(
    { id: 't_event', parent: 't_army', exact: 'الأحزاب', occurrence: 1, role: 'REFERENT' },
    { id: 't_person', parent: 't_year_six', exact: 'الواقدي', occurrence: 1, role: 'REFERENT' },
  );
  file.identifications.push(
    { id: 't_i_event', mention: 't_event', event: 'khandaq', basis: [{ span: 't_year_six', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED' },
    { id: 't_i_person', mention: 't_person', agent: 'someone', basis: [{ span: 't_army', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED' },
  );
  change(file);
  return checkModel(copy, '.', new Set(['khandaq', ...events]), new Set(['makkah'])).join('\n');
}
const events = new Set(folders.flatMap((folder) => folder.units.flatMap((file) => file.identifications.flatMap((i) => (i.event ? [i.event] : [])))));

const fact = (over: Partial<Assertion>): Assertion => ({ id: 't_fact', subject: 't_event', predicate: 'event.force.others', value: { parsed: 10000, spans: ['t_army'] }, restsOn: ['st_1'], status: 'PROPOSED', ...over });
const add = (over: Partial<Assertion>) => issues((file) => file.assertions.push(fact(over)));

describe('facts about an event', () => {
  it('takes a count its quote spells out, and refuses another number', () => {
    expect(add({})).toBe('');
    expect(add({ value: { parsed: 9000, spans: ['t_army'] } })).toMatch(/parsed 9000 but the quote reads 10000/);
    expect(add({ value: { spans: ['t_army'] } })).toMatch(/exact number 10000/);
  });

  it('keeps event facts to events and other facts away from them', () => {
    expect(add({ subject: 't_person' })).toMatch(/needs a subject identified as an event/);
    expect(add({ predicate: 'virtue', value: { spans: ['t_army'] } })).toMatch(/subject is identified as an event/);
  });

  it('takes a year from the heading its own chapter opens with, and from nowhere else', () => {
    const year = (parsed: number, yearFrom: string) => add({ predicate: 'event.year', value: { parsed, spans: ['t_army'], yearFrom } });
    expect(year(5, 't_heading')).toBe('');
    expect(year(4, 't_heading')).toMatch(/heading does not read 4/);
    expect(year(5, 't_year_six')).toMatch(/yearFrom must be the heading/);
  });

  it('takes a kind only where the book says the word', () => {
    expect(add({ predicate: 'event.kind', value: { classified: 'GHAZWAH', spans: ['t_year_six'] } })).toBe('');
    expect(add({ predicate: 'event.kind', value: { classified: 'SARIYYAH', spans: ['t_year_six'] } })).toMatch(/does not say «سرية»/);
  });

  it('ties a place through a name the book prints, identified as one of our places', () => {
    const place = (slug: string, key: 'place' | 'agent' = 'place') =>
      issues((file) => {
        file.identifications = file.identifications.filter((i) => i.id !== 't_i_person');
        file.identifications.push({ id: 't_i_place', mention: 't_person', [key]: slug, basis: [{ span: 't_army', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED' });
        file.assertions.push(fact({ predicate: 'event.place', value: { object: 't_person' } }));
      });
    expect(place('makkah')).toBe('');
    expect(place('nowhere')).toMatch(/no place "nowhere"/);
    expect(place('makkah', 'agent')).toMatch(/must be identified as place, not agent/);
    expect(add({ predicate: 'event.place', value: { classified: 'makkah', spans: ['t_army'] } })).toMatch(/needs its place as an identified mention/);
  });
});
