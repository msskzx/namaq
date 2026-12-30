import { readFileSync } from 'node:fs';
import { reportId, keyOf } from '../../../src/lib/knowledge/evidence';
import type { CatalogStory } from './catalogStories';
import { digest } from '../assembly/records';

export const holds={
  memory:'The account recalls an earlier occasion.',
  narrator:'The person reports the account. No separate role established.',
  later:'The action belongs to a later episode.',
  reported:'The account attributes a statement indirectly. Check its context.',
  background:'Background information only. No specific role established.',
  frame:'The question or conversation frames a different episode.',
  disputed:'The naming or attribution needs comparison across reports.',
  incidental:'The name identifies another person. The passage gives the named person no separate role.',
  absent:'The report explicitly denies accompaniment.',
  proposed:'The action was suggested. The passage does not say it happened.',
};

const criteria=['acted','exchange','eyewitness','present','affected','discussed','supplication','asked','answered','followup','contextual','attributed'] as const;

type Review={mention?:string;criterion?:typeof criteria[number];event:string;person:string;source:string;moment:number;through?:number;identity?:string;naming?:{exact:string;context:string};role?:string;hold?:keyof typeof holds};

export function readRoles():Review[] {
  const bytes=readFileSync('data/graph/decisions/event-roles.json');
  if(digest(bytes)!=='5f4d8dd234bc13f2af9e9dd5ba29fae3d876a6eb080d95f9d399b2301ab47fe5') throw Error('role review changed');
  return JSON.parse(bytes.toString());
}

export function roleIndex(stories:CatalogStory[],rows=readRoles()) {
  const bySource=new Map(stories.map(s=>[keyOf(s.event,JSON.parse(s.report).slice(1).join(':')),s]));
  const index=new Map<string,Review[]>();
  const pairs=new Set<string>();
  for(const r of rows) {
    const pair=keyOf(r.event,r.person);
    if(r.criterion!==undefined&&(!r.role||!criteria.includes(r.criterion))) throw Error('invalid role criterion '+pair);
    if(pairs.has(pair)||!!r.role===!!r.hold||r.hold&&!Object.hasOwn(holds,r.hold)) throw Error('invalid role review '+pair);
    pairs.add(pair);
    const story=bySource.get(keyOf(keyOf('EVENT',r.event),r.source));
    if(!story) continue;
    const last=r.through??r.moment;
    if(!Number.isSafeInteger(r.moment)||!Number.isSafeInteger(last)||r.moment<0||last<r.moment||!story.moments[last]) throw Error('invalid role span '+pair);
    const passage=story.quote.slice(story.moments[r.moment].start-story.start,story.moments[last].end-story.start);
    if(r.mention!==undefined?(!r.mention.trim()||!passage.includes(r.mention)):
      !story.moments.slice(r.moment,last+1).some(m=>m.people.includes(r.person))) throw Error('unbound role '+pair);
    if(!index.has(story.id)) index.set(story.id,[]);
    index.get(story.id)!.push(r);
  }
  return index;
}

export function* eventRoles(story:CatalogStory,rows:Review[]) {
  for(const r of rows) {
    if(!r.role) continue;
    const person=keyOf('PERSON',r.person);
    const start=story.moments[r.moment].start,end=story.moments[r.through??r.moment].end;
    const identity=r.identity?reportId(...r.identity.split(':')):undefined;
    yield {id:keyOf('EVENT_ROLE',story.id,person),story:story.id,person,action:r.role,...r.mention?{mention:r.mention}:{},...r.criterion?{criterion:r.criterion}:{},start,end,identity,...r.naming?{naming:r.naming}:{}};
  }
}

export type EventRole=ReturnType<typeof eventRoles> extends Generator<infer T>?T:never;
