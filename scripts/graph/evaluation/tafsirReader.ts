import type { DatabaseSync } from 'node:sqlite';
import type { sadiPassages } from '../../../src/lib/knowledge/domains/tafsir';

export function tafsirReader(db:DatabaseSync){
  const select=db.prepare(`SELECT record FROM source_record
    WHERE json_extract(stored,'$.witness.payload.first') IS NOT NULL
      AND json_extract(stored,'$.witness.payload.surah')=?
      AND json_extract(stored,'$.witness.payload.from')<=?
      AND json_extract(stored,'$.witness.payload.to')>=?
    ORDER BY json_extract(stored,'$.witness.payload.ordinal')`);
  return (surah:number,ayah:number):ReturnType<typeof sadiPassages>=>
    select.all(surah,ayah,ayah).map(row=>JSON.parse(String(row.record)).witness.payload);
}
