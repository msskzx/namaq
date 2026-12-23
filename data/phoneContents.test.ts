import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';

it('holds the people, battles, stories and rows recorded in phone-contents.json', async () => {
  const db = new DatabaseSync('.cache/graph/phone/namaq.db', { readOnly: true });
  try {
    const keys = (sql: string) => db.prepare(sql).all().map(row => String(row.key)).sort();
    const tables = keys("SELECT name AS key FROM sqlite_schema WHERE type='table'");
    const contents = {
      rows: Object.fromEntries(tables.map(name => [name, Number(db.prepare(`SELECT count(*) AS n FROM "${name}"`).get()?.n)])),
      people: keys("SELECT json_extract(person, '$[1]') AS key FROM app_biography"),
      battles: keys("SELECT json_extract(event, '$[1]') AS key FROM history_event WHERE category = 'battle'"),
      stories: keys("SELECT json_extract(event, '$[1]') AS key FROM story"),
    };
    await expect(JSON.stringify(contents, null, 2) + '\n').toMatchFileSnapshot('phone-contents.json');
  } finally {
    db.close();
  }
});
