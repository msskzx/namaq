import { holdsTerms } from '../../../shared/quran/searchAll';
import { normalizeWord } from '../../../shared/quran/normalize';
import { keyOf } from '../../../src/lib/knowledge/evidence';

const placeQueries=new Map([
  [keyOf('EVENT','first-pledge-of-aqaba'),{query:'العقبة بمنى',term:'العقبة'}],
]);

export function storyMatch(event:string,search:string,query:string){
  if(holdsTerms(search,query))return true;
  const alias=placeQueries.get(event);
  return !!alias&&normalizeWord(query.trim().replace(/\s+/g,' '))===normalizeWord(alias.query)&&holdsTerms(search,alias.term);
}
