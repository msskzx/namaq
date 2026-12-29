import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { corpus } from '../assembly/corpus';
import { ordered } from '../assembly/records';
import { roundTrip } from './roundTrip';
import { chronologyFor, personalYears, timeReadings } from './timeReadings';

const event = (slug: string) => keyOf('EVENT', slug);

it('keeps opposing chronologies attributed and reads both directions from the same edges', async () => {
  const graph = await roundTrip(timeReadings());
  const nadir = event('expulsion-of-banu-nadir');
  const uhud = event('uhud');
  const readings = chronologyFor(graph, nadir);
  const earlier = readings.find(r => r.direction === 'قبل' && r.other === uhud)!;
  const later = readings.find(r => r.direction === 'بعد' && r.other === uhud)!;
  const maunah = readings.find(r => r.other === event('the-day-of-bir-maunah'))!;
  expect(maunah.direction).toBe('بعد');
  expect(maunah.edge.evidence).toEqual(later.edge.evidence);
  expect(earlier.source).toMatchObject({
    reading: { holder: 'الزهري' },
  });
  expect(later.source).toMatchObject({
    reading: { holder: 'غير واحد' },
  });
  for (const r of readings) {
    expect(chronologyFor(graph, r.other)).toContainEqual({
      edge: r.edge, source: r.source, other: nadir, direction: r.direction === 'قبل' ? 'بعد' : 'قبل',
    });
  }
  expect(graph.entities.find(e => e.id === nadir)!.facts).toEqual([]);
  expect(graph.relations.every(r => r.kind === 'BEFORE')).toBe(true);
  earlier.edge.evidence = later.edge.evidence;
  expect(() => chronologyFor(graph, uhud)).toThrow('Mismatched chronology evidence');
});

it('retains the unit and transmitter of each stay without calculating a single duration', async () => {
  const graph = await roundTrip(timeReadings());
  const stay = graph.entities.find(e => e.id === event('local-stay-at-tabuk'))!;
  expect(graph.entities.find(e => e.id === event('tabuk'))?.facts.some(f => f.predicate === 'DURATION')).toBeFalsy();
  expect(stay.facts.map(f => f.value).sort()).toEqual(['بضع عشرة ليلة', 'عشرين يوما'].sort());
  for (const [value, holder, route] of [
    ['بضع عشرة ليلة', 'ابن شهاب', 'موسى بن عقبة'],
    ['عشرين يوما', 'جابر', 'يحيى بن أبي كثير، عن محمد بن عبد الرحمن بن ثوبان'],
  ]) {
    const fact = stay.facts.find(f => f.predicate === 'DURATION' && f.value === value)!;
    const source = graph.witnesses!.find(w => w.id === fact.evidence[0])!;
    expect(source.payload).toMatchObject({ event: stay.id, reading: { holder, route } });
  }
});

it('keeps an interval on the order relation, and an inherited year with both citations', async () => {
  const graph = await roundTrip(timeReadings());
  const kaaba = graph.entities.find(e => e.id === event('rebuilding-of-the-kaaba'))!;
  expect(kaaba.facts).toMatchObject([{ predicate: 'EVENT_DATE', value: 'على رأس خمس وعشرين سنة من الفيل' }]);
  const [order] = chronologyFor(graph, kaaba.id);
  expect(order.direction).toBe('قبل');
  expect(order.edge.qualifiers).toMatchObject([{ predicate: 'DURATION', value: 'خمس عشرة سنة', evidence: order.edge.evidence }]);
  const raid = graph.entities.find(e => e.id === event('local-zayd-taraf'))!;
  expect(raid.facts).toMatchObject([{ predicate: 'EVENT_DATE', value: 6 }]);
  expect(graph.witnesses!.find(w => w.id === raid.facts[0].evidence[0])!.payload).toMatchObject({
    reading: { calendar: 'AH', holder: 'الواقدي', attribution: 'على ما زعم الواقدي' }, paragraphs: [{ passage: '[سنة ست من الهجرة:]' }, { anchor: '2/20-p3' },
      { passage: expect.stringContaining('وفيها سرية زيد بن حارثة إلى الطرف') }],
  });
});

it('reads personal years without inventing events or choosing one death account', async () => {
  const folders = loadModel('.');
  const file = unitLookup(folders)('siyar-v6-47-hasan')!.file;
  const graph = await roundTrip(ordered(corpus(folders, [file]).graph));
  const person = keyOf('PERSON', 'al-hasan-ibn-ali');
  const years = personalYears(graph, person);
  for (const [old, current] of [['born.year', 'BIRTH_DATE'], ['died.year', 'DEATH_DATE']]) {
    const expected = file.assertions.filter(a => a.predicate === old && 'parsed' in a.value);
    expect(expected.length).toBeGreaterThan(0);
    expect(years.filter(y => y.predicate === current).map(y => y.evidence.assertion.id).sort())
      .toEqual(expected.map(a => a.id).sort());
  }
  const disputed = years.find(y => y.year === 58)!;
  expect(disputed.evidence.assertion.status).toBe('DISPUTED');
  expect(disputed.evidence.statements.map(s => s.statement.role).sort()).toEqual(['AUTHOR_REPORT', 'TRANSMITTED']);
}, 30000);
