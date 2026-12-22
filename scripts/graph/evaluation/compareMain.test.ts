import { expect,it } from 'vitest';
import { battleParticipants,compare } from './compareMain';

it('keeps conflicting claims, provenance pairs and direction when navigation merges them',()=>{
  const row={from:'battle:badr',to:'person:p',t:'ABSENT_FROM',src:['one'],at:'a'};
  const edge={id:'a',kind:'ABSENT_FROM',from:'["PERSON","p"]',to:'["EVENT","badr"]',evidence:['first'] as const,qualifiers:[]};
  const result=compare([row,{...row,src:['two'],at:'b'},{...row,t:'PARTICIPATED_IN'}],[edge,{...edge,id:'reverse',from:edge.to,to:edge.from}]);
  expect(result.rows.map(r=>r.support)).toEqual([['first'],['first'],[]]);
  expect(result.rows.map(r=>[r.src,r.at])).toEqual([[['one'],'a'],[['two'],'b'],[['one'],'a']]);
  expect(result.extra.map(e=>e.id)).toEqual(['reverse']);
});

it('never credits a person reading to an event at the same verse',()=>{
  const edge={id:'a',kind:'REVEALED_ABOUT',from:'["PERSON","p"]',to:'["AYAH","2:196"]',evidence:['ref'] as const,qualifiers:[]};
  expect(compare([{from:'event:p',to:'ayah:2:196',t:'REVEALED_ABOUT',src:['ref']}],[edge]).rows[0].support).toEqual([]);
});

it('counts participants grouped by side without treating a side label as evidence of attendance',()=>{
  const link=(slug:string)=>({slug,name:slug});
  const sides=['left','right'].map(slug=>({beside:link(slug),present:[link(slug+'-member')]}));
  const roster=battleParticipants({present:[link('other')],martyrs:[link('martyr')],sides});
  expect(roster.map(p=>p.slug)).toEqual(['other','martyr','left-member','right-member']);
});

it('counts one event location while retaining each source and its original label',()=>{
  const links=['FOUGHT_AT','TOOK_PLACE_AT','event.place'].map(t=>({from:'battle:a',to:'place:b',t,src:[t]}));
  const edges=links.map(({t})=>({id:t,kind:t,from:'["EVENT","a"]',to:'["PLACE","b"]',evidence:[t] as const,qualifiers:[]}));
  const result=compare(links,edges);
  expect(result.totals).toEqual({'event.place':{links:1,matched:1}});
  expect(result.rows.map(r=>r.src)).toEqual(links.map(r=>r.src));
  expect(result.rows[0].support).toEqual(links.map(r=>r.t));
});
