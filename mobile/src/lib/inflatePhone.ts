import { Gunzip } from 'fflate/browser';

export async function inflatePhone(
  read: (length: number) => Promise<Uint8Array>,
  write: (bytes: Uint8Array) => void,
  expected: number,
) {
  let size = 0;
  const stream = new Gunzip(bytes => {
    size += bytes.length;
    if (size > expected) throw Error('Database exceeds its expected size');
    write(bytes);
  });
  for (;;) {
    const chunk = await read(16384);
    stream.push(chunk, !chunk.length);
    if (!chunk.length) break;
  }
  if (size !== expected) throw Error('Incomplete phone database');
}
