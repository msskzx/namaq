import { deepStrictEqual as equal, ok } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { readDirectory } from '../../../mobile/src/lib/graph/people';
import { namesHay } from '../../../shared/tarajimLine';
import { tarjamaOf } from '../../../src/lib/model/tarjama';
import { siyarPages } from '../../../src/lib/model/siyarPages';
import { nodeGraphDb } from '../nodeGraphDb';

async function verifyPeople() {
  const db = new DatabaseSync('.cache/graph/phone/namaq.db', { readOnly: true });
  try {
    const people = await readDirectory(nodeGraphDb(db));
    const ids = db.prepare('SELECT id FROM entity WHERE biography IS NOT NULL ORDER BY json_extract(biography, \'$.position\')').all();
    equal(people.map(p => p.slug), ids.map(row => JSON.parse(String(row.id))[1]));
    const pages = siyarPages();
    const entries = new Map(db.prepare('SELECT id, siyar FROM entity WHERE siyar IS NOT NULL').all()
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
  } finally {
    db.close();
  }
}

if (process.argv[1]?.endsWith('/phonePeople.ts')) void verifyPeople().then(result => console.log(JSON.stringify(result)));
