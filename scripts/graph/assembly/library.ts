import { loadGlossary,readingChecklist } from '../../../src/lib/glossary/registry';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { ayahIndex,readingAt,type canonicalAyah } from '../../../src/lib/knowledge/domains/quran';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { tafsir } from '../../../src/lib/knowledge/domains/tafsir';
import type { Payload } from './books';
import { canonical,digest,type Graph } from './records';

function attest(graph:Graph,payload:Payload) {
  if (!payload.id) throw new Error('unresolved address');
  const id = keyOf('canonical',payload.id);
  const [kind] = JSON.parse(payload.id);
  graph.witnesses!.push({id,hash:digest(canonical(payload)),payload});
  graph.entities.push({id:payload.id,kind:kind==='LEXICON'?'LEXICON_ENTRY':kind,attestations:[id],facts:[]});
  return id;
}

export function verseRecords(verses:Iterable<ReturnType<typeof canonicalAyah>>,markers:ReadonlyMap<string,number[]>) {
  const {target} = readingChecklist(loadGlossary(),'HAS_READING');
  if (target.kind!=='relation' || target.shape!=='reading' || target.from.join()!=='AYAH' ||
      target.to.join()!=='READING' || !target.qualifiers.includes('locus')) throw new Error('unexpected reading rule');
  const graph:Graph = {schema:1,projection:'integrated',target:'research',entities:[],relations:[],witnesses:[],evidence:[]};
  for (const verse of verses) {
    attest(graph,verse);
    for (const [i,group] of verse.variants.entries()) for (const j of group.readings.keys()) {
      const reading = readingAt(verse,i,j,markers);
      const ref = attest(graph,reading);
      graph.relations.push({id:keyOf(target.id,verse.id,reading.id),kind:target.id,
        from:verse.id,to:reading.id,evidence:[ref],qualifiers:[]});
    }
  }
  return graph;
}

export function library() {
  const markers=new Map<string,number[]>();
  const index = ayahIndex(markers);
  const graph = verseRecords(index.values(),markers);
  const held:{book:string;index:number;reason:string;path:string;hash:string}[] = [];
  for (const passage of tafsir(index)) attest(graph,passage);
  for (const book of ['bukhari','muslim'] as const) {
    const {data,record,path,hash} = sahihVolume(book);
    for (const file of data.kitabs) for (const hadith of file.hadith) {
      const report = record({file,hadith});
      if (report) attest(graph,report);
      else held.push({book,index:hadith.n,reason:'missing route text or pages',path,hash});
    }
  }
  for (const book of ['maqayis','mukhtar'] as const) {
    for (const [i,entry] of lexicon(book).entries.entries()) {
      if (entry.id && entry.raw.trim()) attest(graph,entry);
      else held.push({book,index:i,reason:!entry.heading?'missing heading':!entry.id?'ambiguous locator':'missing text',
        path:entry.source.path,hash:entry.source.hash});
    }
  }
  return {graph,held};
}
