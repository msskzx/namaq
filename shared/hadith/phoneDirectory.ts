import type { AppForty } from '../hadith';
import type { SahihIndex } from '../sahih';

let directory: { forty: AppForty; indexes: { bukhari: SahihIndex; muslim: SahihIndex } } | undefined;

export function installHadith(data: NonNullable<typeof directory>) {
  directory = data;
}

export function hadithDirectory() {
  if (!directory) throw Error('Hadith books have not opened');
  return directory;
}
