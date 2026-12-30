import { useRef, useState } from 'react';
import { PixelRatio, View, type GestureResponderEvent } from 'react-native';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import { nearestBar, stepBar } from '@shared/bars';
import type { Palette } from '@/lib/theme';
import { HoldTabSwipe } from '@/ui/TabSwipe';

const PILL = 260;
const LIFT_SLOP = 10;
const SLOT = 2;
const LEAST = 6;
const ALONE = 5;
const SCALE = 2;

export default function BarStrip({ title, counts, picked, onPick, onLift, onSliding, name, mark, ends, note, height: full = 96, folded, holdScroll = true, label, palette }: {
  counts: number[];
  title?: string;
  picked: number | null; onPick: (index: number) => void;
  onLift?: (index: number) => void;
  onSliding?: (sliding: boolean) => void;
  name: (index: number) => string;
  mark?: number;
  ends: [string, string];
  note: string;
  height?: number; folded?: number; holdScroll?: boolean; label: string; palette: Palette;
}) {
  const [width, setWidth] = useState(0);
  const [sliding, setSlidingState] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const apart = !counts.some((count, i) => count && counts[i + 1]);
  const height = folded !== undefined && (!unfolded || apart) ? folded : full;
  const grantY = useRef(0);
  const setSliding = (now: boolean) => { setSlidingState(now); onSliding?.(now); };
  const max = Math.max(SCALE, ...counts);
  const bar = width / Math.max(1, counts.length);
  const at = (event: GestureResponderEvent) => nearestBar(counts, Math.floor((1 - event.nativeEvent.locationX / width) * counts.length));
  const pick = (event: GestureResponderEvent) => {
    if (!width) return;
    const index = at(event);
    if (index !== picked) onPick(index);
  };
  const step = (by: 1 | -1) => counts.some(Boolean) && onPick(picked === null ? counts.findIndex(Boolean) : stepBar(counts, picked, by));
  const centre = (index: number) => (index + 0.5) * bar;
  const least = counts.includes(0) ? LEAST : SLOT;
  const snap = PixelRatio.roundToNearestPixel;
  const slot = Math.max(1, Math.round(bar * 0.7));
  const wide = apart ? Math.max(slot, ALONE) : slot;
  const pill = Math.min(width, PILL);
  const top = mark === undefined ? 0 : 10;
  return (
    <HoldTabSwipe>
      {title && <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, textAlign: 'right', marginBottom: 6, opacity: sliding && picked !== null ? 0 : 1 }}>{title}</Text>}
      <View accessible onLayout={event => setWidth(event.nativeEvent.layout.width)} accessibilityLabel={label}
        accessibilityRole="adjustable" accessibilityValue={picked === null ? undefined : { text: name(picked) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, ...(onLift ? [{ name: 'activate' }] : [])]}
        onAccessibilityAction={event => {
          if (event.nativeEvent.actionName === 'activate') { if (picked !== null) onLift?.(picked); }
          else step(event.nativeEvent.actionName === 'increment' ? 1 : -1);
        }}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => !holdScroll}
        onResponderGrant={event => { grantY.current = event.nativeEvent.pageY; setUnfolded(true); setSliding(true); pick(event); }} onResponderMove={pick}
        onResponderRelease={event => {
          setSliding(false);
          if (onLift && width && Math.abs(event.nativeEvent.pageY - grantY.current) <= LIFT_SLOP) onLift(at(event));
        }}
        onResponderTerminate={() => setSliding(false)} style={{ height: height + top, direction: 'ltr' }}>
        <View pointerEvents="none" style={{ marginTop: top, height, borderBottomWidth: 1, borderColor: palette.rule }}>
          {width > 0 && counts.map((count, i) => count === 0 ? (
            <View key={i} style={{ position: 'absolute', bottom: 0, right: snap(centre(i) - slot / 2), width: slot, height: SLOT, backgroundColor: palette.rule }} />
          ) : (
            <View key={i} style={{ position: 'absolute', bottom: 0, right: snap(centre(i) - wide / 2), width: wide,
              height: Math.max(least, (count / max) * (height - 2)), borderRadius: 1, backgroundColor: i === picked ? palette.accent : i === mark ? palette.amber : palette.muted, opacity: picked !== null && i !== picked ? 0.55 : 1 }} />
          ))}
        </View>
        {mark !== undefined && width > 0 && (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: centre(mark) - 5, width: 0, height: 0,
            borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: palette.accent }} />
        )}
        {sliding && picked !== null && width > 0 && (
          <View pointerEvents="none" style={{ position: 'absolute', top: -34, zIndex: 1, width: pill, right: Math.min(width - pill, Math.max(0, centre(picked) - pill / 2)), alignItems: 'center' }}>
            <Chip label={name(picked)} on role="text" small palette={palette} />
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        {ends.map(end => <Text key={end} style={{ color: palette.muted, fontSize: 13 }}>{end}</Text>)}
      </View>
      <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', marginTop: 6 }}>{note}</Text>
    </HoldTabSwipe>
  );
}
