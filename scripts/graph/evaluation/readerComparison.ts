import { fates } from '../../../src/lib/model/types';
import { graphRoster } from '../assembly/graphRoster';
import { attendanceConflict,attendanceKinds } from '../extraction/historyLinks';
import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { findHadith,type SahihText } from '../../../shared/sahih';
import { RIWAYAT } from '../../../shared/quran/qiraat';
import type { AppPerson } from '../../../shared/tarajim';
import type { LinkIndex } from '../../../shared/links';
import { openPackage,type Graph } from '../assembly/package';
import { jsonWriter } from '../writers/json';
import { storyReferences } from '../extraction/catalogStories';
import { verifyMain } from './compareMain';

type Query={kind:string;person?:string;event?:string;ayah?:string;report?:number;book?:string;rawi?:string;volume?:number;page?:string;witness?:string};
const kinds:Record<string,string[]>={revelation:['REVEALED_ABOUT'],battle:[...attendanceKinds,...fates],attendance:attendanceKinds,kinship:['CHILD_OF'],marriage:['MARRIED'],companion:['COMPANION_OF']};
export function graphAnswer(graph:Graph,q:Query):unknown[] {
  const {kind,person,event,ayah,rawi,book,report,volume:queryVolume,page:queryPage,witness:queryWitness}=q;
  const key=(...parts:unknown[])=>JSON.stringify(parts);
  const witnesses=graph.witnesses??[];
  if(kind==='roster') return graphRoster(graph).filter(r=>r.event===event&&(!person||person===r.agent));
  if(kind==='unresolved') return [{reason:'unresolved identity'}];
  if(kind==='tafsir') {
    const [surah,n]=ayah!.split(':').map(Number);
    return witnesses.flatMap(({payload:p})=>'surah' in p && 'first' in p && p.surah===surah&&p.from<=n&&n<=p.to?[p]:[]);
  }
  if(kind==='hadith') return witnesses.flatMap(({payload:p})=>'hadith' in p && p.id===key('HADITH',book,String(report))?[p.hadith]:[]);
  if(kind==='reading') {
    const refs=new Set(graph.relations.filter(e=>e.from===key('AYAH',ayah)&&e.kind==='HAS_READING').flatMap(e=>e.evidence));
    return witnesses.flatMap(({id,payload:p})=>refs.has(id)&&'rawis' in p&&p.rawis.some(r=>r.id===rawi)?[{text:p.text,at:p.at,locus:p.locus}]:[]);
  }
  if(kind==='roles'&&event) {
    const refs=new Set(graph.relations.filter(e=>e.kind==='INVOLVED_IN'&&e.to===key('EVENT',event)&&
      (!person||e.from===key('PERSON',person))).flatMap(e=>e.evidence));
    const stories=new Map(witnesses.flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[[p.id,p] as const]:[]));
    return witnesses.flatMap<unknown>(({id,payload:p})=>{
      if(!refs.has(id)) return [];
      if('role' in p&&p.role) return [p];
      if(!('action' in p)) return [];
      const story=stories.get(p.story)!;
      return [{...p,report:story.report,route:story.route,quote:story.quote.slice(p.start-story.start,p.end-story.start)}];
    });
  }
  if(kind==='speakers'&&(event||book&&report)) {
    const target=event?key('EVENT',event):key('HADITH',book,String(report));
    const refs=new Set(graph.relations.filter(e=>e.kind==='SPEAKS_IN'&&e.to===target&&(!person||e.from===key('PERSON',person))).flatMap(e=>e.evidence));
    const stories=new Map(witnesses.flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[[p.id,p] as const]:[]));
    return witnesses.flatMap(({id,payload:p})=>{
      if(!refs.has(id)||!('story' in p)||!('turn' in p)) return [];
      const story=stories.get(p.story)!;
      const moment=story.moments[p.moment];
      return [{...p,report:story.report,route:story.route,start:moment.start,end:moment.end,
        speech:moment.turns![p.turn],chainText:p.basis==='teller'?story.chainText:undefined}];
    });
  }
  if(kind==='storyReferences'&&person) return [...storyReferences(graph)].filter(ref=>ref.person===key('PERSON',person)&&
    (!event||ref.event===key('EVENT',event))&&(!ayah||ref.kind==='about'&&ref.verse===key('AYAH',ayah)));
  if(kind==='story') {
    if(ayah) {
      const events=new Set(graph.entities.filter(e=>e.kind==='EVENT'&&(!event||e.id===key('EVENT',event))).map(e=>e.id));
      const evidence=new Set(graph.relations.filter(e=>e.kind==='REVEALED_ABOUT'&&e.from===key('AYAH',ayah)&&
        events.has(e.to)).flatMap(e=>e.evidence));
      return witnesses.filter(w=>evidence.has(w.id)).flatMap<unknown>(({payload})=>{
        if(!('verses' in payload)) return [payload];
        const {verses,...story}=payload;
        const [surah,n]=ayah.split(':').map(Number);
        return verses.flatMap(v=>{
          const [s,a]=v.from.split(':').map(Number),b=Number(v.to.split(':')[1]);
          return v.kind==='REVEALED_ABOUT'&&s===surah&&a<=n&&n<=b?
            [{...story,range:[v.from,v.to],verseQuote:v.quote,about:v.about,attribution:v.attribution,...('others' in v?{others:v.others,evidence:v.evidence}:{})}]:[];
        });
      });
    }
    const targets=event?[key('EVENT',event)]:[];
    const refs=new Set(graph.relations.filter(e=>e.kind!=='SPEAKS_IN'&&(targets.includes(e.to)||targets.includes(e.from))).flatMap(e=>e.evidence));
    for(const entity of graph.entities) if(targets.includes(entity.id))
      for(const ref of entity.attestations) refs.add(ref);
    return witnesses.filter(w=>refs.has(w.id)&&!('action' in w.payload)).map(w=>w.payload);
  }
  const source=kind==='revelation'?key('AYAH',ayah):key('PERSON',person);
  const target=kind==='revelation'?key('PERSON',person):key(kind==='attendance'||kind==='battle'?'EVENT':'PERSON',event);
  const selected=graph.relations.filter(e=>kinds[kind]?.includes(e.kind)&&((e.from===source&&e.to===target)||(kind==='marriage'&&e.from===target&&e.to===source)));
  if(kind==='transmission') return graph.evidence.flatMap(({evidence:r})=>r.subject.key===source&&r.object?.key===target&&r.assertion.predicate==='COMPANION_OF'?r.statements.flatMap(s=>s.quotes.filter(q=>q.volume===queryVolume&&q.page===queryPage&&q.witness.slug===queryWitness).map(q=>({text:q.raw,volume:q.volume,page:q.page}))):[]);
  const disagreement=(kind==='attendance'||kind==='battle')&&attendanceConflict(predicate=>selected.some(e=>e.kind===predicate));
  const conflict=disagreement?{conflicting:true}:{};
  const answers:unknown[]=selected.flatMap(e=>graph.evidence.filter(r=>e.evidence.includes(r.evidence.id)).map(({evidence:r})=>({
    kind:e.kind,...(e.qualifiers.length&&{qualifiers:Object.fromEntries(e.qualifiers.map(f=>[f.predicate,f.value]))}),...conflict,status:r.assertion.status,quotes:r.statements.flatMap(s=>{
      const origin=s.report.origin;
      const by='mention' in origin?r.mentions.find(m=>m.id===origin.mention)?.exact:undefined;
      const frame=r.citations.filter(c=>s.report.frame?.includes(c.selector.id)).map(c=>c.raw);
      return s.quotes.map(q=>({text:q.raw,volume:q.volume,page:q.page,by:by?[by]:[],frame}));
    }),reports:r.statements.map(s=>s.report)
  })));
  for(const edge of selected)for(const {id,payload:p} of witnesses){
    if(!edge.evidence.includes(id))continue;
    if('passages' in p)answers.push({kind:edge.kind,...conflict,role:p.role,source:p.source,quotes:p.passages});
    if('origin' in p&&p.origin==='catalog'&&kind==='revelation'){
      for(const v of p.verses){
        const [s,a]=v.from.split(':').map(Number),[surah,n]=ayah!.split(':').map(Number);
        if(v.kind!=='REVEALED_ABOUT'||v.about!==person||s!==surah||n<a||n>Number(v.to.split(':')[1]))continue;
        answers.push({kind:edge.kind,report:p.report,quote:v.quote,
          range:[v.from,v.to],evidence:'evidence' in v?v.evidence:undefined});
      }
    }
  }
  return answers;
}

const root='.cache/graph/evaluation/frozen';
function mainReader() {
  const asset=<T>(name:string):T=>JSON.parse(readFileSync(join(root,'main',name+'.json'),'utf8'));
  const people=asset<AppPerson[]>('people');
  const links=asset<LinkIndex>('links');
  const stories=asset<{slug:string}[]>('stories');
  const tafsir=asset<{passages:[number,number,number,number,number,string][];source:unknown}>('tafsirSadi');
  const variants=asset<{ayat:Record<string,{at:number[];readings:{rawis:number[];text:string}[]}[]>}>('qiraat');
  const books=new Map(['bukhari','muslim'].map(b=>[b,asset<SahihText>(b+'Text')]));
  return ({kind,person,event,ayah,rawi,book,report,volume,page,witness}:Query):unknown[]=>{
    if(kind==='battle'||kind==='roster'){
      const items=asset<{event:string;agent:string}[]>(kind==='battle'?'model_event_tie':'battle_roster');
      return items.filter(row=>row.event===event&&(!person||row.agent===person));
    }
    if(kind==='hadith') {
      const result=findHadith(books.get(book!)!,report!);
      return result?[result.hadith]:[];
    }
    if(kind==='reading') return (variants.ayat[ayah!]??[]).flatMap(v=>v.readings.filter(r=>r.rawis.some(n=>RIWAYAT[n-1]?.id===rawi)).map(r=>({text:r.text,at:v.at})));
    if(kind==='tafsir') {
      const [s,a]=ayah!.split(':').map(Number);
      return tafsir.passages.flatMap(([surah,from,to,first,last,text])=>s===surah&&from<=a&&a<=to?[{surah,from,to,first,last,text,source:tafsir.source}]:[]);
    }
    if(kind==='story') return stories.filter(s=>ayah?links['ayah:'+ayah]?.some(l=>l.t==='REVEALED_ABOUT'&&l.to==='event:'+s.slug):s.slug===event);
    const p=people.find(p=>p.slug===person);
    if(kind==='unresolved') return [{reason:'unresolved identity'}];
    if(kind==='transmission') return (p?.companionOf??[]).filter(x=>witness==='siyar-alam-al-nubala-risalah'&&x.id?.startsWith('siyar-')&&x.slug===event&&x.refs.some(r=>r.page===page&&r.volume===volume)).map(x=>({text:x.text,refs:x.refs}));
    const facts=p?(kind==='kinship'?p.parents:kind==='marriage'?p.spouses:kind==='companion'?p.companionOf:[...p.battles,...p.absentFrom]):[];
    return [...facts.filter(x=>x.slug===event).map(x=>({...x,kind:kind==='attendance'?(p?.absentFrom.some(a=>a.id===x.id)?'ABSENT_FROM':'PARTICIPATED_IN'):kinds[kind]?.[0]})),...(links['person:'+person]??[]).filter(l=>l.to==='battle:'+event&&kinds[kind]?.includes(l.t))];
  };
}
if(process.argv[1]?.endsWith('/readerComparison.ts')){
  const [, ,dir,cases='scripts/graph/evaluation/readerCases.json',out='diagnostic']=process.argv;
  const queries:(Query&{id:string})[]=JSON.parse(readFileSync(cases,'utf8'));
  verifyMain(join(root,'main.json'));
  const main=mainReader();
  const {graph,build}=openPackage(dir,jsonWriter,'research');
  const started=performance.now();
  const mainAnswers=queries.map(main);
  const middle=performance.now();
  const graphAnswers=queries.map(q=>graphAnswer(graph,q));
  console.log({mainMs:middle-started,graphMs:performance.now()-middle});
  const rows=queries.map((q,i)=>({id:q.id,main:mainAnswers[i],graph:graphAnswers[i]}));
  writeFileSync(join(root,out+'-'+build+'.json'),JSON.stringify(rows));
  console.log(rows.map(r=>[r.id,r.main.length,r.graph.length]));
}
