import { predicateMetadata } from '../../src/lib/glossary/generated';
import { eventSlugs } from '../../src/lib/catalog/loadCatalog';
import { checkModel } from '../../src/lib/model/check';
import { UnitFileSchema,type WorkFolder } from '../../src/lib/model/types';
import { unitLookup } from '../../src/lib/model/review';
import { resolveEvidence } from '../../src/lib/knowledge/evidence';
import { revision } from '../../src/lib/knowledge/closure';
import { loadStorePage,pageAnchors } from '../../src/lib/history/sourceStore';
import type { ClaimRecord } from '../../src/lib/history/batchSchema';
import { matchForm } from '../../src/lib/model/span';
import { canonical,digest,type Graph } from './package';
import { inventory,type Review } from './recovery';

const additions=[
  {key:'saad-ibn-al-rabi-siyar63/rabi-father',unit:'siyar-v4-63-saad-ibn-al-rabi',subject:'m_sr_father',
    parent:'sp_sr1',exact:'عَمْرِو',basis:'عَمْرِو بنِ أَبِي زُهَيْرٍ',prefix:'الرَّبِيْعِ بنِ',agent:'amr-ibn-abi-zuhayr',statement:'st_sr_name'},
  {key:'hatib-ibn-abi-baltaah-siyar9/father-of-amr',unit:'siyar-v5-9-hatib',subject:'m_ht_father',
    parent:'sp_ht_name',exact:'عُمَيْرِ',basis:'عُمَيْرِ بنِ سَلَمَةَ اللَّخْمِيُّ',prefix:'عَمْرِو بنِ',agent:'umayr-ibn-salamah-al-lakhmi',statement:'st_ht_name'},
  {key:'aqil-ibn-abi-talib-siyar35/badr',unit:'siyar-v4-35-aqil-abi-talib',subject:'m_at',
    parent:'sp_recovered_badr',exact:'بَدْراً',basis:'شَهِدَ بَدْراً مُشْرِكاً',prefix:undefined,event:'badr',statement:'st_recovered_badr'},
];

export async function recoverEvidence(original:WorkFolder[],review:Review) {
  const folders=structuredClone(original);
  const lookup=unitLookup(folders);
  const refs=additions.map(a=>{
    const file=lookup(a.unit)!.file;
    const heading=file.spans[0];
    const location={edition:heading.edition,volume:heading.volume,page:heading.page,layer:heading.layer};
    if (a.event) {
      file.spans.push({...location,id:a.parent,exact:'شَهِدَ بَدْراً مُشْرِكاً، وَأُخْرِجَ إِلَيْهَا مُكْرَهاً، فَأُسِرَ، وَلَمْ يَكُنْ لَهُ مَالٌ، فَفَدَاهُ عَمُّهُ العَبَّاسُ'});
      file.statements.push({id:a.statement,spans:['sp_at_name',a.parent],report:'r_at0',role:'AUTHOR_REPORT'});
    }
    file.spans.push({...location,id:'sp_recovered_basis',exact:a.basis,prefix:a.prefix});
    file.mentions.push({id:'m_recovered',parent:a.parent,exact:a.exact,occurrence:1,role:'REFERENT'});
    file.identifications.push({id:'i_recovered',mention:'m_recovered',agent:a.agent,event:a.event,
      basis:[{span:'sp_recovered_basis',role:a.event?'SAME_WORK_EXPLICIT':'NASAB'}],status:'PROPOSED'});
    const predicate=a.event?'PARTICIPATED_IN' as const:'CHILD_OF' as const;
    file.assertions.push({id:'a_recovered',subject:a.subject,predicate,value:{object:'m_recovered'},restsOn:[a.statement],status:'PROPOSED'});
    UnitFileSchema.parse(file);
    const row=review.batches.flatMap(b=>b.records).find(r=>r.claim.key===a.key);
    if (!row?.from || !row.to || row.matches.length || ('rule' in row ? row.rule.target : undefined)!==predicate || row.claim.disputed) throw new Error(a.key);
    return {key:a.key,ref:{unit:a.unit,assertion:'a_recovered',predicate,from:row.from,to:row.to}};
  });
  const issues=checkModel(folders,'.',await eventSlugs());
  if (issues.length) throw new Error(issues.join('\n'));
  return new Map(refs.map(({key,ref})=>{
    const evidence=resolveEvidence(ref,lookup);
    return [key,{evidence,hash:revision(evidence)}];
  }));
}

export function locate(c:ClaimRecord['citations'][number]) {
  const hit=/^(\d+)\/(\d+)-p\d+$/.exec(c.passageAnchor??'');
  const alias=hit && c.sourceSlug==='siyar-alam-al-nubala-risalah' &&
    ((['1','2'].includes(hit[1]) && c.volume==='السيرة '+hit[1]) ||
      (+hit[1]>=4 && c.volume===String(+hit[1]-3)));
  if (!hit || (c.volume && c.volume!==hit[1] && !alias) || c.pageReference!==hit[2] || !/^[a-z0-9-]+$/.test(c.sourceSlug)) return;
  const page=loadStorePage('.',c.sourceSlug,+hit[1],hit[2]);
  if (!page) return;
  const paragraph=pageAnchors(+hit[1],hit[2],page.body).get(hit[0]);
  if (!paragraph) return;
  const start=paragraph.indexOf(c.excerptArabic);
  return {source:c.sourceSlug,volume:+hit[1],page:hit[2],anchor:hit[0],pageHash:digest(page.body),
    paragraph,start,end:start<0?null:start+c.excerptArabic.length,
    exact:start>=0 && !!c.excerptArabic.trim() && paragraph.lastIndexOf(c.excerptArabic)===start};
}

const holds=new Map([
  ['abu-hudhayfah-siyar13/brother-musab','pronoun follows Abu Hashim in the preceding paragraphs'],
  ['abu-bardah-ibn-niyar-siyar13/maternalUncle','subject is maternal uncle'],
  ['abu-sufyan-ibn-harb-siyar13/father-in-law','subject is father-in-law'],
  ['al-abbas-ibn-abd-al-muttalib-siyar11/nephew-aqil','subject is paternal uncle'],
  ['jabr-ibn-atik-siyar/paternal-uncle-harith','object is paternal uncle'],
  ['prophet/grandfather','subject is grandson'],
  ['prophet/uncle-abu-talib','subject is paternal nephew'],
  ['waraqah/uncle-khadijah','conflicting uncle and cousin reports'],
  ['waraqah/cousin-khadijah','conflicting uncle and cousin reports'],
  ['hamzah/uncle-prophet','subject is paternal uncle'],
  ['saad/maternal-uncle-of-prophet','kinship address alone cannot establish genealogy'],
  ['mutah/zayd-command','appointment alone cannot establish attendance'],
]);

export function decisions(review:Review,graph:Graph,added:Awaited<ReturnType<typeof recoverEvidence>>) {
  const evidence=new Map(graph.evidence.map(r=>[r.evidence.id,r.evidence]));
  const refs=new Map([...graph.relations,...graph.entities.flatMap(e=>e.facts)].map(r=>[r.id,r.evidence]));
  const ids=new Set(graph.entities.map(e=>e.id));
  const claims=new Map(review.batches.flatMap(b=>b.records.map(r=>[r.claim.key,r] as const)));
  return inventory(review).map(({id,hash,record:r})=>{
    const predicate='claim' in r?('rule' in r ? r.rule.target : undefined):r.predicate;
    const keys='claim' in r?[r.claim.key]:Array.isArray(r.record.claims)?r.record.claims:[];
    const linked=keys.map(key=>claims.get(key));
    const citations=linked.flatMap(row=>row?.claim.citations.map(c=>({key:row.claim.key,c,location:locate(c)}))??[]);
    const valid=linked.filter(row=>row && row.from && row.to && row.from===r.from && row.to===r.to && 'rule' in row && row.rule.target===predicate);
    const aligned=new Set(valid.map(row=>row!.claim.key));
    const proposed=valid.flatMap(row=>added.get(row!.claim.key)??[]);
    const candidates=r.matches.flatMap(m=>refs.get(m)??[]).map(ref=>evidence.get(ref)!);
    const overlaps=[...candidates,...proposed.map(p=>p.evidence)].flatMap(e=>e.statements.flatMap(s=>s.quotes.flatMap(q=>
      citations.filter(({key,c,location:l})=>aligned.has(key) && l?.exact && q.pageHash===l.pageHash && q.layer==='MAIN' && q.witness.slug===l.source &&
        q.volume===l.volume && q.page===l.page && l.paragraph.includes(q.raw) &&
        matchForm(q.raw)===matchForm(c.excerptArabic)).map(({key})=>({key,assertion:e.id,span:q.id})))));
    const held=keys.filter(k=>!aligned.size || aligned.has(k)).map(k=>holds.get(k)).find(Boolean);
    const endpoints=[r.from,r.to].filter(k=>!k || !ids.has(k));
    const disposition=held?'interpretation required':linked.some(x=>x?.claim.disputed)?'disputed':
      proposed.length?'new evidence':!valid.length?'no aligned source claim':
      !predicate || !Object.hasOwn(predicateMetadata,predicate)?'unsupported model predicate':
      !citations.some(c=>aligned.has(c.key) && c.location?.exact)?'verify source text':
      endpoints.length?'resolve identity':overlaps.length?'same statement, compare qualifications':
      r.matches.length?'compare testimony':'needs modeled statement';
    for (const p of proposed) if (disposition!=='new evidence' || !overlaps.some(o=>o.assertion===p.evidence.id && added.get(o.key)===p))
      throw new Error('unsupported recovery '+id);
    const endpointsKey=r.from && r.to && predicate?[r.from,r.to]:undefined;
    if (predicate==='SIBLING_OF' || predicate==='MARRIED') endpointsKey?.sort();
    return {id,hash,keys,aligned:[...aligned],predicate,from:r.from,to:r.to,triple:endpointsKey && canonical([predicate,...endpointsKey]),
      citations,matches:r.matches,overlaps,missingBaselineEndpoints:endpoints,held,disposition,
      additions:proposed.map(p=>({id:p.evidence.id,hash:p.hash}))};
  });
}
