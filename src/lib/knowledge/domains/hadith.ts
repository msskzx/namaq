import { findHadith,type SahihSlug } from '@shared/sahih';
import type { Chain,Report } from '../../model/types';
import { keyOf,type Evidence } from '../evidence';
import { readFileSync } from 'node:fs';
import { BOOKS,joined,load } from '../../../../scripts/hadith/buildForty';
import { buildBukhari,buildMuslim,sahihEdition } from '../../../../scripts/hadith/buildSahihayn';
import { readLock,sha256 } from '../../../../scripts/inputs/pinned';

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

function numberedChapters(text:string){
  return text.replace(/(^|⟧|\n)([٠-٩]+ -)\s*(⟪باب⟫[^\n]+)\s*(حَدَّثَنَا [^⟦«]*)(?=«)/gu,
    (_,boundary,number,title,chain:string)=>{
      const joinedName=chain.replace(/⁅(\d+)⁆([^⁆]+)⁆\s*⁅\1⁆(⦗[٠-٩]+⦘)⁆\s*⁅\1⁆([^⁆]+)⁆/gu,'⁅$1⁆$2 $3 $4⁆');
      return boundary+title+'\n'+number+' '+joinedName.replace(/ ⁆ +/gu,'⁆ ');
    });
}

function readVolume(book:SahihSlug) {
  const path='turath-'+BOOKS[book].id;
  const pinned:Record<string,string>={[path]:readLock()[path].sha256};
  for(const file of ['data/hadith/'+book+'-numbers.json','data/hadith/sahih-text-decisions.json']){
    pinned[file]=sha256(readFileSync(file));
  }
  const built=book==='muslim'?buildMuslim():buildBukhari(numberedChapters(joined(load(BOOKS.bukhari.id))));
  const {index,data}=sahihEdition(built);
  const source={path,pinned,hash:sha256(Buffer.from(JSON.stringify(data)+'\n'))};
  const metadata={hash:sha256(Buffer.from(JSON.stringify(index)+'\n'))};
  if (index.slug!==book || !data.stamp || index.text!==data.stamp) throw new Error('unverified edition '+book);
  const {kitabs,...edition} = index;
  function record({file,hadith}:NonNullable<ReturnType<typeof findHadith>>) {
    if (!kitabs.some(k=>k.n===file.n)) throw new Error('unknown kitab '+file.n);
    if (!hadith.routes.length || hadith.routes.some(route=>!route.text.trim() || !route.pages.length)) return;
    return {id:keyOf('HADITH',book,String(hadith.n)),edition,kitab:file.n,hadith,
      source:{path:source.path,hash:source.hash,index:metadata.hash,pinned:source.pinned}};
  }
  return {data,kitabs,record,path:source.path,hash:source.hash,index};
}

const volumes=new Map<SahihSlug,ReturnType<typeof readVolume>>();

export function sahihVolume(book:SahihSlug){
  const volume=volumes.get(book)??readVolume(book);
  volumes.set(book,volume);
  return volume;
}

export function sahih(book:SahihSlug,n:number) {
  const {data,record} = sahihVolume(book);
  const found = findHadith(data,n);
  const report = found && record(found);
  if (!report) throw new Error('unverified report '+book+' '+n);
  return report;
}
