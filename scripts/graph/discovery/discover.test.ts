import { expect,it } from 'vitest';
import { scanner } from './discover';

const {scan}=scanner();

it('preserves source offsets and distinguishes negated attendance from participation',()=>{
  const text='وَلَمْ يَشْهَدْ بَدْرًا، وَشَهِدَ أُحُدًا';
  const hits=scan(text);
  const quotes=(predicate:string,kind:string)=>hits.filter(h=>h.predicate===predicate&&h.kind===kind).map(h=>text.slice(h.start,h.end));
  expect(quotes('ABSENT_FROM','include')).toEqual(['وَلَمْ يَشْهَدْ']);
  expect(quotes('PARTICIPATED_IN','exclude')).toEqual(['وَلَمْ يَشْهَدْ']);
  expect(quotes('PARTICIPATED_IN','include')).toEqual(['وَشَهِدَ']);
});

it('finds alternative revelation wording once per position without matching parts of words',()=>{
  const text='فَنَزَلَ فِي ذَلِكَ، فَأَنْزَلَ اللهُ، فنزلتهم';
  expect(scan(text).filter(h=>h.predicate==='REVEALED_ABOUT').map(h=>text.slice(h.start,h.end)))
    .toEqual(['فَنَزَلَ فِي ذَلِكَ','فَأَنْزَلَ اللهُ']);
});

it('keeps explicit doubts and marriage denials visible to the reader',()=>{
  const text='مُخْتَلَفٌ فِي صُحْبَتِهِ، وَلَمْ يَتَزَوَّجْهَا';
  expect(scan('له صحبة').some(h=>h.predicate==='TYPE' && h.kind==='include')).toBe(true);
  const exclusions=scan(text).filter(h=>h.kind==='exclude').map(h=>h.predicate);
  expect(exclusions).toEqual(expect.arrayContaining(['TYPE','MARRIED']));
});

it('finds personal revelation wording without classifying a recitation as revelation',()=>{
  const text='فِيَّ نَزَلَتْ هَذِهِ الآيَةُ، ثُمَّ تَلَاهَا';
  const cues=scan(text).filter(h=>h.predicate==='REVEALED_ABOUT');
  expect(cues.some(h=>h.kind==='include' && h.start===0)).toBe(true);
  expect(cues.filter(h=>h.start>=text.indexOf('ثُمَّ')).map(h=>h.kind)).toEqual(['exclude']);
});

it('finds attendance candidates in an unnumbered roster through its heading',()=>{
  const text='بَابُ: تَسْمِيَةُِ مَنْ سُمِّيَ مِنْ أَهْلِ بَدْرٍ\nأسماء القوم';
  expect(scan(text)).toContainEqual(expect.objectContaining({predicate:'PARTICIPATED_IN',kind:'include'}));
});

it('keeps an address separate from an independent statement of kinship',()=>{
  const address='يَا ابْنَ عَمِّي';
  const cues=(text:string)=>scan(text).filter(hit=>hit.predicate==='PATERNAL_COUSIN')
    .map(hit=>[hit.kind,text.slice(hit.start,hit.end)]);
  expect(cues(address)).toEqual([['exclude',address]]);
  expect(cues(address+'، وزيد ابن عم خالد')).toEqual([['exclude',address],['include','ابن عم']]);
});

it('keeps alternate place names as reading cues and excludes proximity',()=>{
  const cues=scan('هو موضع يقال له بكة بجنب مكة').filter(h=>h.predicate==='NAME');
  expect(cues.map(h=>h.kind)).toEqual(['include','include','exclude']);
});
