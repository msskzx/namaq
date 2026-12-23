import { catalogFacts } from '../../../src/lib/model/buildDatabase';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { TIE_KINDS } from '../../../shared/tarajimGraph';
import { loadIdentities, loadTitles } from '../../../src/lib/catalog/identity';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { awaitingEvidence } from '../../../src/lib/catalog/provenance';
import { ENGAGEMENTS, STORY_TAGS, UTTERANCE_KINDS, STATUSES_BY_RELATION } from '../../../src/lib/catalog/types';
import type { HistoryBatch } from '../../../src/lib/history/batchSchema';
import { loadModel } from '../../../src/lib/model/load';
import { KIN_KINDS, officeKinds, predicates } from '../../../src/lib/model/types';
import { predicateMetadata } from '../../../src/lib/glossary/generated';
import { RELATION_ORDER } from '../../../src/lib/relationship/categories';
import { APP_FILES, entryFor } from '../../build/appFiles';
import { readManifest } from '../../build/manifest';

const auxiliaryOutputs = new Map([
  ['quran:rahman-scene', /^shared\/data\/quran\/rahmanHadith\.json$/],
  ['scenes:umar', /^shared\/data\/scenes\/umarHadith\.json$/],
  ['quran:gharib', /^shared\/data\/quran\/gharib\.(js|d\.ts)$/],
  ['quran:gharib-words', /^shared\/data\/quran\/gharibWords\.json$/],
  ['model:app-people', /^shared\/(data\/tarajim\/people|tarajimTiePairs)\.json$/],
  ['model:app-hadith', /^shared\/data\/hadith\/units\.json$/],
  ['model:quiz-pools', /^shared\/(feedLists|quiz\/pools)\.json$/],
  ['model:people-pairs', /^shared\/peoplePairs\.json$/],
  ['hadith:sahihayn', /^(shared\/data\/hadith|data\/hadith\/sahih)\/(bukhari|muslim)\.json$/],
  ['hadith:linked', /^shared\/data\/hadith\/sahihLinked\.json$/],
  ['lexicon:mukhtar', /^shared\/data\/lexicon\/mukhtar\.(js|d\.ts)$/],
  ['quran:similar', /^(shared\/data\/quran\/wordKeys\.json)$/],
  ['quran:branches', /^(shared\/data\/quran\/trees\.json)$/],
  ['quran:tafsir', /^(shared\/data\/quran\/tafsirSadi\.json)$/],
  ['quran:qiraat', /^(shared\/data\/quran\/qiraat\.json)$/],
  ['quran:mutashabih', /^(shared\/data\/quran\/mutashabih\.json)$/],
  ['quran:mushaf', /^(shared\/data\/quran\/mushaf\/[^/]+\.json)$/],
  ['battles:app', /^(shared\/data\/battles\/battles\.json|shared\/data\/battles\/moments\.json|shared\/data\/events\/life\.json|shared\/data\/events\/stories\.json|shared\/data\/links\.json|shared\/data\/places\.json)$/],
  ['model:tarjama', /^shared\/data\/tarajim\/tarjama\.json$/],
  ['hadith:forty', /^(data\/hadith\/forty|shared\/data\/hadith\/(forty|ibnRajab))\.json$/],
  ['lexicon:maqayis', /^shared\/data\/lexicon\/maqayis\.(js|d\.ts)$/],
  ['quran:kashshaf', /^shared\/data\/quran\/kashshaf\.(js|d\.ts)$/],
  ['quran:lemmas', /^(src\/app\/quran\/words\/(lemmas|places)|shared\/data\/quran\/words)\.json$/],
  ['quran:mutashabih-books', /^shared\/data\/quran\/mutashabih(Iskafi|Kirmani|Zubayr)\.(js|d\.ts)$/],
]);

const model = 'src/lib/model/types.ts';
const catalog = 'src/lib/catalog/types.ts';
export function audit(ids: readonly string[], builds: Record<string, { outputs: Record<string,string> }>, registered = Object.keys(builds)) {
  const issues = ids.filter(id => !Object.hasOwn(predicateMetadata,id)).map(id => model+' '+id);
  for (const id of registered) if (!Object.hasOwn(builds,id)) issues.push(id+' has no manifest entry');
  for (const id of Object.keys(builds)) if (!registered.includes(id)) issues.push(id+' has no registered builder');
  for (const [owner,build] of Object.entries(builds)) for (const path of Object.keys(build.outputs)) {
    const key = entryFor(path);
    const file = key && APP_FILES[key];
    if (file ? !('built' in file) || file.built !== owner : !auxiliaryOutputs.get(owner)?.test(path)) issues.push(owner+' '+path);
  }
  return issues;
}

function read(path: string) {
  return JSON.parse(readFileSync(path,'utf8'));
}

export function claimLabels(claim: {relationshipType?:string;field?:string}) {
  const labels = [];
  if (claim.relationshipType) labels.push('relation/'+claim.relationshipType);
  if (claim.field) labels.push('field/'+claim.field);
  if (!labels.length) throw new Error('claim without a field or relationship');
  return labels;
}

export async function inventory() {
  const folders = loadModel('.');
  const units = folders.flatMap(f => f.units);
  const assertions = units.flatMap(u => u.assertions);
  const builds = readManifest();
  const data = await loadCatalog();
  const facts=catalogFacts(data);
  const people = loadIdentities();
  const titles = loadTitles();
  const identified = units.flatMap(u => u.identifications.filter(i => i.status !== 'REJECTED' && i.basis.length));
  const mentions = new Set(identified.map(i => i.agent));
  const events = new Set(identified.map(i => i.event));
  const holdings = new Set(assertions.flatMap(a => a.predicate === 'title' && a.status !== 'REJECTED' && a.restsOn.length && 'classified' in a.value ? [a.value.classified] : []));
  const missingAttestations = [
    ...Array.from(people.keys()).filter(id => !mentions.has(id)).map(id => 'PERSON/'+id),
    ...Array.from(titles.keys()).filter(id => !holdings.has(id)).map(id => 'TITLE/'+id),
    ...[...data.events,...data.battles].filter(e => !events.has(e.slug)).map(e => e.kind+'/'+e.slug),
    ...data.utterances.filter(u => typeof u.textArabic.claims === 'string').map(u => 'UTTERANCE/'+u.slug),
    ...(data.places ?? []).filter(p => !p.books.length).map(p => 'PLACE/'+p.slug),
  ].sort();
  const witnesses = readdirSync('data/history/sources').sort().map(id => {
    const source = read('data/history/sources/'+id+'/source.json');
    const witness = folders.flatMap(f => f.witnesses).find(w => w.slug === id);
    return { id, edition: witness?.edition, checkedAgainstPrint: witness?.checkedAgainstPrint,
      missing: ['url','retrievedAt','sha256'].filter(k => !source[k]).concat(witness ? [] : ['modelWitness']) };
  });
  const rows: { id:string; kind:string; domain:string; source:string; uses:number|null; shape:string; from:string; to:string;
    direction:string; evidence:string; adr:string; consumers:string[]; aliases:string[]; disposition:string }[] = [];
  function add(id:string, kind:string, domain:string, source:string, uses:number|null, disposition:string, evidence:string,
    adr:string, shape = kind, from = '', to = '', aliases:string[] = []) {
    const consumers = Object.keys(builds).filter(b => Object.keys(builds[b].files).some(path =>
      ((source === model && path === 'data/works') || (source === catalog && path === 'data/catalog')) || path === source || source.startsWith(path+'/')));
    rows.push({ id, kind, domain, source, uses, shape, from, to, direction: to ? 'as recorded' : 'n/a',
      evidence, adr, consumers, aliases, disposition });
  }
  for (const id of predicates) {
    const {kind,shape,domain,adr,from,to} = predicateMetadata[id];
    add(id,kind,domain,model,assertions.filter(a => a.predicate === id).length,shape === 'reserved' ? 'hold':'preserve',
      'assertion.restsOn → statement.spans + report',adr,shape,from.join('|'),to.join('|'));
  }
  for (const [id,count] of Object.entries({ PERSON:people.size, TITLE:titles.size })) {
    add(id,'entity','people',id === 'PERSON' ? 'data/entities/people':'data/entities/titles',count,'reuse',
      id === 'PERSON' ? 'identification.basis':'title assertion','0039');
  }
  for (const [id,count] of Object.entries({ EVENT:data.events.length, BATTLE:data.battles.length, PLACE:data.places?.length, UTTERANCE:data.utterances.length })) {
    add(id,'entity','history',catalog,count ?? 0,'audit catalog','claims or book locator','0039');
  }
  add('BEFORE','structural','history',catalog,data.orderings?.length ?? 0,'preserve','claims','0028','ordering','EVENT','EVENT',['AFTER']);
  for (const [relation,statuses] of Object.entries(STATUSES_BY_RELATION)) for (const status of statuses) {
    add(status,'qualifier','history',catalog,null,'preserve',relation+' claims','0013');
  }
  for (const key of ['sharhLinks','eventLinks','reports','statements','mentions','identifications'] as const) {
    add(key,'structural','source',model,units.reduce((sum,u) => sum+(u[key]?.length ?? 0),0),'typed payload','unit references','0022');
  }
  for (const id of RELATION_ORDER) add(id,'presentation','web','src/lib/relationship/categories.ts',null,'display only','underlying assertion','0002');
  for (const [scope,values] of Object.entries({ engagement: ENGAGEMENTS, story: Object.keys(STORY_TAGS), utterance: UTTERANCE_KINDS })) {
    for (const value of values) add(scope+'/'+value,'qualifier','history',catalog,null,'preserve','catalog provenance','0039');
  }
  for (const [scope,values] of Object.entries({ kin: KIN_KINDS, office: officeKinds })) {
    for (const value of values) add(scope+'/'+value,'qualifier','people',model,null,'preserve','assertion value',scope === 'kin' ? '0022':'0025');
  }
  for (const id of [...TIE_KINDS,'inlaw']) add(id,'presentation','app','shared/tarajimGraph.ts',null,'display only','underlying assertion','0002');
  for (const id of ['TURN_SPEAKER','RELATION']) add(id,'inference','source','src/lib/model/inference.ts',null,'approval required','premises','0022');
  const claims = readdirSync('data/history/batches').sort().flatMap(dir => {
    const batch: HistoryBatch = read('data/history/batches/'+dir+'/batch.json');
    return batch.claims;
  });
  const relationships = claims.flatMap(c => c.relationshipType ? [{
    key:c.key, label:c.relationshipType, subject:c.subjectKind, object:c.relatedSubjectKind ?? '',
  }] : []);
  const ranges = data.events.flatMap(e=>e.ayat??[]);
  const links: [string,number,string][] = [
    ['Model reports with an isnad span', units.flatMap(u=>u.reports).filter(r=>r.isnadSpan).length,'NARRATED_FROM'],
    ['Catalog reports with isnad text', data.events.flatMap(e=>e.reports??[]).filter(r=>r.isnad).length,'NARRATED_FROM'],
    ['People linked to events',data.events.flatMap(e=>e.people).length,'INVOLVED_IN'],
    ['Battles with place references',data.battles.filter(b=>b.place||facts.get(b.slug)?.has('place')).length,'event.place'],
    ['Utterance speakers',data.utterances.filter(u=>u.speaker).length,'SPOKEN_BY'],
    ['Utterance subjects',data.utterances.filter(u=>u.subject).length,'ABOUT_PERSON'],
    ['Utterance events',data.utterances.filter(u=>u.event).length,'SAID_DURING'],
    ['Utterance battles',data.utterances.filter(u=>u.battle).length,'SAID_DURING'],
    ['Recited ranges',ranges.filter(r=>r.kind==='RECITED').length,'RECITED_IN'],
    ['Revelation ranges with a person',ranges.filter(r=>r.kind==='REVEALED_ABOUT' && r.about).length,'REVEALED_ABOUT'],
    ['Revelation ranges without a person',ranges.filter(r=>r.kind==='REVEALED_ABOUT' && !r.about).length,'REVEALED_ABOUT_EVENT'],
    ['Cited orderings',data.orderings?.length??0,'BEFORE'],
  ];
  const summary = {units:units.length,assertions:assertions.length,links};
  const labels = claims.flatMap(claimLabels);
  for (const id of [...new Set(labels)].sort()) add(id,'legacy','history','data/history/batches',
    labels.filter(label => label === id).length,'read before migration','claim citations','0011');
  for (const [id, domain, source] of [
    ['AYAH','quran','shared/data/quran/mushaf'], ['SURAH','quran','shared/data/quran/surahs.json'],
    ['HADITH_REPORT','hadith','data/hadith/sahih'], ['WORD','quran','shared/data/quran/wordKeys.json'],
    ['ROOT','lexicon','shared/data/lexicon'], ['READING','quran','scripts/quran/buildQiraat.ts'],
    ['INTERPRETATION','tafsir','scripts/quran/buildTafsirSadi.ts'],
  ]) add(id,'domain input',domain,source,null,'needs adapter','witness address','0039');
  const outputs = Object.entries(builds).flatMap(([builder,b]) => Object.keys(b.outputs).map(path => ({builder,path,owner:entryFor(path) ?? (auxiliaryOutputs.get(builder)?.test(path) ? 'auxiliary' : 'unknown')})));
  const { BUILDERS } = await import('../../build/builders');
  return { rows, relationships, summary, outputs, appFiles:APP_FILES, witnesses, missingAttestations, legacy: awaitingEvidence(data), issues:audit(predicates,builds,Object.keys(BUILDERS)) };
}

if (process.argv[1]?.endsWith('/inventory.ts')) void inventory().then(report => {
  const json = JSON.stringify(report);
  console.log(json);
  console.error(createHash('sha256').update(json).digest('hex'));
});
