import { maqayisEntry } from '@shared/lexicon/maqayis';
import { bookState, useBooks } from './books';
import { useLoaded } from './hooks/useLoaded';
import { graphDictionary } from './graph/dictionaries';
import { bookDirectory } from './bookDirectory';

export function useMaqayis(roots: string[]) {
  useBooks();
  const key = bookState('maqayis') === 'on' && roots.length ? JSON.stringify(roots) : null;
  return useLoaded(key, async () => {
    const dictionary = graphDictionary(bookDirectory().db, 'maqayis');
    const entries = await Promise.all(roots.map(root => dictionary.lookup(root)));
    return entries.flatMap((entry, i) => entry && entries.findIndex(other => other?.id === entry.id) === i ? [maqayisEntry(entry)] : []);
  }) ?? [];
}

export function useMaqayisEntry(at: number) {
  useBooks();
  return useLoaded(bookState('maqayis') === 'on' && Number.isInteger(at) ? String(at) : null, async () => {
    const entry = await graphDictionary(bookDirectory().db, 'maqayis').at(at);
    return entry && maqayisEntry(entry);
  });
}
