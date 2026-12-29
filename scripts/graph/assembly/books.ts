import type { ReadingEvidence } from '../extraction/sourcedReadings';
import type { EventSupport } from '../extraction/eventLinks';
import type { Transmission } from '../extraction/isnad';
import { ayahIndex,canonicalAyah,type readingAt } from '../../../src/lib/knowledge/domains/quran';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
import { tafsir } from '../../../src/lib/knowledge/domains/tafsir';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest,type Graph } from './records';
import type { Entity } from '../../../src/lib/knowledge/types';

import type { CatalogStory } from '../extraction/catalogStories';
import type { EventRole } from '../extraction/eventRoles';
import type { Speech } from '../extraction/speech';
import type { PersonMention } from '../extraction/people';
import type { Utterance } from '../extraction/utterances';
import type { PlaceEvidence } from '../extraction/places';
import type { EventReading } from '../extraction/eventReadings';
import type { HistoryLink } from '../extraction/historyLinks';
export type Payload = ReadingEvidence | HistoryLink | EventReading | PlaceEvidence | Utterance | PersonMention | EventRole | Speech | CatalogStory | EventSupport | Transmission | ReturnType<typeof readingAt> | ReturnType<typeof canonicalAyah> | ReturnType<typeof sahih> | ReturnType<typeof tafsir>[number] |
  ReturnType<typeof lexicon>['entries'][number];
export type Witness = {id:string;hash:string;payload:Payload};

export function bookFixture(index = ayahIndex()) {
  const payloads:Payload[] = [canonicalAyah(index,'1:4'),...tafsir(index,'1:4'),sahih('bukhari',1),sahih('muslim',1),
    ...lexicon('maqayis').exact('كتب'),...lexicon('mukhtar').exact('كتب')];
  const entities:Entity[] = [];
  const witnesses = payloads.map(payload=>{
    if (!payload.id) throw new Error('unresolved address');
    const id = keyOf('canonical',payload.id);
    const [kind] = JSON.parse(payload.id);
    entities.push({id:payload.id,kind:kind==='LEXICON'?'LEXICON_ENTRY':kind,attestations:[id],facts:[]});
    return {id,hash:digest(canonical(payload)),payload};
  });
  return {schema:1,projection:'books',target:'research',entities,relations:[],evidence:[],witnesses} satisfies Graph;
}
