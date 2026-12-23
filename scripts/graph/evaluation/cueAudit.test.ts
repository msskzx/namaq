import { expect,it } from 'vitest';
import { cueAudit } from './cueAudit';

it('counts each event once per verse and ignores person links and chain-only cues',()=>{
  const row={t:'REVEALED_ABOUT',from:'event:e',to:'ayah:1:1',src:['hadith:bukhari:1']};
  const result=cueAudit([row,row,{...row,from:'person:p'},{...row,from:'event:f',src:[]},
    {...row,from:'event:g',src:['hadith:bukhari:2']}],ref=>[{
    text:'فنزلت هذه الآية',isnadEnd:ref.endsWith('1')?0:6,pages:[1],volume:1,shamela:1,
  }]);
  expect(result.find(x=>x.predicate==='REVEALED_ABOUT_EVENT')).toMatchObject({links:3,available:2,flagged:1});
});
