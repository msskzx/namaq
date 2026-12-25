import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { HEAD_ART, type HeadArt } from '@/ui/headArt';
import { UI_FONT } from './theme';
import { QURAN_FAMILY, QURAN_FONT_FILE } from '@/components/quran/text/quranFont';

let faces: Promise<string> | null = null;
export function fontFace() {
  faces ??= readFaces().catch(error => { faces = null; throw error; });
  return faces;
}
async function readAsset(module: number) {
  const asset = await Asset.fromModule(module).downloadAsync();
  return new File(asset.localUri ?? asset.uri).base64();
}
export const headPicture = async (art: HeadArt) => `data:image/webp;base64,${await readAsset(HEAD_ART[art])}`;
async function readFaces() {
  const face = async (family: string, module: number, weight = 'normal') =>
    `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/ttf;base64,${await readAsset(module)}) format("truetype");}`;
  return (await face(QURAN_FAMILY, QURAN_FONT_FILE)) + (await face(UI_FONT, require('../../assets/fonts/Amiri-Regular.ttf')))
    + (await face(UI_FONT, require('../../assets/fonts/Amiri-Bold.ttf'), 'bold'));
}

export async function shareVideo(data: string, mime: string) {
  const file = new File(Paths.cache, `namaq-tree.${mime.includes('mp4') ? 'mp4' : 'webm'}`);
  if (file.exists) file.delete();
  file.create();
  file.write(data, { encoding: 'base64' });
  await Sharing.shareAsync(file.uri, { mimeType: mime, dialogTitle: 'مشاركة الفيديو' });
}
