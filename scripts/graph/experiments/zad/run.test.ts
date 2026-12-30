import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { digest } from '../../assembly/records';
import { expect,it } from 'vitest';
import a from './zadA.json';
import b from './zadB.json';

const pages=new Map([[109,'8e8117886ddc699b5604184380124be2047a64982d2d053fefa5c009e451fc2c'],
  [110,'1f9476923267f31d2e52bd594b91ab211a175f607d3bfad63d614d0ff2909ef0']]);
function source(page:number) {
  const body=readFileSync('data/history/sources/zad-al-maad-risalah/v1/'+page+'.md','utf8');
  assert.equal(digest(body),pages.get(page));
  return body.split('\n');
}

const wives=[
  ['aishah','عائشة'],['hafsah','حفصة'],['zaynabj','زينب'],['umms','أم سلمة'],['saf','صفية'],
  ['ummh','أم حبيبة'],['maym','ميمونة'],['sawdah','سودة'],['juw','جويرية'],
];
const fathers=[
  ['saf','حيي'],
  ['maym','الحارث'],
  ['zaynabj','جحش'],
];

function compareReadings(readers:typeof a[]) {
  assert.equal(readers.length,2);
  for (const rows of readers) {
    for (const r of rows) {
      assert(r.quote.trim() && source(r.page)[r.line-1]?.includes(r.quote),'unanchored reading');
      assert(['CHILD_OF','MARRIED','SIBLING_OF'].includes(r.predicate));
    }
    for (const [,name] of wives) assert(rows.some(r=>r.page===110 && r.line===9 && r.predicate==='MARRIED' &&
      r.decision==='candidate' && ['النبي ﷺ','رسول الله ﷺ'].includes(r.subject) && r.object.startsWith(name) && r.quote.includes(name)));
    for (const [id,name] of fathers) assert(rows.some(r=>r.page===(id==='zaynabj'?110:109) &&
      r.line===({saf:1,maym:7,zaynabj:9} as Record<string,number>)[id] && r.predicate==='CHILD_OF' && r.decision==='candidate' &&
      r.subject.startsWith(wives.find(([k])=>k===id)![1]) && r.object.startsWith(name) && r.quote.includes(name)));
  }
}

it('requires the source line and both readings before proposing a list citation',()=>{
  compareReadings([a,b]);
  const edited=structuredClone(b);
  const row=edited.find(r=>r.page===110 && r.line===9 && r.predicate==='MARRIED')!;
  row.decision='hold';
  expect(()=>compareReadings([a,edited])).toThrow();
  row.decision='candidate';
  row.line++;
  expect(()=>compareReadings([a,edited])).toThrow(/unanchored/);
});
