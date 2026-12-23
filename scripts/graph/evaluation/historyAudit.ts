import { catalogFacts } from '../../../src/lib/model/buildDatabase';
import { selectedViews } from '../../../src/lib/knowledge/views';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { unitLookup } from '../../../src/lib/model/review';
import { historyRecords,historyRefs,location } from '../../../src/lib/knowledge/domains/history';
import { keyOf,resolveEvidence,UnresolvedMention } from '../../../src/lib/knowledge/evidence';
import { validated } from '../../../src/lib/knowledge/snapshot';
import { revision } from '../../../src/lib/knowledge/closure';

export async function historyPilot() {
  const catalog = await loadCatalog();
  const facts=catalogFacts(catalog);
  const roster = new Set(catalog.battles.flatMap(b=>b.participants.map(p=>keyOf(p.relation??'PARTICIPATED_IN',p.person,b.slug))));
  const battles = new Set(catalog.battles.map(b=>b.slug));
  const model = new Set<string>();
  const excluded:{ref:string;reason:string}[] = [];
  const graph = await validated((folders,db)=>{
    const lookup = unitLookup(folders);
    const records = historyRefs(folders).flatMap(ref=>{
      const status = lookup(ref.unit)!.file.assertions.find(a=>a.id===ref.assertion)!.status;
      const skip = (reason:string)=>{
        excluded.push({ref:keyOf(ref.unit,ref.assertion),reason});
        return [];
      };
      if (status==='REJECTED' || status==='LEGACY') return skip(status);
      try {
        const evidence = resolveEvidence(ref,lookup);
        return [{evidence,hash:revision(evidence)}];
      } catch (err) {
        if (err instanceof UnresolvedMention) return skip(err.reason);
        throw err;
      }
    });
    const rows = selectedViews(db,records.map(r=>r.evidence)).roster;
    const index = new Map(records.map(r=>[r.evidence.id,r]));
    for (const row of rows) if (battles.has(String(row.target))) model.add(keyOf(String(row.kind),String(row.source),String(row.target)));
    return historyRecords(rows.map(row=>index.get(String(row.id))!));
  });
  const missing = (a:Set<string>,b:Set<string>)=>[...a].filter(id=>!b.has(id)).sort();
  const catalogOnly = missing(roster,model);
  const modelOnly = missing(model,roster);
  const unplaced = catalog.battles.filter(b=>!location(b,catalog.places??[],facts)).map(b=>b.slug);
  return {graph,report:{summary:{battles:battles.size,unplaced:unplaced.length,roster:roster.size,model:model.size,
    agree:roster.size-catalogOnly.length,catalogOnly:catalogOnly.length,modelOnly:modelOnly.length,
    sourced:graph.relations.length,excluded:excluded.length},unplaced,catalogOnly,modelOnly,excluded}};
}

if (process.argv[1]?.endsWith('/historyAudit.ts')) void historyPilot().then(({report})=>console.log(JSON.stringify(report,null,2)));
