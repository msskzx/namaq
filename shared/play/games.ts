import { THINGS } from './hear';

export type GameId = 'hear' | 'plant';
export type Game = { id: GameId; name: string; about: string; ayat: readonly string[] };

export const GAMES: readonly Game[] = [
  { id: 'hear', name: 'المس واسمع', about: 'لعبة للأطفال يسمع فيها الطفل أسماء أشياء ذكرت في القرآن', ayat: [...new Set(THINGS.map(thing => thing.ayah))] },
  { id: 'plant', name: 'ازرع النخلة', about: 'لعبة للأطفال يزرع فيها الطفل نواة ثم ينزل الله المطر وينبتها', ayat: ['6:99', '56:63', '56:64'] },
];

export const gameOf = (id: string | undefined) => GAMES.find(game => game.id === id);
