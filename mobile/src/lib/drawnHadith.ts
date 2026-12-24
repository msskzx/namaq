import { bookDirectory } from './bookDirectory';
import { reportNow } from './graph/hadith';

export function hadithRoutes(book: 'bukhari' | 'muslim', n: number) {
  const report = reportNow(bookDirectory().db, book, n);
  if (!report) throw Error(`Missing scene report ${book} ${n}`);
  return report.hadith.routes;
}
