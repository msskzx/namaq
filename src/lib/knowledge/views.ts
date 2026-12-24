import { fates } from '../model/types';
import type { DatabaseSync } from 'node:sqlite';
import type { Evidence } from './evidence';
import { cousinSide } from '../model/appPeople';

const selected = `
WITH selected AS (
  SELECT value->>'id' id, value->>'unit' unit, value->>'assertion' aid,
    value->>'subjectMention' subjectMention, value->>'objectMention' objectMention, value->>'source' source, value->>'target' target, value->>'kind' kind,
    value->>'forward' kin, value->>'reverse' inverse
  FROM json_each(?)
), links AS (
  SELECT s.* FROM selected s JOIN assertion a ON a.unit=s.unit AND a.id=s.aid AND a.predicate=s.kind
  WHERE a.status NOT IN ('REJECTED','LEGACY') AND a.verification IS NOT 'AS_PRINTED' AND a.subject=s.subjectMention AND a.object=s.objectMention
), roster AS (
  SELECT * FROM links WHERE kind IN ('ABSENT_FROM','PARTICIPATED_IN',${fates.map(kind=>`'${kind}'`).join(',')})
), people AS (
  SELECT * FROM links WHERE kind IN ('CHILD_OF','MARRIED','PATERNAL_COUSIN','SIBLING_OF','COMPANION_OF')
), ties AS (
  SELECT id,source,target,kind,kin,0 reversed FROM people
  UNION ALL SELECT id,target,source,kind,inverse,1 FROM people
), pairs AS (
  SELECT DISTINCT source,target FROM ties WHERE source<target
)
`;

export function selectedViews(db:DatabaseSync,records:Evidence[]) {
  const rows = records.map(({id,unit,assertion,subject,object})=>{
    if (!object || !('object' in assertion.value)) throw new Error('missing endpoint '+id);
    const source = subject.standing ?? subject.identification?.agent;
    const target = object.standing ?? object.identification?.agent ?? object.identification?.event;
    if (!source || !target) throw new Error('unresolved endpoint '+id);
    return {id,unit:unit.id,assertion:assertion.id,subjectMention:subject.mention.id,objectMention:object.mention.id,source,target,kind:assertion.predicate,
      forward:cousinSide(assertion.value,true).kin,reverse:cousinSide(assertion.value,false).kin};
  });
  const payload = JSON.stringify(rows);
  const query = (sql:string)=>db.prepare(selected+sql).all(payload);
  const links = query('SELECT * FROM links ORDER BY id');
  const roster = query('SELECT * FROM roster ORDER BY target,source,id');
  const ties = query('SELECT * FROM ties ORDER BY source,target,id,reversed');
  const pairs = query('SELECT * FROM pairs ORDER BY source,target');
  if (new Set(rows.map(r=>r.id)).size!==rows.length || links.length!==rows.length || roster.length+ties.length/2!==links.length)
    throw new Error('incomplete selected views');
  return {links,roster,ties,pairs};
}
