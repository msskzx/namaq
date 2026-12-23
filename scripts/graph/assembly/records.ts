import type { mushafLayout } from '../../../src/lib/knowledge/domains/quran';
import type { sahihChapters } from './sahih';
import type { EventIndex } from './events';
import type { StoryIndex } from './stories';
import type { Witness } from './books';
import { createHash } from 'node:crypto';
import { stable } from '../../../src/lib/model/review';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import type { Selected } from '../../../src/lib/knowledge/publication';

export interface Graph {
  schema:1;
  projection:string;
  target:'research'|'preview'|'prod';
  witnesses?:Witness[];
  mushaf?:ReturnType<typeof mushafLayout>;
  chapters?:ReturnType<typeof sahihChapters>;
  stories?:StoryIndex;
  events?:EventIndex;
  entities:Entity[];
  relations:Relation[];
  evidence:(Selected | Pick<Selected,'hash'|'evidence'>)[];
}

export type Header = Pick<Graph,'schema'|'projection'|'target'|'witnesses'|'stories'|'events'|'chapters'|'mushaf'>;
export type Batch = { [K in 'entities'|'relations'|'evidence']: {kind:K; records:Graph[K]} }['entities'|'relations'|'evidence'];

export interface Writer {
  name:string;
  write(dir:string, header:Header, build:string, stream:Iterable<Batch>):void | Promise<void>;
  read(dir:string, expectedBuild?:string):Graph;
}

export function canonical(value: unknown) {
  return stable(JSON.parse(JSON.stringify(value,(_,item)=>{
    if (typeof item === 'number' && !Number.isFinite(item)) throw new Error('non-finite value');
    return item;
  })));
}

export const digest = (content: string|Buffer) => createHash('sha256').update(content).digest('hex');

export function ordered(graph:Graph): Graph {
  const sorted = <T>(list:T[], id:(record:T)=>string) => {
    if (new Set(list.map(id)).size !== list.length) throw new Error('duplicate record');
    return list.toSorted((a,b)=>id(a)<id(b)?-1:id(a)>id(b)?1:0);
  };
  return {...graph,...(graph.witnesses && {witnesses:sorted(graph.witnesses,w=>w.id)}),entities:sorted(graph.entities,e=>e.id),relations:sorted(graph.relations,r=>r.id),
    evidence:sorted(graph.evidence,r=>r.evidence.id)};
}
