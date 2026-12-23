import type { AppCite, AppCited } from '../battles/battle';

export type AppLifeEntry = {
  kind: 'event' | 'battle' | 'story';
  slug: string;
  name: string;
  year?: AppCited<number> & { contextual?: true };
  before?: true;
  role?: 'شهدها' | 'استشهد فيها';
  disputed?: true;
  refs: AppCite[];
};

export type AppLife = Record<string, AppLifeEntry[]>;
