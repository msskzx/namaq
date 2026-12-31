import { reportId } from '../../../shared/graphIds';
import { publicationInput } from '../assembly/researchReadings';
import { fates } from '../../../src/lib/model/types';
import { graphRoster } from '../assembly/graphRoster';
import { attendanceConflict,attendanceKinds } from '../extraction/historyLinks';
import { readFileSync } from 'node:fs';
import { openPackage,type Graph } from '../assembly/package';
import { jsonWriter } from '../writers/json';
import { storyReferences } from '../extraction/catalogStories';

type Query={kind:string;person?:string;event?:string;ayah?:string;report?:number;book?:string;rawi?:string;volume?:number;page?:string;witness?:string};
const kinds:Record<string,string[]>={revelation:['REVEALED_ABOUT'],battle:[...attendanceKinds,...fates],attendance:attendanceKinds,kinship:['CHILD_OF'],marriage:['MARRIED'],companion:['COMPANION_OF']};
export function graphAnswer(input:Graph,q:Query):unknown[] {
  const graph=publicationInput(input);
  const {kind,person,event,ayah,rawi,book,report,volume:queryVolume,page:queryPage,witness:queryWitness}=q;
  const key=(...parts:unknown[])=>JSON.stringify(parts);
  const witnesses=graph.witnesses??[];
  if(kind==='roster') return graphRoster(graph).filter(r=>r.event===event&&(!person||person===r.agent));
  if(kind==='unresolved') return [{reason:'unresolved identity'}];
  if(kind==='tafsir') {
    const [surah,n]=ayah!.split(':').map(Number);
    return witnesses.flatMap(({payload:p})=>'surah' in p && 'first' in p && p.surah===surah&&p.from<=n&&n<=p.to?[p]:[]);
  }
  const requestedReport=book&&report?reportId(book,report):undefined;
  if(kind==='hadith') return witnesses.flatMap(({payload:p})=>'hadith' in p && p.id===requestedReport?[p.hadith]:[]);
  if(kind==='reading') {
    const refs=new Set(graph.relations.filter(e=>e.source===key('AYAH',ayah)&&e.kind==='HAS_READING').flatMap(e=>e.evidence));
    return witnesses.flatMap(({id,payload:p})=>refs.has(id)&&'rawis' in p&&p.rawis.some(r=>r.id===rawi)?[{text:p.text,at:p.at,locus:p.locus}]:[]);
  }
  if(kind==='roles'&&event) {
    const refs=new Set(graph.relations.filter(e=>e.kind==='INVOLVED_IN'&&e.target===key('EVENT',event)&&
      (!person||e.source===key('PERSON',person))).flatMap(e=>e.evidence));
    const stories=new Map(witnesses.flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[[p.id,p] as const]:[]));
    return witnesses.flatMap<unknown>(({id,payload:p})=>{
      if(!refs.has(id)) return [];
      if('role' in p&&p.role) return [p];
      if(!('action' in p)) return [];
      const story=stories.get(p.story)!;
      return [{...p,report:story.report,route:story.route,quote:story.quote.slice(p.start-story.start,p.end-story.start)}];
    });
  }
  if(kind==='speakers'&&(event||requestedReport)) {
    const target=event?key('EVENT',event):requestedReport;
    const refs=new Set(graph.relations.filter(e=>e.kind==='SPEAKS_IN'&&e.target===target&&(!person||e.source===key('PERSON',person))).flatMap(e=>e.evidence));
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
      const evidence=new Set(graph.relations.filter(e=>e.kind==='REVEALED_ABOUT'&&e.source===key('AYAH',ayah)&&
        events.has(e.target)).flatMap(e=>e.evidence));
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
    const refs=new Set(graph.relations.filter(e=>e.kind!=='SPEAKS_IN'&&(targets.includes(e.target)||targets.includes(e.source))).flatMap(e=>e.evidence));
    for(const entity of graph.entities) if(targets.includes(entity.id))
      for(const ref of entity.attestations) refs.add(ref);
    return witnesses.filter(w=>refs.has(w.id)&&!('action' in w.payload)).map(w=>w.payload);
  }
  const source=kind==='revelation'?key('AYAH',ayah):key('PERSON',person);
  const target=kind==='revelation'?key('PERSON',person):key(kind==='attendance'||kind==='battle'?'EVENT':'PERSON',event);
  const selected=graph.relations.filter(e=>kinds[kind]?.includes(e.kind)&&((e.source===source&&e.target===target)||(kind==='marriage'&&e.source===target&&e.target===source)));
  if(kind==='transmission') return graph.evidence.flatMap(({evidence:r})=>r.subject.key===source&&r.object?.key===target&&r.assertion.predicate==='COMPANION_OF'?r.statements.flatMap(s=>s.quotes.filter(q=>q.volume===queryVolume&&q.page===queryPage&&q.witness.slug===queryWitness).map(q=>({text:q.raw,volume:q.volume,page:q.page}))):[]);
  const disagreement=(kind==='attendance'||kind==='battle')&&attendanceConflict(predicate=>selected.some(e=>e.kind===predicate));
  const conflict=disagreement?{conflicting:true}:{};
  const answers:unknown[]=selected.flatMap(e=>graph.evidence.filter(r=>e.evidence.includes(r.evidence.id)).map(({evidence:r})=>{
    const qualifiers=e.qualifiers.filter(f=>f.evidence.includes(r.id));
    const quotes=r.statements.flatMap(s=>{
      const origin=s.report.origin;
      const by='mention' in origin?r.mentions.find(m=>m.id===origin.mention)?.exact:undefined;
      const frame=r.citations.filter(c=>s.report.frame?.includes(c.selector.id)).map(c=>c.raw);
      return s.quotes.map(q=>({text:q.raw,volume:q.volume,page:q.page,by:by?[by]:[],frame}));
    });
    return {kind:e.kind,...(qualifiers.length&&{qualifiers:Object.fromEntries(qualifiers.map(f=>[f.predicate,f.value]))}),
      ...conflict,status:r.assertion.status,quotes,reports:r.statements.map(s=>s.report)};
  }));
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

if(process.argv[1]?.endsWith('/readerComparison.ts')){
  const [, ,dir='.cache/graph/research/pages',cases='scripts/graph/evaluation/readerCases.json']=process.argv;
  const queries:(Query&{id:string;question:string})[]=JSON.parse(readFileSync(cases,'utf8'));
  const {graph:research,build}=openPackage(dir,jsonWriter,'research');
  const graph=publicationInput(research);
  const rows=queries.map(q=>({id:q.id,question:q.question,answers:graphAnswer(graph,q)}));
  console.log(JSON.stringify({build,rows},null,2));
}
