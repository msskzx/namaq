import { expect,it } from 'vitest';
import { commentaryLinks,quotationCandidates,tafsir } from './tafsir';
import { ayahIndex } from './quran';

it('keeps a passage covering several verses separate from an attributed assertion',()=>{
  const index = ayahIndex();
  const [first] = tafsir(index,'1:1');
  expect(first.to).toBe(7);
  expect(first.source.editor).toBeTruthy();
  expect(first).not.toHaveProperty('speaker');
  const candidates = quotationCandidates([index.get('1:1')!,index.get('1:3')!],'ٱلرَّحۡمَٰنِ');
  expect(candidates).toEqual(['1:1','1:3']);
});

it('preserves separate commentary bases and event links',()=>{
  const links = commentaryLinks({sharhLinks:[{id:'a',explains:'one',basis:['s']},{id:'b',explains:'two',basis:['t']}],
    eventLinks:[{id:'e',units:['one','two'],basis:['u']}]});
  expect(links.sharhLinks.map(l=>l.explains)).toEqual(['one','two']);
  expect(links.eventLinks[0].basis).toEqual(['u']);
});
