import type { Pack } from '@shared/pack';
import { readPacked } from '../pack';
import { useLoaded } from './useLoaded';

const BLOCK = 8192;
const ready = new Map<string, string>();

async function pictureOf(pack: Pack, name: string) {
  const bytes = await readPacked(pack, name);
  let text = '';
  for (let i = 0; i < bytes.length; i += BLOCK) text += String.fromCharCode(...bytes.subarray(i, i + BLOCK));
  return `data:image/webp;base64,${btoa(text)}`;
}

export function usePackedPicture(pack: Pack, name: string) {
  const key = `${pack.file}/${name}`;
  useLoaded(ready.has(key) ? null : key, async () => { ready.set(key, await pictureOf(pack, name)); });
  return ready.get(key);
}
