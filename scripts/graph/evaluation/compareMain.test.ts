import { expect,it } from 'vitest';
import { rosterLinks,compare } from './compareMain';

it('keeps conflicting claims, provenance pairs and direction when navigation merges them',()=>{
  const row={source:'battle:badr',target:'person:p',t:'ABSENT_FROM',src:['one'],at:'a'};
  const edge={id:'a',kind:'ABSENT_FROM',source:'["PERSON","p"]',target:'["EVENT","badr"]',evidence:['first'] as const,qualifiers:[]};
  const result=compare([row,{...row,src:['two'],at:'b'},{...row,t:'PARTICIPATED_IN'}],[edge,{...edge,id:'reverse',source:edge.target,target:edge.source}]);
  expect(result.rows.map(r=>r.support)).toEqual([['first'],['first'],[]]);
  expect(result.rows.map(r=>[r.src,r.at])).toEqual([[['one'],'a'],[['two'],'b'],[['one'],'a']]);
  expect(result.extra.map(e=>e.id)).toEqual(['reverse']);
});

it('never credits a person reading to an event at the same verse',()=>{
  const edge={id:'a',kind:'REVEALED_ABOUT',source:'["AYAH","2:196"]',target:'["PERSON","p"]',evidence:['ref'] as const,qualifiers:[]};
  expect(compare([{source:'person:p',target:'ayah:2:196',t:'REVEALED_ABOUT',src:['ref']}],[edge]).rows[0].support).toEqual(['ref']);
  expect(compare([{source:'event:p',target:'ayah:2:196',t:'REVEALED_ABOUT',src:['ref']}],[edge]).rows[0].support).toEqual([]);
});

it('counts participants grouped by side without treating a side label as evidence of attendance',()=>{
  const link=(slug:string)=>({slug,name:slug});
  const sides=['left','right'].map(slug=>({beside:link(slug),present:[link(slug+'-member')]}));
  const roster=rosterLinks({slug:'battle',present:[link('other')],martyrs:[link('martyr')],sides});
  expect(roster.filter(r=>r.t==='PARTICIPATED_IN').map(r=>r.target)).toEqual(['person:other','person:left-member','person:right-member']);
  expect(roster.filter(r=>r.t==='KILLED_IN').map(r=>r.target)).toEqual(['person:martyr']);
});

it('counts one event location while retaining each source',()=>{
  const links=['one','two'].map(ref=>({source:'battle:a',target:'place:b',t:'HAPPENED_AT',src:[ref]}));
  const edges=links.map(({src})=>({id:src[0],kind:'HAPPENED_AT',source:'["EVENT","a"]',target:'["PLACE","b"]',evidence:[src[0]] as const,qualifiers:[]}));
  const result=compare(links,edges);
  expect(result.totals).toEqual({'HAPPENED_AT':{links:1,matched:1}});
  expect(result.rows.map(r=>r.src)).toEqual(links.map(r=>r.src));
  expect(result.rows[0].support).toEqual(links.flatMap(r=>r.src));
});
