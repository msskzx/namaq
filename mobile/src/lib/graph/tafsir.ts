import { reportId } from '@shared/graphIds';
import type { GraphDb } from './db';

type SadiPassage = {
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
  SELECT record FROM source_record WHERE json_extract(stored,'$.witness.payload.first') IS NOT NULL`;
const rangeSql = `
  AND json_extract(stored,'$.witness.payload.surah') = ?
  AND json_extract(stored,'$.witness.payload.from') <= ?
  AND json_extract(stored,'$.witness.payload.to') >= ?`;
const inBookOrder = " ORDER BY json_extract(stored,'$.witness.payload.ordinal')";

function passageOf({ record }: { record: string }): SadiPassage {
  const passage: SadiPassage = JSON.parse(record).witness.payload;
  const { surah, from, to, first, last, text } = passage;
  const key = reportId('sadi', surah, from, to, first, last);
  if (passage.id !== key || !text.trim()) throw Error('Invalid tafsir passage ' + key);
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
