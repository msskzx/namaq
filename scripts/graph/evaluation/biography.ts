import type {lineagePools} from '../assembly/lineagePools';
import {nominativeName,strip} from '../../../src/lib/model/nasab';
import {sayerName} from '../../../src/lib/model/reportLead';
import {OTHER_WORKS} from '../../../shared/tarajim';
import type {historyReader} from './historyReader';

type Profile=ReturnType<typeof lineagePools>['biographies'][number];

export function biography(profile:Profile,reader:Pick<ReturnType<typeof historyReader>,'source'>){
  const readings=profile.readings.map((r,i)=>{
    const source=reader.source(r.ref);
    if(!('evidence' in source))throw Error('missing biography assertion '+r.ref);
    const {mentions,citations,assertion,unit}=source.evidence;
    const by=new Set<string>();
    for(const report of r.reports){
      if(report.voice==='REPORTED_ANONYMOUS')continue;
      const origin=report.origin;
      if('mention' in origin){
        const speaker=mentions.find(m=>m.id===origin.mention);
        if(!speaker)throw Error('missing speaker '+r.ref);
        by.add(sayerName(strip(speaker.exact)));
      }else if(report.voice==='AUTHOR')by.add(OTHER_WORKS[citations[0].work.slug]?.author??'الذهبي');
    }
    if(by.size===1&&by.has('الذهبي'))by.clear();
    const passages=r.passages.map(id=>{
      const quote=citations.find(c=>c.id===id&&c.layer==='MAIN');
      if(!quote)throw Error('missing biography quote '+id);
      return quote;
    });
    return {ref:r.ref,id:unit.id+'#'+assertion.id,label:i?nominativeName(r.label):r.label,
      by:[...by],anonymous:r.reports.every(s=>s.voice==='REPORTED_ANONYMOUS'),disputed:assertion.status==='DISPUTED',passages};
  });
  const refs=[...new Map(profile.heading.refs.map(r=>[r.volume+'/'+r.page,r])).values()];
  return {...profile,readings,heading:{...profile.heading,refs}};
}
