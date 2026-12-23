import names from '../../../data/entities/battleNames.json';
import { GEONAMES } from '../../../shared/battles/geonames';
import { num } from '../../../shared/quran/arabicNumber';
import type { Random } from '../../../shared/quiz/random';
import { attributedYearQuestion,placeQuestion,yearQuestion } from '../../../shared/quiz/siraBuilder';
import { siyarSources } from './siyarSources';
import type { QuizSource } from '../../../shared/quiz/sources';
import { SOURCES } from '../../../shared/sources';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { historyPublication } from './historyPublication';

type Reader=ReturnType<typeof historyPublication>['reader'];

function citations(reader:Reader,refs:readonly string[]){
  return siyarSources(refs.map(ref=>{
    const source=reader.source(ref);
    if(!source.evidence)throw Error('missing event assertion '+ref);
    return source.evidence;
  }));
}

function placeSource(reader:Reader,ref:string):QuizSource{
  const source=reader.source(ref);
  if(!source.witness||!('passage' in source.witness.payload))throw Error('missing place witness '+ref);
  const {citation,passage,source:id}=source.witness.payload;
  const pin=/^GeoNames (\d+)$/.exec(citation);
  if(id==='geonames'&&pin)return {book:GEONAMES,at:'رقم '+num(Number(pin[1])),url:'https://www.geonames.org/'+pin[1]};
  const match=/^biladi-maalim (\d+) · Shamela (\d+)$/.exec(citation);
  const book=SOURCES.find(s=>s.id===id);
  if(!book||id!=='biladi-maalim'||!match)throw Error('unresolved place reference '+citation);
  return {book:book.title.ar,at:'ص '+num(Number(match[1])),url:book.link.url+'/'+match[2],quote:passage};
}

export function battleQuiz(reader:Reader,random:Random){
  const battles=Object.entries(names).map(([slug,name])=>{
    const event=keyOf('EVENT',slug);
    const date=reader.battleYears.get(event);
    const places=reader.battlePlaces.filter(p=>p.event===event);
    const place=places.length===1?places[0]:undefined;
    const labels=place?.facts.filter(f=>f.predicate==='name.full');
    const label=labels?.length===1&&typeof labels[0].value==='string'?labels[0].value:undefined;
    const heading=reader.passages.get(event);
    const accounts=reader.yearAccounts.get(event);
    return {name,slug,date,place,label,heading,accounts};
  }).sort((a,b)=>(a.date?.year??99)-(b.date?.year??99)||a.name.localeCompare(b.name,'ar'));
  const years=battles.flatMap(b=>b.date?[b.date.year]:[]);
  const places=battles.flatMap(b=>b.label?[b.label]:[]);
  return battles.flatMap(({name,slug,date,place,label,heading,accounts})=>{
    const open=accounts?.filter(r=>!r.setAside)??[];
    const dates=[...new Set(open.flatMap(r=>typeof r.year==='number'?[r.year]:[]))];
    const year=date?yearQuestion(slug,name,date.year,years,
      citations(reader,date.years.filter(y=>!y.setAside).map(y=>y.ref)),random):
      !accounts&&typeof heading?.value==='number'?yearQuestion(slug,name,heading.value,years,heading.sources,random):
      dates.length===2&&open.every(r=>typeof r.year==='number')?
        attributedYearQuestion(slug,name,dates,years,citations(reader,open.map(r=>r.ref)),random):null;
    const location=place&&label?placeQuestion(slug,name,label,places,[
      ...citations(reader,place.refs),
      ...[...new Set(place.facts.flatMap(f=>f.evidence))].map(ref=>placeSource(reader,ref)),
    ],random):null;
    return [...year?[year]:[],...location?[location]:[]];
  });
}
