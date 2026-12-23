import { expect,it } from 'vitest';
import { nameCandidates } from './nameCandidates';

it('keeps homonyms separate and skips partial names and single-token matches',()=>{
  const names=new Map([['a','زيد بن عمرو'],['b','زيد بن عمرو'],['c','زيد'],['d','زيد بن عمر']]);
  const hits=nameCandidates(names,[{anchor:'1/3-p1',quote:'وَزَيْدُ بنُ عَمْرٍو'}]);
  expect([...hits.keys()]).toEqual(['a','b']);
});

it('finds grammatical forms and split names without changing the evidence',()=>{
  const quote='عبد يا ليل ابن ناشب بن أبي زيد';
  const hits=nameCandidates(new Map([['a','عبد ياليل بن ناشب'],['b','ناشب بن أبو زيد']]),[{anchor:'p',quote}]);
  expect(hits.get('a')?.get('p')).toBe(quote);
  expect(hits.get('b')?.get('p')).toBe(quote);
});

it('finds ancestors across a heading marker list while retaining both source paragraphs',async()=>{
  const {continuedHeading}=await import('../extraction/people');
  const quote='٢١ - سالم بن عمرو الأوسي * (خَ، ت، س)',continuation='ابن زيد بن جشم';
  const lineage=continuedHeading(quote,continuation)?.text;
  const hits=nameCandidates(new Map([['father','عمرو بن زيد'],['son','سالم بن عمرو بن زيد'],['skipped','عمرو بن جشم']]),
    [{anchor:'heading',quote,continuation,lineage}]);
  expect(hits.get('father')?.get('heading')).toBe(quote+'\n'+continuation);
  expect(hits.get('son')?.has('heading')).toBe(true);
  expect(hits.has('skipped')).toBe(false);
  expect(continuedHeading(quote,'قال ابن زيد')).toBeUndefined();
  expect(continuedHeading(quote.replace('ت، س','عن سالم'),continuation)).toBeUndefined();
});

it('matches both daughter forms without confusing ابنه or changing the quotation',()=>{
  const quote='هِنْدُ ابْنَةُ سَعْدٍ',name='هند بنت سعد';
  const names=new Map([['short',name],['long',quote]]);
  const hits=nameCandidates(names,[{anchor:'a',quote},{anchor:'b',quote:name},{anchor:'c',quote:'هند ابنه سعد'}]);
  for(const id of names.keys())expect([...hits.get(id)!]).toEqual([['a',quote],['b',name]]);
});
