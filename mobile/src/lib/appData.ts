import { markStartup, timeStartup } from '@shared/startupTiming';
import { openPhoneDb } from './phoneDb';

let loading: Promise<void> | undefined;

async function readAll() {
  markStartup('data loading starts');
  const db = await timeStartup('open phone database', openPhoneDb);
  const { installContent } = await import('./installContent');
  await installContent(db);
  markStartup('data loaded');
}

export function loadAppData(): Promise<void> {
  loading ??= readAll().catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}
