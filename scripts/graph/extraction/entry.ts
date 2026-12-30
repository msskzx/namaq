import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { vocabulary } from './vocabulary';
import { readingDefinitions, readingChecklist } from '../../../src/lib/glossary/registry';
import { loadStorePage,pageAnchors,sourcesRoot } from '../../../src/lib/history/sourceStore';

export type Paragraph={anchor:string;text:string};
export const fingerprint=(value:unknown)=>createHash('sha256').update(JSON.stringify(value,(key,field)=>
  key==='label'||key==='reverseLabel'?undefined:key==='types' && field && !Array.isArray(field)?Object.keys(field).sort():field)).digest('hex');

export function instructions(entity:string,cues:string[],glossary=readingDefinitions()){
  const target=glossary.find(e=>e.kind==='entity'&&e.id===entity);
  if(!target)throw Error('unknown entity '+entity);
  const controlled=Object.fromEntries(Object.entries(vocabulary(entity)).filter(([key])=>cues.includes(key)));
  return {
    target,
    ...(Object.keys(controlled).length?{vocabulary:controlled,classification:'Use an existing value when it fits. For a missing concept suggest one concise reusable value with an exact supporting quote. Leave uncertain classifications unset. Never use OTHER.'}:{}),
    guides:cues.map(id=>readingChecklist(glossary,id,entity)),
    task:entity==='EVENT'?[
      'Read historical passages even when there is no structured report. Record an identified event with its stable slug, name, basis and ordered paragraph anchors and hashes. Include context across page breaks. Reuse a matching event ID.',
      'Record only what the source reports. Keep disputed details, relationships and authenticity judgments separate. An event can stand without a type.',
      'Use TYPE with role action for the principal action. Use role expedition for an explicit غزوة (GHAZWAH) or سرية (SARIYYAH) label. A battle, journey or pilgrimage mentioned as context may be a different event.',
      'For structured reports return event slug, report key parts, predicate, role, value and a unique verbatim quote from this report. Keep the quote attached to this event.',
      'Suggest new event types in UPPER_SNAKE_CASE. A type proposal cannot approve the underlying reading.',
    ]:entity==='PLACE'?[
      'Read the entire passage for named sites, regions and natural features, including names in a locator. Keep exact words and evidence.',
      'Search existing place names and variants. Use context to distinguish namesakes and events. Hold ambiguous identities.',
      'A named place needs no map pin. Retain only sourced descriptions and variants. Separate modern map references from historical evidence.',
    ]:[
      'Read the complete entry in order, including paragraphs without cues. Distinguish the subject, quoted speakers, relatives and transmitters.',
      'Resolve each occurrence from its evidence. Search the graph by name and aliases, including forms with and without a final nisba. Keep distinct IDs when the context distinguishes namesakes. Give a new subject a stable ID when no existing person fits. Never consult the app registry.',
      'Keep the original mention, occurrence, basis and status when reusing an identification. Preserve the printed name and record any supported kunya separately.',
      'Check earlier selections against the source. Keep their references and add missing evidence. Record conflicting readings separately.',
      'Use the guides to locate evidence. Propose only the requested entity type. Use an uncontested name or kunya directly. For namesakes, check family, other names and biographical context. Hold unresolved conflicts and narrator-only mentions.',
      'When a genealogy explicitly gives two forms with أو for the same person and the same parent, select the whole phrase. Keep the first form for display and the other as NAME with role variant. Preserve the uncertainty. Hold cases where the parent or identity changes.',
      'Treat a kunya immediately before a personal name as a candidate alias. Record both for one person only when an explicit naming statement or unambiguous context confirms it. Cite the support and hold conflicts. Proximity alone proves neither identity nor descent.',
      'For each reading give the paragraph anchor, exact words, identity if resolved, basis and proposed or held status. State any omissions.',
    ],
  };
}

export function entries(paragraphs:Paragraph[],first:number,last:number){
  const result:{number:number;paragraphs:Paragraph[]}[]=[];
  let current:typeof result[number]|undefined;
  for(const [index,p] of paragraphs.entries()){
    const match=/^([٠-٩0-9]+)\s*-/.exec(p.text)??(/^\d+$|^[٠-٩]+$/.test(p.text)&&paragraphs[index+1]?.text.startsWith('-')?[p.text,p.text]:null);
    if(match){
      const n=Number(match[1].replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)));
      if(!current&&n<first)continue;
      if(n===last+1&&current?.number===last)return result;
      if(n===(current?.number??first-1)+1){
        current={number:n,paragraphs:[]};
        result.push(current);
      }else if(!current||n!==current.number||current.paragraphs.length!==1||current.paragraphs[0].text!==p.text){
        throw Error('unexpected heading '+p.anchor);
      }
    }
    current?.paragraphs.push(p);
  }
  throw Error('incomplete entry range');
}

export function siyarBatch(){
  const source='siyar-alam-al-nubala-risalah';
  const paragraphs:Paragraph[]=[];
  for(let page=185;page<=195;page++){
    const text=readFileSync(sourcesRoot+'/'+source+'/v4/'+page+'.md','utf8');
    if(!text.trim())throw Error('empty page '+page);
    for(const [anchor,body] of pageAnchors(4,String(page),text))paragraphs.push({anchor,text:body});
  }
  const guide=instructions('PERSON',['NAME','KUNYA','LAQAB','CHILD_OF','MAWLA_OF']);
  return {source,guide,entries:entries(paragraphs,16,25)};
}

export function eventPassages(pages:string[]){
  const source='siyar-alam-al-nubala-risalah';
  if(!pages.length)throw Error('Provide Siyar volume/page references');
  const paragraphs=[...new Set(pages)].flatMap(ref=>{
    if(!/^[1-9]\d*\/[1-9]\d*$/.test(ref))throw Error('invalid Siyar reference '+ref);
    const [volume,page]=ref.split('/');
    const body=loadStorePage('.',source,+volume,page)?.body;
    if(!body?.trim())throw Error('missing Siyar page '+ref);
    return Array.from(pageAnchors(+volume,page,body),([anchor,text])=>({
      anchor,text,hash:createHash('sha256').update(text).digest('hex')
    }));
  });
  return {source,paragraphs};
}

export function readingFingerprint(packet:ReturnType<typeof siyarBatch>){
  return fingerprint({...packet,guide:{...packet.guide,guides:packet.guide.guides.map(g=>g.target)}});
}

export function extractionPacket(args:string[]) {
  const packet=args[0]==='--event-pages'?{...eventPassages(args.slice(1)),guide:instructions('EVENT',['TYPE'])}:args.includes('--event-types')?instructions('EVENT',['TYPE']):siyarBatch();
  return {fingerprint:'entries' in packet ? readingFingerprint(packet) : fingerprint(packet),...packet};
}
