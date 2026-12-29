import { GAMES, type Game } from '@shared/play/games';

export const shownGames = (): readonly Game[] => (process.env.EXPO_PUBLIC_KIDS_GAMES === 'off' ? [] : GAMES);
