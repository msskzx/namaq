import { existsSync, readFileSync } from 'node:fs';
import { z } from 'zod';
import { loadGlossary, readingPredicate } from '../../../src/lib/glossary/registry';
import { canonical, digest } from '../assembly/records';
import { eventPassages } from '../extraction/entry';
import { projectExcerpts } from '../extraction/sourcedReadings';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { readingEvidence } from '../extraction/sourcedReadingsEvidence';
import { inputSchema, type Input, type ReadingEvidence } from '../extraction/sourcedReadingsSchema';
import { requireFreshReview, review, writeReviews } from './review';

const path = 'data/graph/readings/excerpt-reviews.json';
const record = z.strictObject({ id:z.string().min(1), revision:z.string().regex(/^[a-f0-9]{64}$/), review });
const reviews = z.array(record);
type Records = z.infer<typeof reviews>;

export function excerptRecords() {
  return existsSync(path) ? reviews.parse(JSON.parse(readFileSync(path,'utf8'))) : [];
}

function windowFor(payload:ReadingEvidence) {
  if ('entry' in payload.reading) return [];
  const coordinates = payload.spans.map(span=>span.anchor.split(/\/|-p/).map(Number));
  const volume = coordinates[0][0];
  if (coordinates.some(([v])=>v!==volume)) throw Error('Unrelated source volume '+payload.id);
  const pages = coordinates.map(([,page])=>page);
  const first = Math.min(...pages);
  return Array.from({length:Math.max(...pages)-first+1},(_,i)=>volume+'/'+(first+i));
}

function dependencies({siyar}:Input, row:ReadingEvidence['reading']) {
  if ('entry' in row) return [];
  if ('source' in row) return [siyar.personNames[row.source[0]],siyar.personNames[row.target[0]]];
  const targets = 'earlier' in row ? row.earlier : 'later' in row ? [row.later] : 'target' in row ? [row.target] : [];
  const actors = 'actions' in row ? row.actions.flatMap(a=>'target' in a ? [a.source,a.target] : [a.source]) : [];
  return [
    ...[row.event,...targets].map(id=>siyar.eventNames[id]),
    ...actors.map(a=>a.scope==='shared' ? siyar.personNames[a.key] : siyar.eventActors[row.event]?.[a.key]),
  ];
}

export function excerptJobs(input:unknown = JSON.parse(readFileSync('data/graph/readings/sourced-readings.json','utf8'))) {
  const data = inputSchema.parse(input);
  const pages = new Map<string,string>();
  const rules = loadGlossary();
  const evidence = readingEvidence(data);
  const graph = projectExcerpts(evidence);
  return evidence.map(payload=>{
    const row = payload.reading;
    const sources = windowFor(payload);
    const context = sources.map(page=>{
      if (!pages.has(page)) pages.set(page,digest(canonical(eventPassages([page]).paragraphs)));
      return pages.get(page);
    });
    const predicates = row.kind==='ACTION' ? row.actions.map(a=>a.kind) : [row.kind];
    const ref = keyOf('canonical',payload.id);
    const used = new Set<string>(predicates);
    for (const edge of graph.relations) {
      if (edge.evidence.includes(ref)) for (const fact of edge.qualifiers) used.add(fact.predicate);
    }
    const guide = rules.filter(d=>used.has(readingPredicate(d)) &&
      (row.kind!=='NAME' || d.kind!=='vocabulary' || !d.owner || d.owner==='PLACE'));
    const revision = digest(canonical({payload,context,guide,identities:dependencies(data,row)}));
    return {id:payload.id,revision,payload,sources,guide};
  });
}

type Job = ReturnType<typeof excerptJobs>[number];

export function validateExcerptReviews(jobs:Job[], records:Records, previous:Records=[]) {
  const byId = new Map(records.map(r=>[r.id,r]));
  const prior = new Map(previous.map(r=>[r.id,r]));
  if (byId.size!==records.length || byId.size!==jobs.length || new Set(jobs.map(j=>j.id)).size!==jobs.length)
    throw Error('Expected one review per excerpt');
  const priorRuns = previous.map(r=>r.review);
  for (const {id,revision,payload} of jobs) {
    const saved = byId.get(id);
    if (!saved || saved.revision!==revision) throw Error('Missing or stale excerpt review '+id);
    const issue = saved.review.issue;
    if (issue && (!issue.quote.trim() || !payload.spans.some(s=>s.anchor===issue.page && s.passage.slice(s.start,s.end).includes(issue.quote))))
      throw Error('Unbound excerpt question '+id);
    const old = prior.get(id);
    if (!old || old.revision!==revision || canonical(old.review)!==canonical(saved.review))
      requireFreshReview(priorRuns,saved.review);
  }
}

export function reviewedExcerpts(previous?:unknown) {
  const jobs = excerptJobs();
  const records = excerptRecords();
  validateExcerptReviews(jobs,records,reviews.parse(previous??[]));
  const pending = new Map(records.map(r=>[r.id,r.review.issue]));
  return jobs.map(({id,payload})=>{
    const issue = pending.get(id);
    return issue ? {...payload,issue} : payload;
  });
}

export function requestExcerpts(options:{plan?:boolean;ledger?:string;save?:boolean}) {
  const jobs = excerptJobs();
  if (options.save || options.ledger!==undefined) {
    if (!options.save || !options.ledger || options.plan) throw Error('Use --excerpts --ledger=FILE --save');
    const update = z.strictObject({base:z.string(),records:reviews}).parse(JSON.parse(readFileSync(options.ledger,'utf8')));
    writeReviews(path,()=>{
      const previous = excerptRecords();
      if (update.base!==digest(canonical(previous))) throw Error('Excerpt reviews changed. Refresh the request');
      validateExcerptReviews(jobs,update.records,previous);
      return update.records;
    });
    return {saved:update.records.length};
  }
  const previous = excerptRecords();
  const existing = new Map(previous.map(r=>[r.id,r]));
  const current = new Map(jobs.map(j=>[j.id,j.revision]));
  const obsolete = previous.filter((r,i)=>!current.has(r.id) || previous.findIndex(other=>other.id===r.id)!==i);
  const priorQuestions = previous.flatMap(r=>r.review.issue && current.get(r.id)!==r.revision ?
    [{id:r.id,...r.review.issue}] : []);
  const pending = jobs.filter(j=>{
    const old = existing.get(j.id);
    return old?.revision!==j.revision || old.review.issue;
  });
  if (options.plan) return {
    pending:pending.length,obsolete:obsolete.map(r=>r.id),priorQuestions,
    questions:pending.flatMap(j=>{
      const record = existing.get(j.id);
      return record?.revision===j.revision && record.review.issue ? [{id:j.id,...record.review.issue}] : [];
    }),
    guide:[...new Map(pending.flatMap(j=>j.guide.map(d=>[d.id,d] as const))).values()],
    siyar:[...new Set(pending.flatMap(j=>j.sources))],
    anchors:[...new Set(pending.flatMap(j=>'anchor' in j.payload.reading ? j.payload.spans.map(s=>s.anchor) : []))],
    itqan:[...new Set(pending.flatMap(j=>'entry' in j.payload.reading ? [j.payload.reading.entry] : []))],
  };
  return {base:digest(canonical(previous)),priorQuestions,jobs:jobs.map(({id,revision,payload})=>({
    id,revision,reading:payload.reading,review:existing.get(id)?.revision===revision ? existing.get(id)?.review : undefined,
  }))};
}
