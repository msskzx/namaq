import { describe, expect, it } from 'vitest';
import { BATTLES as built } from '@shared/history';
import names from '../../../data/entities/battleNames.json';

const badr = built.find(b => b.slug === 'badr')!;

describe('battles in the phone graph', () => {
  it('carries every battle in the catalog, earliest first', () => {
    expect(built.length).toBeGreaterThan(0);
    expect(built.map(b => b.slug).sort()).toEqual(Object.keys(names).sort());
    const years = built.flatMap(battle => (battle.year ? [battle.year.value] : []));
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });

  it('shows a value only with its quotes, and leaves out one whose evidence is owed', () => {
    expect(badr.counts.muslims).toMatchObject({ value: 313 });
    expect(badr.counts.muslims!.refs[0]).toMatchObject({ cite: 'سير أعلام النبلاء، السيرة ١، ص ٣٢٥' });
    expect(built.find(battle => battle.slug === 'zat-as-salasil')!.year).toBeUndefined();
    const values = built.flatMap(battle => [battle.year, ...Object.values(battle.counts)]);
    expect(values.every(value => value === undefined || value.refs.length > 0)).toBe(true);
  });

  it('gives a value its other readings, each with its own reference', () => {
    expect(badr.counts.muslims!.others?.[0]).toMatchObject({ text: expect.stringContaining('ثلاثمائة وتسعة عشر') });
    expect(badr.counts.muslims!.others![0].refs.length).toBeGreaterThan(0);
    expect(built.find(battle => battle.slug === 'banu-al-mustaliq')!.year!.others?.[0].text).toContain('سنة ست');
  });

  it('names the kind in Arabic and pins the place', () => {
    expect(badr.kind?.value).toBe('غزوة');
    expect(badr.place?.name).toBe('بدر');
  });

  it('keeps the moments in order, with their people by name', () => {
    expect(badr.moments.map(moment => moment.title)[0]).toBe('عدة أهل بدر');
    expect(badr.moments.find(moment => moment.title === 'المبارزة')!.people.map(person => person.name)).toHaveLength(3);
    expect(badr.moments.every(moment => moment.people.every(person => person.name !== person.slug))).toBe(true);
  });

  it('lists the martyrs apart from the others present', () => {
    expect(badr.martyrs.length).toBeGreaterThan(0);
    expect(badr.present.some(person => badr.martyrs.some(martyr => martyr.slug === person.slug))).toBe(false);
    const martyrs = (slug: string) => built.find(battle => battle.slug === slug)!.martyrs;
    expect(martyrs('banu-qurayzah').map(person => person.slug)).not.toContain('saad-ibn-muadh');
    expect(martyrs('ajnadayn').filter(person => person.disputed).map(person => person.slug)).toEqual(['amr-ibn-said-al-umawi']);
  });

  it("counts al-Bukhari's names of the people of Badr as a source, but not over a cited absence", () => {
    const roster = [...badr.present, ...badr.martyrs].map(person => person.slug);
    expect(roster).toContain('umar-ibn-al-khattab');
    expect(roster).not.toContain('uthman-ibn-affan');
  });

  it('shows an attendance the sources disagree on as «على خلاف», favouring neither report', () => {
    const disputed = (slug: string) => built.find(battle => battle.slug === slug)!.present.filter(person => person.disputed).map(person => person.slug);
    expect(disputed('ajnadayn')).toContain('ikrimah-ibn-abi-jahl');
    expect(disputed('yarmuk')).toContain('ikrimah-ibn-abi-jahl');
    expect(disputed('badr')).toContain('saad-ibn-ubadah');
    expect(disputed('badr')).not.toContain('umar-ibn-al-khattab');
  });

  it("splits Siffin and the Camel by whom each person's own quote puts him beside, the rest on no side", () => {
    const battle = (slug: string) => built.find(each => each.slug === slug)!;
    const beside = (slug: string, leader: string) => battle(slug).sides!.find(side => side.beside.slug === leader)!.present.map(person => person.slug);
    expect(beside('siffin', 'ali-ibn-abi-talib')).toContain('adi-ibn-hatim');
    expect(beside('siffin', 'muawiyah-ibn-abi-sufyan')).toEqual(expect.arrayContaining(['muawiyah-ibn-abi-sufyan', 'habib-ibn-maslamah']));
    expect(battle('siffin').present.map(person => person.slug)).toContain('ammar-ibn-yasir');
    expect(beside('jamal', 'aisha-bint-abi-bakr')).toEqual(['yala-ibn-umayyah']);
    expect(battle('badr').sides).toBeUndefined();
  });
});
