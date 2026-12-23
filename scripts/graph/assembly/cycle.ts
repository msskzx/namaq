import { existsSync,mkdirSync,readFileSync,renameSync,writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { loadRegistry,registry,readingChecklist,readingPredicate } from '../../../src/lib/glossary/registry';
import type { Definition } from '../../../src/lib/glossary/schema';
import { writers } from '../writers';
import { canonical,openPackage,packageGraph,verify,type Graph } from './package';
import { fingerprints } from '../../glossary/generate';
import { coverage,type Run } from '../discovery/coverage';
import { hash,plan,type Work } from '../discovery/plan';

const safe = (id:string)=>{
  if (!/^[a-f0-9]{64}$/.test(id)) throw new Error('invalid snapshot');
  return id;
};
function write(path:string,data:string) {
  const pending = path+'.'+randomUUID();
  writeFileSync(pending,data);
  renameSync(pending,path);
}

type State = {glossary:Definition[];runs:Run[];build:string;directory:string};
export function restore(root:string,id:string) {
  const state:State = JSON.parse(readFileSync(join(root,safe(id)+'.json'),'utf8'));
  if (hash(state)!==id) throw new Error('snapshot changed');
  for (const writer of writers) {
    const opened = openPackage(join(root,safe(state.directory)),writer,'research');
    if (opened.build!==state.build) throw new Error('unexpected build');
  }
  write(join(root,'active'),id);
  return state;
}

export async function cycle(root:string,definitions:Definition[],work:Work[],input:Graph,
  read:(job:Work,guide:ReturnType<typeof readingChecklist>)=>Pick<Run,'outcome'|'complete'|'evidence'>) {
  if (input.target!=='research') throw new Error('research only');
  const graph = structuredClone(input);
  verify(graph);
  const glossary = registry(definitions);
  const {values} = loadRegistry();
  const projected = new Map(glossary.map(d=>[d.id,readingPredicate(d)]));
  const predicates = new Set(glossary.filter(d=>'shape' in d && d.shape!=='reserved' && d.shape!=='reading').map(d=>d.id));
  if (graph.evidence.some(r=>!predicates.has(r.evidence.assertion.predicate))) throw new Error('inactive predicate');
  if (work.some(job=>!predicates.has(job.predicate))) throw new Error('unsupported assertion work');
  const cache = join(root,'checks');
  mkdirSync(cache,{recursive:true});
  const runs:Run[] = [];
  const scheduled:string[] = [];
  const unique = new Set<string>();
  for (const job of work) {
    const {id,...key} = job;
    const pair = canonical([job.unit,job.predicate]);
    const [rule] = plan(glossary,[{...job,dependencies:[]}],job.predicate,job.extractor,values);
    if (rule.definition!==job.definition || hash(key)!==id || unique.has(pair)) throw new Error('invalid work');
    unique.add(pair);

    const guide = readingChecklist(glossary,job.predicate);
    const found = graph.evidence.filter(r=>r.evidence.unit.id===job.unit && projected.get(r.evidence.assertion.predicate)===job.predicate)
      .map(r=>r.evidence.id).sort();
    const path = join(cache,hash([id,found,graph.evidence.filter(r=>found.includes(r.evidence.id)).map(r=>r.hash).sort()])+'.json');
    const run:Run = existsSync(path) ? JSON.parse(readFileSync(path,'utf8')) :
      {...read(structuredClone(job),guide),...job};
    if (!existsSync(path)) scheduled.push(job.predicate);
    if (Object.entries(job).some(([k,v])=>run[k as keyof Work]!==v) || run.outcome!=='found' ||
        coverage([job],[run]).complete!==1 || canonical(run.evidence.toSorted())!==canonical(found))
      throw new Error('unvalidated result '+id);
    write(path,canonical(run));
    runs.push(run);
  }
  const directory = hash([glossary,values,graph,process.versions.node,process.versions.sqlite]);
  const build = await packageGraph(join(root,directory),graph,writers,fingerprints(glossary,values));
  const state = {glossary,runs,build,directory};
  const id = hash(state);
  write(join(root,id+'.json'),canonical(state));
  const pointer = join(root,'active');
  const previous = existsSync(pointer) ? restore(root,readFileSync(pointer,'utf8')) : undefined;
  const prior = previous ? openPackage(join(root,previous.directory),writers[0],'research').graph.relations : [];
  const withdrawn = prior.filter(old=>!graph.relations.some(r=>r.id===old.id)).map(r=>r.id);
  restore(root,id);
  return {id,scheduled,withdrawn};
}
