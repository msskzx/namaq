import { evidence, type GraphDb } from './db';

type EventYear = { year: number | string; ref: string; disputed: boolean; setAside: boolean };
export type Placement =
  | { kind: 'before' }
  | { kind: 'event' | 'battle'; event: string; year: number }
  | { kind: 'siyar'; year: number; path: string; hash: string; start: number; end: number; quote: string }
  | { kind: 'bab'; year: number; hadith: number; quote: string };

type Passage = { page: number; start: number; end: number; hash: string; text: string; url: string };
type BattleMoment = {
  id: string; title: string; source: string; volume: number; people: string[];
  chain: Passage[]; quote: Passage[]; grading: Passage[];
};
type Attendance = { person: string; side: string | null; killed: boolean; disputed: boolean; edges: string[] };
type EventIndex = { years: EventYear[]; roster: Attendance[]; moments: BattleMoment[]; when?: Placement };
type AuthoredSource = { key: string; anchor: string; endPage?: number; quote: string; book: string; url: string };
type Presentation = {
  order?: string[];
  placeQuote?: string;
  summaries?: { text: string; refs: string[] }[];
  grouping?: { value: string; sources: AuthoredSource[] };
  heading?: { id: string; hash: string; subject: string; anchor: string; value: number; sources: { quote?: string }[] };
  context?: { year: number; sources: AuthoredSource[] };
};
type EventRow = {
  id: string; record: string | null; label: string; category: 'event' | 'story' | 'battle';
  pin: string | null; pinEdge: string | null; presentation: string;
};
type Property = { id: string; predicate: string; value: string | number | boolean; evidence: string[] };
type Link = { id: string; kind: string; source: string; target: string; evidence: string[]; qualifiers: Property[] };
type Reading = { id: string; facts: Property[]; attestations: string[]; links: Link[] };

/** The sources that name and place it. Its attestations also hold what the books say happened there, which places nothing. */
export const placeSources = (place: Pick<Reading, 'facts'>) => [...new Set(place.facts.flatMap(f => f.evidence))];

export type GraphEvent = Reading & ReturnType<typeof eventIndex>;

const eventSql = `
  SELECT e.id, i.record, h.label, h.category, h.pin, h.pin_edge AS pinEdge, h.presentation
  FROM entity e JOIN history_event h ON h.event = e.id LEFT JOIN event_reader i ON i.event = e.id
  WHERE e.kind = 'EVENT'`;

const properties = `
  SELECT json_group_array(json_object('id', f.id, 'predicate', f.predicate, 'value', json(f.value),
    'evidence', json((SELECT json_group_array(ref) FROM (
      SELECT ref FROM citation WHERE property = f.id ORDER BY ordinal
    )))))
  FROM (SELECT * FROM fact WHERE`;

const linksSql = `
  SELECT r.id, r.kind, r.source, r.target,
    (SELECT json_group_array(ref) FROM (SELECT ref FROM citation WHERE edge = r.id ORDER BY ordinal)) AS refs,
    (${properties} edge = r.id ORDER BY ordinal) f) AS qualifiers
  FROM relation r`;

const factsSql = `
  SELECT e.id,
    (SELECT json_group_array(ref) FROM (SELECT ref FROM citation WHERE subject = e.id ORDER BY ordinal)) AS refs,
    (${properties} subject = e.id ORDER BY ordinal) f) AS facts
  FROM entity e`;

function eventIndex({ record, presentation, ...row }: EventRow) {
  const data: EventIndex = record ? JSON.parse(record) : { years: [], roster: [], moments: [] };
  return { ...row, ...data, ...JSON.parse(presentation) as Presentation };
}

function cited<T extends { id: string; evidence: string[] }>(item: T) {
  if (!item.evidence.length) throw Error('Missing history citation ' + item.id);
  return item;
}

export function graphEvents(db: GraphDb) {
  type FactsRow = { id: string; refs: string; facts: string };

  async function readLinks(id?: string): Promise<Link[]> {
    type Row = Pick<Link, 'id' | 'source' | 'target' | 'kind'> & { refs: string; qualifiers: string };
    const where = id === undefined
      ? " WHERE r.source IN (SELECT id FROM entity WHERE kind IN ('EVENT','PLACE')) OR r.target IN (SELECT id FROM entity WHERE kind IN ('EVENT','PLACE'))"
      : ' WHERE r.source = ? OR r.target = ?';
    const args = id === undefined ? [] : [id, id];
    const rows = await db.getAllAsync<Row>(linksSql + where + ' ORDER BY r.kind, r.id', ...args);
    return rows.map(({ refs, qualifiers, ...edge }) => cited({
      ...edge, evidence: JSON.parse(refs) as string[], qualifiers: (JSON.parse(qualifiers) as Property[]).map(cited),
    }));
  }

  function decode(row: FactsRow, edges: Link[]): Reading {
    const { id } = row;
    const attestations: string[] = JSON.parse(row.refs);
    if (!attestations.length) throw Error('Missing history source ' + id);
    const facts: Property[] = JSON.parse(row.facts);
    return { id, attestations, facts: facts.map(cited), links: edges };
  }

  async function reading(kind: 'EVENT' | 'PLACE', id: string) {
    const row = await db.getFirstAsync<FactsRow>(factsSql + ' WHERE e.kind = ? AND e.id = ?', kind, id);
    return row ? decode(row, await readLinks(id)) : undefined;
  }

  async function byId(id: string): Promise<GraphEvent | undefined> {
    const data = await reading('EVENT', id);
    if (!data) return;
    const row = await db.getFirstAsync<EventRow>(eventSql + ' AND e.id = ?', id);
    if (!row) throw Error('Missing event ' + id);
    return checked(data, row);
  }

  function checked(data: Reading, row: EventRow): GraphEvent {
    const { id } = data;
    const index = eventIndex(row);
    for (const year of index.years) {
      if (!data.facts.some(f => f.predicate === 'event.year' && f.value === year.year && f.evidence.includes(year.ref))) {
        throw Error('Missing event year ' + year.ref);
      }
    }
    const edges = new Map(data.links.map(r => [r.id, r]));
    for (const member of index.roster) {
      if (!member.edges.length || member.edges.some(key => edges.get(key)?.source !== member.person || edges.get(key)?.target !== id)) {
        throw Error('Missing roster evidence ' + member.person);
      }
    }
    return { ...data, ...index };
  }

  async function all() {
    const rows = await db.getAllAsync<FactsRow>(
      factsSql + " WHERE e.kind IN ('EVENT','PLACE') ORDER BY e.id");
    const byEndpoint = new Map<string, Link[]>();
    for (const edge of await readLinks()) {
      for (const endpoint of new Set([edge.source, edge.target])) {
        if (!byEndpoint.has(endpoint)) byEndpoint.set(endpoint, []);
        byEndpoint.get(endpoint)!.push(edge);
      }
    }
    const readings = new Map(rows.map(row => [row.id, decode(row, byEndpoint.get(row.id) ?? [])]));
    const indexes = await db.getAllAsync<EventRow>(eventSql + ' ORDER BY h.rowid');
    const events = indexes.map(row => {
      const data = readings.get(row.id);
      if (!data) throw Error('Missing event ' + row.id);
      readings.delete(row.id);
      return checked(data, row);
    });
    const places = [...readings.values()];
    for (const place of places) if (JSON.parse(place.id)[0] !== 'PLACE') throw Error('Missing event ' + place.id);
    return { events, places };
  }

  async function life(person: string) {
    const rows = await db.getAllAsync<EventRow>(eventSql + `
      AND (EXISTS (SELECT 1 FROM relation WHERE source = ? AND target = e.id AND kind IN
        ('INVOLVED_IN','KILLED_IN','PARTICIPATED_IN','INJURED_IN','ABSENT_FROM'))
        OR EXISTS (SELECT 1 FROM history_mention WHERE person = ? AND event = e.id))
      ORDER BY h.rowid`, person, person);
    const mentions = await db.getAllAsync<{ event: string; witness: string; moment: string }>(
      'SELECT event, witness, moment FROM history_mention WHERE person = ? ORDER BY rowid', person);
    const relations = await readLinks(person);
    return rows.map(eventIndex).flatMap(event => {
      const attendance = event.roster.find(row => row.person === person);
      const edges = relations.filter(r => r.target === event.id &&
        (event.category === 'battle' ? attendance?.edges.includes(r.id) : r.kind === 'INVOLVED_IN'));
      const passages = mentions.filter(m => m.event === event.id);
      if (!edges.length) return [];
      const years = event.years.filter(y => !y.setAside);
      const date = years.find(y => typeof y.year === 'number')?.year ?? event.heading?.value ?? event.context?.year;
      const rank = typeof date === 'number' ? date : event.when?.kind === 'before' ? 0 : event.when?.year;
      if (event.category !== 'story' && rank === undefined) return [];
      return [{ event, rank, attendance, edges, passages }];
    }).sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
  }

  async function names() {
    const rows = await db.getAllAsync<{ person: string; name: string; bukhari: string | null }>(
      'SELECT person, name, bukhari FROM history_name');
    return new Map(rows.map(({ person, name, bukhari }) => [person, {
      name, bukhari: bukhari ? JSON.parse(bukhari) as { at: number; letter: string } : undefined,
    }]));
  }

  return {
    byId, all, life, names,
    event: (slug: string) => byId(JSON.stringify(['EVENT', slug])),
    place: (slug: string) => reading('PLACE', JSON.stringify(['PLACE', slug])),
    async list() {
      return (await db.getAllAsync<EventRow>(eventSql + ' ORDER BY h.rowid')).map(eventIndex);
    },
    async places() {
      return db.getAllAsync<{ id: string }>("SELECT id FROM entity WHERE kind = 'PLACE' ORDER BY id");
    },
    links: (id: string) => readLinks(id),
    source: <T>(ref: string) => evidence<T>(db, ref),
  };
}
