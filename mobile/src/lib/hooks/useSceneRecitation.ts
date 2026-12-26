import { useState } from 'react';
import { useIsFocused } from 'expo-router';
import { readListening, stopListening, useListening } from '../listen';
import type { Range } from '@shared/quran/recitation';
import { useOnChange } from './useOnChange';
import { useOnLeave } from './useOnLeave';

function ownRange() {
  let own: Range | null = null;
  return { get: () => own, set: (next: Range | null) => { own = next; } };
}

export function useSceneRecitation() {
  const [before] = useState(() => readListening()?.range ?? null);
  const [own] = useState(ownRange);
  const focused = useIsFocused();
  const range = useListening()?.range ?? null;
  useOnChange([range], () => own.set(range && range !== before && focused ? range : null));
  useOnLeave(() => { if (own.get() && readListening()?.range === own.get()) stopListening(); });
}
