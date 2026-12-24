import { Asset } from 'expo-asset';
import { File, FileMode } from 'expo-file-system';
import { placeIn, type Pack } from '@shared/pack';

export async function readPacked(pack: Pack, name: string): Promise<Uint8Array> {
  const [from, length] = placeIn(pack, name);
  const asset = await Asset.fromModule(pack.file).downloadAsync();
  if (!asset.localUri) throw new Error('pack unavailable');
  const file = new File(asset.localUri).open(FileMode.ReadOnly);
  try {
    file.offset = from;
    return await file.readBytes(length);
  } finally {
    file.close();
  }
}
