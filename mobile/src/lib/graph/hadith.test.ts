import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { nodeGraphDb } from '../../../../scripts/graph/nodeGraphDb';
import { graphHadith } from './hadith';

it('finds a hadith by a name typed as one word, only where its words stand side by side', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE route_search(book TEXT, kitab INTEGER, position INTEGER, route INTEGER, n INTEGER, bab INTEGER, search TEXT)');
  const texts = ['ابو بكر قال', 'جاء عمر وابو بكر', 'ابو حفص وبكر', 'قام هانئ'];
  texts.forEach((text, i) => db.prepare("INSERT INTO route_search VALUES ('bukhari', 1, ?, 0, ?, 0, ?)").run(i, i + 1, text));
  const found = async (query: string) => (await graphHadith(nodeGraphDb(db), 'bukhari').search(query)).map(({ n }) => n);
  expect(await found('ابوبكر')).toEqual([1, 2]);
  expect(await found('عمر أبوبكر')).toEqual([2]);
  expect(await found('امهانئ')).toEqual([]);
});
