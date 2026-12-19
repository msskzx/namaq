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
