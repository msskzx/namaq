import { expect,it } from 'vitest';
import { locate } from './historyRecovery';
import { pageAnchors,loadStorePage } from '../../src/lib/history/sourceStore';

it('requires the original paragraph, wording and printed page even for a known source',()=>{
  const sourceSlug='siyar-alam-al-nubala-risalah';
  const pageReference='318';
  const body=loadStorePage('.',sourceSlug,4,pageReference)!.body;
  const [passageAnchor,excerptArabic]=[...pageAnchors(4,pageReference,body)][0];
  const citation={extractionUrl:'https://shamela.ws/book/10906/1744',sourceSlug,pageReference,excerptArabic,passageAnchor,accessedAt:'2026-12-19'};
  expect(locate(citation)?.exact).toBe(true);
  expect(locate({...citation,pageReference:'319'})).toBeUndefined();
  expect(locate({...citation,volume:'2'})).toBeUndefined();
  expect(locate({...citation,volume:'1'})?.exact).toBe(true);
  expect(locate({...citation,excerptArabic:'لم '+excerptArabic})?.exact).toBe(false);
});
