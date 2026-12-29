import { verifyReadings } from '../model/verification';
import { checkModel } from '../model/check';
import { withModelDatabase } from './database';
import { checkInferences, loadInferences } from '../model/inference';
import { loadModel } from '../model/load';
import { unitLookup } from '../model/review';
import { predicateMetadata } from '../glossary/generated';
import { keyOf, resolveEvidence, UnresolvedMention, type Evidence } from './evidence';
import { select, type Exclusion, type Policy } from './publication';
import type { EvidenceRef } from './types';

export async function validated<T>(project: (records: ReturnType<typeof loadModel>,db:import("node:sqlite").DatabaseSync) => T, inputs?:{events:Set<string>;places:Set<string>;titles:Iterable<string>}) {
  const folders = loadModel('.');
  const events = inputs?.events ?? await (await import('../catalog/loadCatalog')).eventSlugs();
  const places = inputs?.places ?? await (await import('../catalog/loadCatalog')).placeSlugs();
  if (loadInferences('.').some(i => i.status === 'APPROVED')) throw new Error('approved inference closure required before export');
  const issues = [...checkModel(folders,'.',events,places), ...checkInferences(folders,loadInferences('.'))];
  if (issues.length) throw new Error(issues.join('\n'));
  verifyReadings(folders, '.');
  const people = new Set(folders.flatMap(f => f.units.flatMap(u => u.identifications.flatMap(i => i.agent ? [i.agent] : []))));
  return withModelDatabase(folders,{agents:Array.from(people, slug => ({slug})), events, places, titles:inputs?.titles ?? (await import('../catalog/identity')).loadTitles().keys()},
    ({folders:checked,db}) => project(checked,db));
}

export function snapshot(folders: ReturnType<typeof loadModel>, refs: EvidenceRef[], policy:Policy) {
  const lookup = unitLookup(folders);
  const candidates: Evidence[] = [];
  const excluded: Exclusion[] = [];
  for (const ref of refs) {
    const id = keyOf('assertion',ref.unit,ref.assertion);
    const file = lookup(ref.unit)?.file;
    const assertion = file?.assertions.find(a => a.id === ref.assertion);
    if (!file || !assertion || assertion.predicate !== ref.predicate) throw new Error('invalid assertion reference '+id);
    if (assertion.status === 'REJECTED' || assertion.status === 'LEGACY') {
      excluded.push({id,reason:assertion.status === 'REJECTED' ? 'rejected' : 'legacy'});
      continue;
    }
    if (predicateMetadata[assertion.predicate].shape === 'reserved') {
      excluded.push({id,reason:'reserved'});
      continue;
    }
    try {
      candidates.push(resolveEvidence(ref,lookup));
    } catch (error) {
      if (!(error instanceof UnresolvedMention)) throw error;
      excluded.push({id,reason:error.reason});
    }
  }
  const selection = select(candidates,policy);
  return structuredClone({...selection, excluded:[...excluded,...selection.excluded]});
}
