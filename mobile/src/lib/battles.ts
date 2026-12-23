import { BATTLES } from '@shared/history';
import type { AppBattle } from '@shared/battles/battle';

export const battleOf = (slug: string): AppBattle | undefined => BATTLES.find(battle => battle.slug === slug);
