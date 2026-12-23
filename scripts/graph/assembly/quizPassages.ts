import readings from '../../../data/graph/readings/quiz-passages.json';
import { pageSources } from '../../../shared/tarajim';
import { readYearHeading } from '../../../src/lib/model/dateReader';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import { verifiedPassages } from '../extraction/eventReadings';
import { canonical,digest } from './records';

export function quizPassages(policy:Policy){
  const rows=readings.map(({slug,kind,anchor,hash,quote})=>{
    const {paragraphs}=verifiedPassages([{anchor,hash}]);
    if(!paragraphs[0].passage.includes(quote))throw Error('changed quiz passage '+anchor);
    const [volume,page]=anchor.split('-')[0].split('/');
    const sources=pageSources([{volume:Number(volume),page}],{text:quote});
    const heading=kind==='heading';
    const subject=keyOf(heading?'EVENT':'PERSON',slug);
    const id=keyOf('quiz-passage',subject,anchor);
    const value=heading?readYearHeading(quote):
      (kind==='uncle'&&quote.includes('عمه ')||kind==='address'&&quote.includes('يا عم '))?'MALE':undefined;
    if(!value)throw Error('unresolved quiz passage '+anchor);
    return {id,subject,anchor,value,sources,hash:digest(canonical({id,hash,quote,kind,value}))};
  });
  const {selected}=selectRevisions(rows,policy,r=>r);
  return {revisions:rows.map(r=>({record:r.id,revision:r.hash})),selected:new Map(selected.map(r=>[r.record.subject,r.record]))};
}
