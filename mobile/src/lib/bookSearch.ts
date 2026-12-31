import { APP_BOOKS, BOOK_KINDS, type Book } from '@shared/books';
import { nameSearch } from '@shared/search/names';

export const TUHFA = { id: 'tuhfa', kind: 'التجويد', title: 'تحفة الأطفال', by: 'سليمان الجمزوري' } as const;
const kindTitle = (book: Book) => BOOK_KINDS.find(kind => kind.kind === book.kind)?.title ?? '';

export type ShelfBook = Book | typeof TUHFA;
const named = nameSearch<ShelfBook>(book => [book.title, book.by, book.id === 'tuhfa' ? book.kind : kindTitle(book)]);
const shelf = [...APP_BOOKS, TUHFA];

export const booksNamed = (query: string, editing = false) =>
  query.trim() && !/\p{L}/u.test(query) ? [] : named(shelf.filter(book => editing || book.id !== 'irab-words'), query);
