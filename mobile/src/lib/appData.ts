import { Platform } from 'react-native';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { readAsStringAsync } from 'expo-file-system/legacy';
import { provideAppData } from '@shared/appData';
import { installPeople } from '@shared/phonePeople';
import { readDirectory } from './graphPeople';
import { markStartup, startupNow, timeStartup } from '@shared/startupTiming';
import { openPhoneDb } from './phoneDb';

type DataId = number | string | { uri: string };

const FILES: [string, DataId][] = [
  ['quran/tafsirSadi', require('@shared/data/quran/tafsirSadi.json')],
  ['quran/mutashabih', require('@shared/data/quran/mutashabih.json')],
  ['quran/trees', require('@shared/data/quran/trees.json')],
  ['quran/branchVerdicts', require('@shared/data/quran/branchVerdicts.json')],
  ['hadith/ibnRajab', require('@shared/data/hadith/ibnRajab.json')],
  ['events/stories', require('@shared/data/events/stories.json')],
  ['events/life', require('@shared/data/events/life.json')],
  ['links', require('@shared/data/links.json')],
];

async function read(id: DataId): Promise<string> {
  const asset = Asset.fromModule(id as number);
  if (Platform.OS === 'web') return (await fetch(asset.uri)).text();
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  const tries = [() => readAsStringAsync(uri), () => new File(uri).text(), async () => (await fetch(uri)).text()];
  let failure: unknown;
  for (const attempt of tries) {
    try {
      return await attempt();
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

const lazy = new Map<unknown, Promise<unknown>>();

export function lazyData<T>(imported: unknown): Promise<T> {
  if (typeof imported === 'object' && imported !== null && !('uri' in imported)) return Promise.resolve(imported as T);
  if (!lazy.has(imported)) lazy.set(imported, read(imported as DataId).then(text => JSON.parse(text), error => { lazy.delete(imported); throw error; }));
  return lazy.get(imported) as Promise<T>;
}

let loading: Promise<void> | undefined;

async function readAll() {
  markStartup('data loading starts');
  for (const [name, id] of FILES) {
    const text = await timeStartup(`read ${name}`, () => read(id));
    const start = startupNow();
    const value = JSON.parse(text);
    markStartup(`parse ${name} (${Math.round(startupNow() - start)} ms)`, start);
    provideAppData(id, value, name);
  }
  markStartup('data loaded');
}

export function loadAppData(): Promise<void> {
  loading ??= Promise.all([readAll(), timeStartup('open phone database', openPhoneDb)]).then(async ([, db]) => {
    installPeople(await timeStartup('read biographies', () => readDirectory(db)));
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}
