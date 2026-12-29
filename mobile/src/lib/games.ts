import { GAMES, type Game } from '@shared/play/games';
import { USE, type SourceUse } from '@shared/sources';
import { STORE_BUILD } from './storeBuild';

export const shownGames = (): readonly Game[] => (STORE_BUILD ? [] : GAMES);

export const shownUses = (uses: readonly SourceUse[]) => (STORE_BUILD ? uses.filter(use => use !== USE.play) : uses);
