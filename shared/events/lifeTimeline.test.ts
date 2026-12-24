import { describe, expect, it } from 'vitest';
import type { AppLifeEntry } from './life';
import { lifeCitations, lifeColumns, lifeFilters, lifeItems, lifeRail, lifeStrip, personLifeItems, readingCites, stripLabels, yearsTogether } from './lifeTimeline';
import type { AppPerson } from '../tarajim';
import { allLife, BATTLES } from '../history';
import { allPeople } from '../peopleDirectory';

const entry = (slug: string, kind: AppLifeEntry['kind'], year?: number): AppLifeEntry =>
  ({ kind, slug, name: slug, year: year === undefined ? undefined : { value: year, refs: [] }, refs: [] });
const kinds: Record<string, string> = { badr: 'غزوة', hamzah: 'سرية', jamal: 'معركة' };

describe('a life on the timeline', () => {
  it.each([true, undefined] as const)('shows separate year evidence once in an event sheet (contextual: %s)', contextual => {
    const event = { text: 'الخبر', cite: '١' };
    const date = { text: 'السنة', cite: '٢' };
    const [item] = lifeItems([{
      ...entry('event', 'event'), refs: [event], year: { value: 11, contextual, refs: [{ ...event }, date] },
    }], () => undefined);
    expect(item.contextual).toBe(contextual);
    expect(lifeCitations(item)).toEqual([event, date]);
  });

  it('names the page of another reading once when its answer is on the same page', () => {
    const khaybar = Object.values(allLife()).flat().find(each => each.slug === 'khaybar' && each.year?.others?.length)!;
    const [reading] = lifeItems([khaybar], () => undefined)[0].others;
    expect(reading.refs.map(ref => ref.text).join(' ')).toContain('وهذا لا يصح');
    expect(readingCites(reading)).toEqual(['سير أعلام النبلاء، السيرة ٢، ص ٦١']);
  });

  const items = lifeItems([entry('isra', 'event', -1), entry('badr', 'battle', 2), entry('hamzah', 'battle', 2), entry('jamal', 'battle', 36), entry('abu-dharr', 'story')],
    slug => kinds[slug], { year: 36, label: 'وفاته', refs: [], others: [] });

  it('reads each battle\'s kind from its page and opens battles and stories, not events', () => {
    expect(items.map(item => item.kind)).toEqual(['event', 'ghazwah', 'sariyyah', 'battle', 'story', 'own']);
    expect(items.map(item => item.open?.to)).toEqual([undefined, 'battle', 'battle', 'battle', 'story', undefined]);
  });

  it('lays the rail out before the hijra, then by year, the undated last, the death after the year\'s rows', () => {
    expect(lifeRail(items).map(place => [place.key, place.items.map(item => item.key)])).toEqual([
      ['before', ['event:isra']], ['2', ['battle:badr', 'battle:hamzah']], ['36', ['battle:jamal', 'own:death']], ['undated', ['story:abu-dharr']],
    ]);
  });

  it('gives the strip every year from the first to the last, empty ones too, and no undated column', () => {
    const strip = lifeStrip(items);
    const years = strip.slice(1).map(column => column.year!);
    expect(strip[0].key).toBe('before');
    expect(years[0]).toBe(2);
    expect(years[years.length - 1]).toBe(36);
    expect(years.every((year, i) => i === 0 || year === years[i - 1] + 1)).toBe(true);
    expect(strip.find(column => column.year === 3)!.items).toEqual([]);
  });

  it('names a strip column only where its label does not touch the last one named', () => {
    const strip = lifeStrip(lifeItems([entry('a', 'event', 1), entry('b', 'event', 2), entry('c', 'event', 3), entry('d', 'event', 9)], () => undefined));
    expect([...stripLabels(strip, 40, 22)]).toEqual(['1', '2', '3', '9']);
    expect([...stripLabels(strip, 12, 22)]).toEqual(['1', '3', '9']);
  });

  it('offers only the kinds the person has, and no chips when all are one kind', () => {
    expect(lifeFilters(items).map(filter => filter.label)).toEqual(['الغزوات', 'السرايا', 'المعارك', 'الأحداث', 'القصص']);
    expect(lifeFilters(lifeItems([entry('badr', 'battle', 2)], slug => kinds[slug]))).toEqual([]);
  });

  it('puts what two people share on one row, joined, and keeps each death apart', () => {
    const other = lifeItems([entry('badr', 'battle', 2)], slug => kinds[slug], { year: 2, label: 'وفاته', refs: [], others: [] });
    const year2 = lifeColumns([items, other]).find(place => place.key === '2')!;
    expect(year2.rows.map(row => [row.key, row.shared, row.cells.map(Boolean)])).toEqual([
      ['battle:badr', true, [true, true]], ['battle:hamzah', false, [true, false]], ['own:death', false, [false, true]],
    ]);
  });

  it('writes a shared thing once with everyone\'s sentences and says whose presence is disputed', () => {
    const [mine, his] = [['أ', undefined], ['ب', true]].map(([text, disputed]) => lifeItems([
      { ...entry('badr', 'battle', 2), refs: [{ text: text as string, cite: '١' }], ...(disputed ? { disputed: true as const } : {}) },
      ...(disputed ? [entry('hamzah', 'battle', 2)] : []),
    ], slug => kinds[slug]));
    const [year] = yearsTogether([mine, his]);
    expect(year.shared.map(({ item, who, disputedBy }) => [item.key, item.disputed, item.refs.map(ref => ref.text), who, disputedBy]))
      .toEqual([['battle:badr', undefined, ['أ', 'ب'], [0, 1], [1]]]);
    expect(year.own.map(items => items.map(item => item.key))).toEqual([[], ['battle:hamzah']]);
  });

  it('draws each thing in the catalog once per person, keeping the sentences of an entry listed twice', () => {
    for (const entries of Object.values(allLife())) {
      const keys = lifeRail(lifeItems(entries, () => undefined)).flatMap(place => place.items.map(item => item.key));
      expect(new Set(keys).size).toBe(keys.length);
      expect(new Set(keys)).toEqual(new Set(entries.map(e => `${e.kind}:${e.slug}`)));
    }
    const twice = lifeItems([{ ...entry('uhud', 'battle', 3), refs: [{ text: 'أ', cite: '١' }] }, { ...entry('uhud', 'battle', 3), refs: [{ text: 'ب', cite: '٢' }] }], slug => kinds[slug]);
    expect(twice).toHaveLength(1);
    expect(twice[0].refs.map(ref => ref.text)).toEqual(['أ', 'ب']);
  });
});

describe("the battles a person's own entry says he attended", () => {
  const battles = allPeople().filter(person => person.battles.length);
  const byslug = new Map(BATTLES.map(battle => [battle.slug, battle]));
  const life = (person: AppPerson) => personLifeItems(person, allLife()[person.slug] ?? [], slug => byslug.get(slug));

  it('draws every one whose battle page gives a cited year, in that year, so «شهد» and the timeline never disagree', () => {
    for (const person of battles) {
      const items = life(person);
      for (const link of person.battles) {
        const year = byslug.get(link.slug)?.year;
        const item = items.find(each => each.key === `battle:${link.slug}`);
        if (!year) continue;
        expect(item?.year, `${person.slug} ${link.slug}`).toBe(year.value);
        expect(item!.refs.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps a disputed attendance marked on the timeline, as the «شهد» line marks it', () => {
    const najjari = allPeople().find(person => person.slug === 'abdullah-ibn-zayd-al-najjari')!;
    const items = life(najjari);
    const badr = items.find(item => item.key === 'battle:badr')!;
    const uhud = items.find(item => item.key === 'battle:uhud')!;
    expect([badr.year, badr.disputed]).toEqual([byslug.get('badr')!.year!.value, true]);
    expect([uhud.year, uhud.disputed]).toEqual([byslug.get('uhud')!.year!.value, undefined]);
    expect(uhud.refs[0].text).toContain('أُحُدِيٌّ');
    for (const person of battles) {
      for (const link of person.battles.filter(each => each.disputed && byslug.get(each.slug)?.year)) {
        expect(life(person).find(item => item.key === `battle:${link.slug}`)?.disputed, `${person.slug} ${link.slug}`).toBe(true);
      }
    }
  });

  it('says each sentence of a battle once', () => {
    for (const person of battles) for (const item of life(person)) {
      const texts = item.refs.map(ref => `${ref.cite} ${ref.text}`);
      expect(new Set(texts).size, `${person.slug} ${item.key}`).toBe(texts.length);
    }
  });
});
