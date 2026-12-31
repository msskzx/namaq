import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { readHistory } from '../../../mobile/src/lib/graph/history';
import { graphEvents, placeSources } from '../../../mobile/src/lib/graph/events';
import { graphStories } from '../../../mobile/src/lib/graph/stories';
import { sqliteWriter } from '../writers/sqlite';
import { nodeGraphDb } from '../nodeGraphDb';

async function history(run: (db: DatabaseSync) => Promise<void>) {
  const dir = mkdtempSync(join(tmpdir(), 'phone-history-'));
  try {
    await sqliteWriter.write(dir, { schema: 1, target: 'preview', projection: 'integrated' }, 'fixture', []);
    const db = new DatabaseSync(join(dir, 'content.sqlite'));
    try {
      db.exec(`
        INSERT INTO entity VALUES ('e','EVENT'), ('p','PERSON');
        CREATE TABLE history_event(event,label,category,pin,pin_edge,presentation);
        INSERT INTO history_event VALUES ('e','خبر','battle',NULL,NULL,'{}');
      `);
      await run(db);
    } finally {
      db.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

it('keeps competing years and both directions of a qualified roster account', () => history(async db => {
  db.exec(`
    INSERT INTO evidence VALUES ('a','{"evidence":{"id":"a"}}'), ('b','{"evidence":{"id":"b"}}');
    INSERT INTO relation VALUES ('r','PARTICIPATED_IN','p','e');
    INSERT INTO fact VALUES ('one','e',NULL,0,'EVENT_DATE','year','4'), ('two','e',NULL,1,'EVENT_DATE','year','5'),
      ('side',NULL,'r',0,'with',NULL,'"p"');
    INSERT INTO citation VALUES ('e',NULL,NULL,0,'a'),(NULL,'r',NULL,0,'a'),(NULL,'r',NULL,1,'b'),
      (NULL,NULL,'one',0,'a'), (NULL,NULL,'two',0,'b'), (NULL,NULL,'side',0,'b');
  `);
  const years = [{ year: 4, ref: 'a', disputed: true, setAside: false }, { year: 5, ref: 'b', disputed: true, setAside: true }];
  const reader = graphEvents(nodeGraphDb(db));
  expect((await reader.byId('e'))?.facts.map(f => f.value)).toEqual([4, 5]);
  db.prepare('INSERT INTO event_reader VALUES (?,?)').run('e', JSON.stringify({
    years, roster: [{ person: 'p', edges: ['r'] }], moments: [],
  }));
  const event = await reader.byId('e');
  expect((await reader.all()).events).toEqual([event]);
  expect(event?.years).toEqual(years);
  expect(event?.links).toEqual(await reader.links('p'));
  expect(event?.links.map(l=>l.evidence)).toEqual([['a','b']]);
  expect(event?.links[0].qualifiers[0].evidence).toEqual(['b']);
  db.exec("DELETE FROM citation WHERE property='side'");
  await expect(reader.byId('e')).rejects.toThrow('Missing history citation');
  await expect(reader.all()).rejects.toThrow('Missing history citation');
}));

it('shows only selected pin citations while retaining the other accounts on the location edge', () => history(async db => {
  db.exec(`
    CREATE TABLE history_name(person,name,bukhari);
    UPDATE entity SET id='["EVENT","raid"]' WHERE id='e';
    UPDATE history_event SET event='["EVENT","raid"]',pin='["PLACE","town"]',pin_edge='r',presentation='{"pinRefs":["a"]}';
    INSERT INTO entity VALUES ('["PLACE","town"]','PLACE');
    INSERT INTO evidence VALUES
      ('a','{"witness":{"id":"a","payload":{"source":"geonames","citation":"GeoNames 1"}}}'),
      ('b','{"witness":{"id":"b","payload":{"source":"geonames","citation":"GeoNames 2"}}}'),
      ('site','{"witness":{"id":"site","payload":{"source":"geonames","citation":"GeoNames 3"}}}');
    INSERT INTO relation VALUES ('r','HAPPENED_AT','["EVENT","raid"]','["PLACE","town"]');
    INSERT INTO fact VALUES ('name','["PLACE","town"]',NULL,0,'NAME','full','"بلدة"'),
      ('lat','["PLACE","town"]',NULL,1,'LATITUDE',NULL,'33'),('lon','["PLACE","town"]',NULL,2,'LONGITUDE',NULL,'36');
    INSERT INTO citation VALUES ('["EVENT","raid"]',NULL,NULL,0,'a'),('["PLACE","town"]',NULL,NULL,0,'site'),
      (NULL,'r',NULL,0,'b'),(NULL,'r',NULL,1,'a'),(NULL,NULL,'name',0,'site'),(NULL,NULL,'lat',0,'site'),(NULL,NULL,'lon',0,'site');
  `);
  const source=nodeGraphDb(db);
  expect((await graphEvents(source).links('["EVENT","raid"]'))[0].evidence).toEqual(['b','a']);
  const {battles}=await readHistory(source);
  expect(battles[0].place?.refs.map(r=>r.url)).toEqual(['https://www.geonames.org/1','https://www.geonames.org/3']);
  db.exec(`UPDATE history_event SET presentation='{"pinRefs":["site"]}'`);
  await expect(readHistory(source)).rejects.toThrow('Detached map pin');
}));

it('cites for a place the sources that place it, not the report of a man who died there', () => history(async db => {
  db.exec(`
    INSERT INTO entity VALUES ('["PLACE","damascus"]','PLACE');
    INSERT INTO evidence VALUES ('died','{"evidence":{"id":"died"}}'), ('yaqut','{"witness":{"id":"yaqut"}}'), ('geonames','{"witness":{"id":"geonames"}}');
    INSERT INTO relation VALUES ('tie','DIED_AT','p','["PLACE","damascus"]');
    INSERT INTO fact VALUES ('name','["PLACE","damascus"]',NULL,0,'NAME','full','"دمشق"'), ('lat','["PLACE","damascus"]',NULL,1,'LATITUDE',NULL,'33.5');
    INSERT INTO citation VALUES ('e',NULL,NULL,0,'died'), ('["PLACE","damascus"]',NULL,NULL,0,'died'), ('["PLACE","damascus"]',NULL,NULL,1,'yaqut'),
      (NULL,'tie',NULL,0,'died'), (NULL,NULL,'name',0,'yaqut'), (NULL,NULL,'lat',0,'geonames');
  `);
  const { places: [place] } = await graphEvents(nodeGraphDb(db)).all();
  expect(place.attestations).toContain('died');
  expect(placeSources(place)).toEqual(['yaqut', 'geonames']);
}));

it('opens the selected alternate passage at its printed offset and rejects unattested text', () => history(async db => {
  const reports = ['خبر', 'قول'].map((quote, index) => {
    const id = String(index);
    const witness = JSON.stringify(['canonical', id]);
    const span = { start: 8, end: 8 + quote.length };
    const payload = { id, name: 'خبر', event: 'e', origin: 'catalog', quote, ...span,
      pages: [{ page: 5 }], moments: [{ ...span, turns: [{ text: quote }] }] };
    db.prepare('INSERT INTO evidence VALUES (?,?)').run(witness, JSON.stringify({ witness: { id: witness, payload } }));
    db.prepare('INSERT INTO citation VALUES (?,NULL,NULL,?,?)').run('e', index, witness);
    return { witness, moments: [{ ...span, id, title: quote }] };
  });
  db.prepare("INSERT INTO story VALUES ('e',0,'باب','[]','خبر قول',NULL,?)").run(JSON.stringify(reports));
  const reader = graphStories(nodeGraphDb(db));
  expect(await reader.all()).toEqual([await reader.byId('e')]);
  expect((await reader.search('خبر'))[0].moment).toBe('0');
  expect((await reader.moment('e', '1'))?.moment.text).toBe('قول');
  db.exec('DELETE FROM citation WHERE ordinal=1');
  await expect(reader.byId('e')).rejects.toThrow('Unattested story');
  await expect(reader.all()).rejects.toThrow('Unattested story');
}));
