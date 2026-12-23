export const HADITH_BOOKS: Readonly<Record<string, string>> = { 'sahih-al-bukhari': 'bukhari', 'sahih-muslim': 'muslim' };

export interface Link {
  readonly t: string;
  readonly to: string;
  readonly src: readonly string[];
  readonly at: readonly string[];
}

export type LinkIndex = Readonly<Record<string, readonly Link[]>>;
