import { expect,it } from 'vitest';
import assets from '../../../shared/appDataFiles.json';
import { readerInventory } from './readerInventory';

it('identifies the consumers still loading startup assets outside the graph',()=>{
  const {readers}=readerInventory();
  const startup=readers.filter(r=>r.imports.includes('mobile/src/lib/appData.ts'));
  expect(startup.length).toBeGreaterThan(0);
  expect(startup.map(r=>r.key).sort()).toEqual(assets.map(name=>`shared/data/${name}.json`).sort());
  for(const row of startup){
    expect(row.imports.some(file=>file!=='mobile/src/lib/appData.ts')).toBe(true);
  }
});
