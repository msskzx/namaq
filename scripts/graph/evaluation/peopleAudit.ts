import { selectedViews } from '../../../src/lib/knowledge/views';
import { readFileSync } from 'node:fs';
import type { AppPerson } from '../../../shared/tarajim';
import { peopleGraph, type TieKind } from '../../../shared/tarajimGraph';
import { peopleRefs } from '../../../src/lib/knowledge/domains/people';
import { keyOf, resolveEvidence, UnresolvedMention } from '../../../src/lib/knowledge/evidence';
import { validated } from '../../../src/lib/knowledge/snapshot';
import { unitLookup } from '../../../src/lib/model/review';
import { peoplePairsOutputs } from '../../model/buildPeoplePairs';

const kinds: Record<TieKind,string> = {
  parent:'CHILD_OF',child:'CHILD_OF',spouse:'MARRIED',sibling:'SIBLING_OF',
  cousin:'PATERNAL_COUSIN',accompanied:'COMPANION_OF',companion:'COMPANION_OF',
};

function pair(kind:string, from:string, to:string) {
  const symmetric = ['MARRIED','SIBLING_OF','PATERNAL_COUSIN'].includes(kind);
  return keyOf(kind,...(symmetric ? [from,to].sort() : [from,to]));
}

export async function auditPeople() {
  const current:AppPerson[] = JSON.parse(readFileSync('shared/data/tarajim/people.json','utf8'));
  const app = peopleGraph(current);
  const shown = new Set<string>();
  let inverse = 0;
  for (const [slug,ties] of app.ties) for (const tie of ties) {
    if (tie.reversed) inverse++;
    const reverse = tie.kind === 'child' || tie.kind === 'companion';
    shown.add(pair(kinds[tie.kind],reverse ? tie.to : slug,reverse ? slug : tie.to));
  }
  const source = new Set<string>();
  const excluded:Record<string,string[]> = {};
  let claims = 0;
  await validated((folders,db) => {
    const records = [];
    const lookup = unitLookup(folders);
    for (const ref of peopleRefs(folders)) {
      const a = lookup(ref.unit)!.file.assertions.find(a => a.id === ref.assertion)!;
      if (!('object' in a.value)) continue;
      const skip = (reason:string) => (excluded[reason] ??= []).push(ref.unit+'#'+a.id);
      if (a.status === 'LEGACY' || a.status === 'REJECTED') {
        skip(a.status);
        continue;
      }
      try {
        const edge = resolveEvidence(ref,lookup);
        records.push(edge);
        claims++;
      } catch (err) {
        if (!(err instanceof UnresolvedMention)) throw err;
        skip(err.reason);
      }
    }
    for (const row of selectedViews(db,records).links)
      source.add(pair(String(row.kind),String(row.source),String(row.target)));
  });
  const difference = (a:Set<string>,b:Set<string>) => [...a].filter(key => !b.has(key)).sort();
  return { claims, distinct:source.size, displayed:shown.size, inverse, excluded,
    sourceOnly:difference(source,shown), appOnly:difference(shown,source),
    stalePairs:Object.entries(peoplePairsOutputs()).filter(([path,text])=>readFileSync(path,'utf8') !== text).map(([path])=>path) };
}

if (process.argv[1]?.endsWith('/peopleAudit.ts')) void auditPeople().then(report=>console.log(JSON.stringify(report,null,2)));
