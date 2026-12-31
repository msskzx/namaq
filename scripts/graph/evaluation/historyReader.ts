import { resolvePassages, type PassageRow } from '../../../mobile/src/lib/graph/passages';
import { nodeGraphDb } from '../nodeGraphDb';
import { biographyEvidence } from '../../../shared/biographyEvidence';
import type { DatabaseSync } from 'node:sqlite';
import type { Evidence } from '../../../src/lib/knowledge/evidence';
import type { Witness } from '../assembly/books';
import type { EventIndex } from '../assembly/events';

type RecordSource={evidence:Evidence}|{witness:Witness};

type Support = { ref: string; status: string | null };
type Property = Support & { id: string; predicate: string; role: string | null; value: string };
type Link = Support & { id: string; kind: string; source: string; target: string };

const propertiesSql = `
  SELECT f.id, f.predicate, f.role, f.value, c.ref, json_extract(e.record, '$.evidence.assertion.status') AS status
  FROM fact f JOIN citation c ON c.property = f.id JOIN evidence e ON e.id = c.ref
  WHERE f.subject = ?
  ORDER BY f.ordinal, c.ordinal`;

const linksSql = `
  SELECT r.id, r.kind, r.source, r.target, c.ref, json_extract(e.record, '$.evidence.assertion.status') AS status
  FROM relation r JOIN citation c ON c.edge = r.id JOIN evidence e ON e.id = c.ref
  WHERE r.source = ? OR r.target = ?
  ORDER BY r.kind, r.id, c.ordinal`;

export function historyReader(db: DatabaseSync) {
  const sourceDb = nodeGraphDb(db);

  function properties(id: string) {
    return sourceDb.getAllSync<Property>(propertiesSql, id).map(row => ({
      ...row, value: JSON.parse(row.value) as string | number | boolean,
    }));
  }

  function links(id: string) {
    const rows=sourceDb.getAllSync<Link>(linksSql, id, id);
    return [...Map.groupBy(rows,row=>row.id).values()].map(group=>{
      const {id:edge,kind,source,target}=group[0];
      return {id:edge,kind,accounts:group.map(({ref,status})=>({ref,status})),
        direction:source===id?'outgoing' as const:'incoming' as const,
        other:source===id?target:source};
    });
  }

  function person(slug: string) {
    const id = JSON.stringify(['PERSON', slug]);
    if (!sourceDb.getFirstSync<{ id: string }>("SELECT id FROM entity WHERE id = ? AND kind = 'PERSON'", id)) return undefined;
    return { id, facts: properties(id), links: links(id) };
  }

  const resolve = resolvePassages(sourceDb.getAllSync<PassageRow>('SELECT * FROM source_passage'));
  function source(ref: string) {
    const row = sourceDb.getFirstSync<{ record: string }>('SELECT record FROM source_record WHERE id = ?', ref);
    if (!row) throw new Error('missing source ' + ref);
    const data = resolve<RecordSource>(JSON.parse(row.record));
    if (('evidence' in data ? data.evidence?.id : data.witness?.id) !== ref) throw new Error('wrong source ' + ref);
    return data;
  }

  function biography(slug: string) {
    const id = JSON.stringify(['PERSON', slug]);
    const facts = properties(id);
    const sexes = facts.filter(f => f.predicate === 'SEX');
    const excluded = new Set(sexes.filter(f => !f.status || f.status === 'DISPUTED').map(f => f.id));
    if (new Set(sexes.map(f => f.value)).size !== 1 || !sexes.some(f => !excluded.has(f.id))) return undefined;
    const readings = facts.flatMap(f => {
      if (f.predicate !== 'NAME' || f.role !== 'full') return [];
      const record = source(f.ref);
      const account = biographyEvidence(id, 'evidence' in record ? record.evidence : undefined);
      return account ? [{ ...account, text: f.value, status: f.status }] : [];
    });
    if (!readings.some(r => r.own)) return undefined;
    return { id, facts, readings, links: links(id) };
  }

  const events=db.prepare('SELECT record FROM event_reader WHERE event=?');
  function event(id:string):Omit<EventIndex[number],'event'>|undefined{
    const row=events.get(id);
    return row&&JSON.parse(String(row.record));
  }
  return {
    event,
    moment(id:string,moment:string){
      return event(id)?.moments.find(m=>m.id===moment);
    },
    person,
    biography,
    properties,
    links,
    source,
  };
}
