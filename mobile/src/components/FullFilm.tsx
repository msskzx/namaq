import { useMemo, useRef, useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FastForward, Play, Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { HINTS } from '@shared/tabHints';
import type { FilmParts } from '@shared/video/filmBar';
import { readStudioMessage } from '@shared/video/hadithVideo';
import { filmParts } from '@/lib/filmParts';
import { useAfter } from '@/lib/hooks/useAfter';
import { useAwakeWhileFocused } from '@/lib/hooks/useAwakeWhileFocused';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { hintsSeen } from '@/lib/settings';
import { ForcePalette, type Palette } from '@/lib/theme';
import { back } from '@/lib/ways';
import FilmBar from '@/ui/FilmBar';
import FilmMark, { MARK } from '@/ui/FilmMark';
import IconButton, { StandardButton } from '@/ui/IconButton';
import { MIN_TAP } from '@/ui/tapSize';
import TapLayer from '@/ui/TapLayer';
import { Text } from '@/ui/Text';
import VideoFrame, { type FrameHandle } from './VideoFrame';

export type FilmRoom = { width: number; height: number };
export type FilmPage = (font: string, room: FilmRoom, still: boolean) => string;

const FAST = 2;
const SIDE = 0.35;
const HINT_FOR = 5000;
const EDGE = 12;

function HoldHint({ onEnd, palette }: { onEnd: () => void; palette: Palette }) {
  useAfter(HINT_FOR, onEnd);
  return <FilmMark palette={palette}><Text style={{ color: palette.ink, fontSize: 16 }}>{HINTS.watch.ar}</Text></FilmMark>;
}

export default function FullFilm({ page, title, of, share, palette }: { page: FilmPage; title: string; of: string; share: (open: boolean, onClose: () => void) => React.ReactNode; palette: Palette }) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const reader = useScreenReader();
  const frame = useRef<FrameHandle>(null);
  const sofar = useRef(0);
  const [font, setFont] = useState<string>();
  const [room, setRoom] = useState<FilmRoom>();
  const [parts, setParts] = useState<FilmParts>();
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [fast, setFast] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [hints, setHints] = hintsSeen.use();
  useAwakeWhileFocused('film');
  useOnChange([], () => { filmParts().then(made => setFont(made.font)); });
  const html = useMemo(() => (font === undefined || !room ? null : page(font, room, still)), [page, font, room, still]);
  const send = (message: object) => frame.current?.send(message);
  const barShown = paused || reader;
  const hintSeen = hints.includes('watch');
  const seeHint = () => { if (!hintsSeen.get().includes('watch')) setHints([...hintsSeen.get(), 'watch']); };

  const heard = (text: string) => {
    const said = readStudioMessage(text);
    if (said?.type === 'parts') { setParts(said); setPaused(false); setDone(false); }
    if (said?.type === 'progress') { sofar.current = said.at; if (barShown) setAt(said.at); }
    if (said?.type === 'done') { setAt(parts?.total ?? sofar.current); setDone(true); setPaused(true); }
  };
  const pause = () => { send({ type: 'pause' }); setAt(sofar.current); setPaused(true); };
  const toggle = () => {
    if (!paused) { pause(); return; }
    send({ type: done ? 'restart' : 'resume' });
    setPaused(false);
    setDone(false);
  };
  const seek = (to: number) => { send({ type: 'seek', at: to }); sofar.current = to; setAt(to); setDone(false); };
  const hold = (event: GestureResponderEvent) => {
    const across = event.nativeEvent.locationX / (room?.width ?? 1);
    if (paused || (across > SIDE && across < 1 - SIDE)) return;
    send({ type: 'pace', rate: FAST });
    setFast(true);
    seeHint();
  };
  const letGo = () => { if (fast) { send({ type: 'pace', rate: 1 }); setFast(false); } };

  return (
    <ForcePalette value={palette}>
      <View style={{ flex: 1, backgroundColor: palette.paper, paddingTop: insets.top + 6, paddingBottom: insets.bottom }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: EDGE }}>
          <StandardButton kind="back" label="رجوع" tone="ink" onPress={back} />
          <Text accessibilityRole="header" numberOfLines={1} style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{title}</Text>
          <IconButton name="شارك" label="شارك كفيديو" Icon={Send} tone="ink" onPress={() => { pause(); setSharing(true); }} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1, marginHorizontal: EDGE }}
            onLayout={({ nativeEvent: { layout } }) => setRoom(now => (now?.width === layout.width && now.height === layout.height ? now : { width: layout.width, height: layout.height }))}>
            {html !== null && <VideoFrame key={html} ref={frame} html={html} onMessage={heard} />}
          </View>
          <View style={{ height: MARK, alignItems: 'center', justifyContent: 'center' }}>
            {paused ? (
              <FilmMark round palette={palette}><Play size={28} color={palette.ink} fill={palette.ink} /></FilmMark>
            ) : fast ? (
              <FilmMark palette={palette}><FastForward size={18} color={palette.ink} fill={palette.ink} /><Text style={{ color: palette.ink, fontSize: 18 }}>{`${num(FAST)}×`}</Text></FilmMark>
            ) : parts && !hintSeen && !reader ? <HoldHint onEnd={seeHint} palette={palette} /> : null}
          </View>
          <TapLayer onPress={toggle} onHold={hold} onLetGo={letGo}
            label={done ? `شاهد ${of} من البداية` : paused ? 'متابعة' : 'إيقاف مؤقت'} />
        </View>
        <View style={{ minHeight: MIN_TAP, marginHorizontal: EDGE + 4 }}>
          {barShown && parts ? (
            <FilmBar parts={parts} at={at} onSeek={seek} label={`صفحات ${of}`} name={part => `الصفحة ${num(part + 1)} من ${num(parts.starts.length)}`} palette={palette} />
          ) : null}
        </View>
        {share(sharing, () => setSharing(false))}
      </View>
    </ForcePalette>
  );
}
