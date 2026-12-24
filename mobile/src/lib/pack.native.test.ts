import { expect, test, vi } from 'vitest';
import { readPacked } from './pack.native';

const file = vi.hoisted(() => {
  const bytes = new Uint8Array([1, 2, 3, 4, 5, 6]);
  let open = true;
  return {
    offset: 0,
    async readBytes(length: number) {
      const from = this.offset;
      await new Promise(done => setTimeout(done));
      if (!open) throw new Error('read after close');
      return bytes.slice(from, from + length);
    },
    close: () => { open = false; },
  };
});
vi.mock('expo-asset', () => ({ Asset: { fromModule: () => ({ downloadAsync: async () => ({ localUri: 'file:///scene.pack' }) }) } }));
vi.mock('expo-file-system', () => ({ FileMode: { ReadOnly: 'r' }, File: class { open = () => file; } }));

test('the phone reads a sheet from its place in the pack before it closes the pack', async () => {
  expect([...await readPacked({ file: 1, places: { near: [2, 3] } }, 'near')]).toEqual([3, 4, 5]);
});
