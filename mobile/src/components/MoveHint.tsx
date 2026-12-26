import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useIsFocused } from 'expo-router';
import { interestsAsked } from '@shared/interests';
import GestureHint from '@/ui/GestureHint';
import type { MoveHintState } from '@/lib/hooks/useMoveHint';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { useTouched } from '@/lib/hooks/useTouched';
import { MOVE_HINTS } from '@/lib/moveHints';
import { hintsSeen } from '@/lib/settings';

export function useHintShown({ now }: MoveHintState, hidden: boolean) {
  const [seen] = hintsSeen.use();
  const focused = useIsFocused();
  const welcomed = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  return !hidden && focused && welcomed && now && (now.played || !seen.includes(now.id)) ? now : null;
}

function Shown({ hint, at }: { hint: MoveHintState; at: NonNullable<MoveHintState['now']> }) {
  const reader = useScreenReader();
  const { move, label, spoken } = MOVE_HINTS[at.id];
  useTouched(hint.touched);
  useOnChange([reader, spoken], () => { if (reader) AccessibilityInfo.announceForAccessibility(spoken); });
  return <GestureHint move={move} label={label} spoken={spoken} at={at.at} beat={hint.beat} />;
}

export default function MoveHint({ hint, hidden = false }: { hint: MoveHintState; hidden?: boolean }) {
  const shown = useHintShown(hint, hidden);
  const { now, drop } = hint;
  useOnChange([now, hidden], () => { if (now && hidden && !now.played) drop(); });
  return shown && <Shown key={shown.id} hint={hint} at={shown} />;
}
