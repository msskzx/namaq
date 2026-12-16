import { useMemo, useState } from 'react';
import { useReducedMotion, withTiming, type EntryAnimationsValues, type LayoutAnimation } from 'react-native-reanimated';
import { SHOW } from '@/ui/motion';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';

const SLIDE = 14;

const slideIn = (from: number) => (_: EntryAnimationsValues): LayoutAnimation => {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateX: from }] },
    animations: { opacity: withTiming(1, SHOW), transform: [{ translateX: withTiming(0, SHOW) }] },
  };
};

export function useSwitchIn(value: string, order: readonly string[]) {
  const reduced = useReducedMotion();
  const [switched, setSwitched] = useState({ value, from: 0 });
  if (switched.value !== value) {
    const was = order.indexOf(switched.value);
    const now = order.indexOf(value);
    setSwitched({ value, from: reduced || was < 0 || now < 0 ? 0 : now > was ? -SLIDE : SLIDE });
  }
  const later = useLater();
  useOnChange([switched], () => {
    if (switched.from) later.after(SHOW.duration, () => setSwitched(was => (was === switched ? { ...was, from: 0 } : was)));
  });
  return useMemo(() => (switched.from ? slideIn(switched.from) : undefined), [switched.from]);
}
