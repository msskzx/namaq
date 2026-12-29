import { keyOf } from '../../../src/lib/knowledge/evidence';
import { readYearHeading } from '../../../src/lib/model/dateReader';
import { propertyValue } from '../../../src/lib/knowledge/domains/people';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { verifiedPassages } from '../extraction/eventReadings';

const pins: Record<string, string> = {
  '2/246-p3': '5f87edc106cdf48bc0e5e7a835783d3dc1d991b00fc07e38220fc17f8402aa50',
  '2/246-p4': 'afe98edb03b2b80abd5aa18390ff50e393d61c457f3f0540c13cc1c559c25daa',
  '1/454-p5': 'd8909544a264cf9cc1365984b5366bb4e6fa8fb5d03d21254927a7045bcf0cdb',
  '1/454-p6': 'a01fe7869921d05d3af5c65459d63b1e70811029bc0c8ab8134b3addad6a5cd1',
  '2/5-p2': '057217f410d67982aa3027c0c8457b4b2faf8c658c0a490e9bf91cd0851cb5b6',
  '1/33-p4': 'b9e454a49de79ebb8552ad0806db90b3511e96ff2eafc203c969db969511d0e6',
  '1/65-p2': '1931a32eece247d969fb4f6cd4af5c123b03ff33fd3222a4635296e405395ced',
  '2/20-p3': 'faf8422a99a5f7a7c90532090e2e8798bb6d8e2d96acc68fc4430c57ac1cd3b2',
  '2/21-p2': 'bcb8df25106e5929d0730f4ee3749cba7d59fc81b9f4fba92078ca151af4a603',
};

const nadir = 'expulsion-of-banu-nadir';
const kaaba = 'rebuilding-of-the-kaaba';

type Reading = {
  event: string; name: string; anchor: string; basis: string;
  holder?: string; route?: string; context?: string[];
} & (
  | { kind: 'DURATION' | 'EVENT_DATE'; wording: string }
  | { kind: 'HEADING'; heading: string; calendar: 'AH'; attribution: string }
  | { kind: 'BEFORE'; earlier: [string, ...string[]]; later?: never; interval?: never }
  | { kind: 'BEFORE'; earlier?: never; later: string; interval?: string }
);

const readings: Reading[] = [
  { event: 'local-stay-at-tabuk', name: 'تبوك', anchor: '2/246-p3', holder: 'ابن شهاب', route: 'موسى بن عقبة',
    basis: 'وأقام بضع عشرة ليلة؛ يعني بتبوك', kind: 'DURATION', wording: 'بضع عشرة ليلة' },
  { event: 'local-stay-at-tabuk', name: 'تبوك', anchor: '2/246-p4', holder: 'جابر', route: 'يحيى بن أبي كثير، عن محمد بن عبد الرحمن بن ثوبان',
    basis: 'أقام رسول الله صلى الله عليه وسلم بتبوك عشرين يوما', kind: 'DURATION', wording: 'عشرين يوما' },
  { event: nadir, name: 'غزوة بني النضير', anchor: '1/454-p6', context: ['1/454-p5'],
    basis: 'ذهب الزهري إلى أنها كانت قبل أحد', holder: 'الزهري', kind: 'BEFORE', later: 'uhud' },
  { event: nadir, name: 'غزوة بني النضير', anchor: '1/454-p6', context: ['1/454-p5'],
    basis: 'وقال غير واحد: كانت بعد أحد، وبعد بئر معونة', holder: 'غير واحد', kind: 'BEFORE',
    earlier: ['uhud', 'the-day-of-bir-maunah'] },
  { event: kaaba, name: 'بني البيت', anchor: '1/33-p4', holder: 'محمد بن جبير بن مطعم',
    basis: 'وبني البيت على رأس خمس وعشرين سنة من الفيل', kind: 'EVENT_DATE', wording: 'على رأس خمس وعشرين سنة من الفيل' },
  { event: kaaba, name: 'البيت بني', anchor: '1/65-p2', holder: 'عروة ومجاهد وغيرهما',
    basis: 'ويروى عن عروة ومجاهد وغيرهما: أن البيت بني قبل المبعث بخمس عشرة سنة',
    kind: 'BEFORE', later: 'local-mabath', interval: 'خمس عشرة سنة' },
  { event: 'local-zayd-taraf', name: 'سرية زيد بن حارثة إلى الطرف', anchor: '2/21-p2',
    context: ['2/20-p3'], basis: 'وفيها سرية زيد بن حارثة إلى الطرف', kind: 'HEADING',
    heading: '2/5-p2', calendar: 'AH', holder: 'الواقدي', attribution: 'على ما زعم الواقدي' },
];

export function timeReadings(): Graph {
  const entities = new Map<string, Entity>();
  const relations: Relation[] = [];
  const witnesses: NonNullable<Graph['witnesses']> = [];
  for (const row of readings) {
    const anchors = [...(row.kind === 'HEADING' ? [row.heading] : []), ...(row.context ?? []), row.anchor];
    const source = verifiedPassages(anchors.map(anchor => ({ anchor, hash: pins[anchor] })));
    const quote = source.paragraphs.at(-1)!.passage;
    const attribution = row.kind === 'HEADING' ? row.attribution : quote;
    if (row.kind === 'HEADING' && !source.paragraphs.slice(1, -1).some(p => p.passage.includes(attribution))) {
      throw Error('Missing attribution context');
    }
    const start = quote.indexOf(row.basis);
    if (start < 0 || start !== quote.lastIndexOf(row.basis) ||
        !source.paragraphs.some(p => p.passage.includes(row.name)) ||
        [row.holder, row.route].some(word => word && !attribution.includes(word))) throw Error('Unbound time reading ' + row.anchor);
    const event = keyOf('EVENT', row.event);
    const id = keyOf('EVENT_READING', event, row.anchor, String(start));
    const ref = keyOf('canonical', id);
    const payload = { id, event, name: row.name, basis: row.basis, ...source, reading: row };
    witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
    function attest(id: string): Entity {
      const prior = entities.get(id);
      if (prior) {
        if (!prior.attestations.includes(ref)) prior.attestations = [...prior.attestations, ref];
        return prior;
      }
      const entity: Entity = { id, kind: 'EVENT', attestations: [ref], facts: [] };
      entities.set(id, entity);
      return entity;
    }
    const subject = attest(event);
    function fact(owner: string, predicate: string, value: string | number) {
      if (typeof value === 'string' && !quote.includes(value)) throw Error('Missing time wording');
      return { id: keyOf('fact', owner, predicate, ref), predicate, value, evidence: [ref] as const };
    }
    if (row.kind === 'BEFORE') {
      const pairs = row.later !== undefined ? [[event, keyOf('EVENT', row.later)]] :
        row.earlier.map(slug => [keyOf('EVENT', slug), event]);
      for (const [from, to] of pairs) {
        attest(from);
        attest(to);
        const edge = keyOf('edge', id, from, to);
        relations.push({ id: edge, kind: 'BEFORE', from, to, evidence: [ref],
          qualifiers: row.interval ? [fact(edge, 'DURATION', row.interval)] : [] });
      }
    } else if (row.kind === 'HEADING') {
      const heading = source.paragraphs[0].passage;
      if (!heading.includes('من الهجرة') || !row.basis.startsWith('وفيها')) throw Error('Missing year context');
      const year = readYearHeading(heading);
      if (year === undefined) throw Error('Unparsed year heading');
      subject.facts.push(fact(event, 'EVENT_DATE', year));
    } else subject.facts.push(fact(event, row.kind, row.wording));
  }
  return ordered({ schema: 1, projection: 'time-readings', target: 'research',
    entities: [...entities.values()], relations, witnesses, evidence: [] });
}

export function eventPairSource(graph: Graph, edge: Relation) {
  const ref = edge.evidence[0];
  const witness = graph.witnesses?.find(w => w.id === ref);
  if (!witness?.payload.id || edge.evidence.length !== 1 || digest(canonical(witness.payload)) !== witness.hash ||
      ref !== keyOf('canonical', witness.payload.id) || edge.id !== keyOf('edge', witness.payload.id, edge.from, edge.to) ||
      ![edge.from, edge.to].every(id => graph.entities.some(e => e.id === id && e.kind === 'EVENT' && e.attestations.includes(ref))) ||
      !('reading' in witness.payload) || !('event' in witness.payload)) return;
  const { reading } = witness.payload;
  if (reading && typeof reading === 'object' && 'kind' in reading && reading.kind === edge.kind) return witness.payload;
}

export function chronologyFor(graph: Graph, event: string) {
  return graph.relations.filter(r => r.kind === 'BEFORE' && (r.from === event || r.to === event)).map(edge => {
    const source = eventPairSource(graph, edge);
    if (!source) throw Error('Mismatched chronology evidence');
    return { edge, source, direction: edge.from === event ? 'قبل' : 'بعد',
      other: edge.from === event ? edge.to : edge.from };
  });
}

export function personalYears(graph: Graph, person: string) {
  const records = new Map(graph.evidence.map(row => [row.evidence.id, row.evidence]));
  return graph.entities.filter(e => e.kind === 'PERSON' && e.id === person).flatMap(entity =>
    entity.facts.filter(f => f.predicate === 'born.year' || f.predicate === 'died.year').flatMap(f =>
      f.evidence.map(ref => {
        const evidence = records.get(ref);
        if (!evidence || evidence.subject.key !== person || evidence.assertion.predicate !== f.predicate ||
            f.id !== keyOf('fact', ref) || propertyValue(evidence) !== f.value) throw Error('Invalid personal year');
        return { predicate: f.predicate === 'born.year' ? 'BIRTH_DATE' : 'DEATH_DATE', year: f.value, evidence };
      })));
}
