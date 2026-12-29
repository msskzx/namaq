import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { bookPagesOf, pageOfSpot } from '../../../shared/bookReader';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation, Some } from '../../../src/lib/knowledge/types';
import { canonical, digest, ordered, type Graph } from '../assembly/records';

const surah = keyOf('SURAH', '1');
const makkah = keyOf('PLACE', 'makkah');
const madinah = keyOf('PLACE', 'madinah');

const readings = [
  {
    extent: 'twice',
    holder: 'بَعْضُهُمْ',
    passage: 'وَذَهَبَ بَعْضُهُمْ إِلَى أَنَّهَا نَزَلَتْ مَرَّتَيْنِ مَرَّةً بِمَكَّةَ وَمَرَّةً بِالْمَدِينَةِ مُبَالَغَةً فِي تَشْرِيفِهَا.',
    parts: [[makkah, 'مَرَّةً بِمَكَّةَ'], [madinah, 'مَرَّةً بِالْمَدِينَةِ']],
  },
  {
    extent: 'halves',
    transmitter: 'أبو الليث السَّمَرْقَنْدِيُّ',
    passage: 'وَفِيهَا قَوْلٌ رَابِعٌ أَنَّهَا نَزَلَتْ نِصْفَيْنِ نِصْفُهَا بِمَكَّةَ وَنِصْفُهَا بِالْمَدِينَةِ حكاه أبو الليث السَّمَرْقَنْدِيُّ.',
    parts: [[makkah, 'نِصْفُهَا بِمَكَّةَ'], [madinah, 'نِصْفُهَا بِالْمَدِينَةِ']],
  },
] as const;

const account = z.object({
  id: z.string(), subject: z.string(), extent: z.enum(['twice', 'halves']),
  holder: z.string().optional(), transmitter: z.string().optional(),
  parts: z.array(z.tuple([z.string(), z.string()])).length(2),
  passage: z.string(), citation: z.string(),
});

export function fatihahReadings(): Graph {
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  const entries = headedEntries(book);
  const pages = bookPagesOf(entries, book.breaks);
  const entry = 1;
  const text = entries[entry].text;
  const heading = text.indexOf('سُورَةُ الْفَاتِحَةِ:');
  const end = text.indexOf('سُورَةُ النِّسَاءِ:', heading);
  const witnesses: NonNullable<Graph['witnesses']> = [];
  const relations: Relation[] = [];
  const entities = new Map<string, Entity>();
  function attest(id: string, kind: string, ref: string) {
    const prior = entities.get(id);
    const attestations: Some<string> = prior ? [...prior.attestations, ref] : [ref];
    entities.set(id, { id, kind, attestations, facts: [] });
  }
  for (const reading of readings) {
    const { passage } = reading;
    const at = text.indexOf(passage);
    if (heading < 0 || at < heading || at + passage.length > end || text.lastIndexOf(passage) !== at) {
      throw Error('Unbound Fatihah reading ' + reading.extent);
    }
    const { part, page } = pages[pageOfSpot(pages, { entry, at })];
    const citation = 'itqan ' + part + '/' + page;
    const opinion = account.parse({ ...reading, id: keyOf('opinion', 'itqan', String(entry), String(at)), subject: surah, citation });
    for (const word of [opinion.holder, opinion.transmitter, ...opinion.parts.map(([, phrase]) => phrase)]) {
      if (word && !passage.includes(word)) throw Error('Missing wording ' + word);
    }
    for (const [place, basis] of opinion.parts) {
      const id = keyOf('PLACE_EVIDENCE', opinion.id, place);
      const ref = keyOf('canonical', id);
      const payload = { id, place, basis, source: 'itqan', citation, passage, reused: false,
        rules: 'surah-revelation-pilot', opinion, edition: book.source };
      witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
      attest(surah, 'SURAH', ref);
      attest(place, 'PLACE', ref);
      relations.push({ id: keyOf('edge', opinion.id, place), kind: 'REVEALED_AT',
        from: surah, to: place, evidence: [ref], qualifiers: [] });
    }
  }
  return ordered({ schema: 1, target: 'research', projection: 'surah-revelation',
    entities: [...entities.values()], relations, witnesses, evidence: [] });
}

export function opinionsFor(graph: Graph, endpoint: string) {
  const witnesses = new Map(graph.witnesses?.map(row => [row.id, row]));
  const entities = new Map(graph.entities.map(row => [row.id, row.kind]));
  const groups = new Map<string, { opinion: z.infer<typeof account>; places: string[] }>();
  for (const edge of graph.relations) {
    if (edge.kind !== 'REVEALED_AT' || entities.get(edge.from) !== 'SURAH') continue;
    const witness = witnesses.get(edge.evidence[0]);
    if (!witness || edge.evidence.length !== 1 || entities.get(edge.to) !== 'PLACE') continue;
    const payload = witness.payload;
    if (!('opinion' in payload) || !('place' in payload) || payload.place !== edge.to ||
        witness.hash !== digest(canonical(payload))) continue;
    const parsed = account.safeParse(payload.opinion);
    if (!parsed.success || parsed.data.subject !== edge.from) continue;
    const opinion = parsed.data;
    const expected = keyOf('PLACE_EVIDENCE', opinion.id, edge.to);
    if (edge.id !== keyOf('edge', opinion.id, edge.to) || payload.id !== expected ||
        witness.id !== keyOf('canonical', expected)) continue;
    const group = groups.get(opinion.id) ?? { opinion, places: [] };
    if (canonical(group.opinion) !== canonical(opinion)) throw Error('Conflicting opinion ' + opinion.id);
    group.places.push(edge.to);
    groups.set(opinion.id, group);
  }
  return [...groups.values()].flatMap(({ opinion, places }) => {
    if (places.length !== opinion.parts.length || !opinion.parts.every(([place]) => places.includes(place))) return [];
    return opinion.subject === endpoint || places.includes(endpoint) ? [opinion] : [];
  });
}
