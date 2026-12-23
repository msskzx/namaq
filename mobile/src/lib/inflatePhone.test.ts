import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { inflatePhone } from './inflatePhone';

const data = Buffer.from('قال موسى بن عقبة، عن الزهري'.repeat(2048));
const archive = gzipSync(data);

async function restore(bytes: Buffer, expected = data.length) {
  const output: Uint8Array[] = [];
  let offset = 0;
  await inflatePhone(async () => {
    const chunk = bytes.subarray(offset, offset + 17);
    offset += chunk.length;
    return chunk;
  }, chunk => output.push(chunk.slice()), expected);
  return Buffer.concat(output);
}

it('restores exact bytes across compressed chunk boundaries', async () => {
  expect((await restore(archive)).equals(data)).toBe(true);
});

it('rejects incomplete or oversized database output', async () => {
  await expect(restore(archive.subarray(0, archive.length / 2))).rejects.toThrow();
  await expect(restore(archive, data.length - 1)).rejects.toThrow('exceeds');
});
