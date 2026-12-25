import { createContext, useContext, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { once } from '@shared/once';
import type { Told } from '@shared/hadith/reportText';
import { hadithFilm, type FILM_SPEEDS } from '@shared/video/hadithFilm';
import { HADITH_PLAYER, hadithVideoPage, readStudioMessage } from '@shared/video/hadithVideo';
import { filmParts } from '@/lib/filmParts';
import { hadithLook } from '@/lib/hadithVideo';
import { useInView, type FeedWindow } from '@/lib/hooks/useInView';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import type { Palette } from '@/lib/theme';
import { CARD_FADE } from '@/ui/Card';
import { usePageWidth } from '@/ui/column';
import { CutWindow } from '@/ui/FadeCut';
import TapLayer from '@/ui/TapLayer';
import { ModeButton } from './HadithModes';
import VideoFrame, { type FrameHandle } from './VideoFrame';

const SHAPE = HADITH_PLAYER.frame.width / HADITH_PLAYER.frame.height;
const FEED_SPEED: (typeof FILM_SPEEDS)[number] = 1.5;

export const FeedWindowContext = createContext<FeedWindow | null>(null);

const parts = once(() => filmParts());

export function useHadithPlays() {
  const inFeed = useContext(FeedWindowContext) !== null;
  const calm = useReducedMotion();
  const reader = useScreenReader();
  const [picked, setPicked] = useState<'studio' | 'drawing'>();
  const mode = picked ?? (calm || reader ? 'drawing' : 'studio');
  const other = mode === 'studio' ? 'drawing' : 'studio';
  return { plays: inFeed && mode === 'studio', way: inFeed ? <ModeButton mode={other} onMode={() => setPicked(other)} /> : undefined };
}

export function FilmPlace({ palette, children }: { palette: Palette; children: React.ReactNode }) {
  const [tall, setTall] = useState(usePageWidth() / SHAPE);
  return (
    <View onLayout={event => setTall(event.nativeEvent.layout.height)} style={{ aspectRatio: SHAPE, overflow: 'hidden' }}>
      <CutWindow most={tall} fade={CARD_FADE} palette={palette}>{children}</CutWindow>
    </View>
  );
}

export default function HadithPlays({ told, title, source, open, palette }: { told: Told; title: string; source: string; open: { label: string; onPress: () => void }; palette: Palette }) {
  const feed = useContext(FeedWindowContext)!;
  const { box, onMove, sight } = useInView(feed);
  const [font, setFont] = useState<string>();
  const done = useRef(false);
  const frame = useRef<FrameHandle>(null);
  const still = useReducedMotion();
  const here = useLatest(sight === 'here');
  const on = sight !== 'away';
  const send = (type: string) => frame.current?.send({ type });
  useOnChange([on], () => {
    done.current = false;
    if (on) parts().then(loaded => setFont(loaded.font));
  });
  useOnChange([sight], () => {
    if (sight !== 'here') send('pause');
    else if (done.current) { done.current = false; send('restart'); }
    else send('resume');
  });
  const html = useMemo(() => (!on || font === undefined ? null : hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length), look: hadithLook(palette), speed: FEED_SPEED, live: true, still,
  })(font)), [on, font, told, title, source, palette, still]);
  const heard = (text: string) => {
    const said = readStudioMessage(text);
    if (said?.type === 'page' && !here.current) send('pause');
    if (said?.type === 'done') done.current = true;
  };
  return (
    <View ref={box} collapsable={false} onLayout={onMove} style={{ aspectRatio: SHAPE }}>
      {html !== null && <VideoFrame ref={frame} html={html} onMessage={heard} />}
      <TapLayer label={open.label} onPress={open.onPress} />
    </View>
  );
}
