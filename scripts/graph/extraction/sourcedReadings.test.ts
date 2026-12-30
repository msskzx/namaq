import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { roundTrip } from '../writers/roundTrip';
import { sourcedReadings } from '../assembly/researchReadings';
import type { ReadingEvidence } from './sourcedReadings';

const saved = roundTrip(sourcedReadings());

async function records() {
  const graph = await saved;
  const witnesses = new Map(graph.witnesses!.flatMap(w => 'spans' in w.payload && 'reading' in w.payload ?
    [[w.id, w.payload] as const] : []));
  function source(ref: string): ReadingEvidence {
    return witnesses.get(ref)!;
  }
  const relations = (kind: string) => graph.relations.filter(edge => edge.kind === kind);
  const facts = (predicate: string) => graph.entities.flatMap(e => e.facts.filter(f => f.predicate === predicate));
  return { graph, source, relations, facts };
}

it('keeps the command on the route that names the leader and the party within its event', async () => {
  const { relations, source, graph } = await records();
  const event = keyOf('EVENT', 'the-killing-of-abu-rafi');
  const sent = relations('SENT').find(edge => edge.qualifiers.some(q => q.value === event))!;
  const command = relations('COMMANDED').find(edge => edge.target === sent.target)!;
  expect(sent.evidence.map(id => source(id).spans[0].anchor).sort()).toEqual(['2/14-p2', '2/14-p3']);
  expect(command.evidence.map(id => source(id).spans[0].anchor)).toEqual(['2/14-p3']);
  expect(command.qualifiers).toMatchObject([{ predicate: 'context', value: event }]);
  expect(JSON.parse(sent.target)).toEqual(['GROUP', 'local', event, 'ansar-party']);
  expect(graph.relations.filter(edge => edge.source === sent.target)).toEqual([]);
  expect(relations('PARTICIPATED_IN').filter(edge => edge.target === event)).toEqual([]);
  const uhud = keyOf('EVENT', 'uhud');
  const leader = relations('COMMANDED').find(edge => edge.qualifiers.some(q => q.value === uhud))!;
  expect(relations('PARTICIPATED_IN').filter(r => r.target === uhud).map(r => r.source).sort()).toEqual([leader.target, leader.source].sort());
});

it('keeps the critic distinct from the holder and preserves both kinships and routes', async () => {
  const { relations, source } = await records();
  const accounts = (kind: string) => relations(kind).flatMap(edge => edge.evidence.map(id => source(id).reading));
  expect(accounts('PACT_BROTHER')).toEqual(expect.arrayContaining([
    expect.objectContaining({ holder: 'أنس', response: expect.objectContaining({ holder: 'الذهبي', stance: 'doubt' }) }),
    expect.objectContaining({ holder: 'ابن إسحاق', response: expect.objectContaining({ holder: 'الواقدي', stance: 'denial' }) }),
  ]));
  expect(accounts('KIN_OF')).toMatchObject([{ alternative: 'waraqah-kinship', basis: 'لعمها ورقة بن نوفل' }]);
  expect(accounts('PATERNAL_COUSIN')).toMatchObject([{ alternative: 'waraqah-kinship', basis: 'وهو ابن عمها' }]);
  expect(accounts('ALLIED_WITH')).toMatchObject([{ anchor: '1/346-p3' }, { anchor: '1/446-p9', cue: 'ويقال' }]);
  for (const kind of ['KIN_OF', 'PATERNAL_COUSIN']) {
    expect(relations(kind)).toMatchObject([{ source: keyOf('PERSON', 'waraqah-ibn-nawfal'),
      target: keyOf('PERSON', 'khadijah-bint-khuwaylid') }]);
  }
  const nurse = relations('NURSED').find(e => e.target === keyOf('PERSON', 'abu-salamah'))!.source;
  expect(relations('NURSED').filter(r => r.source === nurse).map(r => r.target).sort()).toEqual(
    ['abu-salamah', 'prophet-muhammad', 'hamzah-ibn-abd-al-muttalib'].map(id => keyOf('PERSON', id)).sort());
  expect(accounts('MILK_SIBLING_OF')).toMatchObject([{ anchor: '4/172-p2' }]);
  expect(accounts('CALLED_TO_ISLAM')).toMatchObject([{ holder: 'ابن إسحاق' }]);
  expect(accounts('MAWLA_OF')).toMatchObject([{ basis: 'مَوْلَى' }]);
});

it('groups the two parts of each surah opinion without making classifications physical locations', async () => {
  const { relations, facts, source } = await records();
  const edges = relations('REVEALED_AT');
  const refs = [...new Set(edges.map(edge => edge.evidence[0]))];
  expect(refs.map(ref => source(ref).reading)).toEqual(expect.arrayContaining([
    expect.objectContaining({ extent: 'twice', holder: 'بَعْضُهُمْ' }),
    expect.objectContaining({ extent: 'halves', transmitter: 'أبو الليث السَّمَرْقَنْدِيُّ' }),
  ]));
  for (const ref of refs) {
    const parts = edges.filter(e => e.evidence.includes(ref));
    expect(parts.map(e => e.target).sort()).toEqual(['madinah', 'makkah'].map(place => keyOf('PLACE', place)));
    expect(new Set(parts.map(e => e.source))).toEqual(new Set([keyOf('SURAH', '1')]));
  }
  const classes = facts('MAKKI_MADANI');
  expect(classes.map(f => f.value).sort()).toEqual(['مَكِّيَّةٌ', 'مَدَنِيَّةٌ'].sort());
  for (const f of classes) expect(refs).not.toContain(f.evidence[0]);
  const names = facts('NAME').map(f => source(f.evidence[0]));
  expect(new Set(names.map(n => n.id)).size).toBe(names.length);
  expect(names.every(n => n.status === 'DISPUTED')).toBe(true);
  expect(names.map(n => n.reading.basis)).toContain('وَقِيلَ الْبَيْتُ خَاصَّةً');
});

it('preserves heading context, relative dates, different durations and opposing orders without inferring causes', async () => {
  const { relations, facts, source } = await records();
  const dates = facts('EVENT_DATE');
  expect(dates.map(f => f.value)).toEqual(expect.arrayContaining([6, 'على رأس خمس وعشرين سنة من الفيل']));
  expect(source(dates.find(f => f.value === 6)!.evidence[0]).spans.map(s => s.anchor)).toEqual(['2/21-p2', '2/20-p3', '2/5-p2']);
  for (const [value, holder, route] of [
    ['بضع عشرة ليلة', 'ابن شهاب', 'موسى بن عقبة'],
    ['عشرين يوما', 'جابر', 'يحيى بن أبي كثير، عن محمد بن عبد الرحمن بن ثوبان'],
  ]) {
    const stay = facts('DURATION').find(f => f.value === value)!;
    expect(source(stay.evidence[0]).reading).toMatchObject({ event: 'local-stay-at-tabuk', holder, route });
  }
  const order = relations('BEFORE').find(edge => edge.source === keyOf('EVENT', 'rebuilding-of-the-kaaba'))!;
  expect(order.qualifiers).toMatchObject([{ predicate: 'DURATION', value: 'خمس عشرة سنة', evidence: order.evidence }]);
  const nadir = keyOf('EVENT', 'expulsion-of-banu-nadir');
  const uhud = keyOf('EVENT', 'uhud');
  const before = (from: string, to: string) => relations('BEFORE').find(e => e.source === from && e.target === to)!;
  expect(source(before(nadir, uhud).evidence[0]).reading).toMatchObject({ holder: 'الزهري' });
  expect(source(before(uhud, nadir).evidence[0]).reading).toMatchObject({ holder: 'غير واحد' });
  expect(relations('CAUSED').map(e => source(e.evidence[0]))).toMatchObject([{
    reading: { holder: 'عمر بن الحكم', event: 'local-envoy-killing-and-response', target: 'local-departure-for-mutah' },
    spans: [{ anchor: '2/119-p2' }, { anchor: '2/118-p5' }, { anchor: '2/119-p1' }],
  }]);
  expect(facts('CAUSE').map(f => f.value)).toEqual(['استحر القتل بقراء القرآن يوم اليمامة']);
  expect(facts('OUTCOME').map(f => f.value)).toEqual(['فنفاهم عن فحل']);
});
