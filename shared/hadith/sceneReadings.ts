import umar from '../data/scenes/umarHadith.json';
import rahman from '../data/quran/rahmanHadith.json';
import type { BuiltHadith } from '../quran/scenes/rahman';
import type { UmarTextKey } from '../scenes/umar';
import type { UmarReading } from './phoneScenes';

export const umarReading = (key: UmarTextKey) => umar[key] as UmarReading;
export const rahmanReading = (id: string) => (rahman as Record<string, BuiltHadith>)[id];
