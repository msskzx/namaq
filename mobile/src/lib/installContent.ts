import { installPools } from '@shared/quiz/poolReader';
import { readPools } from './graph/pools';
import { installPeople } from '@shared/peopleDirectory';
import { timeStartup } from '@shared/startupTiming';
import { installBookDirectory } from './bookDirectory';
import { installHistory } from './graph/history';
import { readDirectory } from './graphPeople';
import { loadQuran } from './loadQuran';
import type { GraphDb } from './graph/db';
import type { DictionaryDb } from './graph/dictionaries';

export async function installContent(db: GraphDb & DictionaryDb) {
  installPeople(await timeStartup('read biographies', () => readDirectory(db)));
  await timeStartup('read Quran', () => loadQuran(db));
  await timeStartup('read book directory', () => installBookDirectory(db));
  await timeStartup('read history', () => installHistory(db));
  installPools(readPools(db));
}
