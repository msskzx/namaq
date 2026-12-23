import type { BuiltHadith } from '../quran/scenes/rahman';
import type { UmarText, UmarTextKey } from '../scenes/umar';

export type UmarReading = Pick<UmarText, 'book' | 'n'> & { text: string; isnad?: string };
type Readings = { umar(key: UmarTextKey): UmarReading; rahman(id: string): BuiltHadith };

let readings: Readings;
export function installScenes(data: Readings) {
  readings = data;
}
export const umarReading = (key: UmarTextKey) => readings.umar(key);
export const rahmanReading = (id: string) => readings.rahman(id);
