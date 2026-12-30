import { graphFact } from '../../../shared/graphGlossary';
import { readingDefinitions } from '../../../src/lib/glossary/registry';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { SOURCES } from '../../../shared/sources';
import type { CatalogPlace } from '../../../src/lib/catalog/types';
import { loadStorePage,pageAnchors } from '../../../src/lib/history/sourceStore';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact } from '../../../src/lib/knowledge/types';
import { fingerprint,guideRevision,instructions } from './entry';
import { classifier,vocabulary } from './vocabulary';
import { propertyIndex } from '../resolution/identity';
import { canonical,digest,ordered,type Graph } from '../assembly/records';

export type PlaceEvidence={
  classification?:{predicate:string;value:string};
  id:string;place:string;source:string;citation:string;basis:string;passage:string;reused:boolean;rules:string;
};

const siyar='siyar-alam-al-nubala-risalah';
const books=new Set(SOURCES.filter(s=>s.group==='books').map(s=>s.id));
type Selection=Omit<PlaceEvidence,'id'|'place'|'rules'>;
type PlaceInput=Pick<CatalogPlace,'name'|'slug'|'books'>&Partial<Pick<CatalogPlace,'at'|'geonames'>>;

const text=z.string().trim().min(1);
const hash=z.string().regex(/^[a-f0-9]{64}$/);
const reviewSchema=z.object({
  pins:z.record(text,text),
  selections:z.array(z.object({anchor:z.string().regex(/^\d+\/\d+-p\d+$/),name:text,basis:text,hash}).strict()),
  excerpts:z.array(z.object({slug:text,source:text,shamela:z.number().int().positive(),hash,
    description:text.optional(),type:text.optional(),typeBasis:text.optional(),
    variants:z.array(text).optional(),mentions:z.array(text).optional()}).strict()),
}).strict();

export function placeRules(guide:ReturnType<typeof instructions>){
  return guideRevision('places',fingerprint(JSON.parse(canonical(guide))));
}

export function placeLayer(records:readonly PlaceInput[]=JSON.parse(readFileSync('data/graph/readings/place-excerpts.json','utf8')),input:unknown=JSON.parse(readFileSync('data/graph/readings/place-readings.json','utf8'))){
  const review=reviewSchema.parse(input);
  const estimates:Record<string,string>=review.pins;
  const glossary=readingDefinitions();
  const predicates=glossary.filter(d=>d.kind==='property').filter(d=>d.from.includes('PLACE')).sort((a,b)=>a.order-b.order).map(d=>d.id);
  const guide=instructions('PLACE',predicates,glossary);
  const {resolve:classify}=classifier(vocabulary());
  const rules=placeRules(guide);
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[],witnesses:[]};
  const mentions:{name:string;support:Selection}[]=[];
  function attest(place:string,support:Selection){
    const id=keyOf('PLACE_EVIDENCE',place,support.citation,digest(support.passage));
    const payload={id,place,rules,...support};
    const ref=keyOf('canonical',id);
    graph.witnesses!.push({id:ref,hash:digest(canonical(payload)),payload});
    let node=graph.entities.find(e=>e.id===place);
    if(node)node.attestations=[...node.attestations,ref];
    else{
      node={id:place,kind:'PLACE',attestations:[ref],facts:[]};
      graph.entities.push(node);
    }
    const facts=node.facts;
    if(support.classification){
      const {predicate,value}=support.classification;
      const accepted=classify(predicate,value,{entity:place,name:support.basis,citation:support.citation,quote:support.passage,ref});
      if(accepted)add(predicate,accepted);
    }
    return add;
    function add(predicate:string,value:Fact['value']){
      if(!predicates.includes(predicate))throw Error('unknown place property '+predicate);
      const id=keyOf('fact',place,predicate,String(value));
      const prior=facts.find(f=>f.id===id);
      if(prior)prior.evidence=[...prior.evidence,ref];
      else facts.push({id,...graphFact(predicate),value,evidence:[ref]});
    };
  }
  for(const p of records){
    const id=keyOf('PLACE',p.slug);
    if(!p.name.trim()||!p.books.length||graph.entities.some(e=>e.id===id))throw Error('invalid place '+id);
    for(const b of p.books){
      const selected=review.excerpts.find(r=>r.slug===p.slug&&r.source===b.source&&r.shamela===b.shamela&&r.hash===digest(b.text));
      if(!selected||!books.has(b.source)||!b.text.trim()||!(b.page>0&&b.shamela>0))throw Error('unverified place excerpt '+id);
      const support={...(selected.type?{classification:{predicate:'place.type',value:selected.type}}:{}),source:b.source,citation:b.source+' '+(b.volume?b.volume+'/':'')+b.page+' · Shamela '+b.shamela,
        basis:'Reused catalog entry · '+p.name,passage:b.text,reused:true};
      const add=attest(id,support);
      add('name.full',p.name);
      for(const text of [selected.description,selected.typeBasis??selected.type,...selected.variants??[],...selected.mentions??[]]){
        if(text&&!b.text.includes(text))throw Error('absent place wording '+text);
      }
      if(selected.description)add('location.description',selected.description);
      for(const name of selected.variants??[])add('name.variant',name);
      for(const name of selected.mentions??[])mentions.push({name,support:{source:support.source,citation:support.citation,passage:b.text,reused:false,basis:'Named in the location of '+p.name}});
    }
    if(p.at){
      const [lon,lat]=p.at;
      if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>90||!p.geonames?.length||p.geonames.some(n=>!Number.isSafeInteger(n)||n<=0))
        throw Error('invalid place pin '+id);
      const basis=estimates[p.slug];
      const add=attest(id,{...(basis?{classification:{predicate:'location.precision',value:'approximate'}}:{}),source:'geonames',citation:'GeoNames '+p.geonames.join(', '),reused:true,
        basis:basis??'Catalog map pin. Historical precision unspecified.',passage:p.name+' · '+lat+', '+lon});
      add('latitude',lat);
      add('longitude',lon);
    }
  }
  for(const {name,anchor,hash,basis} of review.selections){
    const [v,n]=anchor.split('-')[0].split('/');
    const page=loadStorePage('.',siyar,+v,n);
    const passage=page&&pageAnchors(+v,n,page.body).get(anchor);
    if(!passage||digest(passage)!==hash||!passage.includes(name))throw Error('changed place passage '+anchor);
    mentions.push({name,support:{source:siyar,citation:'Siyar '+anchor,basis,passage,reused:false}});
  }
  for(const {name,support} of mentions){
    const lookup=propertyIndex(graph);
    const variants=lookup(name,'NAME','variant');
    const ids=new Set([...lookup(name,'NAME','full'),...variants]);
    if(ids.size>1)throw Error('ambiguous place '+name);
    const id=ids.values().next().value??keyOf('PLACE',name);
    const add=attest(id,support);
    add(variants.has(id)?'name.variant':'name.full',name);
  }
  return ordered(graph);
}

export function verifyPlaces(graph:Graph){
  const entities=graph.entities.filter(e=>e.kind==='PLACE');
  const witnesses=graph.witnesses?.filter(w=>'place' in w.payload)??[];
  const links=new Set(graph.relations.flatMap(r=>r.evidence.flatMap(id=>[keyOf(id,r.from),keyOf(id,r.to)])));
  const excerpts=entities.flatMap(entity=>{
    const refs=entity.attestations.filter(id=>!links.has(keyOf(id,entity.id)));
    if(!refs.length){
      if(entity.facts.length)throw Error('place selection missing evidence');
      return [];
    }
    return [{...entity,attestations:[refs[0],...refs.slice(1)] as const}];
  });
  if(!excerpts.length&&!witnesses.length)return;
  const expected=placeLayer();
  const actual=ordered({...graph,entities:excerpts,witnesses,evidence:[],relations:[]});
  if(canonical(actual)!==canonical(expected))throw Error('place selection mismatch');
}
