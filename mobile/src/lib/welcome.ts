import { CALIPHS } from '@shared/scenes/caliphs';
import { caliphSaying } from '@shared/scenes/caliphText';

export const CAVE_SOURCE = CALIPHS.flatMap(caliph => caliph.pages).find(page => page.text === 'cave')!.ref;
export const caveWords = () => caliphSaying('cave');
