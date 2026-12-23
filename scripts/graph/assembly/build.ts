import { mushafLayout } from '../../../src/lib/knowledge/domains/quran';
import { sahihChapters } from './sahih';
import { eventIndex } from './events';
import { storyIndex } from './stories';
import { classifications } from '../extraction/vocabulary';
import { fingerprints } from '../../glossary/generate';
import { researchGlossary } from '../extraction/glossary';
import { consolidateTitles } from '../resolution/laqab';
import { historyLinks } from '../extraction/historyLinks';
import { eventLayer } from '../extraction/eventReadings';
import { placeLayer } from '../extraction/places';
import { utteranceLayer } from '../extraction/utterances';
import { relationshipNames } from '../resolution/relationshipNames';
import { peopleLayer } from '../extraction/people';
import { savedStories } from '../extraction/savedStories';
import { additions } from '../extraction/catalogStories';
import { writers } from '../writers';
import { combine,buildHistory } from './core';
import { packageGraph,type Graph } from './package';

export function enrich(base:Graph,pages:boolean){
  const readings=savedStories(pages);
  const layer=additions(base,readings);
  let graph=combine(structuredClone(base),layer);
  if(pages){
    graph=combine(combine(graph,peopleLayer()),utteranceLayer());
    graph=combine(graph,placeLayer());
    graph=combine(graph,eventLayer());
    graph=combine(graph,historyLinks(graph));
    consolidateTitles(graph);
    const {facts,groups}=classifications(graph);
    const nodes=new Map(graph.entities.map(e=>[e.id,e]));
    for(const {entity,fact} of facts.values()){
      const properties=nodes.get(entity)!.facts;
      const prior=properties.findIndex(f=>f.id===fact.id);
      if(prior<0)properties.push(fact);
      else properties[prior]=fact;
    }
    console.log('Classified facts',facts.size,'Vocabulary proposals',groups.length);
    graph.mushaf=mushafLayout();
    graph.chapters=sahihChapters(graph);
    graph.stories=storyIndex(readings);
    graph.events=eventIndex(graph);
    const names=relationshipNames(graph);
    for(const e of graph.entities)e.facts.push(...names.get(e.id)?.facts??[]);
  }
  return graph;
}

export async function publishGraph(base:Graph,pages:boolean){
  const graph=enrich(base,pages);
  const dir='.cache/graph/research/'+(pages?'pages':'reuse');
  const build=await packageGraph(dir,graph,writers,pages?fingerprints(researchGlossary()):undefined);
  console.log({build,entities:graph.entities.length,relations:graph.relations.length});
}

if(process.argv[1]?.endsWith('/build.ts')) void buildHistory().then(base=>publishGraph(base,true));
