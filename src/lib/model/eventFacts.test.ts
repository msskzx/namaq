// see docs/plans/data-pipeline/plan.md, row 6b
import { describe, expect, it } from 'vitest';
import { eventSlugs, loadCatalog, placeSlugs } from '../catalog/loadCatalog';
import { catalogFacts, withDatabase } from './buildDatabase';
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
  return checkModel(copy, '.', events, places).join('\n');
}
const [events, places] = await Promise.all([eventSlugs(), placeSlugs()]);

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
    const year = (parsed: number, yearFrom: string, restsOn = ['st_1']) => add({ predicate: 'event.year', value: { parsed, spans: ['t_army'], yearFrom }, restsOn });
    expect(year(5, 'sp_1')).toBe('');
    expect(year(4, 'sp_1')).toMatch(/heading does not read 4/);
    expect(year(5, 'sp_1', ['st_2'])).toMatch(/does not rest on the heading/);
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

  it('adds up a count the book prints in parts, and refuses another total', () => {
    const badr = (parsed: number) => {
      const copy = structuredClone(folders);
      const assertion = copy.flatMap((folder) => folder.units).find((unit) => unit.unit.id === 'siyar-sira-sanah-2')!.assertions.find((a) => a.id === 'a_badr_killed_muslims')!;
      if ('parsed' in assertion.value) assertion.value.parsed = parsed;
      return checkModel(copy, '.', events, places).join('\n');
    };
    expect(badr(14)).toBe('');
    expect(badr(6)).toMatch(/parsed 6 but its parts add up to 14/);
  });

  it("sets a reading aside only where it is disputed and in the author's own words", () => {
    const rejecting = (over: Partial<Assertion>) =>
      issues((file) => Object.assign(file.assertions.find((a) => a.id === 'a_banu_qurayzah_year_2')!, over));
    expect(rejecting({})).toBe('');
    expect(rejecting({ status: 'PROPOSED' })).toMatch(/only a DISPUTED reading/);
    expect(rejecting({ rejectedBy: ['st_2'] })).toMatch(/needs the author's own judgment/);
    expect(rejecting({ rejectedBy: ['st_none'] })).toMatch(/names an unknown statement/);
  });
});

describe('the event facts the app reads', async () => {
  const catalog = await loadCatalog();
  const facts = catalogFacts(catalog);
  const khaybar = facts.get('khaybar')!.get('year')!;

  it('gives the accepted value, and a rival with its own quote that the book sets aside', () => {
    expect(khaybar.value).toBe(7);
    expect(khaybar.rivals).toEqual([expect.objectContaining({ setAside: true })]);
    expect(khaybar.rivals[0].refs[0].text).toMatch(/سنة ست\. وهذا لا يصح إلا إذا/);
  });

  it('reads neighbouring statements as one quote', () => {
    const quoted = (event: string, fact: string) => facts.get(event)!.get(fact)!;
    expect(quoted('ghazwah-bahran', 'year').refs).toHaveLength(2);
    const rival = quoted('banu-qurayzah', 'year').rivals[0].refs;
    expect(rival).toHaveLength(1);
    expect(rival[0].text).toContain('وبني قريظة، في شوال سنة أربع');
  });

  it("names a bracketed heading as the editors' and never runs it into the author's words", () => {
    const quotes = [...facts.values()].flatMap((held) => [...held.values()].flatMap((fact) => [...fact.refs, ...fact.rivals.flatMap((rival) => rival.refs)]));
    const headed = quotes.filter((quote) => quote.text.startsWith('['));
    expect(headed.length).toBeGreaterThan(0);
    expect(headed.filter((quote) => !quote.text.endsWith(']') || !quote.cite.endsWith('من عناوين المحققين'))).toEqual([]);
    expect(quotes.filter((quote) => !quote.text.startsWith('[') && quote.cite.includes('المحققين'))).toEqual([]);
  });

  it('refuses an event with two accepted values for one fact', () => {
    const { problems } = withDatabase(catalog, (db) => {
      db.exec("UPDATE assertion SET status = 'PROPOSED' WHERE id LIKE 'a_khaybar_year%' AND status = 'DISPUTED'");
      return { problems: db.prepare("SELECT accepted FROM undecided_fact WHERE event = 'khaybar'").all() };
    });
    expect(problems).toEqual([{ accepted: 2 }]);
  });
});
