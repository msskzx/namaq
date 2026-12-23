import type { PhonePools } from './poolData';

let read: (<K extends keyof PhonePools>(kind: K) => PhonePools[K]) | undefined;

export function installPools(reader: NonNullable<typeof read>) {
  read = reader;
}

export function pool<K extends keyof PhonePools>(kind: K): PhonePools[K] {
  if (!read) throw Error('Quiz pools have not opened');
  return read(kind);
}
