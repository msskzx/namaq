import { describe, expect, it } from 'vitest';
import { partName, phoneDbName, staleDatabases } from './phoneDb';

describe('the phone database copy', () => {
  it('leaves only the copy this update ships, so an update never reads an older database', () => {
    const current = phoneDbName('b4857a23');
    const names = [current, `${current}-wal`, phoneDbName('8706c8d2'), `${phoneDbName('8706c8d2')}-shm`, 'kv-store.db', 'ExpoSQLiteStorage'];
    expect(staleDatabases(names, current)).toEqual([phoneDbName('8706c8d2'), `${phoneDbName('8706c8d2')}-shm`]);
  });

  it('clears a copy cut off part-way, from this update or an older one', () => {
    const current = phoneDbName('b4857a23');
    expect(staleDatabases([current, partName(current), partName(phoneDbName('8706c8d2'))], current)).toEqual([partName(current), partName(phoneDbName('8706c8d2'))]);
  });
});
