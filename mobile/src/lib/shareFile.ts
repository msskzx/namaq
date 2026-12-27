import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library/legacy';

export const CAPTURE_RESULT = 'tmpfile' as const;

export async function shareImageFile(uri: string) {
  await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'مشاركة الصورة' });
}

export const mayWriteImages = async () => (await MediaLibrary.requestPermissionsAsync(true)).granted;

export const writeImage = (uri: string) => MediaLibrary.saveToLibraryAsync(uri);

export async function saveImageFiles(uris: string[]): Promise<boolean> {
  if (!await mayWriteImages()) return false;
  for (const uri of uris) await writeImage(uri);
  return true;
}
