import type { AppCite, AppCited } from '../battles/battle';

export type AppLifeEntry = {
  kind: 'event' | 'battle' | 'story';
  slug: string;
  name: string;
  year?: AppCited<number>;
  before?: true;
  role?: 'شهدها' | 'استشهد فيها';
  disputed?: true;
  refs: AppCite[];
};

export type AppLife = Record<string, AppLifeEntry[]>;
