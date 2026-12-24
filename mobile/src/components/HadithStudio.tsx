import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { Pause, Play, RotateCcw, Send } from 'lucide-react-native';
import type { Told } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { reportError } from '@shared/errors';
import { FILM_SPEEDS, hadithFilm } from '@shared/video/hadithFilm';
import { HADITH_FRAME, hadithVideoPage, readStudioMessage } from '@shared/video/hadithVideo';
import { fontFace } from '@/lib/shareVideo';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { UI_FONT, type Palette } from '@/lib/theme';
import CycleChip from '@/ui/CycleChip';
import IconButton from '@/ui/IconButton';
import StepBar from '@/ui/StepBar';
import TapLayer from '@/ui/TapLayer';
import VideoFrame, { type FrameHandle } from './VideoFrame';
import HadithVideo from './HadithVideo';

type Speed = (typeof FILM_SPEEDS)[number];
const nextSpeed = (speed: Speed) => FILM_SPEEDS[(FILM_SPEEDS.indexOf(speed) + 1) % FILM_SPEEDS.length];

export default function HadithStudio({ told, title, source, palette }: { told: Told; title: string; source: string; palette: Palette }) {
  const [speed, setSpeed] = useState<Speed>(1);
  const [font, setFont] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [page, setPage] = useState({ at: 0, count: 0 });
  const [filming, setFilming] = useState(false);
  const frame = useRef<FrameHandle>(null);
  const still = useReducedMotion();
  useOnChange([], () => { fontFace().then(setFont, error => { reportError('studio: load font', error); setFont(''); }); });
  const html = useMemo(() => (font === null ? null : hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length),
    look: { paper: palette.paper, ink: palette.ink, muted: palette.muted, slots: palette.slots, ui: `"${UI_FONT}"` },
    speed,
    live: true,
    still,
  })(font)), [font, told, title, source, palette, speed, still]);
  const send = (message: object) => frame.current?.send(message);
  const heard = (text: string) => {
    const said = readStudioMessage(text);
    if (said?.type === 'page') setPage({ at: said.at, count: said.count });
    if (said?.type === 'done') { setDone(true); setPaused(true); }
  };
  const restart = () => { send({ type: 'restart' }); setDone(false); setPaused(false); };
  const toggle = () => {
    if (done) { restart(); return; }
    send({ type: paused ? 'resume' : 'pause' });
    setPaused(!paused);
  };
  const changeSpeed = () => { setSpeed(nextSpeed(speed)); setDone(false); setPaused(false); setPage({ at: 0, count: 0 }); };
  return (
    <View style={{ gap: 8 }}>
      {page.count > 1 && <StepBar count={page.count} at={page.at} done={i => i <= page.at} onStep={i => { send({ type: 'page', at: i }); setDone(false); }}
        label={i => `الصفحة ${num(i + 1)} من ${num(page.count)}`} palette={palette} />}
      <View style={{ aspectRatio: HADITH_FRAME.width / HADITH_FRAME.height }}>
        {html !== null && <VideoFrame key={speed} ref={frame} html={html} onMessage={heard} />}
        <TapLayer label="الدور التالي" onPress={() => send({ type: 'next' })} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <CycleChip label={`سرعة الكلمات ${num(speed)}×`} text={`${num(speed)}×`} onPress={changeSpeed} palette={palette} />
        <IconButton name={done ? 'شاهد' : paused ? 'تابع' : 'أوقف'} label={done ? 'شاهد من البداية' : paused ? 'متابعة' : 'إيقاف مؤقت'} onPress={toggle} Icon={paused ? Play : Pause} tone="ink" />
        <IconButton name="أعِد" label="ابدأ من جديد" onPress={restart} Icon={RotateCcw} tone="ink" />
        <IconButton name="فيديو" label="شارك كفيديو" onPress={() => { send({ type: 'pause' }); setPaused(true); setFilming(true); }} Icon={Send} tone="ink" />
      </View>
      <HadithVideo key={speed} told={told} title={title} source={source} open={filming} onClose={() => setFilming(false)} palette={palette} speed={speed} />
    </View>
  );
}
