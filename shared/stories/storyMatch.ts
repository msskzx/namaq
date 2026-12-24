import { holdsTerms } from '../quran/searchAll';
import { normalizeWord } from '../quran/normalize';

const placeQueries=new Map([
  [JSON.stringify(['EVENT','first-pledge-of-aqaba']),{query:'العقبة بمنى',term:'العقبة'}],
]);

export const placeQuery=(event:string)=>placeQueries.get(event)?.query;

export function storyMatch(event:string,search:string,query:string){
  if(holdsTerms(search,query))return true;
  const alias=placeQueries.get(event);
  return !!alias&&normalizeWord(query.trim().replace(/\s+/g,' '))===normalizeWord(alias.query)&&holdsTerms(search,alias.term);
}
