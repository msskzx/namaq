import { reportId } from '../../../shared/graphIds';
import { expect,it } from 'vitest';
import { attribution } from './speech';
import { catalogLayer,type CatalogStory } from './catalogStories';
import { graphAnswer } from '../evaluation/readerComparison';
import { compare } from '../evaluation/compareMain';

it('rejects unattributed dialogue, unverified first-person speech and silent thoughts',()=>{
  const t={text:'فقال: نعم',lead:'فقال:',speaker:{person:'p',name:'زيد'}};
  expect(()=>attribution(t)).toThrow(/unnamed/);
  expect(()=>attribution({...t,teller:true,text:'قلت: نعم',lead:'قلت:'},'قال عمرو')).toThrow();
  expect(()=>attribution({...t,teller:true,text:'قلت في نفسي: نعم',lead:'قلت في نفسي:'},'قال زيد')).toThrow();
  expect(attribution({...t,teller:true,text:'قلت: نعم',lead:'قلت:'},'قال زيد')).toBe('teller');
});

it('keeps speech attached to its report and matches old event navigation only once across retellings',()=>{
  const event='["EVENT","e"]',person='["PERSON","p"]';
  const stories:CatalogStory[]=['1','2','3'].map(n=>{
    const report=reportId('muslim',n);
    const quote='قال زيد: نعم';
    return {id:JSON.stringify(['CATALOG_STORY',event,report]),report,event,quote,name:'حدث',origin:'catalog',sourceHash:'hash',
      route:0,start:0,end:quote.length,verses:[],basis:undefined,chainText:undefined,manual:false,
      moments:[{start:0,end:quote.length,people:['p','other'],turns:n==='3'?undefined:[
        {text:quote,lead:'قال زيد:',speaker:{person:'p',name:'زيد'}},
      ]}]};
  });
  const graph=catalogLayer(stories,new Set(stories.map(s=>s.report)));
  const row={t:'SPEAKS_IN',source:'event:e',target:'person:p',src:['old']};
  const result=compare([row],graph.relations);
  expect(result.rows[0].edges).toHaveLength(1);
  expect(result.rows[0].support).toHaveLength(2);
  expect(graph.relations.every(e=>e.kind!=='SPEAKS_IN'||e.source===person)).toBe(true);
  expect(graphAnswer(graph,{kind:'speakers',event:'e'})).toHaveLength(2);
  expect(graphAnswer(graph,{kind:'speakers',book:'muslim',report:1})).toHaveLength(1);
  expect(graphAnswer(graph,{kind:'speakers',book:'muslim',report:3})).toEqual([]);
  expect(graphAnswer(graph,{kind:'speakers',person:'other',event:'e'})).toEqual([]);
});
