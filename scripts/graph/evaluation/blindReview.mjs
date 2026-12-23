import { readFileSync,writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';

const [cases,answers,output]=process.argv.slice(2);
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const rows=read(answers);
const assignment=[];
function display(item){
  if(item.routes) return item.routes.map(r=>[item.n,r.volume,r.pages,r.text]);
  const report=item.report&&typeof item.report==='string'?JSON.parse(item.report).slice(1).join(' '):undefined;
  if(item.verseQuote) return [[item.range,report,item.verseQuote]];
  if(item.quote) return [[report,item.role?JSON.parse(item.from)[1]:undefined,item.role??item.quote]];
  if(item.moments) return [[item.cite,item.moments.map(m=>m.text).join(' ')]];
  if(item.ayat) return [[item.name,item.people?.map(p=>p.name)],...item.reports.flatMap(display),...item.ayat.flatMap(a=>a.refs.map(r=>[[a.from,a.to],r.cite,r.text]))];
  if(item.quotes) return [[item.kind,item.status==='DISPUTED',item.quotes.map(q=>[q.volume,q.page,q.text,q.by,q.frame])]];
  if(item.at&&item.text) return [[item.at,item.locus,item.text]];
  if(item.first) return [[item.surah,item.from,item.to,item.first,item.last,item.source.edition,item.source.publisher,item.text]];
  if(item.src) return [[item.t,item.src.includes('legacy-unreviewed')?'unreviewed':'catalog citation']];
  if(item.reason) return [[item.reason]];
  return [[item.kind,!!item.disputed,[[item.refs?.map(r=>r.volume)??item.volume,item.refs?.map(r=>r.page)??item.page,item.text,item.by??[],[]]]]];
}
const pairs=read(cases).map(q=>{
  const answer=rows.find(r=>r.id===q.id);
  const side=randomInt(2);
  assignment.push([q.id,side?'B':'A']);
  const [A,B]=(side?[answer.graph,answer.main]:[answer.main,answer.graph]).map(xs=>xs.flatMap(display));
  return {id:q.id,question:q.question,A,B};
});
writeFileSync(output+'.json',JSON.stringify(pairs,null,2),{flag:'wx'});
writeFileSync(output+'.sides.json',JSON.stringify(assignment),{flag:'wx'});
