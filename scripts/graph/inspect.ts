import { DatabaseSync } from 'node:sqlite';
import { resolvePassages,type PassageRow } from '../../mobile/src/lib/graph/passages';
import { phonePath } from './lock';

export function entityReport(slug:string) {
  const db = new DatabaseSync(phonePath,{readOnly:true});
  try {
    const exact = db.prepare('SELECT * FROM entity WHERE id=?').get(slug);
    const matches = exact?[exact]:db.prepare("SELECT * FROM entity WHERE json_extract(id,'$[1]')=? ORDER BY id").all(slug);
    if (matches.length!==1) throw Error(matches.length?'Ambiguous entity, pass its full ID':'Unknown entity '+slug);
    const entity = matches[0];
    const id = String(entity.id);
    const relations = db.prepare('SELECT * FROM relation WHERE source=? OR target=? ORDER BY id').all(id,id);
    const facts = db.prepare('SELECT * FROM fact WHERE subject=? OR edge IN (SELECT id FROM relation WHERE source=? OR target=?) ORDER BY id').all(id,id,id);
    const citations = db.prepare(`WITH edges AS (SELECT id FROM relation WHERE source=? OR target=?)
      SELECT * FROM citation WHERE subject=? OR edge IN edges OR property IN
      (SELECT id FROM fact WHERE subject=? OR edge IN edges) ORDER BY subject,edge,property,ordinal`).all(id,id,id,id);
    const resolve = resolvePassages(db.prepare('SELECT * FROM source_passage').all() as PassageRow[]);
    const read = db.prepare('SELECT record FROM source_record WHERE id=?');
    const evidence = Object.fromEntries([...new Set(citations.map(c=>String(c.ref)))].map(ref=>
      [ref,resolve(JSON.parse(String(read.get(ref)?.record)))]));
    return {entity,relations,facts,citations,evidence};
  } finally { db.close(); }
}
