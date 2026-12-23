import { evidence, type GraphDb } from './db';

export type EventYear = { year: number | string; ref: string; disputed: boolean; setAside: boolean };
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
type AuthoredSource = { key: string; anchor: string; quote: string; book: string; url: string };
type Presentation = {
  grouping?: { value: string; sources: AuthoredSource[] };
  heading?: { id: string; hash: string; subject: string; value: number; sources: { book: string; at?: string; quote?: string; url?: string }[] };
  context?: { year: number; sources: AuthoredSource[] };
};
type EventRow = {
  id: string; record: string | null; label: string; category: 'event' | 'story' | 'battle';
  pin: string | null; pinEdge: string | null; presentation: string;
};
type Property = { id: string; predicate: string; value: string | number | boolean; evidence: string[] };
type Link = { id: string; kind: string; source: string; target: string; evidence: string[]; qualifiers: Property[] };
type Reading = { id: string; facts: Property[]; attestations: string[]; links: Link[] };
export type GraphEvent = Reading & ReturnType<typeof eventIndex>;
export type GraphPlace = Reading;

const eventSql = `
  SELECT e.id, i.record, h.label, h.category, h.pin, h.pin_edge AS pinEdge, h.presentation
  FROM entity e JOIN history_event h ON h.event = e.id LEFT JOIN event_reader i ON i.event = e.id
  WHERE e.kind = 'EVENT'`;

const properties = `
  SELECT json_group_array(json_object('id', f.id, 'predicate', f.predicate, 'value', json(f.value),
    'evidence', (SELECT json_group_array(ref) FROM (
      SELECT ref FROM citation WHERE property = f.id ORDER BY ordinal
    ))))
  FROM (SELECT * FROM fact WHERE`;

const linksSql = `
  SELECT r.id, r.kind, r.source, r.target,
    (SELECT json_group_array(ref) FROM (SELECT ref FROM citation WHERE edge = r.id ORDER BY ordinal)) AS refs,
    (${properties} edge = r.id ORDER BY ordinal) f) AS qualifiers
  FROM relation r WHERE r.source = ? OR r.target = ? ORDER BY r.kind, r.id`;

const factsSql = `
  SELECT e.id,
    (SELECT json_group_array(ref) FROM (SELECT ref FROM citation WHERE subject = e.id ORDER BY ordinal)) AS refs,
    (${properties} subject = e.id ORDER BY ordinal) f) AS facts
  FROM entity e WHERE e.kind = ? AND e.id = ?`;

function eventIndex({ record, presentation, ...row }: EventRow) {
  const data: EventIndex = record ? JSON.parse(record) : { years: [], roster: [], moments: [] };
  return { ...row, ...data, ...JSON.parse(presentation) as Presentation };
}

function cited<T extends { id: string; evidence: string[] }>(item: T) {
  if (!item.evidence.length) throw Error('Missing history citation ' + item.id);
  return item;
}

export function graphEvents(db: GraphDb) {
  async function links(id: string): Promise<Link[]> {
    type Row = Pick<Link, 'id' | 'source' | 'target' | 'kind'> & { refs: string; qualifiers: string };
    const rows = await db.getAllAsync<Row>(linksSql, id, id);
    return rows.map(({ refs, qualifiers, ...edge }) => cited({
      ...edge, evidence: JSON.parse(refs) as string[], qualifiers: (JSON.parse(qualifiers) as Property[]).map(cited),
    }));
  }

  async function reading(kind: 'EVENT' | 'PLACE', id: string): Promise<Reading | undefined> {
    const row = await db.getFirstAsync<{ refs: string; facts: string }>(factsSql, kind, id);
    if (!row) return;
    const attestations: string[] = JSON.parse(row.refs);
    if (!attestations.length) throw Error('Missing history source ' + id);
    const facts: Property[] = JSON.parse(row.facts);
    return { id, attestations, facts: facts.map(cited), links: await links(id) };
  }

  async function byId(id: string): Promise<GraphEvent | undefined> {
    const data = await reading('EVENT', id);
    if (!data) return;
    const row = await db.getFirstAsync<EventRow>(eventSql + ' AND e.id = ?', id);
    if (!row) throw Error('Missing event ' + id);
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

  async function life(person: string) {
    const rows = await db.getAllAsync<EventRow>(eventSql + `
      AND (EXISTS (SELECT 1 FROM relation WHERE source = ? AND target = e.id AND kind IN
        ('INVOLVED_IN','KILLED_IN','PARTICIPATED_IN','INJURED_IN','ABSENT_FROM'))
        OR EXISTS (SELECT 1 FROM history_mention WHERE person = ? AND event = e.id))
      ORDER BY h.category DESC, e.id`, person, person);
    const mentions = await db.getAllAsync<{ event: string; witness: string; moment: string }>(
      'SELECT event, witness, moment FROM history_mention WHERE person = ? ORDER BY rowid', person);
    const relations = await links(person);
    return rows.map(eventIndex).flatMap(event => {
      const attendance = event.roster.find(row => row.person === person);
      const edges = relations.filter(r => r.target === event.id &&
        (event.category === 'battle' ? attendance?.edges.includes(r.id) : r.kind === 'INVOLVED_IN'));
      const passages = mentions.filter(m => m.event === event.id);
      if (!edges.length && !passages.length) return [];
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
    byId, life, names,
    event: (slug: string) => byId(JSON.stringify(['EVENT', slug])),
    place: (slug: string) => reading('PLACE', JSON.stringify(['PLACE', slug])),
    async list() {
      return (await db.getAllAsync<EventRow>(eventSql + ' ORDER BY e.id')).map(eventIndex);
    },
    async places() {
      return db.getAllAsync<{ id: string }>("SELECT id FROM entity WHERE kind = 'PLACE' ORDER BY id");
    },
    links,
    source: <T>(ref: string) => evidence<T>(db, ref),
  };
}
