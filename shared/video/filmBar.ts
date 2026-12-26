export type FilmParts = { starts: readonly number[]; total: number };

export function isFilmParts(value: object): value is FilmParts {
  const { starts, total } = value as Partial<Record<keyof FilmParts, unknown>>;
  return typeof total === 'number' && total > 0 && Array.isArray(starts) && starts.length > 0
    && starts.every((start, i) => typeof start === 'number' && start < total && (i === 0 ? start === 0 : start > starts[i - 1]));
}

const endOf = ({ starts, total }: FilmParts, part: number) => starts[part + 1] ?? total;

export const partAt = ({ starts }: FilmParts, at: number) => Math.max(0, starts.findLastIndex(start => start <= at));

export function filled(parts: FilmParts, part: number, at: number) {
  const from = parts.starts[part];
  return Math.max(0, Math.min(1, (at - from) / (endOf(parts, part) - from)));
}

export function timeAt(parts: FilmParts, share: number) {
  const { starts } = parts;
  const along = Math.max(0, Math.min(1, share)) * starts.length;
  const part = Math.min(starts.length - 1, Math.floor(along));
  return starts[part] + (along - part) * (endOf(parts, part) - starts[part]);
}
