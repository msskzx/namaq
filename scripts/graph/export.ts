import { corpus } from './assembly/corpus';
import { bookFixture } from './assembly/books';
import { validated } from '../../src/lib/knowledge/snapshot';
import { glossaryHashes } from '../../src/lib/glossary/generated';
import { existsSync, readFileSync } from 'node:fs';
import { fixturePath } from './buildFixture';
import { canonical, digest, ordered, openPackage, packageGraph, type Writer } from './assembly/package';
import { checkPilot, peopleFixture } from './experiments/pilot';
import { writers } from './writers';

export async function exportGraph(args:string[]) {
  const options = args.filter(a=>a.startsWith('--writer='));
  const buildId=args.find(a=>a.startsWith('--build='))?.slice(8);
  const combined = args.includes('--projection=corpus');
  const books = args.includes('--fixture=books');
  const history = args.includes('--fixture=history');
  if ((!buildId && !combined && !books && !history && !args.includes('--fixture=people')) || !args.includes('--target=research') || options.length!==1 || args.length!==3)
    throw new Error('Expected --build=<id> or --projection=corpus or --fixture=people|history|books --target=research --writer=all|json|sqlite|neo4j');
  const name = options[0].slice('--writer='.length);
  const selected: Writer[] = writers.filter(w=>name==='all' || name===w.name);
  if (!selected.length) throw new Error('unknown writer '+name);
  if(buildId){
    const root='.cache/graph/research/pages';
    const {graph}=openPackage(root,writers[0],'research',buildId);
    const destination='.cache/graph/exports';
    const exported=await packageGraph(destination,graph,selected);
    for(const writer of selected) {
      openPackage(destination,writer,'research',exported);
      console.log([destination,exported,writer.name].join('/'));
    }
    return;
  }
  if (combined) {
    const {graph,excluded} = await validated(folders=>corpus(folders,folders.flatMap(f=>f.units)));
    const root = '.cache/graph/research/corpus';
    const build = await packageGraph(root,graph,selected);
    console.log(JSON.stringify({path:root+'/'+build,entities:graph.entities.length,relations:graph.relations.length,
      evidence:graph.evidence.length,excluded},null,2));
    return;
  }
  if (books) {
    const root = '.cache/graph/research/books';
    console.log(root+'/'+await packageGraph(root,bookFixture(),selected));
    return;
  }
  if (history) {
    const { historyPilot } = await import('./evaluation/historyAudit');
    const {graph,report} = await historyPilot();
    const root = '.cache/graph/research/history';
    const build = await packageGraph(root,{schema:1,target:'research',projection:'history',...graph},selected);
    console.log(report.summary,root+'/'+build);
    return;
  }
  if (!existsSync(fixturePath)) throw new Error('missing receipt, run npm run graph:build -- --mode=fixture');
  const receipt = JSON.parse(readFileSync(fixturePath, 'utf8'));
  const graph = await validated(peopleFixture);
  checkPilot(graph);
  if (!receipt?.glossaryHashes || canonical(glossaryHashes) !== canonical(receipt.glossaryHashes) || receipt.graphHash !== digest(canonical(ordered(graph)))) throw new Error('stale receipt, run npm run graph:build -- --mode=fixture');
  const root = '.cache/graph/research/people';
  const build = await packageGraph(root,graph,selected);
  console.log(root+'/'+build);
}
