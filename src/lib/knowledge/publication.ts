import { z } from 'zod';
import { revision } from './closure';
import { heldBack } from '../model/types';
import type { Evidence } from './evidence';

const required = z.string().trim().min(1);
const publication = z.strictObject({id:required,record:required,revision:required});
const review = publication.extend({reviewer:required,qualification:required,date:required});
const policySchema = z.strictObject({
  target:z.enum(['preview','prod']),
  publications:z.array(publication),
  reviews:z.array(review).optional(),
});

export type Policy = z.infer<typeof policySchema>;
export type Selected = {evidence:Evidence; hash:string; publication:z.infer<typeof publication>; review?:z.infer<typeof review>};
export type Exclusion = {id:string;reason:'rejected'|'legacy'|'as printed'|'unresolved'|'missing attestation'|'unpublished'|'expired'|'pending'|'reserved'};

export const heldReasons = {REJECTED:'rejected',LEGACY:'legacy',AS_PRINTED:'as printed'} as const;

export function selectRevisions<T>(records: T[], input: Policy, describe:(record:T)=>{id:string;hash:string;held?:keyof typeof heldReasons}) {
  const policy = policySchema.parse(input);
  if (policy.target === 'prod' && !policy.reviews) throw new Error('Prod requires review records');
  const selected: (Omit<Selected,'evidence'> & {record:T})[] = [];
  const excluded: Exclusion[] = [];
  const publications=Map.groupBy(policy.publications,p=>p.record);
  const reviews=Map.groupBy(policy.reviews??[],r=>r.record);
  const seen = new Set<string>();
  for (const record of records) {
    const {id,hash,held} = describe(record);
    if (seen.has(id)) throw new Error('duplicate evidence '+id);
    seen.add(id);
    const published = publications.get(id)?.find(p => p.revision === hash);
    const history = reviews.get(id) ?? [];
    const current = history.find(r => r.revision === hash);
    if (held) excluded.push({id,reason:heldReasons[held]});
    else if (!published) excluded.push({id,reason:'unpublished'});
    else if (policy.target === 'prod' && !current) excluded.push({id,reason:history.length ? 'expired':'pending'});
    else selected.push({record,hash,publication:published,review:current});
  }
  return {target:policy.target,selected,excluded};
}

export function select(records: Evidence[], input: Policy) {
  const result=selectRevisions(records,input,e=>({id:e.id,hash:revision(e),held:heldBack(e.assertion)}));
  return {...result,selected:result.selected.map(({record,...rest})=>({evidence:record,...rest}))};
}
