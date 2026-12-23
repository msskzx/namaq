import { loadGlossary,registry } from '../../../src/lib/glossary/registry';
import type { Definition } from '../../../src/lib/glossary/schema';

export function researchGlossary(entries=loadGlossary()):Definition[]{
  const prompts=entries.filter(d=>d.kind==='vocabulary').filter(d=>['name.laqab','title'].includes(d.predicate));
  const terms=(key:'include'|'exclude')=>[...new Set(prompts.flatMap(p=>p[key]))];
  const shared=entries.filter(d=>d.id!=='TITLE'&&d.id!=='title'&&!(d.kind==='vocabulary'&&d.predicate==='title')).map(d=>{
    if(d.kind==='vocabulary'&&d.predicate==='name.laqab')return {...d,include:terms('include'),exclude:terms('exclude'),
      context:'Record each attributed epithet, including shared titles. Keep kunyas and offices separate. Resolve the holder from the passage.'};
    if(d.kind==='vocabulary'&&d.predicate==='PARTICIPATED_IN')return {...d,include:[...d.include,'تسمية من سمي من أهل','من أهل بدر'],
      context:d.context+' Read named lists under their chapter heading. Verify each identity and check for explicit absence or disagreement.'};
    if(d.kind==='property'&&['name.full','name.variant'].includes(d.id))return {...d,from:[...d.from,'PLACE']};
    if(d.id==='PLACE')return {...d,definition:'Named geographical feature, site or region identified by a source. Coordinates are optional.'};
    if(d.id==='name.laqab')return {...d,definition:'A byname or title attributed to a person, including shared titles'};
    return d;
  });
  const nextOrder=1+Math.max(...entries.map(d=>'order' in d?d.order:0));
  const placeProperties=[
    ['place.type','نوع المكان','Feature or settlement type given by the source','classified'],
    ['location.description','وصف الموقع','Source wording locating the place','spans'],
    ['latitude','خط العرض','Latitude in degrees of a sourced map pin','parsed'],
    ['longitude','خط الطول','Longitude in degrees of a sourced map pin','parsed'],
    ['location.precision','دقة الموقع','Precision of the map pin when documented','classified'],
  ];
  const common={domain:'history',revision:1,status:'active',handler:'manual',adr:'0039'};
  return registry([...shared,{...common,id:'event.type',kind:'property',label:'نوع الحدث',definition:'Principal action of the event, when supported by the report',
    order:nextOrder+placeProperties.length,from:['EVENT'],evidence:'statement',shape:'classified',cardinality:'multiple'},...placeProperties.map(([id,label,definition,shape],i)=>({
    ...common,id,label,definition,shape,order:nextOrder+i,kind:'property',evidence:'statement',from:['PLACE'],cardinality:'multiple',
  })),{...common,id:'prompt.location.description',kind:'vocabulary',predicate:'location.description',
    label:'تحديد المكان',definition:'Read geographical context',evidence:'reading only',
    include:['مدينة','بلدة','جبل','واد','بئر','جزيرة','نهر','بين','بقرب','إلى','شاطئ'],exclude:['يوم'],
    context:'Distinguish a location from a battle named after it. Keep places without map coordinates.'}]);
}
