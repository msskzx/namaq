import { expect,it } from 'vitest';
import { checkReplay,inventory,type Review } from './recovery';

it('retains duplicate participants but rejects reused, stale and absent decisions',()=>{
  const participant={to:'event',from:'person'} as Review['roster'][number];
  const rows=inventory({batches:[],roster:[participant,participant]});
  checkReplay(rows,rows.toReversed());
  expect(()=>checkReplay(rows,[rows[0],rows[0]])).toThrow(/duplicate/);
  expect(()=>checkReplay(rows,rows.slice(1))).toThrow(/missing/);
  const changed=inventory({batches:[],roster:[participant,{...participant,from:'other'}]});
  expect(()=>checkReplay(rows,changed)).toThrow(/stale/);
});

import { baseline,control } from './recovery';
import { mkdtempSync,rmSync,writeFileSync,mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

it('checks the reviewed control before trusting the selected review or build',()=>{
  const root=mkdtempSync(join(tmpdir(),'control-'));
  try {
    const pointer=join(root,'current.json');
    writeFileSync(pointer,JSON.stringify({...control,build:'other'}));
    expect(()=>baseline(root)).toThrow(/baseline drift/);
    writeFileSync(pointer,JSON.stringify(control));
    const dir=join(root,control.reviewHash);
    mkdirSync(join(dir,control.build),{recursive:true});
    writeFileSync(join(dir,'review.json'),'{}');
    writeFileSync(join(dir,control.build,'manifest.json'),JSON.stringify(control));
    expect(()=>baseline(root)).toThrow(/control mismatch/);
  } finally {rmSync(root,{recursive:true,force:true});}
});
