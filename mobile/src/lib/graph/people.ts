import type { GraphDb } from './db';
import type { AppPerson as Person, PersonFact as Fact, PersonLink } from '@shared/tarajim';

type Header = Pick<Person, 'entry' | 'name' | 'vowelled' | 'nasab' | 'fullName'>;
type Row = { owner: string; other: string | null; predicate: string; direction: string; ref: string; display: string };

const directorySql = `
  SELECT p.person AS id, p.biography, f.value AS sex
  FROM app_biography p JOIN evidence h ON h.id = p.heading JOIN fact f ON f.subject = p.person AND f.predicate = 'sex'
  GROUP BY p.person HAVING count(DISTINCT f.value) = 1
  ORDER BY json_extract(p.biography, '$.position')`;

const accountsSql = `
  SELECT f.subject AS owner, NULL AS other, f.predicate, 'fact' AS direction, c.ref, a.display
  FROM fact f JOIN app_citation a ON a.property = f.id
  JOIN citation c ON c.property = a.property AND c.ordinal = a.ordinal JOIN evidence e ON e.id = c.ref WHERE a.display IS NOT NULL
  UNION ALL
  SELECT r.source, r.target, r.kind, 'outgoing', c.ref, a.display
  FROM relation r JOIN app_citation a ON a.edge = r.id
  JOIN citation c ON c.edge = a.edge AND c.ordinal = a.ordinal JOIN evidence e ON e.id = c.ref WHERE a.display IS NOT NULL
  UNION ALL
  SELECT r.target, r.source, r.kind, 'incoming', c.ref, a.reverse_display
  FROM relation r JOIN app_citation a ON a.edge = r.id
  JOIN citation c ON c.edge = a.edge AND c.ordinal = a.ordinal JOIN evidence e ON e.id = c.ref WHERE a.reverse_display IS NOT NULL`;

export async function readDirectory(db: Pick<GraphDb, 'getAllAsync'>): Promise<Person[]> {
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
      parents: [], children: [], siblings: [], spouses: [], cousins: [], pacts: [], milkSiblings: [], companionOf: [], battles: [], absentFrom: [], ayat: [],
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
        case 'PACT_BROTHER': person.pacts[position] = link; break;
        case 'MILK_SIBLING_OF': person.milkSiblings[position] = link; break;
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
