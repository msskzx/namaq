import { useCallback, useRef, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { MoveHintId } from '@shared/tabHints';
import { countShowing, hintDue } from '../moveHints';
import { useLater } from './useLater';
import { useOnChange } from './useOnChange';
import { useTouched } from './useTouched';

const SOON = 900;
const PLAY = 500;

type Asked = { id: MoveHintId; at?: { x: number; y: number }; played?: boolean };
export type MoveHintState = {
  now: Asked | null;
  beat: SharedValue<number>;
  ask: (id: MoveHintId, how?: { at?: { x: number; y: number }; wait?: number; follows?: boolean }) => void;
  play: (id: MoveHintId) => void;
  drop: () => void;
  touched: () => void;
};

export function useMoveHint(): MoveHintState {
  const focused = useIsFocused();
  const beat = useSharedValue(0);
  const later = useLater();
  const [now, setNow] = useState<Asked | null>(null);
  const spent = useRef(false);
  const drop = useCallback(() => { later.cancel(); setNow(null); }, [later]);
  const ask = useCallback<MoveHintState['ask']>((id, { at, wait = SOON, follows = false } = {}) => {
    if ((spent.current && !follows) || !hintDue(id)) return;
    later.after(wait, () => { if (hintDue(id)) setNow({ id, at }); });
  }, [later]);
  const play = useCallback((id: MoveHintId) => later.after(PLAY, () => setNow({ id, played: true })), [later]);
  const touched = () => {
    if (!now) return;
    if (!now.played) countShowing(now.id);
    spent.current = true;
    drop();
  };
  useTouched(() => { if (!now) later.cancel(); });
  useOnChange([focused], () => { if (!focused) { spent.current = false; drop(); } });
  return { now, beat, ask, play, drop, touched };
}
