import type { GraphDb } from './db';

export type SadiPassage = {
  id: string;
  surah: number;
  from: number;
  to: number;
  first: number;
  last: number;
  ordinal: number;
  text: string;
  source: {
    edition: string;
    editor: string;
    publisher: string;
    version: string;
    path: string;
    hash: string;
    pinned: Record<string, string>;
  };
};

const passagesSql = `
  SELECT record FROM evidence WHERE json_extract(record,'$.witness.payload.first') IS NOT NULL`;
const rangeSql = `
  AND json_extract(record,'$.witness.payload.surah') = ?
  AND json_extract(record,'$.witness.payload.from') <= ?
  AND json_extract(record,'$.witness.payload.to') >= ?`;
const inBookOrder = " ORDER BY json_extract(record,'$.witness.payload.ordinal')";

function passageOf({ record }: { record: string }): SadiPassage {
  const passage: SadiPassage = JSON.parse(record).witness.payload;
  const { surah, from, to, first, last } = passage;
  const key = JSON.stringify(['COMMENTARY', 'sadi', ...[surah, from, to, first, last].map(String)]);
  if (passage.id !== key || !passage.text.trim()) throw Error('Invalid tafsir passage ' + key);
  return passage;
}

export function tafsirReader(db: GraphDb) {
  return async (surah: number, ayah: number) => {
    const rows = await db.getAllAsync<{ record: string }>(passagesSql + rangeSql + inBookOrder, surah, ayah, ayah);
    return rows.map(passageOf);
  };
}

export async function allTafsir(db: GraphDb) {
  return (await db.getAllAsync<{ record: string }>(passagesSql + inBookOrder)).map(passageOf);
}
