import { z } from 'zod';
import { revision } from './closure';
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
export type Exclusion = {id:string;reason:'rejected'|'legacy'|'unresolved'|'missing attestation'|'unpublished'|'expired'|'pending'|'reserved'};

export function select(records: Evidence[], input: Policy) {
  const policy = policySchema.parse(input);
  if (policy.target === 'prod' && !policy.reviews) throw new Error('Prod requires review records');
  const selected: Selected[] = [];
  const excluded: Exclusion[] = [];
  const seen = new Set<string>();
  for (const evidence of records) {
    const {id,assertion} = evidence;
    if (seen.has(id)) throw new Error('duplicate evidence '+id);
    seen.add(id);
    const hash = revision(evidence);
    const published = policy.publications.find(p => p.record === id && p.revision === hash);
    const history = policy.reviews?.filter(r => r.record === id) ?? [];
    const current = history.find(r => r.revision === hash);
    if (assertion.status === 'REJECTED') excluded.push({id,reason:'rejected'});
    else if (assertion.status === 'LEGACY') excluded.push({id,reason:'legacy'});
    else if (!published) excluded.push({id,reason:'unpublished'});
    else if (policy.target === 'prod' && !current) excluded.push({id,reason:history.length ? 'expired':'pending'});
    else selected.push({evidence,hash,publication:published,review:current});
  }
  return {target:policy.target,selected,excluded};
}
