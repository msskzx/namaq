import { deepStrictEqual as equal, ok } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { readDirectory } from '../../../mobile/src/lib/graph/people';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { namesHay } from '../../../shared/tarajimLine';
import { tarjamaOf } from '../../../src/lib/model/tarjama';
import { siyarPages } from '../../../src/lib/model/siyarPages';
import { nodeGraphDb } from '../nodeGraphDb';

export async function verifyPeople(db: DatabaseSync) {
  const people = await readDirectory(nodeGraphDb(db));
  const ids = db.prepare('SELECT person AS id, heading FROM app_biography ORDER BY json_extract(biography, \'$.position\')').all();
  equal(people.map(p => p.slug), ids.map(row => JSON.parse(String(row.id))[1]));
  people.forEach((person, i) => {
    ok(person.fullName?.id);
    equal(ids[i].heading, keyOf('assertion', ...person.fullName.id.split('#')), person.slug);
  });
  const pages = siyarPages();
  const entries = new Map(db.prepare('SELECT person AS id, siyar FROM app_biography WHERE siyar IS NOT NULL').all()
    .map(row => [JSON.parse(String(row.id))[1] as string, JSON.parse(String(row.siyar))]));
  let links = 0;
  for (const person of people) {
    ok(person.name && namesHay(person).length, person.slug);
    equal(entries.get(person.slug), tarjamaOf(person, pages) ?? undefined, person.slug);
    entries.delete(person.slug);
    for (const field of ['parents', 'children', 'siblings', 'spouses', 'companionOf', 'cousins', 'absentFrom', 'battles'] as const) {
      for (const link of person[field]) {
        ok(link.slug && link.id, person.slug + ' ' + field);
        links++;
      }
    }
  }
  equal(entries.size, 0);
  return { profiles: people.length, links };
}

if (process.argv[1]?.endsWith('/phonePeople.ts')) {
  const db = new DatabaseSync('.cache/graph/phone/namaq.db', { readOnly: true });
  void verifyPeople(db).then(result => console.log(JSON.stringify(result))).finally(() => db.close());
}
