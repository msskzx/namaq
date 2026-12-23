import { installScenes } from '@shared/hadith/phoneScenes';
import { graphHadithScenes } from './graph/hadithScenes';
import { installHadith } from '@shared/hadith/phoneDirectory';
import { installMukhtar } from '@shared/lexicon/phoneMukhtar';
import type { GraphDb } from './graph/db';
import { graphHadith } from './graph/hadith';
import { graphForty, graphHadithUnits } from './graph/hadithSelections';
import { graphMukhtar, type DictionaryDb } from './graph/dictionaries';

async function readDirectory(db: GraphDb & DictionaryDb) {
  const forty = graphForty(db);
  const [bukhari, muslim, books, entries, units, citations] = await Promise.all([
    graphHadith(db, 'bukhari').index(), graphHadith(db, 'muslim').index(),
    forty.books(), forty.collection(), graphHadithUnits(db), forty.citations(),
  ]);
  if (!entries.length || !units.length) throw Error('Missing hadith selections');
  return { db, indexes: { bukhari, muslim }, forty: { books, entries }, units, citations };
}

let directory: Awaited<ReturnType<typeof readDirectory>> | undefined;

export async function installBookDirectory(db: GraphDb & DictionaryDb) {
  const data = await readDirectory(db);
  installMukhtar(graphMukhtar(db));
  installHadith(data);
  installScenes(graphHadithScenes(db, data.forty.entries));
  directory = data;
}

export function bookDirectory() {
  if (!directory) throw Error('Book directory has not opened');
  return directory;
}
