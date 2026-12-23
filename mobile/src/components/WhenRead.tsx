import { useState, type ReactNode } from 'react';
import { allRead, loadAppData } from '@/lib/appData';
import { useOnChange } from '@/lib/hooks/useOnChange';
import LoadingDots from '@/ui/LoadingDots';

export default function WhenRead({ draw }: { draw: () => ReactNode }) {
  const [read, setRead] = useState<boolean | Error>(allRead);
  useOnChange([], () => {
    if (read) return;
    loadAppData().then(() => setRead(true), (error: unknown) => setRead(error instanceof Error ? error : new Error(String(error))));
  });
  if (read instanceof Error) throw read;
  return read ? draw() : <LoadingDots fill />;
}
