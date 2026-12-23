import { markStartup, timeStartup } from '@shared/startupTiming';
import { openPhoneDb } from './phoneDb';

function shared(run: () => Promise<void>): () => Promise<void> {
  let running: Promise<void> | undefined;
  return () => running ??= run().catch((error: unknown) => {
    running = undefined;
    throw error;
  });
}

let read = false;
export const allRead = () => read;

export const loadFirstScreen = shared(async () => {
  markStartup('data loading starts');
  const db = await timeStartup('open phone database', openPhoneDb);
  const { installFirstScreen } = await import('./installContent');
  await installFirstScreen(db);
  markStartup('first screen data loaded');
});

export const loadAppData = shared(async () => {
  await loadFirstScreen();
  const { installRest } = await import('./installContent');
  await installRest(await openPhoneDb());
  read = true;
  markStartup('data loaded');
});
