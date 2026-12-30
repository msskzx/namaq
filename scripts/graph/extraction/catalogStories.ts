import { projectRelation } from '../../../src/lib/knowledge/graphTerms';
import { savedStories } from './savedStories';
import { eventRoles,roleIndex } from './eventRoles';
import { speechTurns } from './speech';
import type { storySelections } from './hadithStories';
import type { pageSelections } from './pageStories';
import { loadGlossary, readingChecklist } from '../../../src/lib/glossary/registry';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest,type Graph } from '../assembly/records';

export type CatalogStory=ReturnType<typeof storySelections>[number] | ReturnType<typeof pageSelections>[number];

export function catalogLayer(stories:CatalogStory[],known:Set<string>) {
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],witnesses:[],evidence:[]};
  const entries=loadGlossary();
  const seen=new Set<string>();
  const roles=roleIndex(stories);
  for(const payload of stories) {
    const {id,event,report}=payload,ref=keyOf('canonical',id);
    if(seen.has(id)||!('pages' in payload)&&!known.has(report)) throw Error('duplicate or missing story report '+id);
    seen.add(id);
    graph.witnesses!.push({id:ref,hash:digest(canonical(payload)),payload});
    const entity=graph.entities.find(e=>e.id===event);
    if(entity) entity.attestations=[...entity.attestations,ref];
    else graph.entities.push({id:event,kind:'EVENT',attestations:[ref],facts:[]});
    function link(kind:string,from:string,to:string,evidence=ref) {
      const {target}=readingChecklist(entries,kind);
      if(target.kind!=='relation'||target.shape!==(kind==='REVEALED_ABOUT'?'classified':'reading')||!target.from.includes(JSON.parse(from)[0])||
        !target.to.includes(JSON.parse(to)[0])) throw Error('invalid story endpoints');
      const edge=keyOf('catalog',kind,from,to);
      const prior=graph.relations.find(e=>e.id===edge);
      if(!prior) graph.relations.push({id:edge,...projectRelation({kind,from,to}),evidence:[evidence],qualifiers:[]});
      else if(!prior.evidence.includes(evidence)) prior.evidence=[...prior.evidence,evidence];
    }
    if(!('pages' in payload)) link('TOLD_IN',event,report);
    for(const support of [...speechTurns(payload),...eventRoles(payload,roles.get(id)??[])]) {
      const evidence=keyOf('canonical',support.id);
      graph.witnesses!.push({id:evidence,hash:digest(canonical(support)),payload:support});
      const person=graph.entities.find(e=>e.id===support.person);
      if(person) person.attestations=[...person.attestations,evidence];
      else graph.entities.push({id:support.person,kind:'PERSON',attestations:[evidence],facts:[]});
      if('action' in support) {
        link('INVOLVED_IN',support.person,event,evidence);
      } else {
        link('SPEAKS_IN',support.person,event,evidence);
        if(!('pages' in payload)) link('SPEAKS_IN',support.person,report,evidence);
      }
    }
    for(const v of payload.verses) {
      const [s,a]=v.from.split(':').map(Number),[t,b]=v.to.split(':').map(Number);
      if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||s!==t||a<1||b<a||b-a>=known.size) throw Error('invalid story verse range');
      for(let n=a;n<=b;n++){
        const verse=keyOf('AYAH',s+':'+n);
        if(!known.has(verse)) throw Error('missing story verse '+verse);
        if(v.kind==='REVEALED_ABOUT'&&v.about)link('REVEALED_ABOUT',keyOf('PERSON',v.about),verse);
        link(v.kind==='RECITED'?'RECITED_IN':'REVEALED_ABOUT_EVENT',verse,event);
      }
    }
  }
  return graph;
}

export function additions(base:Graph,stories:CatalogStory[]) {
  const layer=catalogLayer(stories,new Set(base.entities.map(e=>e.id)));
  const key=({kind,from,to}:Graph['relations'][number])=>canonical([kind,from,to]);
  const prior=new Set(base.relations.map(key));
  layer.relations=layer.relations.filter(e=>!prior.has(key(e)));
  return layer;
}

export function verifyCatalog(graph:Graph) {
  const stories=(graph.witnesses??[]).flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[p]:[]);
  const catalog=(e:Graph['relations'][number])=>e.id.startsWith('["catalog",');
  const edges=graph.relations.filter(catalog);
  const support=graph.witnesses?.filter(w=>'story' in w.payload)??[];
  if(!stories.length&&!edges.length&&!support.length) return graph;
  stories.sort((a,b)=>a.id.localeCompare(b.id,'en'));
  const pages=stories.filter(p=>'pages' in p);
  const saved=savedStories(pages.length>0).sort((a,b)=>a.id.localeCompare(b.id,'en'));
  if(graph.target!=='research'||graph.projection!=='integrated'||canonical(stories)!==canonical(saved))
    throw Error('unverified catalog selections');
  const core={...graph,relations:graph.relations.filter(e=>!catalog(e))};
  const expected=additions(core,stories);
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  if(edges.some(e=>!entities.has(e.from)||!entities.has(e.to)))throw Error('catalog binding mismatch: missing endpoint');
  const byId=(a:{id:string},b:{id:string})=>a.id.localeCompare(b.id,'en');
  if(canonical(support.sort(byId))!==canonical(expected.witnesses!.filter(w=>'story' in w.payload).sort(byId)))
    throw Error('story evidence mismatch');
  if(expected.entities.some(e=>e.attestations.some(ref=>!entities.get(e.id)?.attestations.includes(ref)))||
    canonical(expected.relations.sort(byId))!==canonical(edges.sort(byId))) throw Error('catalog binding mismatch');
  return core;
}

export function* storyReferences(graph:Graph) {
  for(const {payload:p} of graph.witnesses??[]) if('origin' in p&&p.origin==='catalog') {
    const {event,report,route}=p;
    for(const m of p.moments) {
      const location={event,report,route,start:m.start,end:m.end};
      for(const slug of m.people) yield {...location,kind:'mention' as const,person:keyOf('PERSON',slug)};
      for(const [turn,t] of (m.turns??[]).entries()) if(t.speaker?.person)
        yield {...location,kind:'speaker' as const,person:keyOf('PERSON',t.speaker.person),turn,
          text:t.text,lead:t.lead,teller:t.teller,witness:t.witness};
    }
    for(const v of p.verses) if(v.about&&v.kind==='REVEALED_ABOUT') {
      const [s,a]=v.from.split(':').map(Number);
      for(let n=a;n<=Number(v.to.split(':')[1]);n++)
        yield {event,report,route,start:v.start,end:v.end,kind:'about' as const,person:keyOf('PERSON',v.about),verse:keyOf('AYAH',s+':'+n)};
    }
  }
}
