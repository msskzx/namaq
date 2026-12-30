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
  file.statements.push({ id: 't_says', report: file.statements.find((each) => each.id === 'st_3')!.report, spans: ['t_year_six', 't_army'], role: 'TRANSMITTED' });
  change(file);
  return checkModel(copy, '.', events, places).join('\n');
}
const [events, places] = await Promise.all([eventSlugs(), placeSlugs()]);

const fact = (over: Partial<Assertion>): Assertion => ({ id: 't_fact', subject: 't_event', predicate: 'COUNT', role: over.predicate ? undefined : 'others', value: { parsed: 10000, spans: ['t_army'] }, restsOn: ['t_says'], status: 'PROPOSED', ...over });
const add = (over: Partial<Assertion>) => issues((file) => file.assertions.push(fact(over)));

describe('facts about an event', () => {
  it('takes a count its quote spells out, and refuses another number', () => {
    expect(add({})).toBe('');
    expect(add({ value: { parsed: 9000, spans: ['t_army'] } })).toMatch(/parsed 9000 but the quote reads 10000/);
    expect(add({ value: { spans: ['t_army'] } })).toMatch(/exact number 10000/);
  });

  it('keeps event facts to events and other facts away from them', () => {
    expect(add({ subject: 't_person' })).toMatch(/needs a subject identified as an event/);
    expect(add({ predicate: 'VIRTUE', value: { spans: ['t_army'] } })).toMatch(/subject is identified as an event/);
  });

  it('takes a year from the heading its own chapter opens with, and from nowhere else', () => {
    const year = (parsed: number, yearFrom: string, restsOn = ['t_says', 'st_1']) => add({ predicate: 'EVENT_DATE', role: 'year', value: { parsed, spans: ['t_army'], yearFrom }, restsOn });
    expect(year(5, 'sp_1')).toBe('');
    expect(year(4, 'sp_1')).toMatch(/heading does not read 4/);
    expect(year(5, 'sp_1', ['t_says'])).toMatch(/does not rest on the heading/);
    expect(year(5, 't_year_six')).toMatch(/yearFrom must be the heading/);
  });

  it('rests only on statements that say the fact, alone or run on within one report', () => {
    expect(add({ restsOn: ['t_says', 'st_2'] })).toMatch(/rests on st_2, which does not say it/);
    const rival = (restsOn: string[]) => issues((file) => Object.assign(file.assertions.find((a) => a.id === 'a_khandaq_year_2')!, { restsOn }));
    expect(rival(['st_5', 'st_6'])).toBe('');
    expect(rival(['st_5', 'st_7'])).toMatch(/rests on st_5, which does not say it/);
  });

  it('takes a kind only where the book says the word', () => {
    expect(add({ predicate: 'TYPE', role: 'expedition', value: { classified: 'GHAZWAH', spans: ['t_year_six'] } })).toBe('');
    expect(add({ predicate: 'TYPE', role: 'expedition', value: { classified: 'SARIYYAH', spans: ['t_year_six'] } })).toMatch(/does not say «سرية»/);
  });

  it('ties a place through a name the book prints, identified as one of our places', () => {
    const place = (slug: string, key: 'place' | 'agent' = 'place') =>
      issues((file) => {
        file.identifications = file.identifications.filter((i) => i.id !== 't_i_person');
        file.identifications.push({ id: 't_i_place', mention: 't_person', [key]: slug, basis: [{ span: 't_army', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED' });
        file.assertions.push(fact({ predicate: 'HAPPENED_AT', value: { object: 't_person' } }));
      });
    expect(place('makkah')).toBe('');
    expect(place('nowhere')).toMatch(/no place "nowhere"/);
    expect(place('makkah', 'agent')).toMatch(/must be identified as place, not agent/);
    expect(add({ predicate: 'HAPPENED_AT', value: { classified: 'makkah', spans: ['t_army'] } })).toMatch(/needs its place as an identified mention/);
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
    expect(rejecting({ status: 'PROPOSED' })).toMatch(/Only a DISPUTED reading/);
    for (const id of ['st_2', 'st_none']) {
      expect(issues(file => { file.reportJudgments![0].judgment = id; })).toMatch(/explicit author judgment/);
    }
  });
});

describe('the event facts the app reads', async () => {
  const catalog = await loadCatalog();
  const facts = catalogFacts(catalog);
  const khaybar = facts.get('khaybar')!.get('EVENT_DATE:year')!;

  it('gives the accepted value, and a rival with its own quote that the book sets aside', () => {
    expect(khaybar.value).toBe(7);
    expect(khaybar.rivals).toEqual([expect.objectContaining({ setAside: true })]);
    expect(khaybar.rivals[0].refs[0].text).toMatch(/سنة ست\. وهذا لا يصح إلا إذا/);
  });

  it("shows the Khandaq's other year beside the one the author decides for", () => {
    const year = facts.get('khandaq')!.get('EVENT_DATE:year')!;
    expect(year.value).toBe(5);
    expect(year.refs.some((ref) => ref.text.includes('فهذا هو المقطوع به'))).toBe(true);
    expect(year.rivals).toEqual([expect.objectContaining({ ref: 'siyar-sira-sanah-5#a_khandaq_year_2', setAside: true })]);
  });

  it('reads neighbouring statements as one quote', () => {
    const quoted = (event: string, fact: string) => facts.get(event)!.get(fact)!;
    expect(quoted('ghazwah-bahran', 'EVENT_DATE:year').refs).toHaveLength(2);
    const rival = quoted('banu-qurayzah', 'EVENT_DATE:year').rivals[0].refs;
    expect(rival).toHaveLength(2);
    expect(rival[0].text).toContain('وبني قريظة، في شوال سنة أربع');
    expect(rival[1].text).toContain('وهم بين');
  });

  it("names a bracketed heading as the editors' and never runs it into the author's words", () => {
    const quotes = [...facts.values()].flatMap((held) => [...held.values()].flatMap((fact) => [...fact.refs, ...fact.rivals.flatMap((rival) => rival.refs)]));
    const headed = quotes.filter((quote) => quote.text.startsWith('['));
    expect(headed.length).toBeGreaterThan(0);
    expect(headed.filter((quote) => !quote.text.endsWith(']') || !quote.cite.endsWith('من عناوين المحققين'))).toEqual([]);
    expect(quotes.filter((quote) => !quote.text.startsWith('[') && quote.cite.includes('المحققين'))).toEqual([]);
  });

  it('keeps disputed months in the evidence without choosing one for the catalog', () => {
    withDatabase(catalog, db => {
      const months = db.prepare("SELECT DISTINCT number FROM event_fact WHERE event = 'khandaq' AND fact = 'EVENT_DATE' AND role = 'month'").all();
      expect(months.length).toBeGreaterThan(1);
      expect(facts.get('khandaq')!.has('EVENT_DATE:month')).toBe(false);
      return {};
    });
  });

  it('refuses an event with two accepted values for one fact', () => {
    const { problems } = withDatabase(catalog, (db) => {
      db.exec("UPDATE assertion SET status = 'PROPOSED' WHERE id LIKE 'a_khaybar_year%' AND status = 'DISPUTED'");
      return { problems: db.prepare("SELECT accepted FROM undecided_fact WHERE event = 'khaybar'").all() };
    });
    expect(problems).toEqual([{ accepted: 2 }]);
  });
});
