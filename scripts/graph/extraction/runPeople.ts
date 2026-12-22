import { candidatePassages,peopleLayer,scanPeople } from './people';
import { packageGraph } from '../assembly/package';
import { writers } from '../writers';

async function run(){
  const mode=process.argv[2]??'incremental';
  if(mode!=='fresh'&&mode!=='incremental'&&mode!=='replay')throw Error('expected fresh, incremental or replay');
  const {id,scanned,pages}=scanPeople(mode);
  const anchor=process.argv[3];
  if(anchor){
    for(const candidate of candidatePassages(pages))if(candidate.anchor===anchor){
      console.log(JSON.stringify(candidate,null,2));
      return;
    }
    throw Error('no candidate at '+anchor);
  }
  const graph=peopleLayer();
  const build=await packageGraph('.cache/graph/research/people-mentions',graph,writers);
  console.log({mode,scan:id,scanned,pages:pages.length,paragraphs:pages.reduce((n,p)=>n+p.paragraphs,0),
    candidates:pages.reduce((n,p)=>n+p.candidates.length,0),people:graph.entities.length,build});
}
void run();
