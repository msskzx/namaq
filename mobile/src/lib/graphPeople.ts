import type { AppPerson as Person, PersonFact as Fact, PersonLink } from '../../../shared/tarajim';
import { biographyEvidence, type BiographyEvidence } from '../../../shared/biographyEvidence';

type GraphDatabase = {
  getAllSync<T>(sql: string, ...parameters: string[]): T[];
  getFirstSync<T>(sql: string, ...parameters: string[]): T | null;
};

type Support = { ref: string; status: string | null };
type Property = Support & { id: string; predicate: string; value: string };
type Link = Support & { id: string; kind: string; source: string; target: string };
type Source = {
  evidence?: BiographyEvidence;
  witness?: { id: string };
};

const propertiesSql = `
  SELECT f.id, f.predicate, f.value, c.ref, json_extract(e.record, '$.evidence.assertion.status') AS status
  FROM fact f JOIN citation c ON c.property = f.id JOIN evidence e ON e.id = c.ref
  WHERE f.subject = ?
  ORDER BY f.ordinal, c.ordinal`;

const linksSql = `
  SELECT r.id, r.kind, r.source, r.target, c.ref, json_extract(e.record, '$.evidence.assertion.status') AS status
  FROM relation r JOIN citation c ON c.edge = r.id JOIN evidence e ON e.id = c.ref
  WHERE r.source = ? OR r.target = ?
  ORDER BY r.kind, r.id, c.ordinal`;

export function graphPeople(db: GraphDatabase) {
  function properties(id: string) {
    return db.getAllSync<Property>(propertiesSql, id).map(row => ({
      ...row, value: JSON.parse(row.value) as string | number | boolean,
    }));
  }

  function links(id: string) {
    return db.getAllSync<Link>(linksSql, id, id).map(({ source, target, ...link }) => ({
      ...link,
      direction: source === id ? 'outgoing' as const : 'incoming' as const,
      other: source === id ? target : source,
    }));
  }

  function person(slug: string) {
    const id = JSON.stringify(['PERSON', slug]);
    if (!db.getFirstSync<{ id: string }>("SELECT id FROM entity WHERE id = ? AND kind = 'PERSON'", id)) return undefined;
    return { id, facts: properties(id), links: links(id) };
  }

  function source(ref: string) {
    const row = db.getFirstSync<{ record: string }>('SELECT record FROM evidence WHERE id = ?', ref);
    if (!row) throw new Error('missing source ' + ref);
    const data: Source = JSON.parse(row.record);
    if ((data.evidence?.id ?? data.witness?.id) !== ref) throw new Error('wrong source ' + ref);
    return data;
  }

  function biography(slug: string) {
    const id = JSON.stringify(['PERSON', slug]);
    const facts = properties(id);
    const sexes = facts.filter(f => f.predicate === 'sex');
    const excluded = new Set(sexes.filter(f => !f.status || f.status === 'DISPUTED').map(f => f.id));
    if (new Set(sexes.map(f => f.value)).size !== 1 || !sexes.some(f => !excluded.has(f.id))) return undefined;
    const readings = facts.flatMap(f => {
      if (f.predicate !== 'name.full') return [];
      const account = biographyEvidence(id, source(f.ref).evidence);
      return account ? [{ ...account, text: f.value, status: f.status }] : [];
    });
    if (!readings.some(r => r.own)) return undefined;
    return { id, facts, readings, links: links(id) };
  }

  return { person, biography, properties, links, source };
}

type DirectoryDatabase = { getAllAsync<T>(sql: string): Promise<T[]> };
type Header = Pick<Person, 'entry' | 'name' | 'vowelled' | 'nasab' | 'fullName'>;
type Row = { owner: string; other: string | null; predicate: string; direction: string; ref: string; display: string };

const directorySql = `
  SELECT p.id, p.biography, f.value AS sex
  FROM entity p JOIN evidence h ON h.id = p.heading JOIN fact f ON f.subject = p.id AND f.predicate = 'sex'
  WHERE p.biography IS NOT NULL GROUP BY p.id HAVING count(DISTINCT f.value) = 1
  ORDER BY json_extract(p.biography, '$.position')`;

const accountsSql = `
  SELECT f.subject AS owner, NULL AS other, f.predicate, 'fact' AS direction, c.ref, c.display
  FROM fact f JOIN citation c ON c.property = f.id JOIN evidence e ON e.id = c.ref WHERE c.display IS NOT NULL
  UNION ALL
  SELECT r.source, r.target, r.kind, 'outgoing', c.ref, c.display
  FROM relation r JOIN citation c ON c.edge = r.id JOIN evidence e ON e.id = c.ref WHERE c.display IS NOT NULL
  UNION ALL
  SELECT r.target, r.source, r.kind, 'incoming', c.ref, c.reverse_display
  FROM relation r JOIN citation c ON c.edge = r.id JOIN evidence e ON e.id = c.ref WHERE c.reverse_display IS NOT NULL`;

export async function readDirectory(db: DirectoryDatabase): Promise<Person[]> {
  const headers = await db.getAllAsync<{ id: string; biography: string; sex: string }>(directorySql);
  const rows = await db.getAllAsync<Row>(accountsSql);
  const profiles = new Map<string, Person>();
  const totals = new Map<string, number>();
  for (const { owner } of rows) totals.set(owner, (totals.get(owner) ?? 0) + 1);
  for (const { id, biography, sex } of headers) {
    const { entry, name, vowelled, nasab, fullName, count, accounts } = JSON.parse(biography) as Header & { count: number; accounts: number };
    if (count !== headers.length || accounts !== (totals.get(id) ?? 0) || !fullName || !entry || !name) throw Error('Incomplete biography ' + id);
    profiles.set(id, {
      slug: JSON.parse(id)[1], name, ...vowelled && { vowelled }, sex: JSON.parse(sex), entry, nasab, fullName,
      kunya: [], laqab: [], nameVariants: [], titles: [], appearance: [], virtues: [], islamAge: [],
      died: { year: [], month: [], age: [], place: [] },
      parents: [], children: [], siblings: [], spouses: [], cousins: [], companionOf: [], battles: [], absentFrom: [], ayat: [],
    });
  }
  if (!profiles.size || !rows.length) throw Error('Empty biography directory');
  for (const { owner, other, predicate, direction, ref, display } of rows) {
    const person = profiles.get(owner);
    if (!person) throw Error('Missing biography ' + owner);
    const { position, reading } = JSON.parse(display) as { position: number; reading: Fact };
    const [, unit, assertion] = JSON.parse(ref);
    const fact = { ...reading, id: unit + '#' + assertion };
    if (other) {
      if (predicate === 'ABOUT_AYAH' || predicate === 'REVEALED_ABOUT') {
        person.ayat[position] = { ...fact, kind: predicate === 'ABOUT_AYAH' ? 'ABOUT' : predicate };
        continue;
      }
      const link: PersonLink = { ...fact, slug: JSON.parse(other)[1], inApp: profiles.has(other), name: (reading as PersonLink).name };
      switch (predicate) {
        case 'CHILD_OF': person[direction === 'incoming' ? 'children' : 'parents'][position] = link; break;
        case 'MARRIED': person.spouses[position] = link; break;
        case 'SIBLING_OF': person.siblings[position] = link; break;
        case 'PATERNAL_COUSIN': person.cousins[position] = link; break;
        case 'COMPANION_OF': person.companionOf[position] = link; break;
        case 'PARTICIPATED_IN': person.battles[position] = link; break;
        case 'ABSENT_FROM': person.absentFrom[position] = link; break;
        default: throw Error('Unexpected biography link ' + predicate);
      }
      continue;
    }
    switch (predicate) {
      case 'name.full': (person.otherNames ??= [])[position] = fact; break;
      case 'name.variant': person.nameVariants[position] = fact; break;
      case 'name.kunya': person.kunya[position] = fact; break;
      case 'name.laqab':
        if ('title' in fact) person.titles[position] = fact as Person['titles'][number];
        else person.laqab[position] = fact;
        break;
      case 'appearance': person.appearance[position] = fact; break;
      case 'virtue': person.virtues[position] = fact; break;
      case 'islam.age': person.islamAge[position] = fact; break;
      case 'died.year': person.died.year[position] = fact; break;
      case 'died.month': person.died.month[position] = fact; break;
      case 'died.age': person.died.age[position] = fact; break;
      case 'died.place': person.died.place[position] = fact; break;
      default: throw Error('Unexpected biography fact ' + predicate);
    }
  }
  return [...profiles.values()];
}
