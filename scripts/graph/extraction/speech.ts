import { readFileSync } from 'node:fs';
import type { CatalogTurn } from '../../../src/lib/catalog/types';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { CatalogStory } from './catalogStories';

const bare=(s:string)=>s.replace(/[\u064B-\u0652\u0670\u0640]/g,'');

export function attribution(t:CatalogTurn,chainText?:string) {
  const name=t.speaker?.name;
  if(!name||!t.text.trim()||t.lead&&!t.text.startsWith(t.lead)) throw Error('missing speaker or mismatched lead');
  const forms=[name,name.replace(/^أبو /,'أبا '),name.replace(/^أبو /,'أبي ')].map(bare);
  const names=(text:string)=>forms.some(n=>bare(text).includes(n));
  if(t.witness) {
    const {source,volume,page,quote}=t.witness;
    if(!/^[a-z-]+$/.test(source)||!Number.isInteger(volume)||!Number.isInteger(page)) throw Error('invalid commentary source');
    const body=readFileSync('data/history/sources/'+source+'/v'+volume+'/'+page+'.md','utf8');
    if(!quote.split(' … ').every(piece=>piece.trim()&&body.includes(piece))||
      !(names(quote)||t.speaker?.person==='prophet-muhammad'&&quote.includes('ﷺ'))) throw Error('unverified speaker commentary');
    return 'commentary';
  }
  const lead=bare(t.lead??'');
  if(t.teller) {
    if(!/^(?:قالت?:? )?(?:ثم )?[فو]?قل(?:ت|نا)(?::? [^:]+)?:?$/.test(lead)||lead.includes('نفسي')||!names(chainText??''))
      throw Error('unverified first-person turn');
    return 'teller';
  }
  if(!lead.includes(bare(name))) throw Error('unnamed speaker');
  return 'lead';
}

export function* speechTurns(story:CatalogStory) {
  for(const [moment,m] of story.moments.entries()) for(const [turn,t] of (m.turns??[]).entries()) {
    if(!t.speaker?.person) continue;
    const person=keyOf('PERSON',t.speaker.person);
    const id=keyOf('SPEECH',story.id,String(moment),String(turn));
    yield {id,story:story.id,person,moment,turn,basis:attribution(t,story.chainText)};
  }
}

export type Speech=ReturnType<typeof speechTurns> extends Generator<infer T>?T:never;
