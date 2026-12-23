import { installPools } from '@shared/quiz/poolReader';
import { readPools } from './graph/pools';
import { installPeople } from '@shared/peopleDirectory';
import { timeStartup } from '@shared/startupTiming';
import { installBookDirectory } from './bookDirectory';
import { loadHistory } from './graph/history';
import { readDirectory } from './graph/people';
import { loadQuran } from './loadQuran';
import type { GraphDb, SyncDb } from './graph/db';

export async function installContent(db: GraphDb & SyncDb) {
  installPeople(await timeStartup('read biographies', () => readDirectory(db)));
  await timeStartup('read Quran', () => loadQuran(db));
  await timeStartup('read book directory', () => installBookDirectory(db));
  await timeStartup('read history', () => loadHistory(db));
  installPools(readPools(db));
}
