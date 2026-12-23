import { readdirSync } from 'node:fs';
import { normalizeWord } from '../../../shared/quran/normalize';
import type { Catalog } from '../../../src/lib/catalog/types';
import { loadBatch } from '../../../src/lib/history/loadBatch';
import type { ClaimRecord } from '../../../src/lib/history/batchSchema';
import { loadStorePage,pageAnchors } from '../../../src/lib/history/sourceStore';
import { locate } from '../extraction/historyRecovery';
import { digest } from '../assembly/records';
import leads from '../../../data/graph/readings/history-leads.json';

export function historyLead(item:string){
  const lead=leads.find(l=>l.item===item);
  if(!lead)return;
  const readings=lead.passages.map(({anchor,paragraphHash})=>{
    const [v,n]=anchor.split('-')[0].split('/');
    const page=loadStorePage('.','siyar-alam-al-nubala-risalah',+v,n);
    const passage=page&&pageAnchors(+v,n,page.body).get(anchor);
    if(!passage||digest(passage)!==paragraphHash)throw Error('changed history lead '+anchor);
    return {citation:'Siyar '+anchor,basis:lead.basis,passage,reused:false};
  });
  return {gap:'lead',reason:lead.basis+' No linked batch citation.',readings};
}

const words=(s:string)=>normalizeWord(s).match(/\p{L}+/gu)?.join(' ')??'';

export function excerptLocation(c:ClaimRecord['citations'][number]){
  if(locate(c)?.exact)return 'exact paragraph';
  const anchor=/^(\d+)\/(\d+)-p\d+$/.exec(c.passageAnchor??'');
  const range=/^(\d+)(?:-(\d+))?$/.exec(c.pageReference??'');
  if(!anchor||!range||range[1]!==anchor[2]||!/^[a-z0-9-]+$/.test(c.sourceSlug))return 'check reference';
  const end=Number(range[2]??range[1]);
  if(end-Number(range[1])>10)return 'check range';
  const body:string[]=[];
  for(let n=Number(range[1]);n<=end;n++){
    const page=loadStorePage('.',c.sourceSlug,+anchor[1],String(n));
    if(!page)return 'page unavailable';
    body.push(...pageAnchors(+anchor[1],String(n),page.body).values());
  }
  const excerpt=words(c.excerptArabic);
  return excerpt&&(' '+words(body.join(' '))+' ').includes(' '+excerpt+' ')?'normalized page match':'check wording or location';
}

export function entityGaps(catalog:Catalog){
  const claims=readdirSync('data/history/batches').flatMap(d=>loadBatch('data/history/batches/'+d).batch.claims);

  return (item:string)=>{
    const [kind,slug]=item.split(':');

    if(kind==='place'){
      const place=catalog.places?.find(p=>p.slug===slug);
      return {gap:'geography',reason:'The catalog quotes a geography source. The graph has no place projection.',locations:place?.books.map(b=>b.source+' '+b.volume+'/'+b.page)};
    }
    const record=[...catalog.events,...catalog.battles,...catalog.utterances].find(r=>r.kind===kind.toUpperCase()&&r.slug===slug);
    if(!record)return;
    const fields=Object.values(record.fields??{}) as {claims?:unknown}[];
    if('textArabic' in record)fields.push(record.textArabic);
    const keys=new Set(fields.flatMap(f=>Array.isArray(f.claims)?f.claims:[]));
    const hits=claims.filter(c=>keys.has(c.key)||c.subjectKind===record.kind&&c.subjectSlug===slug||c.relatedSubjectKind===record.kind&&c.relatedSubjectSlug===slug);
    const refs=hits.flatMap(c=>c.citations.map(t=>({label:c.key+' · '+t.sourceSlug+' '+(t.passageAnchor??t.pageReference),state:excerptLocation(t)})));
    if(!refs.length){
      const found=historyLead(item);
      if(found)return found;
    }
    const gap=refs.some(t=>t.state==='exact paragraph')?'exact':refs.some(t=>t.state==='normalized page match')?'normalized':'citation';
    const why=gap==='exact'?'Found a cited excerpt in its paragraph.':gap==='normalized'?'Found the normalized excerpt on the cited pages. Verify its boundaries.':refs.length?'Check the cited excerpt and page range.':'No linked batch citation found.';
    return {gap,reason:why+' '+(kind==='utterance'?'No utterance projection.':'No selected assertion attests this '+kind+'.'),locations:refs.map(t=>t.label+' · '+t.state)};
  };
}
