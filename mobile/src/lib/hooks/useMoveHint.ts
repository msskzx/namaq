import { useCallback, useRef, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { MoveHintId } from '@shared/tabHints';
import { countShowing, hintDue } from '../moveHints';
import { useLater } from './useLater';
import { useOnChange } from './useOnChange';
import { useTouched } from './useTouched';

const SOON = 900;
const REST = 5000;

type Asked = { id: MoveHintId; at?: { x: number; y: number } };
export type MoveHintState = {
  now: Asked | null;
  beat: SharedValue<number>;
  ask: (id: MoveHintId, how?: { at?: { x: number; y: number }; wait?: number }) => void;
  drop: () => void;
  touched: () => void;
};

export function useMoveHint({ returns = false }: { returns?: boolean } = {}): MoveHintState {
  const focused = useIsFocused();
  const beat = useSharedValue(0);
  const later = useLater();
  const [now, setNow] = useState<Asked | null>(null);
  const wanted = useRef<Asked | null>(null);
  const spent = useRef(false);
  const showIn = useCallback((wait: number) => {
    later.after(wait, () => { if (wanted.current && hintDue(wanted.current.id)) setNow(wanted.current); });
  }, [later]);
  const drop = useCallback(() => { later.cancel(); wanted.current = null; setNow(null); }, [later]);
  const ask = useCallback<MoveHintState['ask']>((id, { at, wait = SOON } = {}) => {
    if (spent.current || !hintDue(id)) return;
    wanted.current = { id, at };
    showIn(wait);
  }, [showIn]);
  const rest = () => { if (returns) showIn(REST); else drop(); };
  const touched = () => {
    if (!now) return;
    countShowing(now.id);
    spent.current = !returns;
    setNow(null);
    rest();
  };
  useTouched(() => { if (!now && wanted.current) rest(); });
  useOnChange([focused], () => { if (!focused) { spent.current = false; drop(); } });
  return { now, beat, ask, drop, touched };
}
