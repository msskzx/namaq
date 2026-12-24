import type { BuiltHadith } from '../quran/scenes/rahman';
import type { SceneSource } from '../scenes/sceneSlice';
import type { CaliphTextKey } from '../scenes/caliphs';
import type { UmarText, UmarTextKey } from '../scenes/umar';

export type UmarReading = Pick<UmarText, 'book' | 'n'> & { text: string; isnad?: string };
export type CaliphReading = Pick<SceneSource, 'book' | 'n'> & { text: string; isnad?: string };
type Readings = { caliph(key: CaliphTextKey): CaliphReading; umar(key: UmarTextKey): UmarReading; rahman(id: string): BuiltHadith; whole(book: 'bukhari' | 'muslim', n: number): { text: string }[] };

let readings: Readings;
export function installScenes(data: Readings) {
  readings = data;
}
export const umarReading = (key: UmarTextKey) => readings.umar(key);
export const rahmanReading = (id: string) => readings.rahman(id);
export const wholeReading = (book: 'bukhari' | 'muslim', n: number) => readings.whole(book, n).map(({ text }) => text).join(' ');
export const caliphReading = (key: CaliphTextKey) => readings.caliph(key);
