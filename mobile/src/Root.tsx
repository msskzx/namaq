import { useState } from 'react';
import { App } from 'expo-router/build/qualified-entry';
import { loadAppData } from '@/lib/appData';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { markStartup } from '@shared/startupTiming';

markStartup('app code loaded');

// see docs/startup.md

const ROUTES_CHECKED_FIRST = process.env.NODE_ENV === 'development';

export default function Root() {
  const [data, setData] = useState<true | Error | undefined>(ROUTES_CHECKED_FIRST ? undefined : true);
  useOnChange([], () => {
    if (data) return;
    loadAppData().then(() => setData(true), (error: unknown) => setData(error instanceof Error ? error : new Error(String(error))));
  });
  if (data instanceof Error) throw data;
  return data ? <App /> : null;
}
