import { corpus } from './corpus';
import { bookFixture } from './books';
import { historyPilot } from './historyAudit';
import { validated } from '../../src/lib/knowledge/snapshot';
import { glossaryHashes } from '../../src/lib/glossary/generated';
import receipt from '../../data/graph/people.json';
import { canonical, digest, ordered, packageGraph, type Writer } from './package';
import { checkPilot, peopleFixture } from './pilot';
import { jsonWriter } from './writers/json';
import { sqliteWriter } from './writers/sqlite';
import { neo4jWriter } from './writers/neo4j';

export const writers = [jsonWriter,sqliteWriter,neo4jWriter];

async function run(args:string[]) {
  const options = args.filter(a=>a.startsWith('--writer='));
  const combined = args.includes('--projection=corpus');
  const books = args.includes('--fixture=books');
  const history = args.includes('--fixture=history');
  if ((!combined && !books && !history && !args.includes('--fixture=people')) || !args.includes('--target=research') || options.length!==1 || args.length!==3)
    throw new Error('Expected --fixture=people|history|books --target=research --writer=all|json|sqlite|neo4j');
  const name = options[0].slice('--writer='.length);
  const selected: Writer[] = writers.filter(w=>name==='all' || name===w.name);
  if (!selected.length) throw new Error('unknown writer '+name);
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
    const {graph,report} = await historyPilot();
    const root = '.cache/graph/research/history';
    const build = await packageGraph(root,{schema:1,target:'research',projection:'history',...graph},selected);
    console.log(report.summary,root+'/'+build);
    return;
  }
  const graph = await validated(peopleFixture);
  checkPilot(graph);
  if (canonical(glossaryHashes) !== canonical(receipt.glossaryHashes) || receipt.graphHash !== digest(canonical(ordered(graph)))) throw new Error('stale receipt, run npm run graph:fixture');
  const root = '.cache/graph/research/people';
  const build = await packageGraph(root,graph,selected);
  console.log(root+'/'+build);
}

if (process.argv[1]?.endsWith('/export.ts')) void run(process.argv.slice(2));
