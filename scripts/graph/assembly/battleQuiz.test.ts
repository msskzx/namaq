import { projectGraph } from './projection';
import { expect,it } from 'vitest';
import { yearsName } from '../../../shared/quiz/yearsName';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { loadModel } from '../../../src/lib/model/load';
import { battleQuiz } from './battleQuiz';
import { corpus } from './corpus';
import { eventIndex } from './events';
import { historyPublication } from './historyPublication';

it('uses selected years for both answers and alternatives and withdraws questions with their evidence',()=>{
  const folders=loadModel('.');
  const {graph}=corpus(folders,folders.flatMap(f=>f.units));
  graph.events=eventIndex(graph);
  const stories={target:'preview' as const,revisions:[],reader:{stories:[]}};
  const publications=graph.evidence.map(({evidence,hash})=>({id:'test-'+evidence.id,record:evidence.id,revision:hash}));
  function generate(rows:typeof publications){
    const {reader}=historyPublication(projectGraph(graph),stories,{target:'preview',publications:rows});
    const years=new Set([...reader.battleYears.values()].map(y=>yearsName([y.year])));
    const questions=battleQuiz(reader).filter(q=>q.key.startsWith('SIRA:year:'));
    expect(questions.length).toBeGreaterThan(0);
    for(const q of questions){
      const event=keyOf('EVENT',q.key.split(':')[2]);
      const date=reader.battleYears.get(event);
      if(!date){
        const dates=[...new Set(reader.yearAccounts.get(event)!.filter(r=>!r.setAside).map(r=>Number(r.year)))];
        expect(q.choices.find(c=>c.value===q.correctAnswer)?.labelArabic).toBe(yearsName(dates));
        expect(q.sources?.length).toBeGreaterThan(0);
        for(const choice of q.choices.filter(c=>c.value!==q.correctAnswer)){
          expect(choice.labelArabic).toContain(' أو ');
          for(const year of dates)expect(choice.labelArabic.split(' ')).not.toContain(yearsName([year]).split(' ')[1]);
        }
        continue;
      }
      expect(q.choices.find(c=>c.value===q.correctAnswer)?.labelArabic).toBe(yearsName([date.year]));
      expect(q.choices.every(c=>years.has(c.labelArabic))).toBe(true);
      expect(q.sources?.length).toBeGreaterThan(0);
    }
    return {questions,reader};
  }
  const {questions,reader}=generate(publications);
  const first=questions.find(q=>reader.battleYears.has(keyOf('EVENT',q.key.split(':')[2])))!.key;
  const removed=reader.battleYears.get(keyOf('EVENT',first.split(':')[2]))!.year;
  const refs=new Set([...reader.battleYears.values()].filter(y=>y.year===removed).flatMap(y=>y.years.map(r=>r.ref)));
  const after=generate(publications.filter(p=>!refs.has(p.record)));
  expect(after.questions.some(q=>q.key===first)).toBe(false);
  expect(after.questions.flatMap(q=>q.choices).some(c=>c.labelArabic===yearsName([removed]))).toBe(false);
});
