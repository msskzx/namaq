import { readFileSync } from 'node:fs';
import { bookPagesOf, pageOfSpot } from '../../../shared/bookReader';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { propertyValue } from '../../../src/lib/knowledge/domains/people';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { placeLayer } from '../extraction/places';
import { nameKey } from '../resolution/identity';

const makkah = keyOf('PLACE', 'makkah');
const readings = [
  [makkah, 'بَكَّةُ اسْمٌ لِمَكَّةَ'],
  [keyOf('PLACE', 'local', 'itqan', 'mosque'), 'وَقِيلَ مَكَّةُ الْحَرَمُ وَبَكَّةُ الْمَسْجِدُ خَاصَّةً'],
  [keyOf('PLACE', 'local', 'itqan', 'house-and-tawaf'), 'وَقِيلَ مَكَّةُ الْبَلَدُ وَبَكَّةُ الْبَيْتُ وَمَوْضِعُ الطَّوَافُ'],
  [keyOf('PLACE', 'local', 'itqan', 'house'), 'وَقِيلَ الْبَيْتُ خَاصَّةً'],
] as const;

export function placeNames(): Graph {
  const catalog = placeLayer();
  const city = catalog.entities.find(e => e.id === makkah)!;
  const witnesses = catalog.witnesses!.filter(w => city.attestations.includes(w.id));
  const entities = [city];
  for (const witness of witnesses) {
    const confirmedNames = city.facts.filter(f => ['name.full', 'name.variant'].includes(f.predicate) &&
      f.evidence.includes(witness.id)).map(f => f.value);
    const payload = { ...witness.payload, confirmedNames };
    witness.payload = payload;
    witness.hash = digest(canonical(payload));
  }
  for (const fact of city.facts) {
    if (fact.predicate !== 'name.full' && fact.predicate !== 'name.variant') continue;
    fact.predicate = 'NAME';
  }
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  const entries = headedEntries(book);
  const pages = bookPagesOf(entries, book.breaks);
  const entry = 64;
  const text = entries[entry].text;
  const start = text.indexOf(readings[0][1]);
  const end = text.indexOf('وَالْمَدِينَةُ سُمِّيَتْ', start);
  if (start < 0 || end <= start) throw Error('Missing Bakkah passage');
  const passage = text.slice(start, end).trim();
  for (const [place, basis] of readings) {
    const offset = passage.indexOf(basis);
    if (offset < 0 || offset !== passage.lastIndexOf(basis)) throw Error('Unbound Bakkah reading');
    const at = start + offset;
    const { part, page } = pages[pageOfSpot(pages, { entry, at })];
    const id = keyOf('PLACE_EVIDENCE', place, 'itqan', String(entry), String(at));
    const ref = keyOf('canonical', id);
    const payload = { id, place, source: 'itqan', citation: 'itqan ' + part + '/' + page, passage, basis,
      edition: book.source, reused: false, rules: 'place-names-pilot', status: 'DISPUTED', name: 'بكة' };
    witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
    const fact = { id: keyOf('fact', place, 'NAME', ref), predicate: 'NAME', value: payload.name, evidence: [ref] as const };
    if (place === makkah) {
      city.attestations = [...city.attestations, ref];
      city.facts.push(fact);
    } else entities.push({ id: place, kind: 'PLACE', attestations: [ref], facts: [fact] });
  }
  return ordered({ schema: 1, projection: 'place-names', target: 'research', entities, witnesses, relations: [], evidence: [] });
}

export function findPlace(graph: Graph, name: string) {
  const key = nameKey(name);
  const witnesses = new Map(graph.witnesses?.map(w => [w.id, w]));
  const matches = graph.entities.filter(e => e.kind === 'PLACE').flatMap(place =>
    place.facts.filter(f => f.predicate === 'NAME' && typeof f.value === 'string' && nameKey(f.value) === key)
      .flatMap(f => f.evidence.map(ref => {
        const w = witnesses.get(ref);
        if (!w || digest(canonical(w.payload)) !== w.hash || !('place' in w.payload) ||
            w.payload.place !== place.id || !place.attestations.includes(ref)) throw Error('Invalid name evidence');
        const p = w.payload;
        const confirmed = 'confirmedNames' in p && Array.isArray(p.confirmedNames) && p.confirmedNames.includes(f.value);
        if (!confirmed && (!('name' in p) || p.name !== f.value)) throw Error('Unbound name');
        return { place: place.id, ref, confirmed, basis: p.basis, citation: p.citation };
      })));
  const ids = new Set(matches.map(m => m.place));
  return { matches, resolved: ids.size === 1 && matches.every(m => m.confirmed) ? matches[0].place : undefined };
}

export function deathPlaces(graph: Graph, endpoint: string) {
  const records = new Map(graph.evidence.map(row => [row.evidence.id, row.evidence]));
  const links = graph.relations.filter(r => r.kind === 'DIED_AT' && (r.from === endpoint || r.to === endpoint))
    .flatMap(edge => edge.evidence.map(ref => {
      const evidence = records.get(ref);
      if (!evidence || evidence.assertion.predicate !== edge.kind || evidence.subject.key !== edge.from ||
          evidence.object?.key !== edge.to || edge.id !== keyOf('edge', ref)) throw Error('Invalid death-place link');
      return { person: edge.from, place: edge.to, wording: evidence.object.mention.exact, evidence };
    }));
  const wording = graph.entities.filter(e => e.kind === 'PERSON' && e.id === endpoint).flatMap(person =>
    person.facts.filter(f => f.predicate === 'died.place').flatMap(f => f.evidence.map(ref => {
      const evidence = records.get(ref);
      if (!evidence || evidence.assertion.predicate !== f.predicate || evidence.subject.key !== person.id ||
          propertyValue(evidence) !== f.value || f.id !== keyOf('fact', ref)) {
        throw Error('Invalid death-place wording');
      }
      return { person: person.id, wording: f.value, evidence };
    })));
  return { links, wording };
}
