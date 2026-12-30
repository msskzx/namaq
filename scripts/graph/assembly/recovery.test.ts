import { expect,it } from 'vitest';
import { inventory,type Review } from './recovery';

it('keeps distinct source rows for repeated participants in the same event',()=>{
  const participant={to:'event',from:'person'} as Review['roster'][number];
  const rows=inventory({batches:[],roster:[participant,participant]});
  expect(new Set(rows.map(row=>row.id)).size).toBe(rows.length);
  expect(rows.map(row=>row.record)).toEqual([participant,participant]);
});
