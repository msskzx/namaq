import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as source from '../extraction/entry';
import * as registry from '../../../src/lib/glossary/registry';
import { inputSchema } from '../extraction/sourcedReadingsSchema';
import { excerptJobs, excerptRecords, requestExcerpts, reviewedExcerpts, validateExcerptReviews } from './excerpts';

const input = inputSchema.parse(JSON.parse(readFileSync('data/graph/readings/sourced-readings.json','utf8')));
const jobs = excerptJobs(input);
const saved = excerptRecords();

it('requires a matching decision for every excerpt including attestations without an edge',()=>{
  expect(jobs.some(j=>j.payload.reading.kind==='purpose')).toBe(true);
  validateExcerptReviews(jobs,saved);
  expect(()=>validateExcerptReviews(jobs,saved.slice(1))).toThrow(/one review/);
  expect(()=>validateExcerptReviews(jobs,[...saved.slice(1),saved[1]])).toThrow(/one review/);
});

it('requires fresh readers after direction or meaning changes even if a witness gets a different ID',()=>{
  const changed = structuredClone(input);
  const row = changed.siyar.readings.find(r=>r.kind==='MAWLA_OF');
  if (!row || !('source' in row)) throw Error('Missing client relationship');
  [row.source,row.target] = [row.target,row.source];
  const revised = excerptJobs(changed);
  expect(()=>validateExcerptReviews(revised,saved)).toThrow(/stale/);
  const copied = revised.map((job,i)=>({id:job.id,revision:job.revision,review:saved.find(r=>r.id===jobs[i].id)!.review}));
  expect(()=>validateExcerptReviews(revised,copied,saved)).toThrow(/fresh runs/);
});

it('invalidates a shortened duration, borrowed attribution, altered objection or changed extent',()=>{
  const changed = structuredClone(input);
  for (const r of changed.siyar.readings) {
    if (r.kind==='DURATION' && 'wording' in r && r.wording==='بضع عشرة ليلة') r.wording='عشرة ليلة';
    if (r.kind==='CALLED_TO_ISLAM') r.holder='عبد الرحمن بن عوف';
    if ('response' in r && r.response?.stance==='denial') r.response.stance='doubt';
  }
  for (const r of changed.itqan.readings) if (r.kind==='REVEALED_AT' && r.extent==='halves') r.extent='twice';
  const revisions = excerptJobs(changed);
  const stale = revisions.filter((job,i)=>job.revision!==jobs[i].revision).map(j=>j.payload.reading.kind);
  expect(stale.sort()).toEqual(['CALLED_TO_ISLAM','DURATION','PACT_BROTHER','REVEALED_AT']);
  expect(()=>validateExcerptReviews(revisions,saved)).toThrow(/stale/);
});

it('keeps an unresolved question with its own quotation and requires new runs to resolve it',()=>{
  const [job] = jobs;
  const span = job.payload.spans[0];
  const record = {id:job.id,revision:job.revision,review:{readers:['a','b'],verifier:'c',
    issue:{page:span.anchor,quote:span.passage.slice(span.start,span.end),question:'Who said this?'}}};
  validateExcerptReviews([job],[record]);
  const resolved = {...record,review:{readers:['a','b'],verifier:'c'}};
  expect(()=>validateExcerptReviews([job],[resolved],[record])).toThrow(/fresh runs/);
  record.review.issue.quote=span.passage;
  expect(()=>validateExcerptReviews([job],[record])).toThrow(/question/);
  record.review.issue.quote='not in the passage';
  expect(()=>validateExcerptReviews([job],[record])).toThrow(/question/);
});

it('invalidates an inherited date when the text between the heading and the claim changes',()=>{
  const original = source.eventPassages;
  const changed = vi.spyOn(source,'eventPassages').mockImplementation(pages=>{
    const result = original(pages);
    if (pages.includes('2/10')) result.paragraphs[0].text+=' revised';
    return result;
  });
  try {
    const next = excerptJobs(input);
    expect(next.some((job,i)=>'heading' in job.payload.reading && job.revision!==jobs[i].revision)).toBe(true);
  } finally {
    changed.mockRestore();
  }
});

it('binds a decision to the applicable Arabic reading cues',()=>{
  const guide = registry.loadGlossary();
  const row = guide.find(d=>d.kind==='vocabulary' && d.predicate==='MAWLA_OF');
  if (!row || row.kind!=='vocabulary') throw Error('Missing client cue');
  row.exclude=[...row.exclude,'new exclusion'];
  const revised = vi.spyOn(registry,'loadGlossary').mockReturnValue(guide);
  try {
    expect(()=>validateExcerptReviews(excerptJobs(input),saved)).toThrow(/stale/);
  } finally {
    revised.mockRestore();
  }
});

it('carries unresolved questions through planning and research without changing the underlying claim',()=>{
  const report = requestExcerpts({plan:true});
  if (!('questions' in report) || !report.questions) throw Error('Missing review questions');
  const questions = saved.flatMap(r=>r.review.issue ? [{id:r.id,...r.review.issue}] : []);
  expect(report.questions).toEqual(questions);
  expect(report.obsolete).toEqual([]);
  expect(report.priorQuestions).toEqual([]);
  expect(report.pending).toBe(questions.length);
  const projected = reviewedExcerpts();
  for (const job of jobs) {
    const witness = projected.find(p=>p.id===job.id)!;
    expect(witness.reading).toEqual(job.payload.reading);
    expect(witness.issue).toEqual(saved.find(r=>r.id===job.id)!.review.issue);
  }
});

it('rejects impossible graph endpoints before asking readers to verify an excerpt',()=>{
  const changed = structuredClone(input);
  const pair = changed.siyar.readings.find(r=>r.kind==='PACT_BROTHER');
  if (!pair || !('source' in pair)) throw Error('Missing pairing');
  pair.target=pair.source;
  expect(()=>excerptJobs(changed)).toThrow(/Invalid reading endpoints/);
});

it('uses the glossary meaning of qualifiers actually projected on an edge',()=>{
  const interval = jobs.find(j=>'interval' in j.payload.reading && j.payload.reading.interval);
  const order = jobs.find(j=>j.payload.reading.kind==='BEFORE' && !('interval' in j.payload.reading));
  const dispatch = jobs.find(j=>j.payload.reading.kind==='ACTION' && j.payload.reading.actions.some(a=>a.kind==='SENT'));
  expect(interval!.guide.map(d=>d.id)).toContain('DURATION');
  expect(order!.guide.map(d=>d.id)).not.toContain('DURATION');
  expect(dispatch!.guide.map(d=>d.id)).toContain('context');
});
