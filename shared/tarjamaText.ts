import { passage, type Passage } from './bookText';

export type TarjamaBook = { source: { title: string; author: string; editor: string; publisher: string; url: string }; entries: Record<string, { volume: number; pages: [page: number, text: string][] }> };
export type TarjamaPage = { volume: number; page: number; words: Passage };

export const tarjamaPages = (entry: TarjamaBook['entries'][string]): TarjamaPage[] =>
  entry.pages.map(([page, text]) => ({ volume: entry.volume, page, words: passage('siyar', page, text) }));

const SIRA_VOLUMES = 2;
export const hasTarjama = (entry: { volume: number }) => entry.volume > SIRA_VOLUMES;
