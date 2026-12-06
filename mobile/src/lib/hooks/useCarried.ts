import { useState } from 'react';
import { sameDeps } from './sameDeps';

export function useCarried<T>(deps: readonly unknown[], next: (previous: T | undefined) => T): T {
  const [held, setHeld] = useState(() => ({ deps, value: next(undefined) }));
  if (sameDeps(held.deps, deps)) return held.value;
  const value = next(held.value);
  setHeld({ deps, value });
  return value;
}
