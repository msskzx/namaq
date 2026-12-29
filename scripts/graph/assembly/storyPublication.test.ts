import { projectGraph } from './projection';
import { expect,it } from 'vitest';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Policy } from '../../../src/lib/knowledge/publication';
import { catalogLayer } from '../extraction/catalogStories';
import { savedStories } from '../extraction/savedStories';
import { storyIndex } from './stories';
import { storyPublication } from './storyPublication';
import { canonical,digest } from './records';

it('withdraws every story surface together and never promotes an alternate report',()=>{
  const readings=savedStories();
  const known=new Set(readings.map(p=>p.report));
  for(const p of readings)for(const v of p.verses){
    const [s,a]=v.from.split(':').map(Number);
    for(let n=a;n<=Number(v.to.split(':')[1]);n++)known.add(keyOf('AYAH',s+':'+n));
  }
  let graph=catalogLayer(readings,known);
  const story=storyIndex(readings).find(s=>s.reports.length>1&&s.reports[0].moments.length>1&&
    s.reports.every(r=>graph.relations.some(e=>e.kind==='TOLD_IN'&&e.evidence.includes(r.witness))))!;
  graph.stories=[story];
  graph.relations=graph.relations.filter(e=>e.from===story.event&&e.kind==='TOLD_IN');
  for(const {to} of graph.relations){
    const [,book,n]=JSON.parse(to);
    const payload=sahih(book,Number(n));
    const id=keyOf('canonical',to);
    graph.witnesses!.push({id,payload,hash:digest(canonical(payload))});
    graph.entities.push({id:to,kind:'HADITH',attestations:[id],facts:[]});
  }
  graph=projectGraph(graph);
  const first=story.reports[0];
  const query=first.moments[0].title;
  function held(policy:Policy){
    const {reader,revisions}=storyPublication(graph,policy);
    expect(reader.stories).toEqual([]);
    expect(reader.search(query)).toEqual([]);
    expect(reader.feed).toEqual([]);
    expect(reader.sequenceInputs).toEqual([]);
    expect(reader.byEvent.size+reader.byReport.size).toBe(0);
    return revisions;
  }
  const [{record,revision}]=held({target:'preview',publications:[]});
  const publication={id:'test',record,revision};
  const books=graph.witnesses!.filter(w=>'hadith' in w.payload).map(w=>({id:'test-'+w.id,record:w.id,revision:w.hash}));
  const publications=[publication,...books];
  held({target:'preview',publications:[publication]});
  const preview=storyPublication(graph,{target:'preview',publications}).reader;
  expect(preview.stories[0].reviewed).toBe(false);
  expect(preview.stories[0].reports.map(r=>r.witness)).toEqual(story.reports.map(r=>r.witness));
  expect(preview.feed).toEqual([{event:story.event,witness:first.witness}]);
  expect(preview.sequenceInputs[0].witness).toBe(first.witness);
  expect(preview.search(query)[0].moment).toBe(first.moments[0].id);
  for(const edge of graph.relations){
    expect(preview.byEvent.get(story.event)?.some(e=>e.id===edge.id)).toBe(true);
    expect(preview.byReport.get(edge.to)?.[0].from).toBe(story.event);
  }
  held({target:'prod',publications:[publication],reviews:[]});
  const policy:Policy={target:'prod',publications,
    reviews:publications.map(p=>({...p,id:'review-'+p.id,reviewer:'test',qualification:'test',date:'2026-12-22'}))};
  held({...policy,reviews:policy.reviews!.slice(0,-1)});
  expect(storyPublication(graph,policy).reader.stories[0].reviewed).toBe(true);
  story.reports.reverse();
  const [changed]=held(policy);
  held({...policy,publications:[...books,{...publication,revision:changed.revision}]});
  story.reports.reverse();
  const edges=graph.relations;
  graph.relations=edges.slice(1);
  expect(held(policy)).toEqual([]);
  graph.relations=edges;
  const witnesses=graph.witnesses!;
  for(const id of [first.witness,story.reports[1].witness,keyOf('canonical',edges[0].to)]){
    graph.witnesses=witnesses.filter(w=>w.id!==id);
    expect(held(policy)).toEqual([]);
  }
  graph.witnesses=witnesses;
  witnesses.find(w=>w.id===first.witness)!.hash='changed';
  expect(()=>storyPublication(graph,policy)).toThrow(/invalid witness/);
});
