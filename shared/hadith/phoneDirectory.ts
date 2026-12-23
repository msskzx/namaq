import type { AppForty, AppHadithUnit } from '../hadith';
import type { SahihIndex } from '../sahih';

let directory: { forty: AppForty; units: AppHadithUnit[]; indexes: { bukhari: SahihIndex; muslim: SahihIndex } } | undefined;

export function installHadith(data: NonNullable<typeof directory>) {
  directory = data;
}

export function hadithDirectory() {
  if (!directory) throw Error('Hadith books have not opened');
  return directory;
}
