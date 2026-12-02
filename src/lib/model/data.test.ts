import { describe, expect, it } from 'vitest';
import { eventSlugs } from '../catalog/loadCatalog';
import { checkModel } from './check';
import { readModel } from './load';

describe('the authored model under data/works', () => {
  it('passes model:check', async () => {
    const { folders, problems } = readModel('.');
    expect(folders.length).toBeGreaterThan(0);
    expect([...problems, ...checkModel(folders, '.', await eventSlugs())]).toEqual([]);
  });
});
