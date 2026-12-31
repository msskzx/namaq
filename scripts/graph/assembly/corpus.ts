import { consolidateRelations } from './relations';
import type { UnitFile,WorkFolder } from '../../../src/lib/model/types';
import { unitLookup } from '../../../src/lib/model/review';
import { predicateMetadata } from '../../../src/lib/glossary/generated';
import { historyAdapter } from '../../../src/lib/knowledge/domains/history';
import { peopleAdapter,project,unitScope,type DomainAdapter } from '../../../src/lib/knowledge/domains/registry';
import { ayatIn } from '../../../src/lib/model/ayat';
import { isAyahTie,predicates } from '../../../src/lib/model/types';
import { tieQualifiers } from '../../../src/lib/knowledge/domains/history';
import { ayahIndex,canonicalAyah } from '../../../src/lib/knowledge/domains/quran';
import { keyOf,resolveEvidence,UnresolvedMention } from '../../../src/lib/knowledge/evidence';
import { revision } from '../../../src/lib/knowledge/closure';
import { evidenceHold,select,type Policy } from '../../../src/lib/knowledge/publication';
import type { Entity,Relation } from '../../../src/lib/knowledge/types';
import { canonical,digest,type Graph } from './records';
import { bookFixture } from './books';

export function corpus(folders:WorkFolder[],files:UnitFile[],policy?:Policy) {
  const lookup = unitLookup(folders);
  const excluded:{unit:string;assertion:string;reason:string}[] = [];
  const entities = new Map<string,Entity>();
  const relations:Relation[] = [];
  const evidence:Graph['evidence'] = [];
  const index = policy ? undefined : ayahIndex();
  const books = index && bookFixture(index);
  for (const entity of books?.entities??[]) entities.set(entity.id,entity);
  const quran:DomainAdapter = {
    id:'quran',applies:()=>predicates.filter(p=>p==='ABOUT_AYAH'||isAyahTie(p)),
    *project({records}) {
      const ayah = (address:string)=>{
        if (!index || !books) throw new Error('unsupported verse '+address);
        const verse = canonicalAyah(index,address);
        if (!entities.has(verse.id)) {
          const id = keyOf('canonical',verse.id);
          books.witnesses.push({id,payload:verse,hash:digest(canonical(verse))});
          entities.set(verse.id,{id:verse.id,kind:'AYAH',attestations:[id],facts:[]});
        }
        return verse.id;
      };
      for (const {evidence:e} of records) {
        const {predicate,value} = e.assertion;
        if (isAyahTie(predicate)) {
          const ayat = ayatIn(e.subject.identification?.ayat??'');
          const target = e.object?.identification;
          const kind = target?.place ? 'PLACE' : target?.event ? 'EVENT' : 'PERSON';
          if (!ayat || !e.object || !(target?.place??target?.event??target?.agent??e.object.standing)) throw new Error('unsupported verse endpoint '+e.id);
          yield {id:e.object.key,kind,attestations:[e.id],facts:[]} satisfies Entity;
          for (const address of ayat)
            yield {id:predicate==='REVEALED_ABOUT' && ayat.length===1 ? keyOf('edge',e.id) : keyOf('edge',e.id,address),kind:predicate,source:ayah(address),target:e.object.key,evidence:[e.id],qualifiers:tieQualifiers(e)} satisfies Relation;
          yield e;
          continue;
        }
        if (!('classified' in value) || !(e.subject.standing??e.subject.identification?.agent))
          throw new Error('unsupported verse endpoint '+e.id);
        yield {id:e.subject.key,kind:'PERSON',attestations:[e.id],facts:[]} satisfies Entity;
        yield {id:keyOf('edge',e.id),kind:predicate,source:e.subject.key,target:ayah(value.classified),evidence:[e.id],qualifiers:[]} satisfies Relation;
        yield e;
      }
    },
  };
  for (const file of files) {
    const unit = file.unit.id;
    const records = file.assertions.flatMap(a=>{
      const skip = (reason:string)=>{excluded.push({unit,assertion:a.id,reason});return [];};
      if (a.status==='REJECTED') return skip(a.status);
      if (a.verification==='AS_PRINTED') return skip('AS_PRINTED');
      const definition = predicateMetadata[a.predicate];
      if (definition.shape==='reserved') return skip('reserved');
      if (policy && definition.domain==='quran') return skip('canonical witness research only');
      try {
        const claim = resolveEvidence({unit,assertion:a.id,predicate:a.predicate},lookup);
        const hold = evidenceHold(claim);
        if (hold) return skip(hold);
        if (!policy) return [{evidence:claim,hash:revision(claim)}];
        const result = select([claim],policy);
        if (!result.selected.length) return skip(result.excluded[0].reason);
        return result.selected;
      } catch (err) {
        if (err instanceof UnresolvedMention) return skip(err.reason);
        throw err;
      }
    });
    if (!records.length) continue;
    const output = project({file,scope:unitScope(file),records},[peopleAdapter,historyAdapter,quran]);
    const emitted = new Set<string>();
    for (const record of output) {
      if ('assertion' in record) emitted.add(record.id);
      else if ('source' in record) relations.push(record);
      else {
        const prior = entities.get(record.id);
        if (!prior) entities.set(record.id,record);
        else {
          if (prior.kind!==record.kind) throw new Error('identity collision '+record.id);
          prior.attestations = [...prior.attestations,...record.attestations];
          prior.facts.push(...record.facts);
        }
      }
    }
    if (records.some(r=>!emitted.has(r.evidence.id))) throw new Error('unmapped record '+unit);
    evidence.push(...records);
  }
  const graph:Graph = {schema:1,target:policy?.target??'research',projection:'corpus',entities:[...entities.values()],
    relations:consolidateRelations(relations),evidence,...(books && {witnesses:books.witnesses})};
  return {graph,excluded};
}
