import { useMemo, type ReactNode } from 'react';
import { Image, View } from 'react-native';
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useFramesRunning } from '@/lib/hooks/useFramesRunning';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { FadeEdge } from '@/ui/FadeCut';
import { DoorName, SnippetDoor, type SnippetDoorProps } from '@/ui/Snippet';
import { Tap } from '@/ui/Tap';
import { ON_PICTURE, usePalette } from '@/lib/theme';

const PER_SECOND = 12;
const VEIL = 0.7;

export type Drift = { ran: SharedValue<number>; held: SharedValue<boolean> };

export function useDrift(running: boolean): Drift {
  const ran = useSharedValue(0);
  const held = useSharedValue(false);
  const frames = useFrameCallback(({ timeSincePreviousFrame }) => { if (!held.get()) ran.set(ran.get() + (timeSincePreviousFrame ?? 0)); }, false);
  useFramesRunning(frames, running);
  return useMemo(() => ({ ran, held }), [ran, held]);
}

function DriftingRow({ length, height, start, back, ran, children }: { length: number; height: number; start: number; back: boolean; ran: SharedValue<number>; children: ReactNode }) {
  const at = useAnimatedStyle(() => {
    const gone = ran.get() / 1000 * PER_SECOND % length;
    return { transform: [{ translateX: -((((start + (back ? -gone : gone)) % length) + length) % length) }] };
  });
  const run = <View style={{ width: length, flexDirection: 'row', gap: DOOR_GAP, direction: 'ltr' }}>{children}</View>;
  return (
    <View style={{ height, direction: 'ltr', overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: 2 * length, flexDirection: 'row' }, at]}>{run}{run}</Animated.View>
    </View>
  );
}

export type DriftDoor = Pick<SnippetDoorProps, 'art' | 'label'> | { label: string; picture: number; shape: number; focus: number };
export type DoorRow = { doors: readonly DriftDoor[]; start: number; back: boolean };

function PictureOf({ door, width, height, words }: { door: Extract<DriftDoor, { picture: number }>; width: number; height: number; words: number }) {
  const palette = usePalette();
  const tall = width * door.shape;
  return (
    <View style={{ width, height, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: ON_PICTURE.ground }}>
      <Image source={door.picture} accessible={false} fadeDuration={0} style={{ position: 'absolute', left: 0, top: Math.min(0, Math.max(height - tall, height / 2 - tall * door.focus)), width, height: tall }} />
      <FadeEdge height={height * VEIL} tone={ON_PICTURE.ground} palette={palette} />
      <View style={{ paddingRight: height * 0.14, paddingBottom: height * 0.03 }}><DoorName label={door.label} height={height} words={words} /></View>
    </View>
  );
}

export default function DriftingDoors({ rows, width, height, words, still, drift, onPress }: { rows: readonly DoorRow[]; width: number; height: number; words: number; still: boolean; drift: Drift; onPress?: () => void }) {
  return (
    <Tap aria-hidden accessible={false} tabIndex={-1} onPress={onPress} onLongPress={() => {}} onPressIn={() => drift.held.set(true)} onPressOut={() => drift.held.set(false)} style={{ gap: DOOR_GAP }}>
      {rows.map(({ doors, start, back }, i) => {
        const drawn = doors.map(door => ('art' in door
          ? <SnippetDoor key={door.label} {...door} width={width} height={height} words={words} />
          : <PictureOf key={door.label} door={door} width={width} height={height} words={words} />));
        return still
          ? <View key={i} style={{ flexDirection: 'row', gap: DOOR_GAP }}>{drawn}</View>
          : <DriftingRow key={i} length={doors.length * (width + DOOR_GAP)} height={height} start={start} back={back} ran={drift.ran}>{drawn}</DriftingRow>;
      })}
    </Tap>
  );
}
