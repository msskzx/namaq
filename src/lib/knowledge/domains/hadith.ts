import { findHadith,type SahihIndex,type SahihSlug,type SahihText } from '@shared/sahih';
import type { Chain,Report } from '../../model/types';
import { keyOf,type Evidence } from '../evidence';
import { registeredInputs } from './registered';

export function reportPayload(report:Report,identified:ReadonlyMap<string,string>) {
  const mentions = new Set<string>();
  const visit = (chain:Chain)=>{
    for (const part of chain.elements) if ('narrator' in part) mentions.add(part.narrator);
    chain.branches?.forEach(visit);
  };
  if (report.chain) visit(report.chain);
  if ('mention' in report.origin) mentions.add(report.origin.mention);
  for (const scene of report.scenes??[]) {
    if (scene.narrator) mentions.add(scene.narrator);
    for (const turn of scene.turns) {
      if (turn.speaker) mentions.add(turn.speaker);
      if (turn.addressee) mentions.add(turn.addressee);
    }
  }
  const people = [...mentions].flatMap(mention=>{
    const person = identified.get(mention);
    return person ? [{mention,id:keyOf('PERSON',person)}] : [];
  });
  return {id:keyOf('report',report.unit,report.id),report:structuredClone(report),people};
}

export function attributedReports(evidence:Evidence) {
  const people = new Map<string,string>(Object.entries(evidence.standing));
  for (const mention of evidence.mentions) {
    const candidates = evidence.identifications.filter(i=>i.mention===mention.id && i.status!=='REJECTED');
    const one = candidates.length===1 && candidates[0];
    if (one && one.agent && one.basis.length) people.set(mention.id,one.agent);
  }
  return evidence.statements.map(({statement,report,quotes})=>({
    ...reportPayload(report,people),statement,quotes,assertion:evidence.id,
  }));
}

export function sahihVolume(book:SahihSlug) {
  const read = registeredInputs();
  const source = read('hadith:sahihayn','data/hadith/sahih/'+book+'.json');
  const metadata = read('hadith:sahihayn','shared/data/hadith/'+book+'.json');
  const index:SahihIndex = JSON.parse(metadata.text);
  const data:SahihText = JSON.parse(source.text);
  if (index.slug!==book || !data.stamp || index.text!==data.stamp) throw new Error('unverified edition '+book);
  const {kitabs,...edition} = index;
  function record({file,hadith}:NonNullable<ReturnType<typeof findHadith>>) {
    if (!kitabs.some(k=>k.n===file.n)) throw new Error('unknown kitab '+file.n);
    if (!hadith.routes.length || hadith.routes.some(route=>!route.text.trim() || !route.pages.length)) return;
    return {id:keyOf('HADITH',book,String(hadith.n)),edition,kitab:file.n,hadith,
      source:{path:source.path,hash:source.hash,index:metadata.hash,pinned:source.pinned}};
  }
  return {data,kitabs,record,path:source.path,hash:source.hash};
}

export function sahih(book:SahihSlug,n:number) {
  const {data,record} = sahihVolume(book);
  const found = findHadith(data,n);
  const report = found && record(found);
  if (!report) throw new Error('unverified report '+book+' '+n);
  return report;
}
