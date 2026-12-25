import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { Pause, Play, RotateCcw, Send } from 'lucide-react-native';
import type { Told } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { FILM_SPEEDS, hadithFilm } from '@shared/video/hadithFilm';
import { HADITH_FRAME, hadithVideoPage, readStudioMessage } from '@shared/video/hadithVideo';
import { filmParts, type FilmParts } from '@/lib/filmParts';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { HADITH_ART, hadithLook } from '@/lib/hadithVideo';
import type { Palette } from '@/lib/theme';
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
  const [parts, setParts] = useState<FilmParts | null>(null);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [page, setPage] = useState({ at: 0, count: 0 });
  const [filming, setFilming] = useState(false);
  const frame = useRef<FrameHandle>(null);
  const still = useReducedMotion();
  useOnChange([], () => { filmParts(HADITH_ART).then(setParts); });
  const html = useMemo(() => (!parts ? null : hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length),
    look: hadithLook(palette),
    speed,
    live: true,
    still,
  })(parts.font, parts.picture)), [parts, told, title, source, palette, speed, still]);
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
