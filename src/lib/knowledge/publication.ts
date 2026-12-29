import { z } from 'zod';
import { supportedRoutes } from '../model/reportJudgment';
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
export type Exclusion = {id:string;reason:'as printed'|'challenged support'|'rejected'|'legacy'|'unresolved'|'missing attestation'|'unpublished'|'expired'|'pending'|'reserved'};

export function selectRevisions<T>(records: T[], input: Policy, describe:(record:T)=>{id:string;hash:string;status?:string;hold?:Exclusion['reason']}) {
  const policy = policySchema.parse(input);
  if (policy.target === 'prod' && !policy.reviews) throw new Error('Prod requires review records');
  const selected: (Omit<Selected,'evidence'> & {record:T})[] = [];
  const excluded: Exclusion[] = [];
  const publications=Map.groupBy(policy.publications,p=>p.record);
  const reviews=Map.groupBy(policy.reviews??[],r=>r.record);
  const seen = new Set<string>();
  for (const record of records) {
    const {id,hash,status,hold} = describe(record);
    if (seen.has(id)) throw new Error('duplicate evidence '+id);
    seen.add(id);
    const published = publications.get(id)?.find(p => p.revision === hash);
    const history = reviews.get(id) ?? [];
    const current = history.find(r => r.revision === hash);
    if (status === 'REJECTED') excluded.push({id,reason:'rejected'});
    else if (status === 'LEGACY') excluded.push({id,reason:'legacy'});
    else if (hold) excluded.push({id,reason:hold});
    else if (!published) excluded.push({id,reason:'unpublished'});
    else if (policy.target === 'prod' && !current) excluded.push({id,reason:history.length ? 'expired':'pending'});
    else selected.push({record,hash,publication:published,review:current});
  }
  return {target:policy.target,selected,excluded};
}

export function evidenceHold(evidence: Evidence) {
  const { assertion, reportJudgments, withheldStatements } = evidence;
  if (assertion.verification === 'AS_PRINTED') return 'as printed';
  if (!reportJudgments) return;
  const routes = supportedRoutes(assertion, reportJudgments);
  if (!routes.length) return 'challenged support';
  if (!withheldStatements) return;
  if (assertion.verification !== 'CHECKED') return 'challenged support';
  const { value } = assertion;
  const spans = 'spans' in value ? [...value.spans] : [];
  if ('parsed' in value && value.yearFrom) spans.push(value.yearFrom);
  if ('parsed' in value && value.decadeFrom) spans.push(value.decadeFrom);
  if ('object' in value && value.said) spans.push(value.said);
  if ('object' in value && value.word) spans.push(value.word.span);
  const endpoints = 'object' in value ? [assertion.subject, value.object, ...(value.with ? [value.with] : [])] : [assertion.subject];
  function identity(id: string) {
    const matches = evidence.identifications.filter(i => i.mention === id);
    if (matches.length !== 1) return;
    const [match] = matches;
    if (match.status !== 'PROPOSED' || !match.basis.length) return;
    const keys = [match.agent, match.event, match.place, match.ayat];
    if (keys.filter(Boolean).length === 1) return JSON.stringify(keys);
  }
  for (const route of routes) {
    const quotes = evidence.statements.filter(s => route.includes(s.statement.id)).flatMap(s => s.quotes);
    function covered(id: string) {
      const citation = evidence.citations.find(c => c.unit === evidence.unit.id && c.selector.id === id);
      if (!citation) return false;
      const [page, start, end] = JSON.parse(citation.anchor);
      return quotes.some(q => {
        const [key, from, to] = JSON.parse(q.anchor);
        return key === page && Number(from) <= Number(start) && Number(end) <= Number(to);
      });
    }
    if (!spans.every(covered)) return 'challenged support';
    for (const id of endpoints) {
      const endpoint = evidence.mentions.find(m => m.id === id);
      if (!endpoint) return 'challenged support';
      if (covered(endpoint.parent)) continue;
      const key = identity(id);
      if (!key || !evidence.mentions.some(m => m.role === endpoint.role && identity(m.id) === key && covered(m.parent))) {
        return 'challenged support';
      }
    }
  }
}

export function select(records: Evidence[], input: Policy) {
  const result=selectRevisions(records,input,e=>({id:e.id,hash:revision(e),status:e.assertion.status,hold:evidenceHold(e)}));
  return {...result,selected:result.selected.map(({record,...rest})=>({evidence:record,...rest}))};
}
