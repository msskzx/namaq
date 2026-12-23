import { expect,it } from 'vitest';
import { CONTENT } from '../../phone/content';
import { readerInventory } from './readerInventory';

it('shows both the bundled callers and the database path for every startup asset',()=>{
  const {readers}=readerInventory();
  const startup=readers.filter(r=>r.imports.includes('mobile/src/lib/appData.ts'));
  expect(startup.length).toBeGreaterThan(0);
  expect(startup.map(r=>r.key).sort()).toEqual(CONTENT.map(c=>c.file).sort());
  for(const row of startup){
    expect(row.tables.length).toBeGreaterThan(0);
    expect(row.imports.some(file=>file!=='mobile/src/lib/appData.ts')).toBe(true);
  }
});
