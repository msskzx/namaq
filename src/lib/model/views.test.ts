import { expect,it } from 'vitest';
import { selectedViews } from './views';
import { validated } from '../knowledge/snapshot';
import { historyRefs } from '../knowledge/domains/history';
import { peopleRefs } from '../knowledge/domains/people';
import { resolveEvidence, UnresolvedMention } from '../knowledge/evidence';
import { unitLookup } from './review';

it('preserves both directions and the original assertion for each selected tie',async()=>{
  await validated((folders,db)=>{
    const lookup = unitLookup(folders);
    const records = [...peopleRefs(folders),...historyRefs(folders)].flatMap(ref=>{
      const a = lookup(ref.unit)!.file.assertions.find(a=>a.id===ref.assertion)!;
      if (!('object' in a.value) || ['LEGACY','REJECTED'].includes(a.status)) return [];
      try {return [resolveEvidence(ref,lookup)];}
      catch (err) {if (err instanceof UnresolvedMention) return [];throw err;}
    });
    const swapped = structuredClone(records[0]);
    swapped.subject.mention.id = 'wrong';
    expect(()=>selectedViews(db,[swapped])).toThrow();
    const views = selectedViews(db,records);
    expect(views.links).toHaveLength(records.length);
    expect(views.roster.length+views.ties.length/2).toBe(records.length);
    const asymmetric = views.ties.find(t=>t.kin==='amma')!;
    expect(views.ties.find(t=>t.id===asymmetric.id && t.source===asymmetric.target)?.kin).toBe('khal');
    expect(selectedViews(db,[]).pairs).toEqual([]);
  });
},30000);
