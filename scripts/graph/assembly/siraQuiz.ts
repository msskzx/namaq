import type { referencePublication } from './referencePublication';
import { num } from '../../../shared/quran/arabicNumber';
import type { historyPublication } from './historyPublication';
import { nameKey } from '../resolution/identity';
import { siyarSources } from './siyarSources';
import { recitationQuestion,revealedQuestion,sequenceQuestions } from '../../../shared/quiz/siraBuilder';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { storyLinks } from './storyLinks';
import type { CatalogStoryEvidence } from '../../../src/lib/catalog/types';
import type { Random } from '../../../shared/quiz/random';
import type { storyPublication } from './storyPublication';

type Reader=ReturnType<typeof storyPublication>['reader'];
type Report=Reader['stories'][number]['reports'][number];

function citation({source}:Report){
  if('edition' in source){
    const {edition,number}=source;
    return {book:edition.title,at:'رقم '+num(number),url:'https://sunnah.com/'+edition.slug+':'+number};
  }
  if(source.slug!=='siyar-alam-al-nubala-risalah')throw Error('unknown story edition '+source.slug);
  const volume=source.volumeLabel.replace(/\d+/g,n=>num(Number(n)));
  const pages=num(source.page)+(source.endPage?'–'+num(source.endPage):'');
  return {book:'سير أعلام النبلاء',at:volume+'، ص '+pages,url:source.url};
}

export function sequenceQuiz(reader:Reader,random:Random){
  return reader.stories.flatMap(({event,reports:[first]})=>{
    const [,slug]=JSON.parse(event);
    return sequenceQuestions(first.name,slug,first.moments,citation(first),random).filter(q=>q!==null);
  });
}

function pageCitation(ref:CatalogStoryEvidence){
  if('page' in ref&&ref.source==='tafsir-sadi')return {book:'تفسير السعدي',at:'ص '+num(ref.page),quote:ref.quote,url:'https://quranpedia.net/book/3/1/'+ref.page};
  if(!('page' in ref)||ref.source!=='siyar-alam-al-nubala-risalah'||!ref.volumeLabel||!ref.url)
    throw Error('unresolved recitation source');
  const volume=ref.volumeLabel.replace(/\d+/g,n=>num(Number(n)));
  return {book:'سير أعلام النبلاء',at:volume+'، ص '+num(ref.page),quote:ref.quote,url:ref.url};
}

export function recitationQuiz(selection:ReturnType<typeof storyPublication>,links:ReturnType<typeof storyLinks>,random:Random){
  const reports=new Map(selection.reader.stories.flatMap(s=>s.reports.map(r=>[r.witness,r] as const)));
  const inputs=links.reader.verseInputs.filter(p=>p.verse.kind==='RECITED');
  const recited=new Set(inputs.map(p=>Number(p.verse.from.split(':')[0])));
  const groups=Map.groupBy(inputs,p=>keyOf(p.event,p.verse.from));
  function eligible(surah:number,from:number,to:number){
    if(recited.has(surah))return false;
    for(let i=from;i<=to;i++)if(!selection.books.destinations.has(keyOf('AYAH',surah+':'+i)))return false;
    return true;
  }
  return [...groups.values()].flatMap(group=>{
    const {event,verse,witness}=group[0];
    const report=reports.get(witness);
    if(!report||group.some(p=>p.verse.to!==verse.to||p.verse.attribution!==verse.attribution))return [];
    const sources=group.flatMap(p=>{
      const r=reports.get(p.witness);
      if(!r)throw Error('unselected recitation report');
      if('evidence' in p.verse)return p.verse.evidence.map(pageCitation);
      return [{...citation(r),quote:p.verse.quote}];
    });
    const others=('others' in verse?verse.others??[]:[]).map(other=>{
      sources.push(...other.evidence.map(pageCitation));
      return other.label+': «'+other.evidence.map(e=>e.quote).join(' … ')+'»';
    });
    const q=recitationQuestion({slug:JSON.parse(event)[1],name:report.name,start:verse.from,end:verse.to,
      reading:verse.attribution??'',others,sources},eligible,random);
    return q?[q]:[];
  });
}

export function revelationQuiz(selection:ReturnType<typeof storyPublication>,links:ReturnType<typeof storyLinks>,
  reader:Pick<ReturnType<typeof historyPublication>['reader'],'people'>,random:Random,references?:ReturnType<typeof referencePublication>){
  const reports=new Map(selection.reader.stories.flatMap(s=>s.reports.map(r=>[r.witness,r] as const)));
  const subjects=links.reader.verseInputs.filter(p=>p.verse.about&&p.verse.kind==='REVEALED_ABOUT');
  const answers=new Set(subjects.map(p=>p.verse.about));
  const participants=new Set(selection.reader.stories.flatMap(({event})=>
    (links.reader.incoming.get(event)??[]).filter(e=>e.kind==='INVOLVED_IN'||e.kind==='SPEAKS_IN').map(e=>e.from)));
  const candidates=[...reader.people].flatMap(([id,person])=>{
    if(person.attributedOnly)return [];
    const [,slug]=JSON.parse(id);
    const name=person.profile?.name??person.quizName?.name;
    const sex=person.facts.find(f=>f.predicate==='sex')?.value??person.quizName?.sex;
    if(!name||!sex||slug==='prophet-muhammad')return [];
    return [{slug,id,name,sex,support:person.quizName?.sources}];
  });
  const groups=Map.groupBy(candidates,p=>nameKey(p.name));
  const unique=candidates.filter(p=>groups.get(nameKey(p.name))?.length===1);
  const held:{key:string;reason:string}[]=[];
  const questions=subjects.flatMap(({event,verse,witness,assertions})=>{
    const [,slug]=JSON.parse(event);
    const key='SIRA:revealed:'+slug+':'+verse.from;
    const report=reports.get(witness);
    const answer=unique.find(p=>p.slug===verse.about);
    if(!answer||!report||assertions.some(e=>e.assertion.status==='DISPUTED')){
      held.push({key,reason:!answer?'missing eligible person':'missing or disputed report'});
      return [];
    }
    const involved=new Set(links.reader.incoming.get(event)?.map(e=>e.from));
    const wrong=unique.filter(p=>!p.support&&participants.has(p.id)&&p.sex===answer.sex&&!answers.has(p.slug)&&!involved.has(p.id));
    if('evidence' in verse&&verse.evidence.some(ref=>'page' in ref&&ref.source==='tafsir-sadi'&&
      ![...references?.destinations.values()??[]].some(({payload:p})=>'first' in p&&p.first<=ref.page&&ref.page<=p.last&&
        p.surah===Number(verse.from.split(':')[0])&&p.from<=Number(verse.from.split(':')[1])&&p.to>=Number(verse.to.split(':')[1])&&p.text.includes(ref.quote)))){
      held.push({key,reason:'missing selected commentary'});
      return [];
    }
    const sources='evidence' in verse?verse.evidence.map(pageCitation):[{...citation(report),quote:verse.quote}];
    const q=revealedQuestion(slug,verse.from,verse.to,answer.name,wrong.map(p=>p.name),
      [...sources,...answer.support??[],...assertions.length?siyarSources(assertions):[]],random);
    if(!q)held.push({key,reason:'too few eligible choices'});
    return q?[q]:[];
  });
  return {held,questions};
}
