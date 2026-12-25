import { installTajweed } from '@shared/quran/tajweed';
import { installPools } from '@shared/quiz/poolReader';
import { readPools } from './graph/pools';
import { readTajweed } from './graph/tajweed';
import { installPeople } from '@shared/peopleDirectory';
import { timeStartup } from '@shared/startupTiming';
import { installBookDirectory } from './bookDirectory';
import { loadHistory } from './graph/history';
import { readDirectory } from './graph/people';
import { loadQuranStudy, loadQuranText } from './loadQuran';
import type { GraphDb, SyncDb } from './graph/db';

export async function installFirstScreen(db: GraphDb & SyncDb) {
  await timeStartup('read mushaf', () => loadQuranText(db));
  installTajweed(readTajweed(db));
}

export async function installRest(db: GraphDb & SyncDb) {
  installPeople(await timeStartup('read biographies', () => readDirectory(db)));
  await timeStartup('read Quran study', () => loadQuranStudy(db));
  await timeStartup('read book directory', () => installBookDirectory(db));
  await timeStartup('read history', () => loadHistory(db));
  installPools(readPools(db));
}

export async function installContent(db: GraphDb & SyncDb) {
  await installFirstScreen(db);
  await installRest(db);
}
