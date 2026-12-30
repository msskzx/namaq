import { findHadith,type SahihRoute } from '../../../shared/sahih';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { scanner } from '../discovery/discover';
import { storyLinks,type Written } from './compareMain';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { withDatabase } from '../../../src/lib/model/buildDatabase';

export function cueAudit(rows:Written[],routes:(ref:string)=>SahihRoute[],entries=loadGlossary()) {
  const {scan}=scanner(entries);
  const predicates={IN_EVENT:'INVOLVED_IN',REVEALED_ABOUT:'REVEALED_ABOUT',TOLD_IN:'TOLD_IN'};
  return Object.entries(predicates).map(([type,predicate])=>{
    const links=new Map<string,Set<string>>();
    for(const row of rows) {
      if(row.t!==type||!row.source.startsWith('event:')) continue;
      const key=JSON.stringify([row.source,row.target]);
      const refs=links.get(key)??new Set<string>();
      for(const ref of row.src) if(ref.startsWith('hadith:')) refs.add(ref);
      links.set(key,refs);
    }
    let available=0,flagged=0;
    for(const refs of links.values()) {
      const readings=[...refs].flatMap(routes).filter(r=>r.text.trim());
      if(readings.length) available++;
      if(readings.some(r=>scan(r.text).some(h=>h.kind==='include'&&h.predicate===predicate&&
        (type==='TOLD_IN'||h.start>=(r.isnadEnd??0))))) flagged++;
    }
    return {predicate,links:links.size,available,flagged};
  });
}

async function main() {
  const rows=withDatabase(await loadCatalog(),storyLinks);
  const books=new Map([['bukhari',sahihVolume('bukhari').data],['muslim',sahihVolume('muslim').data]]);
  console.table(cueAudit(rows,ref=>{
    const [,book,n]=ref.split(':');
    const text=books.get(book);
    return text?findHadith(text,Number(n))?.hadith.routes??[]:[];
  },loadGlossary(process.argv[2])));
}

if(process.argv[1]?.endsWith('/cueAudit.ts')) void main();
