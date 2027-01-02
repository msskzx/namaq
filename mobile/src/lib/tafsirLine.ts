import { num } from '@shared/quran/arabicNumber';

export const tafsirLine = ({ from, to }: { from: number; to: number }) =>
  from === to ? 'شرح الآية' : `شرح الآيات من ${num(from)} إلى ${num(to)}`;
