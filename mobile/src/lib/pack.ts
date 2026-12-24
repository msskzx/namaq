import { Asset } from 'expo-asset';
import { placeIn, type Pack } from '@shared/pack';

const opened = new Map<number, Promise<ArrayBuffer>>();

async function open(file: number) {
  const response = await fetch(Asset.fromModule(file).uri);
  if (!response.ok) throw new Error(`pack unavailable: ${response.status}`);
  return response.arrayBuffer();
}

export async function readPacked(pack: Pack, name: string): Promise<Uint8Array> {
  const [from, length] = placeIn(pack, name);
  const whole = opened.get(pack.file) ?? open(pack.file);
  opened.set(pack.file, whole);
  whole.catch(() => opened.delete(pack.file));
  return new Uint8Array(await whole, from, length);
}
